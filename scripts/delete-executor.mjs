import { createHash, randomUUID } from "node:crypto";
import { mkdir, rename, rmdir, stat } from "node:fs/promises";
import { basename, dirname, join, resolve, sep } from "node:path";
import { dryRunDesktopDelete } from "./desktop-scanner.mjs";

export const DESKTOP_DELETE_CONFIRMATION = "DELETE_CLEAR_DESKER_ITEM";
export const DESKTOP_DELETE_UNDO_CONFIRMATION = "UNDO_CLEAR_DESKER_DELETE";

export async function dryRunDesktopDeleteBatch(requests = [], options = {}) {
  if (!Array.isArray(requests) || requests.length === 0) {
    throw createDeleteError("DELETE_BATCH_EMPTY", "Delete batch requires at least one item");
  }

  const previews = [];
  for (const request of requests) {
    previews.push(await dryRunDesktopDelete(request, options));
  }

  const seenReadyPaths = new Set();
  const actions = previews.map((preview, index) => {
    const action = {
      ...(preview.action || {}),
      batchIndex: index
    };
    if (action.status === "ready") {
      const normalizedPath = normalizeCase(action.path || "");
      if (seenReadyPaths.has(normalizedPath)) {
        return {
          ...action,
          status: "blocked",
          reason: "DUPLICATE_TARGET"
        };
      }
      seenReadyPaths.add(normalizedPath);
    }
    return action;
  });
  const blocked = actions.filter((action) => action.status !== "ready").length;
  const result = {
    mode: "delete-batch-preview",
    generatedAt: new Date().toISOString(),
    summary: {
      total: actions.length,
      ready: actions.length - blocked,
      blocked
    },
    actions
  };

  if (blocked === 0 && actions.length > 0) {
    result.deleteToken = fingerprintDeleteBatch(actions);
  }

  return result;
}

export async function executeDesktopDelete(request = {}, options = {}) {
  const preflight = await dryRunDesktopDelete(request, options);
  if (options.confirmation !== DESKTOP_DELETE_CONFIRMATION) {
    throw createDeleteError("DELETE_CONFIRMATION_REQUIRED", "Delete confirmation phrase is required");
  }
  if (!options.deleteToken || options.deleteToken !== preflight.deleteToken) {
    throw createDeleteError("DELETE_TOKEN_MISMATCH", "Delete token does not match current preflight");
  }
  if (preflight.summary.blocked > 0 || preflight.action?.status !== "ready") {
    const error = createDeleteError("DELETE_PREFLIGHT_BLOCKED", "Delete blocked by preflight failures");
    error.preflight = preflight;
    throw error;
  }

  const action = preflight.action;
  const trashRoot = resolve(options.trashRoot || join(action.basePath, ".cleardesker-trash"));
  validateTrashRoot(action, trashRoot, options);
  await mkdir(trashRoot, { recursive: true });

  let trashTarget;
  try {
    trashTarget = await createTrashTarget(trashRoot, action.path);
    await rename(action.path, trashTarget.path);
  } catch (error) {
    if (trashTarget?.slotPath) {
      await rmdir(trashTarget.slotPath).catch(() => {});
    }
    throw error;
  }

  const undoManifest = {
    type: "delete-restore",
    name: action.name || basename(action.path),
    kind: action.kind || "file",
    fromPath: trashTarget.path,
    toPath: action.path,
    basePath: action.basePath,
    trashRoot,
    trashSlotPath: trashTarget.slotPath,
    parentPath: dirname(action.path)
  };

  return {
    mode: "execute",
    executedAt: new Date().toISOString(),
    summary: {
      movedToTrash: 1,
      failed: 0
    },
    action: {
      ...action,
      safety: "moved-to-cleardesker-trash"
    },
    trash: {
      rootPath: trashRoot,
      slotPath: trashTarget.slotPath,
      path: trashTarget.path
    },
    undoManifest,
    undoToken: fingerprintDeleteUndo(undoManifest)
  };
}

export async function executeDesktopDeleteBatch(requests = [], options = {}) {
  const preflight = await dryRunDesktopDeleteBatch(requests, options);
  if (options.confirmation !== DESKTOP_DELETE_CONFIRMATION) {
    throw createDeleteError("DELETE_CONFIRMATION_REQUIRED", "Delete confirmation phrase is required");
  }
  if (!options.deleteToken || options.deleteToken !== preflight.deleteToken) {
    throw createDeleteError("DELETE_TOKEN_MISMATCH", "Delete token does not match current preflight");
  }
  if (preflight.summary.blocked > 0 || preflight.summary.ready !== preflight.summary.total) {
    const error = createDeleteError("DELETE_PREFLIGHT_BLOCKED", "Delete batch blocked by preflight failures");
    error.preflight = preflight;
    throw error;
  }

  const changes = [];
  try {
    for (const action of preflight.actions) {
      const trashRoot = resolve(options.trashRoot || join(action.basePath, ".cleardesker-trash"));
      validateTrashRoot(action, trashRoot, options);
      await mkdir(trashRoot, { recursive: true });
      const trashTarget = await createTrashTarget(trashRoot, action.path);
      await rename(action.path, trashTarget.path);
      const undoManifest = createUndoManifest(action, trashTarget, trashRoot);

      changes.push({
        name: undoManifest.name,
        kind: undoManifest.kind,
        originalPath: undoManifest.toPath,
        trashPath: undoManifest.fromPath,
        trashRoot,
        trashSlotPath: trashTarget.slotPath,
        action: {
          ...action,
          safety: "moved-to-cleardesker-trash"
        },
        trash: {
          rootPath: trashRoot,
          slotPath: trashTarget.slotPath,
          path: trashTarget.path
        },
        undoManifest
      });
    }
  } catch (error) {
    await rollbackDeleteBatch(changes);
    throw error;
  }

  const undoManifest = changes.map((change) => change.undoManifest);
  return {
    mode: "execute",
    batch: true,
    executedAt: new Date().toISOString(),
    summary: {
      movedToTrash: changes.length,
      failed: 0
    },
    actions: changes.map((change) => change.action),
    changes,
    undoManifest,
    undoToken: fingerprintDeleteUndoBatch(undoManifest)
  };
}

export async function undoDesktopDelete(record = {}, options = {}) {
  if (record && Array.isArray(record.undoManifest)) {
    return undoDesktopDeleteBatch(record, options);
  }
  if (!record || !record.undoManifest) {
    throw createDeleteError("DELETE_UNDO_RECORD_INVALID", "Invalid delete execution record");
  }
  if (options.confirmation !== DESKTOP_DELETE_UNDO_CONFIRMATION) {
    throw createDeleteError("DELETE_UNDO_CONFIRMATION_REQUIRED", "Delete undo confirmation phrase is required");
  }

  const undoToken = fingerprintDeleteUndo(record.undoManifest);
  if (!options.undoToken || options.undoToken !== undoToken) {
    throw createDeleteError("DELETE_UNDO_TOKEN_MISMATCH", "Delete undo token does not match execution record");
  }

  const undoAction = normalizeUndoManifest(record.undoManifest);
  validateUndoManifest(undoAction, options);

  if (!(await pathExists(undoAction.fromPath))) {
    throw createDeleteError("DELETE_UNDO_SOURCE_MISSING", "Soft-deleted item is missing from trash");
  }
  if (await pathExists(undoAction.toPath)) {
    throw createDeleteError("DELETE_UNDO_TARGET_EXISTS", "Original path is already occupied");
  }

  await rename(undoAction.fromPath, undoAction.toPath);
  await cleanupTrashSlot(undoAction);

  return {
    mode: "undo",
    undoneAt: new Date().toISOString(),
    summary: {
      restored: 1,
      failed: 0
    },
    action: {
      ...undoAction,
      status: "restored"
    },
    trash: {
      rootPath: undoAction.trashRoot,
      slotPath: undoAction.trashSlotPath,
      path: undoAction.fromPath
    }
  };
}

export async function undoDesktopDeleteBatch(record = {}, options = {}) {
  if (!record || !Array.isArray(record.undoManifest) || record.undoManifest.length === 0) {
    throw createDeleteError("DELETE_UNDO_RECORD_INVALID", "Invalid delete execution record");
  }
  if (options.confirmation !== DESKTOP_DELETE_UNDO_CONFIRMATION) {
    throw createDeleteError("DELETE_UNDO_CONFIRMATION_REQUIRED", "Delete undo confirmation phrase is required");
  }

  const undoToken = fingerprintDeleteUndoBatch(record.undoManifest);
  if (!options.undoToken || options.undoToken !== undoToken) {
    throw createDeleteError("DELETE_UNDO_TOKEN_MISMATCH", "Delete undo token does not match execution record");
  }

  const undoActions = record.undoManifest.map((manifest) => normalizeUndoManifest(manifest));
  for (const undoAction of undoActions) {
    validateUndoManifest(undoAction, options);
    if (!(await pathExists(undoAction.fromPath))) {
      throw createDeleteError("DELETE_UNDO_SOURCE_MISSING", "Soft-deleted item is missing from trash");
    }
    if (await pathExists(undoAction.toPath)) {
      throw createDeleteError("DELETE_UNDO_TARGET_EXISTS", "Original path is already occupied");
    }
  }

  const changes = [];
  for (const undoAction of undoActions) {
    await rename(undoAction.fromPath, undoAction.toPath);
    await cleanupTrashSlot(undoAction);
    changes.push({
      name: undoAction.name,
      kind: undoAction.kind,
      originalPath: undoAction.toPath,
      trashPath: undoAction.fromPath,
      action: {
        ...undoAction,
        status: "restored"
      },
      trash: {
        rootPath: undoAction.trashRoot,
        slotPath: undoAction.trashSlotPath,
        path: undoAction.fromPath
      }
    });
  }

  return {
    mode: "undo",
    batch: true,
    undoneAt: new Date().toISOString(),
    summary: {
      restored: changes.length,
      failed: 0
    },
    changes
  };
}

export async function reconcileDesktopDeleteRecord(record = {}, options = {}) {
  if (!record || !record.undoManifest) {
    throw createDeleteError("DELETE_RECONCILE_RECORD_INVALID", "Invalid delete execution record");
  }

  const expected = options.expected === "undone" ? "undone" : "executed";
  const manifests = Array.isArray(record.undoManifest) ? record.undoManifest : [record.undoManifest];
  const checks = [];

  for (const manifest of manifests) {
    const action = normalizeUndoManifest(manifest);
    validateUndoManifest(action, options);
    const originalExists = await pathExists(action.toPath);
    const trashExists = await pathExists(action.fromPath);
    const status = classifyReconcileStatus({ expected, originalExists, trashExists });

    checks.push({
      name: action.name || "",
      kind: action.kind || "",
      originalPath: action.toPath,
      trashPath: action.fromPath,
      trashRoot: action.trashRoot,
      originalExists,
      trashExists,
      status
    });
  }

  return {
    mode: "reconcile",
    expected,
    checkedAt: new Date().toISOString(),
    summary: {
      total: checks.length,
      verified: checks.filter((check) => check.status === "verified").length,
      pending: checks.filter((check) => check.status === "pending").length,
      duplicate: checks.filter((check) => check.status === "duplicate").length,
      missing: checks.filter((check) => check.status === "missing").length
    },
    checks
  };
}

function createUndoManifest(action, trashTarget, trashRoot) {
  return {
    type: "delete-restore",
    name: action.name || basename(action.path),
    kind: action.kind || "file",
    fromPath: trashTarget.path,
    toPath: action.path,
    basePath: action.basePath,
    trashRoot,
    trashSlotPath: trashTarget.slotPath,
    parentPath: dirname(action.path)
  };
}

async function createTrashTarget(trashRoot, sourcePath) {
  const sourceName = basename(sourcePath) || "deleted-item";
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const digest = createHash("sha1").update(`${sourcePath}:${randomUUID()}`).digest("hex").slice(0, 10);
    const slotPath = join(trashRoot, `${stamp}-${digest}`);
    try {
      await mkdir(slotPath);
      return {
        slotPath,
        path: join(slotPath, sourceName)
      };
    } catch (error) {
      if (error?.code !== "EEXIST") throw error;
    }
  }

  throw createDeleteError("DELETE_TRASH_TARGET_UNAVAILABLE", "Unable to reserve a trash slot");
}

function validateTrashRoot(action = {}, trashRoot, options = {}) {
  const targetPath = resolve(action.path || "");
  const basePath = resolve(action.basePath || "");
  const protectedRoots = (options.protectedRoots || []).map((entry) => resolve(entry));

  if (!basePath || !trashRoot || samePath(trashRoot, basePath) || !isInsideRoot(trashRoot, basePath)) {
    throw createDeleteError("DELETE_TRASH_ROOT_UNSAFE", "Trash root must stay inside the scanned desktop root");
  }
  if (samePath(targetPath, trashRoot) || isInsideRoot(targetPath, trashRoot)) {
    throw createDeleteError("DELETE_TRASH_PATH_PROTECTED", "ClearDesker trash cannot be moved into itself");
  }
  if (isInsideAnyRoot(trashRoot, protectedRoots)) {
    throw createDeleteError("DELETE_TRASH_ROOT_PROTECTED", "Trash root is protected");
  }
}

function normalizeUndoManifest(manifest = {}) {
  const fromPath = String(manifest.fromPath || "").trim();
  const toPath = String(manifest.toPath || "").trim();
  const basePath = String(manifest.basePath || "").trim();
  const trashRoot = String(manifest.trashRoot || "").trim();
  const trashSlotPath = String(manifest.trashSlotPath || "").trim();
  const parentPath = String(manifest.parentPath || dirname(toPath || "")).trim();

  return {
    type: String(manifest.type || ""),
    name: String(manifest.name || ""),
    kind: String(manifest.kind || ""),
    fromPath: fromPath ? resolve(fromPath) : "",
    toPath: toPath ? resolve(toPath) : "",
    basePath: basePath ? resolve(basePath) : "",
    trashRoot: trashRoot ? resolve(trashRoot) : "",
    trashSlotPath: trashSlotPath ? resolve(trashSlotPath) : "",
    parentPath: parentPath ? resolve(parentPath) : ""
  };
}

function validateUndoManifest(action, options = {}) {
  if (action.type !== "delete-restore" || !action.fromPath || !action.toPath || !action.basePath || !action.trashRoot) {
    throw createDeleteError("DELETE_UNDO_RECORD_INVALID", "Invalid delete undo manifest");
  }
  if (samePath(action.toPath, action.basePath) || !isInsideRoot(action.toPath, action.basePath)) {
    throw createDeleteError("DELETE_UNDO_PATH_UNSAFE", "Restore target must stay inside the scanned desktop root");
  }
  if (samePath(action.trashRoot, action.basePath) || !isInsideRoot(action.trashRoot, action.basePath)) {
    throw createDeleteError("DELETE_UNDO_TRASH_UNSAFE", "Trash root must stay inside the scanned desktop root");
  }
  if (samePath(action.fromPath, action.trashRoot) || !isInsideRoot(action.fromPath, action.trashRoot)) {
    throw createDeleteError("DELETE_UNDO_SOURCE_UNSAFE", "Restore source must stay inside ClearDesker trash");
  }

  const protectedRoots = (options.protectedRoots || []).map((entry) => resolve(entry));
  if (isInsideAnyRoot(action.fromPath, protectedRoots) || isInsideAnyRoot(action.toPath, protectedRoots)) {
    throw createDeleteError("DELETE_UNDO_PROTECTED_PATH", "Delete undo path is protected");
  }
}

async function cleanupTrashSlot(action) {
  if (!action.trashSlotPath || samePath(action.trashSlotPath, action.trashRoot)) return;
  if (!isInsideRoot(action.trashSlotPath, action.trashRoot)) return;
  await rmdir(action.trashSlotPath).catch(() => {});
}

async function rollbackDeleteBatch(changes) {
  for (const change of [...changes].reverse()) {
    const fromPath = change.undoManifest?.fromPath;
    const toPath = change.undoManifest?.toPath;
    if (!fromPath || !toPath || (await pathExists(toPath)) || !(await pathExists(fromPath))) continue;
    await rename(fromPath, toPath).catch(() => {});
    await cleanupTrashSlot(normalizeUndoManifest(change.undoManifest));
  }
}

function classifyReconcileStatus({ expected, originalExists, trashExists }) {
  if (expected === "undone") {
    if (originalExists && !trashExists) return "verified";
    if (!originalExists && trashExists) return "pending";
    if (originalExists && trashExists) return "duplicate";
    return "missing";
  }

  if (!originalExists && trashExists) return "verified";
  if (originalExists && !trashExists) return "pending";
  if (originalExists && trashExists) return "duplicate";
  return "missing";
}

function fingerprintDeleteBatch(actions = []) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        type: "delete-batch",
        actions: actions.map((action) => ({
          path: resolve(action.path || ""),
          basePath: resolve(action.basePath || ""),
          kind: action.kind || "",
          status: action.status || "",
          reason: action.reason || ""
        }))
      })
    )
    .digest("hex");
}

function fingerprintDeleteUndo(manifest = {}) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        type: "delete-restore",
        fromPath: resolve(manifest.fromPath || ""),
        toPath: resolve(manifest.toPath || ""),
        basePath: resolve(manifest.basePath || ""),
        trashRoot: resolve(manifest.trashRoot || ""),
        trashSlotPath: resolve(manifest.trashSlotPath || "")
      })
    )
    .digest("hex");
}

function fingerprintDeleteUndoBatch(manifests = []) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        type: "delete-restore-batch",
        manifests: manifests.map((manifest) => ({
          fromPath: resolve(manifest.fromPath || ""),
          toPath: resolve(manifest.toPath || ""),
          basePath: resolve(manifest.basePath || ""),
          trashRoot: resolve(manifest.trashRoot || ""),
          trashSlotPath: resolve(manifest.trashSlotPath || "")
        }))
      })
    )
    .digest("hex");
}

async function pathExists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function createDeleteError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function samePath(left, right) {
  return normalizeCase(left) === normalizeCase(right);
}

function isInsideRoot(value, root) {
  const normalizedValue = normalizeCase(value);
  const normalizedRoot = normalizeCase(root).replace(/[\\/]+$/, "");
  return normalizedValue === normalizedRoot || normalizedValue.startsWith(`${normalizedRoot}${sep}`);
}

function isInsideAnyRoot(value, roots) {
  return roots.some((root) => isInsideRoot(value, root));
}

function normalizeCase(path) {
  const normalized = resolve(path);
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}
