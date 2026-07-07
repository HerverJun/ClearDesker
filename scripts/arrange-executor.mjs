import { createHash } from "node:crypto";
import { access, mkdir, rename, stat } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";

export const EXECUTE_CONFIRMATION = "EXECUTE_CLEAR_DESKER_MOVE";
export const UNDO_CONFIRMATION = "UNDO_CLEAR_DESKER_MOVE";

export async function dryRunArrangePlan(plan, options = {}) {
  if (!plan || !Array.isArray(plan.actions)) {
    throw new Error("Invalid arrange plan");
  }

  const rawDesktopRoot = options.desktopRoot || plan.desktopRoot;
  const rawTargetRoot = options.targetRoot || plan.targetRoot;
  if (!rawDesktopRoot || !rawTargetRoot) {
    throw new Error("Arrange plan is missing desktopRoot or targetRoot");
  }
  const desktopRoot = resolve(rawDesktopRoot);
  const targetRoot = resolve(rawTargetRoot);
  const protectedRoots = (options.protectedRoots || []).map((entry) => resolve(entry));

  const readyActions = plan.actions.filter((action) => action.status === "ready");
  const checks = [];

  for (const action of readyActions) {
    checks.push(await checkAction(action, { desktopRoot, targetRoot, protectedRoots }));
  }

  const executable = checks.filter((check) => check.status === "ok");
  const blocked = checks.filter((check) => check.status !== "ok");

  const result = {
    mode: "dry-run",
    generatedAt: new Date().toISOString(),
    desktopRoot,
    targetRoot,
    summary: {
      totalReady: readyActions.length,
      executable: executable.length,
      blocked: blocked.length,
      missingSources: blocked.filter((check) => check.reason === "SOURCE_MISSING").length,
      targetConflicts: blocked.filter((check) => check.reason === "TARGET_EXISTS").length,
      backupConflicts: blocked.filter((check) => check.reason === "BACKUP_EXISTS").length,
      unsafePaths: blocked.filter((check) => check.reason === "UNSAFE_PATH").length,
      protectedPaths: blocked.filter((check) => check.reason === "PROTECTED_PATH").length
    },
    checks,
    changes: executable.map(createChangeFromCheck),
    undoManifest: executable.map(createUndoFromCheck)
  };

  result.planToken = fingerprintChanges(result.changes);
  result.undoToken = fingerprintChanges(result.undoManifest);
  return result;
}

export async function executeArrangePlan(plan, options = {}) {
  const preflight = await dryRunArrangePlan(plan, options);
  if (options.confirmation !== EXECUTE_CONFIRMATION) {
    const error = new Error("Execution confirmation phrase is required");
    error.code = "EXECUTION_CONFIRMATION_REQUIRED";
    throw error;
  }
  if (!options.planToken || options.planToken !== preflight.planToken) {
    const error = new Error("Execution token does not match current preflight");
    error.code = "EXECUTION_TOKEN_MISMATCH";
    throw error;
  }
  if (preflight.summary.blocked > 0) {
    const error = new Error("Execution blocked by preflight failures");
    error.code = "EXECUTION_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    throw error;
  }

  const applied = [];
  try {
    for (const change of preflight.changes) {
      applied.push(await applyExecutionChange(change));
    }
  } catch (error) {
    await rollbackApplied(applied);
    const wrapped = new Error(error instanceof Error ? error.message : "Execution failed");
    wrapped.code = "EXECUTION_FAILED_ROLLED_BACK";
    wrapped.applied = applied;
    throw wrapped;
  }

  return {
    mode: "execute",
    executedAt: new Date().toISOString(),
    summary: {
      moved: applied.length,
      failed: 0
    },
    changes: applied,
    undoManifest: preflight.undoManifest,
    undoToken: preflight.undoToken
  };
}

export async function undoArrangeExecution(record, options = {}) {
  if (!record || !Array.isArray(record.undoManifest)) {
    throw new Error("Invalid execution record");
  }
  if (options.confirmation !== UNDO_CONFIRMATION) {
    const error = new Error("Undo confirmation phrase is required");
    error.code = "UNDO_CONFIRMATION_REQUIRED";
    throw error;
  }
  const undoToken = fingerprintChanges(record.undoManifest);
  if (!options.undoToken || options.undoToken !== undoToken) {
    const error = new Error("Undo token does not match execution record");
    error.code = "UNDO_TOKEN_MISMATCH";
    throw error;
  }

  const applied = [];
  try {
    for (const change of record.undoManifest) {
      applied.push(await applyUndoChange(change));
    }
  } catch (error) {
    await rollbackApplied(applied);
    const wrapped = new Error(error instanceof Error ? error.message : "Undo failed");
    wrapped.code = "UNDO_FAILED_ROLLED_BACK";
    wrapped.applied = applied;
    throw wrapped;
  }

  return {
    mode: "undo",
    undoneAt: new Date().toISOString(),
    summary: {
      restored: applied.length,
      failed: 0
    },
    changes: applied
  };
}

export async function reconcileArrangeRecord(record, options = {}) {
  if (!record || !Array.isArray(record.changes)) {
    throw new Error("Invalid execution record");
  }

  const expected = options.expected === "undone" ? "undone" : "executed";
  const pairs = expected === "undone" && Array.isArray(record.undoManifest) ? record.undoManifest : record.changes;
  const checks = [];

  for (const change of pairs) {
    const fromPath = resolve(change.fromPath || "");
    const toPath = resolve(change.toPath || "");
    const backupPath = change.backupPath ? resolve(change.backupPath) : "";
    const fromExists = await pathExists(fromPath);
    const toExists = await pathExists(toPath);
    const backupExists = backupPath ? await pathExists(backupPath) : false;

    checks.push({
      itemId: change.itemId,
      name: change.name,
      fromPath,
      toPath,
      backupPath: backupPath || undefined,
      fromExists,
      toExists,
      backupExists,
      status: classifyReconcileStatus({ expected, fromExists, toExists, backupExpected: Boolean(backupPath), backupExists })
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

async function checkAction(action, roots) {
  const fromPath = resolve(action.fromPath || "");
  const toPath = resolve(action.toPath || "");
  const conflictStrategy = action.conflictStrategy === "backup" ? "backup" : action.conflictStrategy === "rename" ? "rename" : "skip";
  const backupPath = conflictStrategy === "backup" && action.backupPath ? resolve(action.backupPath) : "";
  const base = {
    actionId: action.id,
    itemId: action.itemId,
    name: action.name,
    fromPath,
    toPath,
    conflictStrategy,
    backupPath: backupPath || undefined,
    originalTargetPath: toPath,
    status: "ok",
    reason: "",
    parentWillBeCreated: false
  };

  if (
    !isInsideRoot(fromPath, roots.desktopRoot) ||
    !isInsideRoot(toPath, roots.targetRoot) ||
    (backupPath && !isInsideRoot(backupPath, roots.targetRoot))
  ) {
    return { ...base, status: "blocked", reason: "UNSAFE_PATH" };
  }
  if (
    isInsideAnyRoot(fromPath, roots.protectedRoots) ||
    isInsideAnyRoot(toPath, roots.protectedRoots) ||
    (backupPath && isInsideAnyRoot(backupPath, roots.protectedRoots))
  ) {
    return { ...base, status: "blocked", reason: "PROTECTED_PATH" };
  }

  try {
    await stat(fromPath);
  } catch {
    return { ...base, status: "blocked", reason: "SOURCE_MISSING" };
  }

  const targetExists = await pathExists(toPath);
  if (targetExists) {
    if (!backupPath) {
      return { ...base, status: "blocked", reason: "TARGET_EXISTS" };
    }
    if (await pathExists(backupPath)) {
      return { ...base, status: "blocked", reason: "BACKUP_EXISTS" };
    }

    let parentWillBeCreated = false;
    try {
      await access(dirname(backupPath));
    } catch {
      parentWillBeCreated = true;
    }

    return { ...base, backupRequired: true, parentWillBeCreated };
  }

  try {
    await access(dirname(toPath));
  } catch {
    return { ...base, parentWillBeCreated: true };
  }

  return base;
}

function createChangeFromCheck(check) {
  const change = {
    type: "move",
    itemId: check.itemId,
    name: check.name,
    fromPath: check.fromPath,
    toPath: check.toPath
  };

  if (check.conflictStrategy === "backup" && check.backupRequired && check.backupPath) {
    change.conflictStrategy = "backup";
    change.backupPath = check.backupPath;
    change.originalTargetPath = check.originalTargetPath;
  } else if (check.conflictStrategy === "rename") {
    change.conflictStrategy = "rename";
  }

  return change;
}

function createUndoFromCheck(check) {
  const undo = {
    itemId: check.itemId,
    name: check.name,
    fromPath: check.toPath,
    toPath: check.fromPath
  };

  if (check.conflictStrategy === "backup" && check.backupRequired && check.backupPath) {
    undo.conflictStrategy = "backup";
    undo.backupPath = check.backupPath;
    undo.originalTargetPath = check.originalTargetPath;
  }

  return undo;
}

async function applyExecutionChange(change) {
  let backupMoved = false;

  try {
    if (change.backupPath) {
      await mkdir(dirname(change.backupPath), { recursive: true });
      await rename(change.toPath, change.backupPath);
      backupMoved = true;
    }

    await mkdir(dirname(change.toPath), { recursive: true });
    await rename(change.fromPath, change.toPath);
    return { ...change, backupMoved };
  } catch (error) {
    if (backupMoved) {
      try {
        await mkdir(dirname(change.toPath), { recursive: true });
        await rename(change.backupPath, change.toPath);
      } catch {
        // Best-effort restoration; caller receives the original execution error.
      }
    }
    throw error;
  }
}

async function applyUndoChange(change) {
  let sourceRestored = false;

  try {
    await mkdir(dirname(change.toPath), { recursive: true });
    await rename(change.fromPath, change.toPath);
    sourceRestored = true;

    if (change.backupPath) {
      const originalTargetPath = change.originalTargetPath || change.fromPath;
      await mkdir(dirname(originalTargetPath), { recursive: true });
      await rename(change.backupPath, originalTargetPath);
    }

    return { ...change, backupRestored: Boolean(change.backupPath) };
  } catch (error) {
    if (sourceRestored) {
      try {
        await mkdir(dirname(change.fromPath), { recursive: true });
        await rename(change.toPath, change.fromPath);
      } catch {
        // Best-effort restoration; caller receives the original undo error.
      }
    }
    throw error;
  }
}

async function pathExists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function classifyReconcileStatus({ expected, fromExists, toExists, backupExpected, backupExists }) {
  if (backupExpected && expected === "executed") {
    if (!fromExists && toExists && backupExists) return "verified";
    if (fromExists && !toExists) return "pending";
    if (fromExists && toExists) return "duplicate";
    return "missing";
  }

  if (backupExpected) {
    if (fromExists && toExists && !backupExists) return "verified";
    if (!fromExists && toExists && backupExists) return "pending";
    if (fromExists && toExists && backupExists) return "duplicate";
    return "missing";
  }

  if (expected === "executed") {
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

function isInsideRoot(value, root) {
  const normalizedRoot = resolve(root);
  const normalizedValue = resolve(value);
  return normalizedValue === normalizedRoot || normalizedValue.startsWith(`${normalizedRoot}${sep}`);
}

function isInsideAnyRoot(value, roots) {
  return roots.some((root) => isInsideRoot(value, root));
}

function fingerprintChanges(changes) {
  return createHash("sha256")
    .update(
      JSON.stringify(
        changes.map((change) => ({
          itemId: change.itemId,
          fromPath: resolve(change.fromPath || ""),
          toPath: resolve(change.toPath || ""),
          conflictStrategy: change.conflictStrategy || "",
          backupPath: change.backupPath ? resolve(change.backupPath) : "",
          originalTargetPath: change.originalTargetPath ? resolve(change.originalTargetPath) : ""
        }))
      )
    )
    .digest("hex");
}

async function rollbackApplied(applied) {
  for (const change of [...applied].reverse()) {
    try {
      if (change.backupRestored && change.backupPath) {
        const originalTargetPath = change.originalTargetPath || change.fromPath;
        if (await pathExists(originalTargetPath)) {
          await mkdir(dirname(change.backupPath), { recursive: true });
          await rename(originalTargetPath, change.backupPath);
        }
      }

      await mkdir(dirname(change.fromPath), { recursive: true });
      if (await pathExists(change.toPath)) {
        await rename(change.toPath, change.fromPath);
      }

      if (change.backupMoved && change.backupPath) {
        const originalTargetPath = change.originalTargetPath || change.toPath;
        await mkdir(dirname(originalTargetPath), { recursive: true });
        await rename(change.backupPath, originalTargetPath);
      }
    } catch {
      // Best-effort rollback; caller receives the original execution error.
    }
  }
}
