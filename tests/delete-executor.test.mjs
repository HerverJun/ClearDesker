import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { dryRunDesktopDelete } from "../scripts/desktop-scanner.mjs";
import {
  DESKTOP_DELETE_CONFIRMATION,
  DESKTOP_DELETE_UNDO_CONFIRMATION,
  dryRunDesktopDeleteBatch,
  executeDesktopDelete,
  executeDesktopDeleteBatch,
  reconcileDesktopDeleteRecord,
  undoDesktopDelete
} from "../scripts/delete-executor.mjs";

test("soft-deletes and restores desktop items only with confirmation and matching token", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-soft-delete-"));
  try {
    const desktop = join(root, "Desktop");
    const source = join(desktop, "report.txt");
    await mkdir(desktop);
    await writeFile(source, "draft");

    const request = {
      name: "report.txt",
      path: source,
      basePath: desktop
    };
    const preview = await dryRunDesktopDelete(request);

    await assert.rejects(() => executeDesktopDelete(request, { deleteToken: preview.deleteToken }), {
      code: "DELETE_CONFIRMATION_REQUIRED"
    });
    await assert.rejects(
      () =>
        executeDesktopDelete(request, {
          confirmation: DESKTOP_DELETE_CONFIRMATION,
          deleteToken: "wrong"
        }),
      { code: "DELETE_TOKEN_MISMATCH" }
    );

    const result = await executeDesktopDelete(request, {
      confirmation: DESKTOP_DELETE_CONFIRMATION,
      deleteToken: preview.deleteToken
    });

    assert.equal(result.summary.movedToTrash, 1);
    assert.equal(result.action.safety, "moved-to-cleardesker-trash");
    assert.match(result.trash.path, /\.cleardesker-trash/);
    assert.ok(result.undoToken);
    await assert.rejects(() => stat(source));
    await stat(result.trash.path);
    const executedReconcile = await reconcileDesktopDeleteRecord(result);
    assert.equal(executedReconcile.summary.verified, 1);
    assert.equal(executedReconcile.checks[0].status, "verified");

    await assert.rejects(() => undoDesktopDelete(result, { undoToken: result.undoToken }), {
      code: "DELETE_UNDO_CONFIRMATION_REQUIRED"
    });
    await assert.rejects(
      () =>
        undoDesktopDelete(result, {
          confirmation: DESKTOP_DELETE_UNDO_CONFIRMATION,
          undoToken: "wrong"
        }),
      { code: "DELETE_UNDO_TOKEN_MISMATCH" }
    );

    const undo = await undoDesktopDelete(result, {
      confirmation: DESKTOP_DELETE_UNDO_CONFIRMATION,
      undoToken: result.undoToken
    });
    assert.equal(undo.summary.restored, 1);
    await stat(source);
    await assert.rejects(() => stat(result.trash.path));
    await assert.rejects(() => stat(result.trash.slotPath));
    const undoneReconcile = await reconcileDesktopDeleteRecord(result, { expected: "undone" });
    assert.equal(undoneReconcile.summary.verified, 1);
    assert.equal(undoneReconcile.checks[0].status, "verified");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks soft-delete undo when the original path is occupied", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-soft-delete-conflict-"));
  try {
    const desktop = join(root, "Desktop");
    const source = join(desktop, "report.txt");
    await mkdir(desktop);
    await writeFile(source, "draft");

    const request = {
      name: "report.txt",
      path: source,
      basePath: desktop
    };
    const preview = await dryRunDesktopDelete(request);
    const result = await executeDesktopDelete(request, {
      confirmation: DESKTOP_DELETE_CONFIRMATION,
      deleteToken: preview.deleteToken
    });

    await writeFile(source, "replacement");
    const duplicateReconcile = await reconcileDesktopDeleteRecord(result);
    assert.equal(duplicateReconcile.summary.duplicate, 1);
    assert.equal(duplicateReconcile.checks[0].status, "duplicate");
    await assert.rejects(
      () =>
        undoDesktopDelete(result, {
          confirmation: DESKTOP_DELETE_UNDO_CONFIRMATION,
          undoToken: result.undoToken
        }),
      { code: "DELETE_UNDO_TARGET_EXISTS" }
    );
    await stat(source);
    await stat(result.trash.path);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("soft-deletes and restores selected desktop items as an all-or-nothing batch", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-soft-delete-batch-"));
  try {
    const desktop = join(root, "Desktop");
    const first = join(desktop, "report.txt");
    const second = join(desktop, "notes.md");
    await mkdir(desktop);
    await writeFile(first, "draft");
    await writeFile(second, "notes");

    const requests = [
      {
        name: "report.txt",
        path: first,
        basePath: desktop
      },
      {
        name: "notes.md",
        path: second,
        basePath: desktop
      }
    ];
    const preview = await dryRunDesktopDeleteBatch(requests);

    assert.equal(preview.mode, "delete-batch-preview");
    assert.equal(preview.summary.total, 2);
    assert.equal(preview.summary.ready, 2);
    assert.equal(preview.summary.blocked, 0);
    assert.ok(preview.deleteToken);

    await assert.rejects(() => executeDesktopDeleteBatch(requests, { deleteToken: preview.deleteToken }), {
      code: "DELETE_CONFIRMATION_REQUIRED"
    });

    const result = await executeDesktopDeleteBatch(requests, {
      confirmation: DESKTOP_DELETE_CONFIRMATION,
      deleteToken: preview.deleteToken
    });
    assert.equal(result.batch, true);
    assert.equal(result.summary.movedToTrash, 2);
    assert.equal(result.undoManifest.length, 2);
    await assert.rejects(() => stat(first));
    await assert.rejects(() => stat(second));
    await stat(result.changes[0].trash.path);
    await stat(result.changes[1].trash.path);

    const executedReconcile = await reconcileDesktopDeleteRecord(result);
    assert.equal(executedReconcile.summary.total, 2);
    assert.equal(executedReconcile.summary.verified, 2);

    const undo = await undoDesktopDelete(result, {
      confirmation: DESKTOP_DELETE_UNDO_CONFIRMATION,
      undoToken: result.undoToken
    });
    assert.equal(undo.batch, true);
    assert.equal(undo.summary.restored, 2);
    await stat(first);
    await stat(second);

    const undoneReconcile = await reconcileDesktopDeleteRecord(result, { expected: "undone" });
    assert.equal(undoneReconcile.summary.total, 2);
    assert.equal(undoneReconcile.summary.verified, 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
