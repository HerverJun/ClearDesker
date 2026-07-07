import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  EXECUTE_CONFIRMATION,
  UNDO_CONFIRMATION,
  dryRunArrangePlan,
  executeArrangePlan,
  reconcileArrangeRecord,
  undoArrangeExecution
} from "../scripts/arrange-executor.mjs";

test("dry-runs executable move actions without writing files", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    await mkdir(desktop);
    await writeFile(source, "content");

    const result = await dryRunArrangePlan({
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          fromPath: source,
          toPath: destination
        }
      ]
    });

    assert.equal(result.mode, "dry-run");
    assert.equal(result.summary.executable, 1);
    assert.equal(result.summary.blocked, 0);
    assert.equal(result.changes[0].fromPath, source);
    assert.equal(result.undoManifest[0].toPath, source);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks missing sources and target conflicts", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    await mkdir(desktop, { recursive: true });
    await mkdir(join(target, "文档"), { recursive: true });
    await writeFile(source, "source");
    await writeFile(destination, "existing");

    const result = await dryRunArrangePlan({
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          fromPath: source,
          toPath: destination
        },
        {
          id: "move-2",
          itemId: "item-2",
          name: "missing.pdf",
          status: "ready",
          fromPath: join(desktop, "missing.pdf"),
          toPath: join(target, "文档", "missing.pdf")
        }
      ]
    });

    assert.equal(result.summary.executable, 0);
    assert.equal(result.summary.blocked, 2);
    assert.equal(result.summary.missingSources, 1);
    assert.equal(result.summary.targetConflicts, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks backup overwrite plans when the backup path already exists", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    const backup = join(target, ".cleardesker-backups", "batch", "文档", "report.pdf");
    await mkdir(join(target, "文档"), { recursive: true });
    await mkdir(join(target, ".cleardesker-backups", "batch", "文档"), { recursive: true });
    await writeFile(source, "source");
    await writeFile(destination, "existing");
    await writeFile(backup, "previous backup");

    const result = await dryRunArrangePlan({
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          conflictStrategy: "backup",
          fromPath: source,
          toPath: destination,
          backupPath: backup
        }
      ]
    });

    assert.equal(result.summary.executable, 0);
    assert.equal(result.summary.blocked, 1);
    assert.equal(result.summary.backupConflicts, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks source and target paths outside the approved roots", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const outside = join(root, "Outside");
    await mkdir(desktop, { recursive: true });
    await mkdir(outside, { recursive: true });
    await writeFile(join(outside, "secret.pdf"), "content");

    const result = await dryRunArrangePlan({
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "secret.pdf",
          status: "ready",
          fromPath: join(outside, "secret.pdf"),
          toPath: join(target, "文档", "secret.pdf")
        },
        {
          id: "move-2",
          itemId: "item-2",
          name: "escape.pdf",
          status: "ready",
          fromPath: join(desktop, "escape.pdf"),
          toPath: join(outside, "escape.pdf")
        }
      ]
    });

    assert.equal(result.summary.executable, 0);
    assert.equal(result.summary.unsafePaths, 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks protected roots from dry-run execution plans", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const project = join(desktop, "ClearDesker");
    await mkdir(project, { recursive: true });

    const result = await dryRunArrangePlan(
      {
        desktopRoot: desktop,
        targetRoot: target,
        actions: [
          {
            id: "move-1",
            itemId: "item-1",
            name: "ClearDesker",
            status: "ready",
            fromPath: project,
            toPath: join(target, "文件夹门户", "ClearDesker")
          }
        ]
      },
      { protectedRoots: [project] }
    );

    assert.equal(result.summary.executable, 0);
    assert.equal(result.summary.protectedPaths, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("requires confirmation and matching token before moving files", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    await mkdir(desktop);
    await writeFile(source, "content");

    const plan = {
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          fromPath: source,
          toPath: destination
        }
      ]
    };
    const dryRun = await dryRunArrangePlan(plan);

    await assert.rejects(
      () => executeArrangePlan(plan, { planToken: dryRun.planToken }),
      /Execution confirmation phrase is required/
    );
    await assert.rejects(
      () => executeArrangePlan(plan, { confirmation: EXECUTE_CONFIRMATION, planToken: "wrong" }),
      /Execution token does not match/
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("executes confirmed moves and undoes them with a separate confirmation", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    await mkdir(desktop);
    await writeFile(source, "content");

    const plan = {
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          fromPath: source,
          toPath: destination
        }
      ]
    };
    const dryRun = await dryRunArrangePlan(plan);
    const execution = await executeArrangePlan(plan, {
      confirmation: EXECUTE_CONFIRMATION,
      planToken: dryRun.planToken
    });

    await assert.rejects(() => stat(source));
    assert.equal(await readFile(destination, "utf8"), "content");
    assert.equal(execution.summary.moved, 1);

    await assert.rejects(
      () => undoArrangeExecution(execution, { undoToken: execution.undoToken }),
      /Undo confirmation phrase is required/
    );

    const undo = await undoArrangeExecution(execution, {
      confirmation: UNDO_CONFIRMATION,
      undoToken: execution.undoToken
    });

    await assert.rejects(() => stat(destination));
    assert.equal(await readFile(source, "utf8"), "content");
    assert.equal(undo.summary.restored, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("backs up existing targets before confirmed moves and restores them on undo", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    const backup = join(target, ".cleardesker-backups", "batch", "文档", "report.pdf");
    await mkdir(join(target, "文档"), { recursive: true });
    await writeFile(source, "new content");
    await writeFile(destination, "old content");

    const plan = {
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          conflictStrategy: "backup",
          fromPath: source,
          toPath: destination,
          backupPath: backup
        }
      ]
    };
    const dryRun = await dryRunArrangePlan(plan);

    assert.equal(dryRun.summary.executable, 1);
    assert.equal(dryRun.summary.targetConflicts, 0);
    assert.equal(dryRun.changes[0].backupPath, backup);

    const execution = await executeArrangePlan(plan, {
      confirmation: EXECUTE_CONFIRMATION,
      planToken: dryRun.planToken
    });

    await assert.rejects(() => stat(source));
    assert.equal(await readFile(destination, "utf8"), "new content");
    assert.equal(await readFile(backup, "utf8"), "old content");

    const afterExecution = await reconcileArrangeRecord(execution, { expected: "executed" });
    assert.equal(afterExecution.summary.verified, 1);

    const undo = await undoArrangeExecution(execution, {
      confirmation: UNDO_CONFIRMATION,
      undoToken: execution.undoToken
    });

    assert.equal(undo.summary.restored, 1);
    assert.equal(await readFile(source, "utf8"), "new content");
    assert.equal(await readFile(destination, "utf8"), "old content");
    await assert.rejects(() => stat(backup));

    const afterUndo = await reconcileArrangeRecord(execution, { expected: "undone" });
    assert.equal(afterUndo.summary.verified, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reconciles pending, executed, and undone file states", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-exec-"));
  try {
    const desktop = join(root, "Desktop");
    const target = join(desktop, "ClearDesker整理");
    const source = join(desktop, "report.pdf");
    const destination = join(target, "文档", "report.pdf");
    await mkdir(desktop);
    await writeFile(source, "content");

    const plan = {
      desktopRoot: desktop,
      targetRoot: target,
      actions: [
        {
          id: "move-1",
          itemId: "item-1",
          name: "report.pdf",
          status: "ready",
          fromPath: source,
          toPath: destination
        }
      ]
    };
    const dryRun = await dryRunArrangePlan(plan);
    const pendingRecord = {
      mode: "execute",
      changes: dryRun.changes,
      undoManifest: dryRun.undoManifest
    };
    const beforeExecution = await reconcileArrangeRecord(pendingRecord, { expected: "executed" });

    assert.equal(beforeExecution.summary.pending, 1);

    const execution = await executeArrangePlan(plan, {
      confirmation: EXECUTE_CONFIRMATION,
      planToken: dryRun.planToken
    });
    const afterExecution = await reconcileArrangeRecord(execution, { expected: "executed" });

    assert.equal(afterExecution.summary.verified, 1);

    await undoArrangeExecution(execution, {
      confirmation: UNDO_CONFIRMATION,
      undoToken: execution.undoToken
    });
    const afterUndo = await reconcileArrangeRecord(execution, { expected: "undone" });

    assert.equal(afterUndo.summary.verified, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
