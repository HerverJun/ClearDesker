import { createHash } from "node:crypto";
import { readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join, resolve, sep } from "node:path";

const DEFAULT_LIMIT = 250;

export function getDefaultDesktopPath() {
  return resolve(homedir(), "Desktop");
}

export async function scanDesktopDirectory(directory = getDefaultDesktopPath(), options = {}) {
  const limit = Number.isFinite(options.limit) ? options.limit : DEFAULT_LIMIT;
  const source = options.source || "windows-desktop";
  const root = resolve(directory);
  const entries = await readdir(root, { withFileTypes: true });
  const visibleEntries = entries
    .filter((entry) => !shouldSkipDesktopEntry(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name, "zh-CN", { numeric: true }));

  const items = [];
  for (const entry of visibleEntries.slice(0, limit)) {
    const fullPath = join(root, entry.name);
    let fileStat;
    try {
      fileStat = await stat(fullPath);
    } catch {
      continue;
    }

    items.push({
      id: `desktop-${stableId(fullPath)}`,
      name: entry.name,
      kind: getEntryKind(entry, entry.name),
      sizeBytes: fileStat.isDirectory() ? 0 : fileStat.size,
      size: fileStat.isDirectory() ? "文件夹" : formatBytes(fileStat.size),
      modified: formatModified(fileStat.mtime),
      modifiedAt: fileStat.mtime.toISOString(),
      path: fullPath
    });
  }

  return {
    source,
    path: root,
    parentPath: dirname(root),
    scannedAt: new Date().toISOString(),
    total: visibleEntries.length,
    returned: items.length,
    truncated: visibleEntries.length > limit,
    limit,
    items
  };
}

export async function inspectDesktopItemProperties(request = {}) {
  const rawPath = String(request.path || "").trim();
  const rawBasePath = String(request.basePath || "").trim();
  const name = String(request.name || "").trim();

  if (!rawPath || !rawBasePath) {
    return {
      mode: "properties",
      generatedAt: new Date().toISOString(),
      summary: { available: 0, blocked: 1 },
      action: {
        name,
        path: rawPath,
        basePath: rawBasePath,
        status: "blocked",
        reason: "PATH_REQUIRED"
      }
    };
  }

  const targetPath = resolve(rawPath);
  const basePath = resolve(rawBasePath);
  const baseStat = await safeStat(basePath);
  const rootPath = baseStat?.isFile() ? dirname(basePath) : basePath;
  const baseExists = Boolean(baseStat);
  const rootAllowsTarget = samePath(targetPath, rootPath) || isInsideRoot(targetPath, rootPath);

  if (!rootAllowsTarget) {
    return buildBlockedProperties({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "OUTSIDE_DESKTOP_ROOT"
    });
  }

  const targetStat = await safeStat(targetPath);
  if (!targetStat) {
    return buildBlockedProperties({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "TARGET_MISSING"
    });
  }

  const itemName = name || basename(targetPath);
  const kind = targetStat.isDirectory() ? "folder" : getEntryKind({ isDirectory: () => false }, itemName);
  const childCount = targetStat.isDirectory() ? await countVisibleChildren(targetPath) : null;
  return {
    mode: "properties",
    generatedAt: new Date().toISOString(),
    summary: {
      available: 1,
      blocked: 0
    },
    action: {
      name: itemName,
      kind,
      path: targetPath,
      basePath: rootPath,
      parentPath: dirname(targetPath),
      extension: targetStat.isDirectory() ? "" : getExtension(itemName),
      sizeBytes: targetStat.isDirectory() ? 0 : targetStat.size,
      size: targetStat.isDirectory() ? "文件夹" : formatBytes(targetStat.size),
      childCount,
      createdAt: targetStat.birthtime.toISOString(),
      modifiedAt: targetStat.mtime.toISOString(),
      accessedAt: targetStat.atime.toISOString(),
      status: "ok",
      reason: ""
    }
  };
}

export async function inspectDesktopItemPropertiesBatch(requests = []) {
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error("Properties batch requires at least one item");
  }

  const previews = [];
  for (const request of requests) {
    previews.push(await inspectDesktopItemProperties(request));
  }

  const actions = previews.map((preview, index) => ({
    ...(preview.action || {}),
    batchIndex: index
  }));
  const blocked = actions.filter((action) => action.status !== "ok").length;

  return {
    mode: "properties-batch",
    generatedAt: new Date().toISOString(),
    batch: true,
    summary: {
      total: actions.length,
      available: actions.length - blocked,
      blocked
    },
    actions
  };
}

export async function dryRunDesktopDelete(request = {}, options = {}) {
  const action = await checkDesktopDeleteRequest(request, options);
  const blocked = action.status !== "ready";
  const result = {
    mode: "delete-preview-only",
    generatedAt: new Date().toISOString(),
    summary: {
      ready: blocked ? 0 : 1,
      blocked: blocked ? 1 : 0
    },
    action
  };

  if (!blocked) {
    result.deleteToken = fingerprintDesktopDeleteAction(action);
  }

  return result;
}

export function getEntryKind(entry, name) {
  if (entry.isDirectory()) return "folder";
  const lower = name.toLowerCase();
  if (lower.endsWith(".lnk") || lower.endsWith(".url") || lower.endsWith(".appref-ms")) return "shortcut";
  return "file";
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const precision = unitIndex === 0 || value >= 10 ? 0 : 1;
  return `${value.toFixed(precision)} ${units[unitIndex]}`;
}

export function formatModified(value) {
  const modified = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(modified.getTime())) return "";

  const now = new Date();
  const today = startOfDay(now);
  const target = startOfDay(modified);
  const dayDiff = Math.round((today - target) / 86400000);

  if (dayDiff === 0) {
    return new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit" }).format(modified);
  }
  if (dayDiff === 1) return "昨天";
  if (dayDiff > 1 && dayDiff < 7) return `${dayDiff} 天前`;

  return new Intl.DateTimeFormat("zh-CN", { month: "2-digit", day: "2-digit" }).format(modified);
}

function buildBlockedProperties({ name, path, basePath, baseExists, reason }) {
  return {
    mode: "properties",
    generatedAt: new Date().toISOString(),
    summary: { available: 0, blocked: 1 },
    action: {
      name,
      path,
      basePath,
      baseExists,
      status: "blocked",
      reason
    }
  };
}

async function checkDesktopDeleteRequest(request = {}, options = {}) {
  const rawPath = String(request.path || "").trim();
  const rawBasePath = String(request.basePath || "").trim();
  const name = String(request.name || "").trim();

  if (!rawPath || !rawBasePath) {
    return buildBlockedDelete({
      name,
      path: rawPath,
      basePath: rawBasePath,
      reason: "PATH_REQUIRED"
    });
  }

  const targetPath = resolve(rawPath);
  const basePath = resolve(rawBasePath);
  const baseStat = await safeStat(basePath);
  const rootPath = baseStat?.isFile() ? dirname(basePath) : basePath;
  const baseExists = Boolean(baseStat);
  if (!baseExists) {
    return buildBlockedDelete({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "DESKTOP_ROOT_MISSING"
    });
  }

  if (samePath(targetPath, rootPath)) {
    return buildBlockedDelete({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "ROOT_TARGET"
    });
  }

  const rootAllowsTarget = isInsideRoot(targetPath, rootPath);
  if (!rootAllowsTarget) {
    return buildBlockedDelete({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "OUTSIDE_DESKTOP_ROOT"
    });
  }

  const protectedRoots = (options.protectedRoots || []).map((entry) => resolve(entry));
  if (isInsideAnyRoot(targetPath, protectedRoots)) {
    return buildBlockedDelete({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "PROTECTED_PATH"
    });
  }

  const targetStat = await safeStat(targetPath);
  if (!targetStat) {
    return buildBlockedDelete({
      name,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      reason: "TARGET_MISSING"
    });
  }

  const itemName = name || basename(targetPath);
  const kind = targetStat.isDirectory() ? "folder" : getEntryKind({ isDirectory: () => false }, itemName);
  const childCount = targetStat.isDirectory() ? await countVisibleChildren(targetPath) : null;
  return {
    type: "delete",
    name: itemName,
    kind,
    path: targetPath,
    basePath: rootPath,
    parentPath: dirname(targetPath),
    extension: targetStat.isDirectory() ? "" : getExtension(itemName),
    sizeBytes: targetStat.isDirectory() ? 0 : targetStat.size,
    size: targetStat.isDirectory() ? "文件夹" : formatBytes(targetStat.size),
    childCount,
    status: "ready",
    reason: "",
    safety: "dry-run-only"
  };
}

function buildBlockedDelete({ name, path, basePath, baseExists = false, reason }) {
  return {
    type: "delete",
    name,
    path,
    basePath,
    baseExists,
    status: "blocked",
    reason
  };
}

async function safeStat(path) {
  try {
    return await stat(path);
  } catch {
    return null;
  }
}

async function countVisibleChildren(path) {
  try {
    const entries = await readdir(path, { withFileTypes: true });
    return entries.filter((entry) => !shouldSkipDesktopEntry(entry.name)).length;
  } catch {
    return null;
  }
}

function getExtension(name) {
  const normalized = String(name || "").trim();
  const lastDot = normalized.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === normalized.length - 1) return "";
  return normalized.slice(lastDot + 1).toLowerCase();
}

function samePath(left, right) {
  return normalizeCase(left) === normalizeCase(right);
}

function isInsideRoot(child, root) {
  const normalizedChild = normalizeCase(child);
  const normalizedRoot = normalizeCase(root).replace(/[\\/]+$/, "");
  return normalizedChild.startsWith(`${normalizedRoot}${sep}`);
}

function isInsideAnyRoot(value, roots) {
  return roots.some((root) => samePath(value, root) || isInsideRoot(value, root));
}

function fingerprintDesktopDeleteAction(action) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        type: action.type,
        path: action.path,
        basePath: action.basePath,
        kind: action.kind,
        status: action.status,
        reason: action.reason
      })
    )
    .digest("hex");
}

function normalizeCase(path) {
  const normalized = resolve(path);
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}

function shouldSkipDesktopEntry(name) {
  return name === "desktop.ini" || name.startsWith(".");
}

function stableId(value) {
  return createHash("sha1").update(value).digest("hex").slice(0, 16);
}

function startOfDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}
