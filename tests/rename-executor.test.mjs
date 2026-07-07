import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  dryRunRename,
  dryRunRenameBatch,
  executeRename,
  executeRenameBatch,
  reconcileRenameRecord,
  RENAME_CONFIRMATION,
  undoRenameExecution,
  UNDO_RENAME_CONFIRMATION
} from "../scripts/rename-executor.mjs";

test("dry-runs a desktop rename without writing files", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-rename-"));
  try {
    const desktop = join(root, "Desktop");
    const source = join(desktop, "report.txt");
    const target = join(desktop, "report-final.txt");
    await mkdir(desktop);
    await writeFile(source, "draft");

    const preview = await dryRunRename({
      itemId: "desktop-1",
      name: "report.txt",
      proposedName: "report-final.txt",
      fromPath: source,
      toPath: target,
      desktopRoot: desktop
    });

    assert.equal(preview.summary.executable, 1);
    assert.equal(preview.summary.blocked, 0);
    assert.equal(preview.action.status, "ok");
    assert.ok(preview.renameToken);
    assert.ok(preview.undoToken);
    await stat(source);
    await assert.rejects(() => stat(target));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks unsafe desktop rename preflights", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-rename-"));
  try {
    const desktop = join(root, "Desktop");
    const source = join(desktop, "report.txt");
    const target = join(desktop, "existing.txt");
    const outsideTarget = join(root, "Outside", "report-final.txt");
    const protectedTarget = join(desktop, "protected.txt");
    await mkdir(desktop, { recursive: true });
    await mkdir(join(root, "Outside"));
    await writeFile(source, "draft");
    await writeFile(target, "existing");

    const conflict = await dryRunRename({
      fromPath: source,
      toPath: target,
      desktopRoot: desktop
    });
    const unsafe = await dryRunRename({
      fromPath: source,
      toPath: outsideTarget,
      desktopRoot: desktop
    });
    const protectedPath = await dryRunRename(
      {
        fromPath: source,
        toPath: protectedTarget,
        desktopRoot: desktop
      },
      { protectedRoots: [desktop] }
    );
    const missing = await dryRunRename({
      fromPath: join(desktop, "missing.txt"),
      toPath: join(desktop, "missing-final.txt"),
      desktopRoot: desktop
    });

    assert.equal(conflict.action.reason, "TARGET_EXISTS");
    assert.equal(unsafe.action.reason, "UNSAFE_PATH");
    assert.equal(protectedPath.action.reason, "PROTECTED_PATH");
    assert.equal(missing.action.reason, "SOURCE_MISSING");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("dry-runs desktop rename batches and blocks duplicate targets", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-rename-batch-"));
  try {
    const desktop = join(root, "Desktop");
    const first = join(desktop, "first.txt");
    const second = join(desktop, "second.txt");
    await mkdir(desktop);
    await writeFile(first, "one");
    await writeFile(second, "two");

    const ready = await dryRunRenameBatch([
      {
        itemId: "desktop-1",
        name: "first.txt",
        proposedName: "batch-01.txt",
        fromPath: first,
        toPath: join(desktop, "batch-01.txt"),
        desktopRoot: desktop
      },
      {
        itemId: "desktop-2",
        name: "second.txt",
        proposedName: "batch-02.txt",
        fromPath: second,
        toPath: join(desktop, "batch-02.txt"),
        desktopRoot: desktop
      }
    ]);
    const duplicateTarget = await dryRunRenameBatch([
      {
        itemId: "desktop-1",
        name: "first.txt",
        proposedName: "batch.txt",
        fromPath: first,
        toPath: join(desktop, "batch.txt"),
        desktopRoot: desktop
      },
      {
        itemId: "desktop-2",
        name: "second.txt",
        proposedName: "batch.txt",
        fromPath: second,
        toPath: join(desktop, "batch.txt"),
        desktopRoot: desktop
      }
    ]);

    assert.equal(ready.mode, "dry-run-batch");
    assert.equal(ready.summary.total, 2);
    assert.equal(ready.summary.executable, 2);
    assert.equal(ready.summary.blocked, 0);
    assert.ok(ready.renameToken);
    assert.equal(duplicateTarget.summary.executable, 1);
    assert.equal(duplicateTarget.summary.blocked, 1);
    assert.equal(duplicateTarget.actions[1].reason, "DUPLICATE_TARGET");
    await stat(first);
    await stat(second);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("executes and undoes desktop rename batches only with confirmation and matching token", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-rename-batch-execute-"));
  try {
    const desktop = join(root, "Desktop");
    const first = join(desktop, "first.txt");
    const second = join(desktop, "second.txt");
    const firstTarget = join(desktop, "batch-01.txt");
    const secondTarget = join(desktop, "batch-02.txt");
    await mkdir(desktop);
    await writeFile(first, "one");
    await writeFile(second, "two");
    const requests = [
      {
        itemId: "desktop-1",
        name: "first.txt",
        proposedName: "batch-01.txt",
        fromPath: first,
        toPath: firstTarget,
        desktopRoot: desktop
      },
      {
        itemId: "desktop-2",
        name: "second.txt",
        proposedName: "batch-02.txt",
        fromPath: second,
        toPath: secondTarget,
        desktopRoot: desktop
      }
    ];
    const preview = await dryRunRenameBatch(requests);

    await assert.rejects(() => executeRenameBatch(requests, { renameToken: preview.renameToken }), {
      code: "RENAME_CONFIRMATION_REQUIRED"
    });
    await assert.rejects(
      () =>
        executeRenameBatch(requests, {
          confirmation: RENAME_CONFIRMATION,
          renameToken: "wrong"
        }),
      { code: "RENAME_TOKEN_MISMATCH" }
    );

    const result = await executeRenameBatch(requests, {
      confirmation: RENAME_CONFIRMATION,
      renameToken: preview.renameToken
    });
    assert.equal(result.mode, "execute-batch");
    assert.equal(result.summary.renamed, 2);
    assert.equal(result.actions.length, 2);
    assert.equal(result.undoManifest.length, 2);
    assert.ok(result.undoToken);
    await assert.rejects(() => stat(first));
    await assert.rejects(() => stat(second));
    await stat(firstTarget);
    await stat(secondTarget);
    const executedReconcile = await reconcileRenameRecord(result);
    assert.equal(executedReconcile.summary.verified, 2);

    await assert.rejects(() => undoRenameExecution(result, { undoToken: result.undoToken }), {
      code: "RENAME_UNDO_CONFIRMATION_REQUIRED"
    });
    const undo = await undoRenameExecution(result, {
      confirmation: UNDO_RENAME_CONFIRMATION,
      undoToken: result.undoToken
    });
    assert.equal(undo.mode, "undo-batch");
    assert.equal(undo.summary.restored, 2);
    await stat(first);
    await stat(second);
    await assert.rejects(() => stat(firstTarget));
    await assert.rejects(() => stat(secondTarget));
    const undoneReconcile = await reconcileRenameRecord(result, { expected: "undone" });
    assert.equal(undoneReconcile.summary.verified, 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reconciles failed desktop rename batch records after rollback", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-rename-batch-failed-"));
  try {
    const desktop = join(root, "Desktop");
    const first = join(desktop, "first.txt");
    const second = join(desktop, "second.txt");
    const firstTarget = join(desktop, "batch-01.txt");
    const secondTarget = join(desktop, "batch-02.txt");
    await mkdir(desktop);
    await writeFile(first, "one");
    await writeFile(second, "two");
    const requests = [
      {
        itemId: "desktop-1",
        name: "first.txt",
        proposedName: "batch-01.txt",
        fromPath: first,
        toPath: firstTarget,
        desktopRoot: desktop
      },
      {
        itemId: "desktop-2",
        name: "second.txt",
        proposedName: "batch-02.txt",
        fromPath: second,
        toPath: secondTarget,
        desktopRoot: desktop
      }
    ];
    const preview = await dryRunRenameBatch(requests);
    const failedRecord = {
      mode: "execute-error",
      batch: true,
      summary: {
        renamed: 0,
        failed: preview.actions.length,
        rollbackErrors: 0
      },
      actions: preview.actions,
      rollbackErrors: [],
      preflight: preview
    };

    const reconcile = await reconcileRenameRecord(failedRecord);
    assert.equal(reconcile.mode, "reconcile-batch");
    assert.equal(reconcile.summary.total, 2);
    assert.equal(reconcile.summary.pending, 2);
    assert.equal(reconcile.summary.verified, 0);
    assert.deepEqual(
      reconcile.checks.map((check) => check.status),
      ["pending", "pending"]
    );
    await stat(first);
    await stat(second);
    await assert.rejects(() => stat(firstTarget));
    await assert.rejects(() => stat(secondTarget));

    await rm(first);
    await writeFile(firstTarget, "one");
    const partialReconcile = await reconcileRenameRecord(failedRecord);
    assert.equal(partialReconcile.summary.verified, 1);
    assert.equal(partialReconcile.summary.pending, 1);
    assert.deepEqual(
      partialReconcile.checks.map((check) => check.status),
      ["verified", "pending"]
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("executes and undoes desktop rename only with confirmation and matching token", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-rename-"));
  try {
    const desktop = join(root, "Desktop");
    const source = join(desktop, "report.txt");
    const target = join(desktop, "report-final.txt");
    await mkdir(desktop);
    await writeFile(source, "draft");
    const request = {
      itemId: "desktop-1",
      name: "report.txt",
      proposedName: "report-final.txt",
      fromPath: source,
      toPath: target,
      desktopRoot: desktop
    };
    const preview = await dryRunRename(request);

    await assert.rejects(() => executeRename(request, { renameToken: preview.renameToken }), {
      code: "RENAME_CONFIRMATION_REQUIRED"
    });
    await assert.rejects(
      () =>
        executeRename(request, {
          confirmation: RENAME_CONFIRMATION,
          renameToken: "wrong"
        }),
      { code: "RENAME_TOKEN_MISMATCH" }
    );

    const result = await executeRename(request, {
      confirmation: RENAME_CONFIRMATION,
      renameToken: preview.renameToken
    });
    assert.equal(result.summary.renamed, 1);
    await assert.rejects(() => stat(source));
    await stat(target);
    const executedReconcile = await reconcileRenameRecord(result);
    assert.equal(executedReconcile.summary.verified, 1);
    assert.equal(executedReconcile.checks[0].status, "verified");

    await assert.rejects(() => undoRenameExecution(result, { undoToken: result.undoToken }), {
      code: "RENAME_UNDO_CONFIRMATION_REQUIRED"
    });
    const undo = await undoRenameExecution(result, {
      confirmation: UNDO_RENAME_CONFIRMATION,
      undoToken: result.undoToken
    });
    assert.equal(undo.summary.restored, 1);
    await stat(source);
    await assert.rejects(() => stat(target));
    const undoneReconcile = await reconcileRenameRecord(result, { expected: "undone" });
    assert.equal(undoneReconcile.summary.verified, 1);
    assert.equal(undoneReconcile.checks[0].status, "verified");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
