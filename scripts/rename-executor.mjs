import { createHash } from "node:crypto";
import { rename, stat } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";

export const RENAME_CONFIRMATION = "RENAME_CLEAR_DESKER_ITEM";
export const UNDO_RENAME_CONFIRMATION = "UNDO_CLEAR_DESKER_RENAME";

export async function dryRunRename(request = {}, options = {}) {
  const action = await checkRenameRequest(request, options);
  const blocked = action.status !== "ok";
  const result = {
    mode: "dry-run",
    generatedAt: new Date().toISOString(),
    desktopRoot: action.desktopRoot,
    summary: {
      executable: blocked ? 0 : 1,
      blocked: blocked ? 1 : 0
    },
    action
  };

  result.renameToken = fingerprintAction(action);
  result.undoToken = fingerprintAction(createUndoAction(action));
  return result;
}

export async function dryRunRenameBatch(requests = [], options = {}) {
  if (!Array.isArray(requests) || requests.length === 0) {
    const error = new Error("Rename batch requires at least one item");
    error.code = "RENAME_BATCH_EMPTY";
    throw error;
  }

  const previews = [];
  for (const request of requests) {
    previews.push(await dryRunRename(request, options));
  }

  const seenSources = new Set();
  const seenTargets = new Set();
  const actions = previews.map((preview, index) => {
    const action = {
      ...(preview.action || {}),
      batchIndex: index
    };
    if (action.status !== "ok") return action;

    const sourceKey = normalizeCase(action.fromPath || "");
    const targetKey = normalizeCase(action.toPath || "");
    if (seenSources.has(sourceKey)) {
      return { ...action, status: "blocked", reason: "DUPLICATE_SOURCE" };
    }
    if (seenTargets.has(targetKey)) {
      return { ...action, status: "blocked", reason: "DUPLICATE_TARGET" };
    }
    seenSources.add(sourceKey);
    seenTargets.add(targetKey);
    return action;
  });
  const blocked = actions.filter((action) => action.status !== "ok").length;

  const result = {
    mode: "dry-run-batch",
    generatedAt: new Date().toISOString(),
    desktopRoot: actions[0]?.desktopRoot || "",
    batch: true,
    summary: {
      total: actions.length,
      executable: actions.length - blocked,
      blocked
    },
    actions
  };

  if (blocked === 0) {
    result.renameToken = fingerprintBatch(actions);
  }

  return result;
}

export async function executeRename(request = {}, options = {}) {
  const preflight = await dryRunRename(request, options);
  if (options.confirmation !== RENAME_CONFIRMATION) {
    const error = new Error("Rename confirmation phrase is required");
    error.code = "RENAME_CONFIRMATION_REQUIRED";
    throw error;
  }
  if (!options.renameToken || options.renameToken !== preflight.renameToken) {
    const error = new Error("Rename token does not match current preflight");
    error.code = "RENAME_TOKEN_MISMATCH";
    throw error;
  }
  if (preflight.summary.blocked > 0) {
    const error = new Error("Rename blocked by preflight failures");
    error.code = "RENAME_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    throw error;
  }

  try {
    await rename(preflight.action.fromPath, preflight.action.toPath);
  } catch (cause) {
    const error = new Error("Rename failed during execution");
    error.code = "RENAME_EXECUTE_FAILED";
    error.cause = cause;
    error.preflight = preflight;
    throw error;
  }

  return {
    mode: "execute",
    executedAt: new Date().toISOString(),
    summary: {
      renamed: 1,
      failed: 0
    },
    action: preflight.action,
    undoManifest: createUndoAction(preflight.action),
    undoToken: preflight.undoToken
  };
}

export async function executeRenameBatch(requests = [], options = {}) {
  const preflight = await dryRunRenameBatch(requests, options);
  if (options.confirmation !== RENAME_CONFIRMATION) {
    const error = new Error("Rename confirmation phrase is required");
    error.code = "RENAME_CONFIRMATION_REQUIRED";
    throw error;
  }
  if (!options.renameToken || options.renameToken !== preflight.renameToken) {
    const error = new Error("Rename token does not match current preflight");
    error.code = "RENAME_TOKEN_MISMATCH";
    throw error;
  }
  if (preflight.summary.blocked > 0 || preflight.summary.executable !== preflight.summary.total) {
    const error = new Error("Rename batch blocked by preflight failures");
    error.code = "RENAME_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    throw error;
  }

  const changes = [];
  try {
    for (const action of preflight.actions) {
      await rename(action.fromPath, action.toPath);
      changes.push({
        action,
        undoAction: createUndoAction(action)
      });
    }
  } catch (cause) {
    const rollbackErrors = [];
    for (const change of [...changes].reverse()) {
      try {
        await rename(change.action.toPath, change.action.fromPath);
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError instanceof Error ? rollbackError.message : String(rollbackError));
      }
    }
    const error = new Error("Rename batch failed during execution");
    error.code = "RENAME_BATCH_EXECUTE_FAILED";
    error.cause = cause;
    error.preflight = preflight;
    error.rollbackErrors = rollbackErrors;
    throw error;
  }

  const undoManifest = changes.map((change) => change.undoAction);
  return {
    mode: "execute-batch",
    batch: true,
    executedAt: new Date().toISOString(),
    summary: {
      renamed: changes.length,
      failed: 0
    },
    actions: changes.map((change) => change.action),
    undoManifest,
    undoToken: fingerprintBatch(undoManifest)
  };
}

export async function undoRenameExecution(record = {}, options = {}) {
  if (Array.isArray(record?.undoManifest)) {
    return undoRenameBatchExecution(record, options);
  }
  if (!record || !record.undoManifest) {
    throw new Error("Invalid rename execution record");
  }
  if (options.confirmation !== UNDO_RENAME_CONFIRMATION) {
    const error = new Error("Rename undo confirmation phrase is required");
    error.code = "RENAME_UNDO_CONFIRMATION_REQUIRED";
    throw error;
  }
  const undoToken = fingerprintAction(record.undoManifest);
  if (!options.undoToken || options.undoToken !== undoToken) {
    const error = new Error("Rename undo token does not match execution record");
    error.code = "RENAME_UNDO_TOKEN_MISMATCH";
    throw error;
  }

  const preflight = await dryRunRename(
    {
      ...record.undoManifest,
      desktopRoot: record.action?.desktopRoot || record.undoManifest.desktopRoot
    },
    options
  );
  if (preflight.summary.blocked > 0) {
    const error = new Error("Rename undo blocked by preflight failures");
    error.code = "RENAME_UNDO_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    throw error;
  }

  await rename(record.undoManifest.fromPath, record.undoManifest.toPath);
  return {
    mode: "undo",
    undoneAt: new Date().toISOString(),
    summary: {
      restored: 1,
      failed: 0
    },
    action: record.undoManifest
  };
}

async function undoRenameBatchExecution(record = {}, options = {}) {
  if (!Array.isArray(record.undoManifest) || record.undoManifest.length === 0) {
    throw new Error("Invalid rename execution record");
  }
  if (options.confirmation !== UNDO_RENAME_CONFIRMATION) {
    const error = new Error("Rename undo confirmation phrase is required");
    error.code = "RENAME_UNDO_CONFIRMATION_REQUIRED";
    throw error;
  }
  const undoToken = fingerprintBatch(record.undoManifest);
  if (!options.undoToken || options.undoToken !== undoToken) {
    const error = new Error("Rename undo token does not match execution record");
    error.code = "RENAME_UNDO_TOKEN_MISMATCH";
    throw error;
  }

  const preflight = await dryRunRenameBatch(
    record.undoManifest.map((action) => ({
      ...action,
      desktopRoot: action.desktopRoot || record.desktopRoot || record.actions?.[0]?.desktopRoot || ""
    })),
    options
  );
  if (preflight.summary.blocked > 0 || preflight.summary.executable !== preflight.summary.total) {
    const error = new Error("Rename undo blocked by preflight failures");
    error.code = "RENAME_UNDO_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    throw error;
  }

  const changes = [];
  try {
    for (const action of [...record.undoManifest].reverse()) {
      await rename(action.fromPath, action.toPath);
      changes.push(action);
    }
  } catch (cause) {
    const rollbackErrors = [];
    for (const action of [...changes].reverse()) {
      try {
        await rename(action.toPath, action.fromPath);
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError instanceof Error ? rollbackError.message : String(rollbackError));
      }
    }
    const error = new Error("Rename undo batch failed during execution");
    error.code = "RENAME_UNDO_BATCH_EXECUTE_FAILED";
    error.cause = cause;
    error.preflight = preflight;
    error.rollbackErrors = rollbackErrors;
    throw error;
  }

  return {
    mode: "undo-batch",
    batch: true,
    undoneAt: new Date().toISOString(),
    summary: {
      restored: changes.length,
      failed: 0
    },
    actions: record.undoManifest
  };
}

export async function reconcileRenameRecord(record = {}, options = {}) {
  if (record?.batch || Array.isArray(record?.actions) || Array.isArray(record?.undoManifest)) {
    return reconcileRenameBatchRecord(record, options);
  }
  if (!record || !record.action) {
    throw new Error("Invalid rename execution record");
  }

  const expected = options.expected === "undone" ? "undone" : "executed";
  const action = expected === "undone" && record.undoManifest ? record.undoManifest : record.action;
  const fromPath = resolve(action.fromPath || "");
  const toPath = resolve(action.toPath || "");
  const fromExists = await pathExists(fromPath);
  const toExists = await pathExists(toPath);
  const status = classifyReconcileStatus({ expected, fromExists, toExists });
  const check = {
    itemId: action.itemId || "",
    name: action.name || "",
    proposedName: action.proposedName || "",
    fromPath,
    toPath,
    fromExists,
    toExists,
    status
  };

  return {
    mode: "reconcile",
    expected,
    checkedAt: new Date().toISOString(),
    summary: {
      total: 1,
      verified: status === "verified" ? 1 : 0,
      pending: status === "pending" ? 1 : 0,
      duplicate: status === "duplicate" ? 1 : 0,
      missing: status === "missing" ? 1 : 0
    },
    checks: [check]
  };
}

async function reconcileRenameBatchRecord(record = {}, options = {}) {
  const expected = options.expected === "undone" ? "undone" : "executed";
  const actions = expected === "undone" && Array.isArray(record.undoManifest) ? record.undoManifest : record.actions || [];
  if (!actions.length) {
    throw new Error("Invalid rename execution record");
  }

  const checks = [];
  for (const action of actions) {
    const fromPath = resolve(action.fromPath || "");
    const toPath = resolve(action.toPath || "");
    const fromExists = await pathExists(fromPath);
    const toExists = await pathExists(toPath);
    const status = classifyReconcileStatus({ expected, fromExists, toExists });
    checks.push({
      itemId: action.itemId || "",
      name: action.name || "",
      proposedName: action.proposedName || "",
      fromPath,
      toPath,
      fromExists,
      toExists,
      status
    });
  }

  return {
    mode: "reconcile-batch",
    batch: true,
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

async function checkRenameRequest(request = {}, options = {}) {
  const itemId = String(request.itemId || "").trim();
  const name = String(request.name || "").trim();
  const proposedName = String(request.proposedName || "").trim();
  const rawFromPath = String(request.fromPath || "").trim();
  const rawToPath = String(request.toPath || "").trim();
  const rawDesktopRoot = String(options.desktopRoot || request.desktopRoot || "").trim();

  const base = {
    type: "rename",
    itemId,
    name,
    proposedName,
    fromPath: rawFromPath,
    toPath: rawToPath,
    desktopRoot: rawDesktopRoot,
    status: "blocked",
    reason: ""
  };

  if (!rawFromPath || !rawToPath || !rawDesktopRoot) {
    return { ...base, reason: "PATH_REQUIRED" };
  }

  const fromPath = resolve(rawFromPath);
  const toPath = resolve(rawToPath);
  const desktopRoot = resolve(rawDesktopRoot);
  const action = {
    ...base,
    fromPath,
    toPath,
    desktopRoot,
    parentPath: dirname(fromPath),
    status: "ok",
    reason: ""
  };
  const protectedRoots = (options.protectedRoots || []).map((entry) => resolve(entry));

  if (!isInsideRoot(fromPath, desktopRoot) || !isInsideRoot(toPath, desktopRoot) || dirname(fromPath) !== dirname(toPath)) {
    return { ...action, status: "blocked", reason: "UNSAFE_PATH" };
  }

  if (isInsideAnyRoot(fromPath, protectedRoots) || isInsideAnyRoot(toPath, protectedRoots)) {
    return { ...action, status: "blocked", reason: "PROTECTED_PATH" };
  }

  if (samePath(fromPath, toPath)) {
    return { ...action, status: "blocked", reason: "SAME_NAME" };
  }

  try {
    await stat(fromPath);
  } catch {
    return { ...action, status: "blocked", reason: "SOURCE_MISSING" };
  }

  try {
    await stat(toPath);
    return { ...action, status: "blocked", reason: "TARGET_EXISTS" };
  } catch {
    return action;
  }
}

function createUndoAction(action = {}) {
  return {
    type: "rename",
    itemId: action.itemId || "",
    name: action.proposedName || action.name || "",
    proposedName: action.name || "",
    fromPath: action.toPath || "",
    toPath: action.fromPath || "",
    desktopRoot: action.desktopRoot || "",
    parentPath: action.parentPath || dirname(action.fromPath || "")
  };
}

function fingerprintAction(action = {}) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        type: "rename",
        itemId: action.itemId || "",
        fromPath: resolve(action.fromPath || ""),
        toPath: resolve(action.toPath || ""),
        desktopRoot: resolve(action.desktopRoot || ""),
        status: action.status || "",
        reason: action.reason || ""
      })
    )
    .digest("hex");
}

function fingerprintBatch(actions = []) {
  return createHash("sha256")
    .update(
      JSON.stringify(
        actions.map((action) => ({
          type: "rename",
          itemId: action.itemId || "",
          fromPath: resolve(action.fromPath || ""),
          toPath: resolve(action.toPath || ""),
          desktopRoot: resolve(action.desktopRoot || ""),
          status: action.status || "",
          reason: action.reason || ""
        }))
      )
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

function classifyReconcileStatus({ expected, fromExists, toExists }) {
  if (expected === "undone") {
    if (!fromExists && toExists) return "verified";
    if (fromExists && !toExists) return "pending";
    if (fromExists && toExists) return "duplicate";
    return "missing";
  }

  if (!fromExists && toExists) return "verified";
  if (fromExists && !toExists) return "pending";
  if (fromExists && toExists) return "duplicate";
  return "missing";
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
