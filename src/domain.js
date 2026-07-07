export const STORAGE_KEY = "cleardesker.workspace.v1";

export const DESKTOP_BOUNDS = {
  width: 1440,
  height: 860
};

export const DEFAULT_RULES = [
  {
    category: "document",
    label: "文档",
    boxId: "docs",
    extensions: ["doc", "docx", "pdf", "txt", "md", "rtf", "xls", "xlsx", "ppt", "pptx", "csv"]
  },
  {
    category: "visual",
    label: "图片与设计",
    boxId: "visuals",
    extensions: ["png", "jpg", "jpeg", "webp", "gif", "svg", "psd", "fig", "sketch"]
  },
  {
    category: "package",
    label: "安装包与压缩包",
    boxId: "packages",
    extensions: ["zip", "rar", "7z", "tar", "gz", "exe", "msi", "dmg", "pkg", "iso"]
  },
  {
    category: "media",
    label: "媒体素材",
    boxId: "media",
    extensions: ["mp4", "mov", "avi", "mkv", "mp3", "wav", "flac", "aac"]
  },
  {
    category: "shortcut",
    label: "快捷入口",
    boxId: "shortcuts",
    extensions: ["lnk", "url", "appref-ms"]
  }
];

export const ARRANGE_FOLDER_NAMES = {
  docs: "文档",
  visuals: "图片与设计",
  packages: "安装包与压缩包",
  media: "媒体素材",
  shortcuts: "快捷入口",
  portal: "文件夹门户"
};

export const CONFLICT_STRATEGIES = ["skip", "rename", "backup"];
export const BOX_VIEW_MODES = ["list", "columns"];
export const BOX_DENSITIES = ["comfortable", "compact"];
export const WORKSPACE_THEMES = ["classic", "graphite", "warm"];
export const WORKSPACE_BOX_APPEARANCES = ["solid", "translucent", "glass"];
export const WORKSPACE_GRID_SIZES = [16, 24, 32, 40];
export const DEFAULT_WORKSPACE_BOX_APPEARANCE = "solid";
export const DEFAULT_WORKSPACE_GRID_SIZE = 24;
export const WORKSPACE_DISPLAY_PROFILES = ["single", "dual-horizontal", "dual-vertical"];
export const DEFAULT_WORKSPACE_DISPLAY_PROFILE = "single";
export const WORKSPACE_VISIBILITY_MODES = ["normal", "hidden", "peek"];
export const DEFAULT_WORKSPACE_VISIBILITY = "normal";
export const DEFAULT_WORKSPACE_AUTOMATION = {
  paused: false,
  reason: "",
  updatedAt: "",
  source: "browser-workbench"
};
export const DEFAULT_WORKSPACE_HOTKEYS = [
  {
    actionId: "hide-workspace",
    label: "快速隐藏",
    keys: "Ctrl+Alt+H",
    visibility: "hidden",
    hostAction: "hotkeys.dispatchVisibility:hidden",
    nativeBinding: "global-hotkeys",
    enabled: true
  },
  {
    actionId: "peek-workspace",
    label: "临时窥视",
    keys: "Ctrl+Alt+P",
    visibility: "peek",
    hostAction: "hotkeys.dispatchVisibility:peek",
    nativeBinding: "global-hotkeys",
    enabled: true
  },
  {
    actionId: "show-workspace",
    label: "恢复显示",
    keys: "Ctrl+Alt+R",
    visibility: "normal",
    hostAction: "hotkeys.dispatchVisibility:normal",
    nativeBinding: "global-hotkeys",
    enabled: true
  }
];
export const RULE_SUGGESTION_WEIGHT_MODES = ["loose", "balanced", "strict"];
export const DEFAULT_RULE_SUGGESTION_WEIGHT_MODE = "balanced";
export const PORTAL_SORT_KEYS = ["natural", "name", "kind", "modified", "size"];
export const PORTAL_SORT_DIRECTIONS = ["asc", "desc"];
export const DEFAULT_PORTAL_SORT = { key: "natural", direction: "asc" };

const WORKSPACE_DISPLAY_BOUNDS = {
  single: DESKTOP_BOUNDS,
  "dual-horizontal": { width: DESKTOP_BOUNDS.width * 2, height: DESKTOP_BOUNDS.height },
  "dual-vertical": { width: DESKTOP_BOUNDS.width, height: DESKTOP_BOUNDS.height * 2 }
};
const WORKSPACE_RESERVED_HOTKEYS = [
  { id: "escape-restore", label: "Escape 恢复/关闭菜单", keys: "Escape" },
  { id: "undo", label: "撤销", keys: "Ctrl+Z" },
  { id: "undo-meta", label: "撤销", keys: "Meta+Z" },
  { id: "select-all", label: "选择当前盒子", keys: "Ctrl+A" },
  { id: "select-all-meta", label: "选择当前盒子", keys: "Meta+A" },
  { id: "move-left", label: "键盘移动所选项目", keys: "Alt+ArrowLeft" },
  { id: "move-right", label: "键盘移动所选项目", keys: "Alt+ArrowRight" },
  { id: "move-up", label: "键盘移动所选项目", keys: "Alt+ArrowUp" },
  { id: "move-down", label: "键盘移动所选项目", keys: "Alt+ArrowDown" }
];

const MAX_CUSTOM_RULES = 24;
const MAX_WORKSPACE_SNAPSHOT_DIAGNOSTICS = 8;
const MAX_WORKSPACE_SNAPSHOT_BOX_MAPPING_RULES = 24;
const MAX_PORTAL_HISTORY = 8;
const MAX_PORTAL_FAVORITES = 8;
const MAX_PORTAL_OBSERVATION_HISTORY = 12;
const DEFAULT_PORTAL_PATH = "C:/Users/HerverJun/Desktop/Projects";
const DAY_MS = 24 * 60 * 60 * 1000;
const RULE_SUGGESTION_WEIGHT_PRESETS = {
  loose: {
    label: "宽松",
    minScore: 1,
    minWouldMove: 1,
    note: "显示所有能调整桌面项目的扫描建议。"
  },
  balanced: {
    label: "标准",
    minScore: 3,
    minWouldMove: 1,
    note: "保留有明确命中和移动收益的扫描建议。"
  },
  strict: {
    label: "严格",
    minScore: 6,
    minWouldMove: 2,
    note: "只显示批量收益更高的扫描建议。"
  }
};
const WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION = "2026-07-07";
const WORKSPACE_SNAPSHOT_BENCHMARK_SOURCES = [
  {
    id: "coodesker",
    product: "Coodesker",
    type: "commercial",
    source: "official",
    url: "https://www.coodesker.com/",
    note: "桌面 boxes、规则整理、文件夹门户、布局备份和主题是核心对标项。"
  },
  {
    id: "fences",
    product: "Stardock Fences",
    type: "commercial",
    source: "official",
    url: "https://www.stardock.com/products/fences/",
    note: "桌面分组、文件夹门户、规则、快照/布局记忆和快速隐藏是成熟商业基线。"
  },
  {
    id: "nimi-places",
    product: "Nimi Places",
    type: "commercial",
    source: "official",
    url: "https://mynimi.net/Projects/Nimi-Places/",
    note: "容器、模板、规则和视觉呈现适合作为轻量桌面整理参考。"
  },
  {
    id: "portals",
    product: "Portals",
    type: "open-source",
    source: "official/GitHub",
    url: "https://github.com/portals-app/portals",
    note: "开源文件夹门户、布局和自定义能力适合作为原生实现参考。"
  },
  {
    id: "desktop-frames-plus",
    product: "Desktop Frames Plus",
    type: "open-source",
    source: "GitHub",
    url: "https://github.com/rocksdanister/desktop-frames-plus",
    note: "开源桌面 frames、规则和文件夹面板适合作为 Windows 桌面层参考。"
  },
  {
    id: "palisades",
    product: "Palisades",
    type: "open-source",
    source: "GitHub",
    url: "https://github.com/Codeusa/Palisades",
    note: "开源 Fences 风格桌面分组实现，可作为轻量框架参考。"
  }
];
const WORKSPACE_SNAPSHOT_BENCHMARK_CAPABILITIES = [
  {
    id: "desktop-boxes",
    label: "桌面盒子",
    status: "ready",
    competitors: ["coodesker", "fences", "nimi-places", "palisades"],
    detail: "ClearDesker 已覆盖盒子拖拽、缩放、吸附、折叠、固定和多密度列表。"
  },
  {
    id: "rule-automation",
    label: "规则自动整理",
    status: "ready",
    competitors: ["coodesker", "fences", "desktop-frames-plus"],
    detail: "已支持扩展名、关键词、通配符、路径和时间条件，并带规则审计。"
  },
  {
    id: "folder-portals",
    label: "文件夹门户",
    status: "ready",
    competitors: ["coodesker", "fences", "portals", "desktop-frames-plus"],
    detail: "已支持门户浏览、排序、收藏、快捷入口、命令观测和刷新。"
  },
  {
    id: "layout-snapshots",
    label: "布局备份/快照",
    status: "ahead",
    competitors: ["coodesker", "fences", "portals"],
    detail: "已覆盖 JSON 导入导出、风险预览、恢复演练、版本对比、按盒恢复和收敛复盘。"
  },
  {
    id: "theme-customization",
    label: "主题与外观",
    status: "ready",
    competitors: ["coodesker", "fences", "nimi-places", "portals"],
    detail: "已支持主题、盒子外观、网格尺寸、列表密度和显示布局切换。"
  },
  {
    id: "display-adaptation",
    label: "多屏/显示画像",
    status: "ahead",
    competitors: ["fences", "portals"],
    detail: "已记录浏览器屏幕画像、显示布局迁移、屏幕差异诊断和多屏权限状态。"
  },
  {
    id: "cross-device-import",
    label: "跨设备快照迁移",
    status: "ahead",
    competitors: ["coodesker", "fences", "portals"],
    detail: "已支持远端盒子映射、映射规则学习、预检、冲突清理和报告导出。"
  },
  {
    id: "snapshot-stability",
    label: "快照稳定性指标",
    status: "ahead",
    competitors: ["coodesker", "fences", "portals"],
    detail: "已支持可导出的稳定性评分、阈值验证、长期成熟度、版本漂移和回滚路径摘要。"
  },
  {
    id: "quick-hide-peek",
    label: "桌面快速隐藏/窥视",
    status: "ready",
    competitors: ["coodesker", "fences"],
    detail: "已支持浏览器工作台内一键隐藏、临时窥视、Esc 恢复和工作区撤销；原生全局热键归入 native-shell 缺口。"
  },
  {
    id: "native-shell",
    label: "原生桌面层",
    status: "gap",
    competitors: ["coodesker", "fences", "portals", "desktop-frames-plus", "palisades"],
    detail: "当前仍是浏览器原型，后续需要 Electron/Tauri 或 Windows 原生宿主承载桌面层、全局热键和常驻生命周期。"
  }
];
const SAFE_RULE_DELETE_REPAIR_CODES = new Set([
  "RULE_TARGET_MISSING",
  "RULE_EMPTY",
  "RULE_DUPLICATE_CONDITIONS",
  "RULE_DEFAULT_DUPLICATE"
]);
const SCAN_KEYWORD_RULE_SUGGESTIONS = [
  {
    id: "scan-invoice-docs",
    label: "发票文档",
    boxId: "docs",
    matchMode: "any",
    keywords: ["发票", "invoice", "receipt", "收据", "报销"]
  },
  {
    id: "scan-screenshot-visuals",
    label: "截图素材",
    boxId: "visuals",
    matchMode: "any",
    keywords: ["截图", "截屏", "screenshot"]
  },
  {
    id: "scan-recording-media",
    label: "录屏与演示",
    boxId: "media",
    matchMode: "any",
    keywords: ["录屏", "演示", "recording", "demo", "video"]
  },
  {
    id: "scan-installer-packages",
    label: "安装文件",
    boxId: "packages",
    matchMode: "any",
    keywords: ["安装", "installer", "setup", "driver"]
  },
  {
    id: "scan-design-assets",
    label: "设计素材",
    boxId: "visuals",
    matchMode: "any",
    keywords: ["设计", "素材", "asset", "mockup", "design"]
  }
];
const SCAN_EXTENSION_RULE_SUGGESTIONS = [
  {
    id: "scan-doc-extensions",
    label: "补充文档扩展",
    boxId: "docs",
    extensions: ["log", "json", "yaml", "yml", "xml", "sql", "drawio", "pages", "numbers", "key"]
  },
  {
    id: "scan-visual-extensions",
    label: "补充图片扩展",
    boxId: "visuals",
    extensions: ["heic", "heif", "avif", "ai", "indd", "xd"]
  },
  {
    id: "scan-package-extensions",
    label: "补充安装包扩展",
    boxId: "packages",
    extensions: ["apk", "deb", "rpm", "appx", "msix"]
  },
  {
    id: "scan-media-extensions",
    label: "补充媒体扩展",
    boxId: "media",
    extensions: ["webm", "m4a", "m4v", "ogg", "opus"]
  },
  {
    id: "scan-shortcut-extensions",
    label: "补充快捷入口扩展",
    boxId: "shortcuts",
    extensions: ["desktop", "website", "webloc"]
  }
];

export const DEFAULT_BOXES = [
  {
    id: "inbox",
    title: "收件箱",
    tone: "neutral",
    x: 24,
    y: 24,
    width: 332,
    height: 284,
    collapsed: false,
    pinned: true
  },
  {
    id: "docs",
    title: "工作文档",
    tone: "green",
    x: 380,
    y: 24,
    width: 350,
    height: 284,
    collapsed: false,
    pinned: false
  },
  {
    id: "visuals",
    title: "图片与设计",
    tone: "blue",
    x: 754,
    y: 24,
    width: 320,
    height: 284,
    collapsed: false,
    pinned: false
  },
  {
    id: "packages",
    title: "安装包与压缩包",
    tone: "amber",
    x: 1098,
    y: 24,
    width: 318,
    height: 284,
    collapsed: false,
    pinned: false
  },
  {
    id: "media",
    title: "媒体素材",
    tone: "rose",
    x: 24,
    y: 334,
    width: 332,
    height: 250,
    collapsed: false,
    pinned: false
  },
  {
    id: "shortcuts",
    title: "快捷入口",
    tone: "violet",
    x: 380,
    y: 334,
    width: 350,
    height: 250,
    collapsed: false,
    pinned: false
  },
  {
    id: "portal",
    title: "文件夹门户",
    tone: "cyan",
    x: 754,
    y: 334,
    width: 662,
    height: 250,
    collapsed: false,
    pinned: false,
    portal: true
  }
];

export const DEFAULT_ITEMS = [
  {
    id: "item-brief",
    name: "临时待办.todo",
    kind: "file",
    size: "18 KB",
    modified: "09:12",
    boxId: "inbox"
  },
  {
    id: "item-budget",
    name: "桌面整理需求清单.xlsx",
    kind: "file",
    size: "42 KB",
    modified: "10:20",
    boxId: "inbox"
  },
  {
    id: "item-screen",
    name: "桌面截图_待归档.png",
    kind: "file",
    size: "1.6 MB",
    modified: "10:44",
    boxId: "inbox"
  },
  {
    id: "item-installer",
    name: "工具安装包_v2.1.exe",
    kind: "file",
    size: "37 MB",
    modified: "昨天",
    boxId: "inbox"
  },
  {
    id: "item-archive",
    name: "素材备份.zip",
    kind: "file",
    size: "128 MB",
    modified: "周二",
    boxId: "inbox"
  },
  {
    id: "item-video",
    name: "产品演示.mov",
    kind: "file",
    size: "84 MB",
    modified: "周三",
    boxId: "inbox"
  },
  {
    id: "item-doc",
    name: "下一阶段计划.pdf",
    kind: "file",
    size: "620 KB",
    modified: "07-02",
    boxId: "docs"
  },
  {
    id: "item-fig",
    name: "主界面草图.fig",
    kind: "file",
    size: "3.1 MB",
    modified: "07-01",
    boxId: "visuals"
  },
  {
    id: "item-browser",
    name: "设计资料.url",
    kind: "shortcut",
    size: "1 KB",
    modified: "06-30",
    boxId: "shortcuts"
  },
  {
    id: "item-projects",
    name: "项目资料",
    kind: "folder",
    size: "12 项",
    modified: "06-28",
    boxId: "portal"
  }
];

export const DEFAULT_PORTAL_ITEMS = [
  { id: "portal-roadmap", name: "Roadmap.md", kind: "file", size: "12 KB", modified: "今天" },
  { id: "portal-research", name: "Coodesker Research", kind: "folder", size: "8 项", modified: "昨天" },
  { id: "portal-assets", name: "UI Assets", kind: "folder", size: "24 项", modified: "周一" },
  { id: "portal-notes", name: "Review Notes.txt", kind: "file", size: "7 KB", modified: "06-29" }
];

export function getExtension(name) {
  const normalized = String(name || "").trim();
  const lastDot = normalized.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === normalized.length - 1) return "";
  return normalized.slice(lastDot + 1).toLowerCase();
}

export function buildPortalBreadcrumbs(path) {
  const normalized = String(path || "").trim().replaceAll("\\", "/").replace(/\/+$/, "");
  if (!normalized) return [];

  const driveMatch = normalized.match(/^([A-Za-z]:)(?:\/(.*))?$/);
  if (driveMatch) {
    const root = `${driveMatch[1]}/`;
    const crumbs = [{ label: driveMatch[1], path: root }];
    const parts = (driveMatch[2] || "").split("/").filter(Boolean);
    let current = root.replace(/\/$/, "");
    for (const part of parts) {
      current = `${current}/${part}`;
      crumbs.push({ label: part, path: current });
    }
    return crumbs;
  }

  if (normalized.startsWith("/")) {
    const parts = normalized.slice(1).split("/").filter(Boolean);
    const crumbs = [{ label: "/", path: "/" }];
    let current = "";
    for (const part of parts) {
      current = `${current}/${part}`;
      crumbs.push({ label: part, path: current });
    }
    return crumbs;
  }

  const parts = normalized.split("/").filter(Boolean);
  let current = "";
  return parts.map((part) => {
    current = current ? `${current}/${part}` : part;
    return { label: part, path: current };
  });
}

export function getPortalPathLabel(path) {
  const normalized = String(path || "").trim().replaceAll("\\", "/").replace(/\/+$/, "");
  if (!normalized) return "";
  if (normalized === "/") return "/";
  const parts = normalized.split("/").filter(Boolean);
  return parts.at(-1) || normalized;
}

export function getPortalQuickAccess(state) {
  const favorites = normalizePortalPathEntries(state?.portalFavorites, MAX_PORTAL_FAVORITES);
  const favoriteKeys = new Set(favorites.map((entry) => portalPathKey(entry.path)));
  const history = normalizePortalPathEntries(state?.portalHistory, MAX_PORTAL_HISTORY).filter(
    (entry) => !favoriteKeys.has(portalPathKey(entry.path))
  );

  return { favorites, history };
}

export function isPortalFavorite(state, path = state?.portalPath) {
  const key = portalPathKey(path);
  if (!key) return false;
  return normalizePortalPathEntries(state?.portalFavorites, MAX_PORTAL_FAVORITES).some(
    (entry) => portalPathKey(entry.path) === key
  );
}

export function togglePortalFavorite(state, path = state?.portalPath) {
  const entry = normalizePortalPathEntry(path);
  if (!entry) return state;

  const next = cloneState(state);
  const targetKey = portalPathKey(entry.path);
  const favorites = normalizePortalPathEntries(next.portalFavorites, MAX_PORTAL_FAVORITES);
  const existingIndex = favorites.findIndex((favorite) => portalPathKey(favorite.path) === targetKey);

  if (existingIndex >= 0) {
    next.portalFavorites = favorites.filter((_, index) => index !== existingIndex);
    return record(next, `取消常用目录：${entry.label}`);
  }

  next.portalFavorites = [entry, ...favorites].slice(0, MAX_PORTAL_FAVORITES);
  return record(next, `收藏常用目录：${entry.label}`);
}

export function removePortalQuickAccessEntry(state, path, list = "history") {
  const entry = normalizePortalPathEntry(path);
  if (!entry) return state;

  const key = portalPathKey(entry.path);
  const next = cloneState(state);
  if (list === "favorites") {
    const favorites = normalizePortalPathEntries(next.portalFavorites, MAX_PORTAL_FAVORITES);
    if (!favorites.some((favorite) => portalPathKey(favorite.path) === key)) return state;
    next.portalFavorites = favorites.filter((favorite) => portalPathKey(favorite.path) !== key);
    return record(next, `移除常用目录：${entry.label}`);
  }

  const history = normalizePortalPathEntries(next.portalHistory, MAX_PORTAL_HISTORY);
  if (!history.some((item) => portalPathKey(item.path) === key)) return state;
  next.portalHistory = history.filter((item) => portalPathKey(item.path) !== key);
  return record(next, `移除最近目录：${entry.label}`);
}

export function movePortalFavorite(state, path, direction = "up") {
  const entry = normalizePortalPathEntry(path);
  if (!entry) return state;

  const key = portalPathKey(entry.path);
  const favorites = normalizePortalPathEntries(state.portalFavorites, MAX_PORTAL_FAVORITES);
  const index = favorites.findIndex((favorite) => portalPathKey(favorite.path) === key);
  if (index < 0) return state;

  const step = direction === "down" ? 1 : -1;
  const targetIndex = index + step;
  if (targetIndex < 0 || targetIndex >= favorites.length) return state;

  const next = cloneState(state);
  const reordered = [...favorites];
  const [favorite] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, favorite);
  next.portalFavorites = reordered;
  return record(next, `调整常用目录顺序：${favorite.label}`);
}

export function classifyItem(item, rules = DEFAULT_RULES) {
  if (!item) return "portal";

  const extension = getExtension(item.name);
  const rule = rules.find((entry) => matchesClassificationRule(item, extension, entry));
  if (!rule && item.kind === "folder") return "portal";
  if (!rule && item.kind === "shortcut") return "shortcuts";
  return rule ? rule.boxId : "inbox";
}

export function buildDefaultState(now = new Date()) {
  return {
    version: 1,
    updatedAt: now.toISOString(),
    boxes: DEFAULT_BOXES.map((box) => normalizeBox(box)),
    items: DEFAULT_ITEMS.map((item) => ({ ...item })),
    portalPath: DEFAULT_PORTAL_PATH,
    portalItems: DEFAULT_PORTAL_ITEMS.map((item) => ({ ...item })),
    portalSort: { ...DEFAULT_PORTAL_SORT },
    portalFavorites: [],
    portalHistory: [{ label: getPortalPathLabel(DEFAULT_PORTAL_PATH), path: DEFAULT_PORTAL_PATH }],
    selectedPortalItemIds: [],
    lastDesktopScan: null,
    lastDesktopProperties: null,
    lastDesktopPathCopyResult: null,
    lastDesktopDeletePreview: null,
    lastDesktopDeleteResult: null,
    lastDesktopDeleteUndoResult: null,
    lastDesktopDeleteReconcileResult: null,
    lastPortalScan: null,
    lastPortalPathCopyResult: null,
    lastPortalOpenPreview: null,
    lastPortalOpenResult: null,
    lastPortalOpenReconcileResult: null,
    lastPortalOpenDiagnosticResult: null,
    lastPortalOpenObservationResult: null,
    portalOpenObservationStats: normalizePortalOpenObservationStats(),
    portalOpenObservationHistory: [],
    lastPortalOpenObservationExport: null,
    portalOpenHistory: [],
    lastPortalOpenHistoryExport: null,
    lastRenamePreview: null,
    lastRenameResult: null,
    lastRenameUndoResult: null,
    lastRenameReconcileResult: null,
    lastArrangePlan: null,
    conflictStrategy: "skip",
    theme: "classic",
    boxAppearance: DEFAULT_WORKSPACE_BOX_APPEARANCE,
    gridSize: DEFAULT_WORKSPACE_GRID_SIZE,
    displayProfile: DEFAULT_WORKSPACE_DISPLAY_PROFILE,
    workspaceVisibility: DEFAULT_WORKSPACE_VISIBILITY,
    workspaceAutomation: normalizeWorkspaceAutomationState(),
    workspaceHotkeys: normalizeWorkspaceHotkeyBindings(),
    lastDisplayMigration: null,
    screenProfile: null,
    screenProfileAnalysis: null,
    lastScreenProfileDiagnosticExport: null,
    nativeBridgeStatus: null,
    nativeShellContract: null,
    nativeResourceBaseline: null,
    nativeHostSmokeReport: null,
    customRules: [],
    ignoredRuleSuggestionIds: [],
    pinnedRuleSuggestionIds: [],
    ruleSuggestionWeightMode: DEFAULT_RULE_SUGGESTION_WEIGHT_MODE,
    workspaceSnapshots: [],
    workspaceSnapshotDiagnostics: [],
    workspaceSnapshotBoxMappingRules: [],
    workspaceUndoStack: [],
    selectedIds: [],
    filter: "",
    auditTrail: [
      {
        at: now.toISOString(),
        message: "初始化桌面整理工作区"
      }
    ]
  };
}

export function hydrateState(value) {
  if (!value || typeof value !== "object") return buildDefaultState();
  const fallback = buildDefaultState();
  const knownBoxIds = new Set(fallback.boxes.map((box) => box.id));
  const displayProfile = normalizeWorkspaceDisplayProfile(value.displayProfile);
  const displayBounds = getWorkspaceDisplayBounds(displayProfile);
  const portalSort = normalizePortalSort(value.portalSort);
  const portalItems = sortPortalItems(Array.isArray(value.portalItems) ? value.portalItems : fallback.portalItems, portalSort);
  const portalItemIds = new Set(portalItems.map((item) => item.id));
  const screenProfile = normalizeWorkspaceScreenProfile(value.screenProfile);

  return {
    ...fallback,
    ...value,
    boxes: fallback.boxes.map((box) => clampBox({ ...box, ...(value.boxes || []).find((entry) => entry.id === box.id) }, displayBounds)),
    items: Array.isArray(value.items)
      ? value.items.map((item) => ({
          ...item,
          boxId: knownBoxIds.has(item.boxId) ? item.boxId : "inbox"
        }))
      : fallback.items,
    portalItems,
    portalSort,
    portalFavorites: Array.isArray(value.portalFavorites)
      ? normalizePortalPathEntries(value.portalFavorites, MAX_PORTAL_FAVORITES)
      : fallback.portalFavorites,
    portalHistory: Array.isArray(value.portalHistory)
      ? normalizePortalPathEntries(value.portalHistory, MAX_PORTAL_HISTORY)
      : fallback.portalHistory,
    selectedPortalItemIds: Array.isArray(value.selectedPortalItemIds)
      ? value.selectedPortalItemIds.filter((id) => portalItemIds.has(id))
      : [],
    lastDesktopScan: value.lastDesktopScan && typeof value.lastDesktopScan === "object" ? value.lastDesktopScan : null,
    lastDesktopProperties:
      value.lastDesktopProperties && typeof value.lastDesktopProperties === "object" ? value.lastDesktopProperties : null,
    lastDesktopPathCopyResult:
      value.lastDesktopPathCopyResult && typeof value.lastDesktopPathCopyResult === "object"
        ? value.lastDesktopPathCopyResult
        : null,
    lastDesktopDeletePreview:
      value.lastDesktopDeletePreview && typeof value.lastDesktopDeletePreview === "object"
        ? value.lastDesktopDeletePreview
        : null,
    lastDesktopDeleteResult:
      value.lastDesktopDeleteResult && typeof value.lastDesktopDeleteResult === "object"
        ? value.lastDesktopDeleteResult
        : null,
    lastDesktopDeleteUndoResult:
      value.lastDesktopDeleteUndoResult && typeof value.lastDesktopDeleteUndoResult === "object"
        ? value.lastDesktopDeleteUndoResult
        : null,
    lastDesktopDeleteReconcileResult:
      value.lastDesktopDeleteReconcileResult && typeof value.lastDesktopDeleteReconcileResult === "object"
        ? value.lastDesktopDeleteReconcileResult
        : null,
    lastPortalScan: value.lastPortalScan && typeof value.lastPortalScan === "object" ? value.lastPortalScan : null,
    lastPortalPathCopyResult:
      value.lastPortalPathCopyResult && typeof value.lastPortalPathCopyResult === "object"
        ? value.lastPortalPathCopyResult
        : null,
    lastPortalOpenPreview:
      value.lastPortalOpenPreview && typeof value.lastPortalOpenPreview === "object" ? value.lastPortalOpenPreview : null,
    lastPortalOpenResult:
      value.lastPortalOpenResult && typeof value.lastPortalOpenResult === "object" ? value.lastPortalOpenResult : null,
    lastPortalOpenReconcileResult:
      value.lastPortalOpenReconcileResult && typeof value.lastPortalOpenReconcileResult === "object"
        ? value.lastPortalOpenReconcileResult
        : null,
    lastPortalOpenDiagnosticResult:
      value.lastPortalOpenDiagnosticResult && typeof value.lastPortalOpenDiagnosticResult === "object"
        ? value.lastPortalOpenDiagnosticResult
        : null,
    lastPortalOpenObservationResult:
      value.lastPortalOpenObservationResult && typeof value.lastPortalOpenObservationResult === "object"
        ? value.lastPortalOpenObservationResult
        : null,
    portalOpenObservationStats: normalizePortalOpenObservationStats(value.portalOpenObservationStats),
    portalOpenObservationHistory: normalizePortalOpenObservationHistory(value.portalOpenObservationHistory),
    lastPortalOpenObservationExport:
      value.lastPortalOpenObservationExport && typeof value.lastPortalOpenObservationExport === "object"
        ? value.lastPortalOpenObservationExport
        : null,
    portalOpenHistory: Array.isArray(value.portalOpenHistory)
      ? value.portalOpenHistory.filter((entry) => entry && typeof entry === "object").slice(0, 8)
      : fallback.portalOpenHistory,
    lastPortalOpenHistoryExport:
      value.lastPortalOpenHistoryExport && typeof value.lastPortalOpenHistoryExport === "object"
        ? value.lastPortalOpenHistoryExport
        : null,
    lastRenamePreview:
      value.lastRenamePreview && typeof value.lastRenamePreview === "object" ? value.lastRenamePreview : null,
    lastRenameResult:
      value.lastRenameResult && typeof value.lastRenameResult === "object" ? value.lastRenameResult : null,
    lastRenameUndoResult:
      value.lastRenameUndoResult && typeof value.lastRenameUndoResult === "object" ? value.lastRenameUndoResult : null,
    lastRenameReconcileResult:
      value.lastRenameReconcileResult && typeof value.lastRenameReconcileResult === "object"
        ? value.lastRenameReconcileResult
        : null,
    lastArrangePlan: value.lastArrangePlan && typeof value.lastArrangePlan === "object" ? value.lastArrangePlan : null,
    conflictStrategy: normalizeConflictStrategy(value.conflictStrategy),
    theme: normalizeWorkspaceTheme(value.theme),
    boxAppearance: normalizeWorkspaceBoxAppearance(value.boxAppearance),
    gridSize: normalizeWorkspaceGridSize(value.gridSize),
    displayProfile,
    lastDisplayMigration: normalizeWorkspaceDisplayMigration(value.lastDisplayMigration),
    workspaceVisibility: normalizeWorkspaceVisibility(value.workspaceVisibility),
    workspaceAutomation: normalizeWorkspaceAutomationState(value.workspaceAutomation),
    workspaceHotkeys: normalizeWorkspaceHotkeyBindings(value.workspaceHotkeys),
    screenProfile,
    screenProfileAnalysis: screenProfile ? getWorkspaceScreenProfileAnalysis({ ...fallback, ...value, displayProfile, screenProfile }, screenProfile) : null,
    lastScreenProfileDiagnosticExport:
      value.lastScreenProfileDiagnosticExport && typeof value.lastScreenProfileDiagnosticExport === "object"
        ? value.lastScreenProfileDiagnosticExport
        : null,
    nativeBridgeStatus: normalizeNativeBridgeStatus(value.nativeBridgeStatus),
    nativeShellContract: normalizeNativeShellContract(value.nativeShellContract),
    nativeResourceBaseline: normalizeNativeResourceBaseline(value.nativeResourceBaseline),
    nativeHostSmokeReport: normalizeNativeHostSmokeReport(value.nativeHostSmokeReport),
    customRules: Array.isArray(value.customRules)
      ? value.customRules.map((rule) => normalizeCustomRule(rule, knownBoxIds)).filter(Boolean).slice(0, MAX_CUSTOM_RULES)
      : [],
    ignoredRuleSuggestionIds: normalizeRuleSuggestionIds(value.ignoredRuleSuggestionIds),
    pinnedRuleSuggestionIds: normalizeRuleSuggestionIds(value.pinnedRuleSuggestionIds),
    ruleSuggestionWeightMode: normalizeRuleSuggestionWeightMode(value.ruleSuggestionWeightMode),
    workspaceSnapshots: Array.isArray(value.workspaceSnapshots)
      ? value.workspaceSnapshots.map(normalizeWorkspaceSnapshot).filter(Boolean).slice(0, 8)
      : [],
    workspaceSnapshotDiagnostics: normalizeWorkspaceSnapshotDiagnostics(value.workspaceSnapshotDiagnostics),
    workspaceSnapshotBoxMappingRules: normalizeWorkspaceSnapshotBoxMappingRules(value.workspaceSnapshotBoxMappingRules, knownBoxIds),
    workspaceUndoStack: Array.isArray(value.workspaceUndoStack)
      ? value.workspaceUndoStack.map(normalizeWorkspaceUndoCheckpoint).filter(Boolean).slice(0, 8)
      : [],
    selectedIds: Array.isArray(value.selectedIds) ? value.selectedIds : [],
    filter: typeof value.filter === "string" ? value.filter : ""
  };
}

export function clampBox(box, bounds = DESKTOP_BOUNDS) {
  const width = clamp(Number(box.width) || 300, 240, bounds.width);
  const height = clamp(Number(box.height) || 220, 160, bounds.height);

  return {
    ...box,
    viewMode: normalizeBoxViewMode(box.viewMode),
    density: normalizeBoxDensity(box.density),
    width,
    height,
    x: clamp(Number(box.x) || 0, 0, Math.max(0, bounds.width - width)),
    y: clamp(Number(box.y) || 0, 0, Math.max(0, bounds.height - height))
  };
}

export function snapBoxToGrid(box, bounds = DESKTOP_BOUNDS, gridSize = DEFAULT_WORKSPACE_GRID_SIZE, options = {}) {
  const size = normalizeWorkspaceGridSize(gridSize);
  const clamped = clampBox(box, bounds);
  const snapPosition = options.position !== false;
  const snapSize = options.size !== false;
  const width = snapSize ? snapDimensionToGrid(clamped.width, size, 240, bounds.width) : clamped.width;
  const height = snapSize ? snapDimensionToGrid(clamped.height, size, 160, bounds.height) : clamped.height;

  return clampBox(
    {
      ...clamped,
      width,
      height,
      x: snapPosition ? snapToGrid(clamped.x, size) : clamped.x,
      y: snapPosition ? snapToGrid(clamped.y, size) : clamped.y
    },
    bounds
  );
}

function normalizeBox(box) {
  return {
    ...box,
    viewMode: normalizeBoxViewMode(box.viewMode),
    density: normalizeBoxDensity(box.density)
  };
}

function normalizeBoxViewMode(viewMode) {
  return BOX_VIEW_MODES.includes(String(viewMode || "").toLowerCase()) ? String(viewMode).toLowerCase() : "list";
}

function normalizeBoxDensity(density) {
  const normalized = String(density || "").toLowerCase();
  return BOX_DENSITIES.includes(normalized) ? normalized : "comfortable";
}

function normalizeRuleSuggestionIds(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((entry) => String(entry || "").trim()).filter(Boolean))].slice(0, 32);
}

function normalizeRuleSuggestionWeightMode(value) {
  const normalized = String(value || "").toLowerCase();
  return RULE_SUGGESTION_WEIGHT_MODES.includes(normalized) ? normalized : DEFAULT_RULE_SUGGESTION_WEIGHT_MODE;
}

function normalizePortalSort(sort = DEFAULT_PORTAL_SORT) {
  const key = String(sort?.key || "").toLowerCase();
  const direction = String(sort?.direction || "").toLowerCase();
  return {
    key: PORTAL_SORT_KEYS.includes(key) ? key : DEFAULT_PORTAL_SORT.key,
    direction: PORTAL_SORT_DIRECTIONS.includes(direction) ? direction : DEFAULT_PORTAL_SORT.direction
  };
}

function normalizeWorkspaceTheme(theme) {
  const normalized = String(theme || "").toLowerCase();
  return WORKSPACE_THEMES.includes(normalized) ? normalized : "classic";
}

function normalizeWorkspaceBoxAppearance(appearance) {
  const normalized = String(appearance || "").toLowerCase();
  return WORKSPACE_BOX_APPEARANCES.includes(normalized) ? normalized : DEFAULT_WORKSPACE_BOX_APPEARANCE;
}

function normalizeWorkspaceGridSize(gridSize) {
  const normalized = Number(gridSize);
  return WORKSPACE_GRID_SIZES.includes(normalized) ? normalized : DEFAULT_WORKSPACE_GRID_SIZE;
}

function normalizeWorkspaceDisplayProfile(displayProfile) {
  const normalized = String(displayProfile || "").toLowerCase();
  return WORKSPACE_DISPLAY_PROFILES.includes(normalized) ? normalized : DEFAULT_WORKSPACE_DISPLAY_PROFILE;
}

function normalizeWorkspaceVisibility(visibility) {
  const normalized = String(visibility || "").toLowerCase();
  return WORKSPACE_VISIBILITY_MODES.includes(normalized) ? normalized : DEFAULT_WORKSPACE_VISIBILITY;
}

function normalizeWorkspaceAutomationState(value = {}) {
  const input = value && typeof value === "object" ? value : {};
  return {
    paused: Boolean(input.paused),
    reason: String(input.reason || ""),
    updatedAt: String(input.updatedAt || ""),
    source: String(input.source || DEFAULT_WORKSPACE_AUTOMATION.source)
  };
}

function normalizeWorkspaceHotkeyBindings(value = []) {
  const entries = new Map();
  if (Array.isArray(value)) {
    for (const entry of value) {
      const actionId = String(entry?.actionId || entry?.id || "");
      if (actionId) entries.set(actionId, entry);
    }
  }

  return DEFAULT_WORKSPACE_HOTKEYS.map((fallback) => {
    const entry = entries.get(fallback.actionId) || {};
    return {
      actionId: fallback.actionId,
      label: fallback.label,
      keys: normalizeWorkspaceHotkeyKeys(entry.keys, fallback.keys),
      visibility: fallback.visibility,
      hostAction: fallback.hostAction,
      nativeBinding: fallback.nativeBinding,
      enabled: typeof entry.enabled === "boolean" ? entry.enabled : fallback.enabled
    };
  });
}

function normalizeWorkspaceHotkeyKeys(value, fallback = "") {
  const raw = String(value || fallback || "").trim();
  if (!raw) return "";
  const parts = raw
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const modifiers = new Set();
  let key = "";

  for (const part of parts) {
    const normalized = normalizeWorkspaceHotkeyPart(part);
    if (["Ctrl", "Alt", "Shift", "Meta"].includes(normalized)) {
      modifiers.add(normalized);
    } else if (normalized) {
      key = normalized;
    }
  }

  if (!key) return fallback ? normalizeWorkspaceHotkeyKeys(fallback, "") : "";
  return [...["Ctrl", "Alt", "Shift", "Meta"].filter((modifier) => modifiers.has(modifier)), key].join("+");
}

function normalizeWorkspaceHotkeyPart(value) {
  const text = String(value || "").trim();
  const lower = text.toLowerCase();
  if (!lower) return "";
  if (lower === "control" || lower === "ctrl") return "Ctrl";
  if (lower === "option" || lower === "alt") return "Alt";
  if (lower === "shift") return "Shift";
  if (["meta", "cmd", "command", "win", "windows"].includes(lower)) return "Meta";
  if (lower === " " || lower === "space" || lower === "spacebar") return "Space";
  if (lower === "esc" || lower === "escape") return "Escape";
  if (lower === "arrowleft" || lower === "left") return "ArrowLeft";
  if (lower === "arrowright" || lower === "right") return "ArrowRight";
  if (lower === "arrowup" || lower === "up") return "ArrowUp";
  if (lower === "arrowdown" || lower === "down") return "ArrowDown";
  if (text.length === 1) return text.toUpperCase();
  return text[0].toUpperCase() + text.slice(1);
}

function normalizeWorkspaceHotkeyEvent(event = {}) {
  const key = normalizeWorkspaceHotkeyPart(event.key);
  if (!key || ["Ctrl", "Alt", "Shift", "Meta"].includes(key)) return "";
  return [
    event.ctrlKey ? "Ctrl" : "",
    event.altKey ? "Alt" : "",
    event.shiftKey ? "Shift" : "",
    event.metaKey ? "Meta" : "",
    key
  ]
    .filter(Boolean)
    .join("+");
}

function normalizeWorkspaceDisplayMigration(value) {
  if (!value || typeof value !== "object") return null;
  const currentProfile = normalizeWorkspaceDisplayProfile(value.currentProfile);
  const targetProfile = normalizeWorkspaceDisplayProfile(value.targetProfile);
  const currentBounds = normalizeBounds(value.currentBounds || getWorkspaceDisplayBounds(currentProfile));
  const targetBounds = normalizeBounds(value.targetBounds || getWorkspaceDisplayBounds(targetProfile));
  const migratedBoxes = Array.isArray(value.migratedBoxes)
    ? value.migratedBoxes
        .map((box) => ({
          id: String(box?.id || ""),
          title: String(box?.title || box?.id || ""),
          from: normalizeBoxFrame(box?.from),
          to: normalizeBoxFrame(box?.to),
          changes: Array.isArray(box?.changes) ? box.changes.map(String).filter(Boolean).slice(0, 4) : []
        }))
        .filter((box) => box.id)
        .slice(0, 12)
    : [];
  const canvasChange = {
    from: currentBounds,
    to: targetBounds,
    widthDelta: targetBounds.width - currentBounds.width,
    heightDelta: targetBounds.height - currentBounds.height
  };
  const severity = ["none", "info", "warning"].includes(value.severity) ? value.severity : migratedBoxes.length ? "warning" : "info";

  return {
    mode: "workspace-display-migration",
    currentProfile,
    targetProfile,
    currentLabel: getWorkspaceDisplayLabel(currentProfile),
    targetLabel: getWorkspaceDisplayLabel(targetProfile),
    currentBounds,
    targetBounds,
    canvasChange,
    totalBoxes: Number(value.totalBoxes) || migratedBoxes.length,
    migratedCount: migratedBoxes.length,
    unchangedCount: Math.max(0, Number(value.unchangedCount) || 0),
    migratedBoxes,
    severity,
    message: String(value.message || ""),
    nextStep: String(value.nextStep || "")
  };
}

function normalizeWorkspaceScreenProfile(value) {
  if (!value || typeof value !== "object") return null;
  const viewport = normalizeBounds(value.viewport || {});
  const screen = normalizeWorkspaceScreenMeasurement({
    ...(value.screen && typeof value.screen === "object" ? value.screen : value),
    devicePixelRatio: value.devicePixelRatio ?? value.screen?.devicePixelRatio
  });
  const screens = Array.isArray(value.screens)
    ? value.screens.map(normalizeWorkspaceScreenEntry).filter((entry) => entry.width && entry.height).slice(0, 8)
    : [];
  const virtualBounds = screens.length
    ? getWorkspaceScreenVirtualBounds(screens)
    : normalizeBounds(value.virtualBounds || { width: screen.availWidth || screen.width, height: screen.availHeight || screen.height });

  if (!viewport.width && !screen.width && !screens.length) return null;

  const profile = {
    mode: "workspace-screen-profile",
    capturedAt: String(value.capturedAt || new Date().toISOString()),
    source: String(value.source || "browser-screen"),
    nativeSupport: Boolean(value.nativeSupport || value.source === "window-management"),
    permissionStatus: normalizeWorkspaceScreenPermissionStatus(value.permissionStatus),
    permissionError: String(value.permissionError || "").trim(),
    displayCount: Math.max(1, Math.round(Number(value.displayCount) || screens.length || 1)),
    viewport,
    screen,
    screens,
    virtualBounds,
    currentScreenIndex: Math.max(0, Math.round(Number(value.currentScreenIndex) || 0))
  };
  profile.fingerprint = getWorkspaceScreenProfileFingerprint(profile);
  return profile;
}

function normalizeNativeResourceBaseline(value) {
  if (!value || typeof value !== "object") return null;
  const metricsInput = value.metrics && typeof value.metrics === "object" ? value.metrics : {};
  const summaryInput = value.summary && typeof value.summary === "object" ? value.summary : {};
  const metrics = {
    rssMb: normalizeResourceMetricNumber(metricsInput.rssMb),
    heapTotalMb: normalizeResourceMetricNumber(metricsInput.heapTotalMb),
    heapUsedMb: normalizeResourceMetricNumber(metricsInput.heapUsedMb),
    externalMb: normalizeResourceMetricNumber(metricsInput.externalMb),
    arrayBuffersMb: normalizeResourceMetricNumber(metricsInput.arrayBuffersMb),
    totalSystemMemoryMb: normalizeResourceMetricNumber(metricsInput.totalSystemMemoryMb),
    uptimeSec: Math.max(0, Math.round(Number(metricsInput.uptimeSec) || 0)),
    cpuUserMs: Math.max(0, Math.round(Number(metricsInput.cpuUserMs) || 0)),
    cpuSystemMs: Math.max(0, Math.round(Number(metricsInput.cpuSystemMs) || 0))
  };
  const rssBudgetMb = normalizeResourceMetricNumber(summaryInput.rssBudgetMb, 256);
  const heapUsedBudgetMb = normalizeResourceMetricNumber(summaryInput.heapUsedBudgetMb, 128);
  const withinBudget =
    typeof summaryInput.withinBudget === "boolean"
      ? summaryInput.withinBudget
      : metrics.rssMb <= rssBudgetMb && metrics.heapUsedMb <= heapUsedBudgetMb;

  if (!metrics.rssMb && !metrics.heapUsedMb) return null;

  return {
    mode: "native-resource-budget",
    source: String(value.source || "dev-server"),
    collectedAt: String(value.collectedAt || new Date().toISOString()),
    platform: String(value.platform || ""),
    arch: String(value.arch || ""),
    release: String(value.release || ""),
    nodeVersion: String(value.nodeVersion || ""),
    pid: Math.max(0, Math.round(Number(value.pid) || 0)),
    metrics,
    summary: {
      rssBudgetMb,
      heapUsedBudgetMb,
      memoryHeadroomMb: normalizeResourceMetricNumber(summaryInput.memoryHeadroomMb, rssBudgetMb - metrics.rssMb),
      heapHeadroomMb: normalizeResourceMetricNumber(summaryInput.heapHeadroomMb, heapUsedBudgetMb - metrics.heapUsedMb),
      withinBudget
    },
    nextStep: String(value.nextStep || "")
  };
}

function normalizeNativeBridgeStatus(value) {
  if (!value || typeof value !== "object") return null;
  const capabilitiesInput = value.capabilities && typeof value.capabilities === "object" ? value.capabilities : {};
  const summaryInput = value.summary && typeof value.summary === "object" ? value.summary : {};
  const endpoints = Array.isArray(value.endpoints)
    ? value.endpoints
        .map((endpoint) => ({
          id: String(endpoint?.id || ""),
          method: String(endpoint?.method || "GET").toUpperCase(),
          path: String(endpoint?.path || ""),
          status: ["available", "missing"].includes(endpoint?.status) ? endpoint.status : "available",
          detail: String(endpoint?.detail || "")
        }))
        .filter((endpoint) => endpoint.id && endpoint.path)
        .slice(0, 24)
    : [];
  const capabilities = {
    desktopScan: Boolean(capabilitiesInput.desktopScan),
    folderPortal: Boolean(capabilitiesInput.folderPortal),
    arrangeDryRun: Boolean(capabilitiesInput.arrangeDryRun),
    arrangeExecute: Boolean(capabilitiesInput.arrangeExecute),
    arrangeUndo: Boolean(capabilitiesInput.arrangeUndo),
    arrangeReconcile: Boolean(capabilitiesInput.arrangeReconcile),
    desktopRename: Boolean(capabilitiesInput.desktopRename),
    desktopDelete: Boolean(capabilitiesInput.desktopDelete),
    portalOpen: Boolean(capabilitiesInput.portalOpen),
    portalDiagnostics: Boolean(capabilitiesInput.portalDiagnostics),
    nativeShellContract: Boolean(capabilitiesInput.nativeShellContract),
    nativeHostSmoke: Boolean(capabilitiesInput.nativeHostSmoke),
    resourceBudget: Boolean(capabilitiesInput.resourceBudget),
    strongConfirmation: Boolean(capabilitiesInput.strongConfirmation),
    protectedRoots: Boolean(capabilitiesInput.protectedRoots),
    tokenPreflight: Boolean(capabilitiesInput.tokenPreflight)
  };
  const filesystemBridgeReady =
    typeof summaryInput.filesystemBridgeReady === "boolean"
      ? summaryInput.filesystemBridgeReady
      : capabilities.desktopScan &&
        capabilities.folderPortal &&
        capabilities.arrangeDryRun &&
        capabilities.arrangeExecute &&
        capabilities.arrangeUndo &&
        capabilities.desktopRename &&
        capabilities.desktopDelete;
  const safetyPromptsReady =
    typeof summaryInput.safetyPromptsReady === "boolean"
      ? summaryInput.safetyPromptsReady
      : capabilities.strongConfirmation && capabilities.protectedRoots && capabilities.tokenPreflight;
  const diagnosticsReady =
    typeof summaryInput.diagnosticsReady === "boolean"
      ? summaryInput.diagnosticsReady
      : capabilities.portalDiagnostics && capabilities.arrangeReconcile;
  const missingNative = Array.isArray(value.missingNative) ? value.missingNative.map(String).filter(Boolean).slice(0, 12) : [];

  return {
    mode: "native-bridge-status",
    source: String(value.source || "dev-server"),
    checkedAt: String(value.checkedAt || new Date().toISOString()),
    host: {
      port: Math.max(0, Math.round(Number(value.host?.port) || 0)),
      root: String(value.host?.root || ""),
      processId: Math.max(0, Math.round(Number(value.host?.processId) || 0))
    },
    capabilities,
    summary: {
      endpointCount: Math.max(0, Math.round(Number(summaryInput.endpointCount) || endpoints.length)),
      filesystemBridgeReady,
      safetyPromptsReady,
      diagnosticsReady,
      shellContractReady:
        typeof summaryInput.shellContractReady === "boolean" ? summaryInput.shellContractReady : capabilities.nativeShellContract,
      hostSmokeReady: typeof summaryInput.hostSmokeReady === "boolean" ? summaryInput.hostSmokeReady : capabilities.nativeHostSmoke,
      resourceBudgetReady:
        typeof summaryInput.resourceBudgetReady === "boolean" ? summaryInput.resourceBudgetReady : capabilities.resourceBudget,
      nativeShellReady: Boolean(summaryInput.nativeShellReady),
      missingNativeCount: Math.max(0, Math.round(Number(summaryInput.missingNativeCount) || missingNative.length))
    },
    endpoints,
    missingNative,
    nextStep: String(value.nextStep || "")
  };
}

function normalizeNativeShellContract(value) {
  if (!value || typeof value !== "object") return null;
  const bindings = Array.isArray(value.bindings)
    ? value.bindings
        .map((binding) => {
          const id = String(binding?.id || "");
          if (!id) return null;
          const requiredApis = Array.isArray(binding.requiredApis)
            ? binding.requiredApis.map(String).filter(Boolean).slice(0, 12)
            : [];
          const acceptance = Array.isArray(binding.acceptance)
            ? binding.acceptance.map(String).filter(Boolean).slice(0, 12)
            : [];
          const present = Boolean(binding.present) || binding.status === "available";
          return {
            id,
            label: String(binding.label || id),
            phase: String(binding.phase || "host"),
            target: String(binding.target || ""),
            status: present ? "available" : "missing",
            present,
            requiredApis,
            acceptance,
            requiredApiCount: Math.max(0, Math.round(Number(binding.requiredApiCount) || requiredApis.length)),
            acceptanceCount: Math.max(0, Math.round(Number(binding.acceptanceCount) || acceptance.length)),
            detail: String(binding.detail || "")
          };
        })
        .filter(Boolean)
        .slice(0, 12)
    : [];
  const summaryInput = value.summary && typeof value.summary === "object" ? value.summary : {};
  const missingNative = Array.isArray(value.missingNative)
    ? value.missingNative.map(String).filter(Boolean).slice(0, 12)
    : bindings.filter((binding) => !binding.present).map((binding) => binding.id);
  const requiredCount = Math.max(0, Math.round(Number(summaryInput.requiredCount) || bindings.length));
  const availableCount = Math.max(
    0,
    Math.round(Number(summaryInput.availableCount) || bindings.filter((binding) => binding.present).length)
  );
  const missingCount = Math.max(0, Math.round(Number(summaryInput.missingCount) || missingNative.length));
  const acceptanceCount = Math.max(
    0,
    Math.round(Number(summaryInput.acceptanceCount) || bindings.reduce((total, binding) => total + binding.acceptanceCount, 0))
  );
  const blockers = Array.isArray(value.blockers)
    ? value.blockers
        .map((blocker) => ({
          id: String(blocker?.id || ""),
          label: String(blocker?.label || blocker?.id || ""),
          phase: String(blocker?.phase || ""),
          target: String(blocker?.target || ""),
          requiredApis: Array.isArray(blocker?.requiredApis) ? blocker.requiredApis.map(String).filter(Boolean).slice(0, 12) : [],
          acceptance: Array.isArray(blocker?.acceptance) ? blocker.acceptance.map(String).filter(Boolean).slice(0, 12) : []
        }))
        .filter((blocker) => blocker.id)
        .slice(0, 12)
    : bindings
        .filter((binding) => !binding.present)
        .map((binding) => ({
          id: binding.id,
          label: binding.label,
          phase: binding.phase,
          target: binding.target,
          requiredApis: [...binding.requiredApis],
          acceptance: [...binding.acceptance]
        }));

  return {
    mode: "native-shell-contract",
    source: String(value.source || "dev-server"),
    checkedAt: String(value.checkedAt || new Date().toISOString()),
    contractVersion: String(value.contractVersion || WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION),
    host: {
      port: Math.max(0, Math.round(Number(value.host?.port) || 0)),
      root: String(value.host?.root || ""),
      processId: Math.max(0, Math.round(Number(value.host?.processId) || 0)),
      runtime: String(value.host?.runtime || "")
    },
    summary: {
      requiredCount,
      availableCount,
      missingCount,
      acceptanceCount,
      contractReady: summaryInput.contractReady !== false,
      hostBindingReady:
        typeof summaryInput.hostBindingReady === "boolean" ? summaryInput.hostBindingReady : missingCount === 0 && requiredCount > 0,
      nativeShellReady:
        typeof summaryInput.nativeShellReady === "boolean" ? summaryInput.nativeShellReady : missingCount === 0 && requiredCount > 0
    },
    bindings,
    missingNative,
    blockers,
    nextStep: String(value.nextStep || "")
  };
}

function normalizeNativeHostSmokeReport(value) {
  if (!value || typeof value !== "object") return null;
  const checks = Array.isArray(value.checks)
    ? value.checks
        .map((check) => ({
          id: String(check?.id || ""),
          label: String(check?.label || check?.id || ""),
          target: String(check?.target || ""),
          value: String(check?.value || ""),
          status: ["pass", "warning", "fail", "missing"].includes(check?.status) ? check.status : "warning",
          detail: String(check?.detail || ""),
          phase: String(check?.phase || ""),
          evidence: Array.isArray(check?.evidence) ? check.evidence.map(String).filter(Boolean).slice(0, 16) : []
        }))
        .filter((check) => check.id)
        .slice(0, 16)
    : [];
  const summaryInput = value.summary && typeof value.summary === "object" ? value.summary : {};
  const summary = getWorkspaceStartupRestoreSummary(checks);
  const blockers = Array.isArray(value.blockers)
    ? value.blockers
        .map((blocker) => ({
          id: String(blocker?.id || ""),
          label: String(blocker?.label || blocker?.id || ""),
          phase: String(blocker?.phase || ""),
          detail: String(blocker?.detail || "")
        }))
        .filter((blocker) => blocker.id)
        .slice(0, 12)
    : checks
        .filter((check) => check.status === "fail" || check.status === "missing")
        .map((check) => ({
          id: check.id,
          label: check.label,
          phase: check.phase,
          detail: check.detail
        }));
  const status = ["ready", "planned", "blocked"].includes(value.status)
    ? value.status
    : summary.fail
      ? "blocked"
      : summary.missing || summary.warning
        ? "planned"
        : "ready";

  return {
    mode: "native-host-smoke-report",
    source: String(value.source || "dev-server"),
    checkedAt: String(value.checkedAt || new Date().toISOString()),
    contractVersion: String(value.contractVersion || WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION),
    status,
    host: {
      port: Math.max(0, Math.round(Number(value.host?.port) || 0)),
      root: String(value.host?.root || ""),
      processId: Math.max(0, Math.round(Number(value.host?.processId) || 0)),
      runtime: String(value.host?.runtime || "")
    },
    summary: {
      total: Math.max(0, Math.round(Number(summaryInput.total) || summary.total)),
      pass: Math.max(0, Math.round(Number(summaryInput.pass) || summary.pass)),
      warning: Math.max(0, Math.round(Number(summaryInput.warning) || summary.warning)),
      fail: Math.max(0, Math.round(Number(summaryInput.fail) || summary.fail)),
      missing: Math.max(0, Math.round(Number(summaryInput.missing) || summary.missing)),
      workbenchReady: Boolean(summaryInput.workbenchReady),
      hostBindingReady: Boolean(summaryInput.hostBindingReady),
      filesystemBridgeReady: Boolean(summaryInput.filesystemBridgeReady),
      resourceWithinBudget: Boolean(summaryInput.resourceWithinBudget),
      launchSmokeReady: Boolean(summaryInput.launchSmokeReady)
    },
    checks,
    blockers,
    bridgeStatus: normalizeNativeBridgeStatus(value.bridgeStatus),
    shellContract: normalizeNativeShellContract(value.shellContract),
    resourceBudget: normalizeNativeResourceBaseline(value.resourceBudget),
    nextStep: String(value.nextStep || "")
  };
}

function normalizeResourceMetricNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 10) / 10 : fallback;
}

function normalizeWorkspaceScreenPermissionStatus(value) {
  const status = String(value || "").toLowerCase();
  return ["granted", "prompt", "denied", "unsupported", "unknown", "error"].includes(status) ? status : "unknown";
}

function normalizeWorkspaceScreenMeasurement(value = {}) {
  return {
    width: normalizeScreenDimension(value.width),
    height: normalizeScreenDimension(value.height),
    availWidth: normalizeScreenDimension(value.availWidth || value.width),
    availHeight: normalizeScreenDimension(value.availHeight || value.height),
    colorDepth: normalizeScreenDimension(value.colorDepth),
    pixelDepth: normalizeScreenDimension(value.pixelDepth),
    orientationType: String(value.orientationType || value.orientation?.type || ""),
    orientationAngle: Math.round(Number(value.orientationAngle ?? value.orientation?.angle) || 0),
    devicePixelRatio: normalizeScreenScale(value.devicePixelRatio)
  };
}

function normalizeWorkspaceScreenEntry(value = {}) {
  return {
    label: String(value.label || value.id || ""),
    left: Math.round(Number(value.left) || 0),
    top: Math.round(Number(value.top) || 0),
    width: normalizeScreenDimension(value.width),
    height: normalizeScreenDimension(value.height),
    availLeft: Math.round(Number(value.availLeft ?? value.left) || 0),
    availTop: Math.round(Number(value.availTop ?? value.top) || 0),
    availWidth: normalizeScreenDimension(value.availWidth || value.width),
    availHeight: normalizeScreenDimension(value.availHeight || value.height),
    devicePixelRatio: normalizeScreenScale(value.devicePixelRatio),
    isPrimary: Boolean(value.isPrimary),
    isInternal: Boolean(value.isInternal),
    isCurrent: Boolean(value.isCurrent)
  };
}

function normalizeScreenDimension(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : 0;
}

function normalizeScreenScale(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Number(number.toFixed(2)) : 1;
}

function getWorkspaceScreenVirtualBounds(screens = []) {
  if (!screens.length) return { width: 0, height: 0 };
  const minLeft = Math.min(...screens.map((screen) => screen.left));
  const minTop = Math.min(...screens.map((screen) => screen.top));
  const maxRight = Math.max(...screens.map((screen) => screen.left + screen.width));
  const maxBottom = Math.max(...screens.map((screen) => screen.top + screen.height));
  return {
    width: Math.max(0, Math.round(maxRight - minLeft)),
    height: Math.max(0, Math.round(maxBottom - minTop))
  };
}

function getWorkspaceScreenProfileFingerprint(profile) {
  if (!profile) return "";
  if (profile.screens?.length) {
    return profile.screens
      .map((screen) => `${screen.left},${screen.top},${screen.width}x${screen.height}@${screen.devicePixelRatio}`)
      .join("|");
  }
  const screen = profile.screen || {};
  const width = screen.availWidth || screen.width || profile.viewport?.width || 0;
  const height = screen.availHeight || screen.height || profile.viewport?.height || 0;
  return `${width}x${height}@${screen.devicePixelRatio || 1}:${screen.orientationType || "unknown"}`;
}

export function getWorkspaceGridSize(stateOrSize) {
  const gridSize = stateOrSize && typeof stateOrSize === "object" ? stateOrSize.gridSize : stateOrSize;
  return normalizeWorkspaceGridSize(gridSize);
}

export function getWorkspaceBoxAppearance(stateOrAppearance) {
  const appearance =
    stateOrAppearance && typeof stateOrAppearance === "object" ? stateOrAppearance.boxAppearance : stateOrAppearance;
  return normalizeWorkspaceBoxAppearance(appearance);
}

export function getWorkspaceDisplayProfile(stateOrProfile) {
  const displayProfile =
    stateOrProfile && typeof stateOrProfile === "object" ? stateOrProfile.displayProfile : stateOrProfile;
  return normalizeWorkspaceDisplayProfile(displayProfile);
}

export function getWorkspaceDisplayBounds(stateOrProfile) {
  const profile = getWorkspaceDisplayProfile(stateOrProfile);
  const bounds = WORKSPACE_DISPLAY_BOUNDS[profile] || WORKSPACE_DISPLAY_BOUNDS[DEFAULT_WORKSPACE_DISPLAY_PROFILE];
  return { ...bounds };
}

export function getWorkspaceDisplayMigrationPreview(state, displayProfile) {
  const currentProfile = getWorkspaceDisplayProfile(state);
  const targetProfile = normalizeWorkspaceDisplayProfile(displayProfile);
  const currentBounds = getWorkspaceDisplayBounds(currentProfile);
  const targetBounds = getWorkspaceDisplayBounds(targetProfile);
  const boxes = Array.isArray(state?.boxes) ? state.boxes : [];
  const migratedBoxes = boxes
    .map((box) => {
      const targetBox = clampBox(box, targetBounds);
      const changes = getDisplayMigrationBoxChanges(box, targetBox);
      if (!changes.length) return null;
      return {
        id: box.id,
        title: box.title || box.id,
        from: pickBoxFrame(box),
        to: pickBoxFrame(targetBox),
        changes
      };
    })
    .filter(Boolean);
  const sameProfile = currentProfile === targetProfile;
  const canvasChange = {
    from: currentBounds,
    to: targetBounds,
    widthDelta: targetBounds.width - currentBounds.width,
    heightDelta: targetBounds.height - currentBounds.height
  };
  const severity = sameProfile ? "none" : migratedBoxes.length ? "warning" : "info";
  const message = sameProfile
    ? `当前已经是${getWorkspaceDisplayLabel(targetProfile)}布局`
    : migratedBoxes.length
      ? `切换到${getWorkspaceDisplayLabel(targetProfile)}会迁移 ${migratedBoxes.length} 个盒子以留在可视区域`
      : `切换到${getWorkspaceDisplayLabel(targetProfile)}不会移动盒子`;

  return {
    mode: "workspace-display-migration",
    currentProfile,
    targetProfile,
    currentLabel: getWorkspaceDisplayLabel(currentProfile),
    targetLabel: getWorkspaceDisplayLabel(targetProfile),
    currentBounds,
    targetBounds,
    canvasChange,
    totalBoxes: boxes.length,
    migratedCount: migratedBoxes.length,
    unchangedCount: Math.max(0, boxes.length - migratedBoxes.length),
    migratedBoxes,
    severity,
    message,
    nextStep: migratedBoxes.length
      ? "切换后可用顶部撤销按钮恢复原布局；建议在跨屏前保存布局快照。"
      : "可直接切换；如需长期保留该布局，保存一个布局快照。"
  };
}

export function getWorkspaceScreenProfileAnalysis(state, profileValue = state?.screenProfile) {
  const profile = normalizeWorkspaceScreenProfile(profileValue);
  if (!profile) return null;

  const displayProfile = getWorkspaceDisplayProfile(state);
  const displayLabel = getWorkspaceDisplayLabel(displayProfile);
  const expectedBounds = getWorkspaceDisplayBounds(displayProfile);
  const availableBounds = normalizeBounds(profile.virtualBounds || profile.screen || profile.viewport);
  const recommendation = getWorkspaceScreenProfileRecommendation(profile);
  const widthDelta = availableBounds.width - expectedBounds.width;
  const heightDelta = availableBounds.height - expectedBounds.height;
  const clipped = widthDelta < -32 || heightDelta < -64;
  const profileMismatch = recommendation.profile !== displayProfile && recommendation.confidence !== "low";
  const permissionStatus = normalizeWorkspaceScreenPermissionStatus(profile.permissionStatus);
  const nativeMissing = profile.source !== "window-management";
  const canRequestNativeProfile = Boolean(profile.nativeSupport && nativeMissing && (permissionStatus === "prompt" || permissionStatus === "unknown"));
  const permissionDenied = Boolean(profile.nativeSupport && nativeMissing && permissionStatus === "denied");
  const nativeUnsupported = Boolean(!profile.nativeSupport || permissionStatus === "unsupported");
  const permissionError = Boolean(profile.nativeSupport && nativeMissing && (permissionStatus === "error" || profile.permissionError));
  const severity = clipped || profileMismatch || permissionDenied || permissionError ? "warning" : "info";
  const recommendedLabel = getWorkspaceDisplayLabel(recommendation.profile);
  let message = clipped
    ? `当前${displayLabel}画布大于真实屏幕画像`
    : profileMismatch
      ? `真实屏幕画像更接近${recommendedLabel}`
      : `真实屏幕画像匹配当前${displayLabel}`;
  let nextStep = clipped
    ? `建议切换为${recommendedLabel}或保存快照后重新排布盒子。`
    : profileMismatch
      ? `可切换为${recommendedLabel}后查看跨屏迁移提示。`
      : "当前布局可继续使用；保存快照会记录这份屏幕画像。";

  if (canRequestNativeProfile) {
    message = "可授权系统多屏画像";
    nextStep = "点击检测系统多屏，授权后可记录真实显示器数量、相对位置和可用区域。";
  } else if (permissionDenied) {
    message = "系统多屏权限未开启";
    nextStep = "当前仅使用浏览器屏幕画像；可在浏览器站点权限中允许窗口管理后重新检测。";
  } else if (permissionError) {
    message = "系统多屏画像读取失败";
    nextStep = "当前已退回浏览器屏幕画像；检查浏览器权限或稍后重新检测。";
  } else if (nativeUnsupported) {
    nextStep = "当前浏览器只提供浏览器屏幕画像；原生多屏画像需要支持窗口管理权限的浏览器。";
  }
  const diagnostics = getWorkspaceScreenProfileDiagnostics({
    profile,
    displayLabel,
    recommendedLabel,
    permissionStatus,
    canRequestNativeProfile,
    permissionDenied,
    nativeUnsupported,
    permissionError,
    clipped,
    profileMismatch,
    widthDelta,
    heightDelta
  });

  return {
    mode: "workspace-screen-profile",
    capturedAt: profile.capturedAt,
    source: profile.source,
    nativeSupport: profile.nativeSupport,
    permissionStatus,
    permissionError: profile.permissionError,
    canRequestNativeProfile,
    diagnostics,
    fingerprint: profile.fingerprint,
    displayCount: profile.displayCount,
    displayProfile,
    displayLabel,
    recommendedProfile: recommendation.profile,
    recommendedLabel,
    recommendationConfidence: recommendation.confidence,
    expectedBounds,
    availableBounds,
    viewport: profile.viewport,
    widthDelta,
    heightDelta,
    clipped,
    match: !clipped && !profileMismatch,
    severity,
    message,
    nextStep
  };
}

export function exportWorkspaceScreenProfileDiagnostics(state, options = {}) {
  const exportedAt = options.exportedAt || new Date().toISOString();
  const profile = normalizeWorkspaceScreenProfile(options.profile || state?.screenProfile);
  const analysis = profile ? getWorkspaceScreenProfileAnalysis(state, profile) : null;
  const diagnostics = Array.isArray(analysis?.diagnostics) ? analysis.diagnostics : [];

  return JSON.stringify(
    {
      type: "cleardesker.workspaceScreenProfileDiagnostics",
      version: 1,
      exportedAt,
      status: analysis ? analysis.severity || "info" : "missing",
      summary: analysis
        ? {
            source: analysis.source,
            displayCount: analysis.displayCount,
            permissionStatus: analysis.permissionStatus,
            displayProfile: analysis.displayProfile,
            recommendedProfile: analysis.recommendedProfile,
            match: analysis.match,
            clipped: analysis.clipped,
            issueCount: diagnostics.length,
            warningCount: diagnostics.filter((entry) => entry.severity === "warning").length
          }
        : {
            source: "",
            displayCount: 0,
            permissionStatus: "unknown",
            displayProfile: getWorkspaceDisplayProfile(state),
            recommendedProfile: getWorkspaceDisplayProfile(state),
            match: false,
            clipped: false,
            issueCount: 0,
            warningCount: 0
          },
      screenProfile: profile,
      analysis,
      diagnostics
    },
    null,
    2
  );
}

export function setWorkspaceScreenProfile(state, profileValue) {
  const screenProfile = normalizeWorkspaceScreenProfile(profileValue);
  const screenProfileAnalysis = screenProfile ? getWorkspaceScreenProfileAnalysis(state, screenProfile) : null;
  const currentProfile = normalizeWorkspaceScreenProfile(state?.screenProfile);
  const currentAnalysis = currentProfile ? getWorkspaceScreenProfileAnalysis(state, currentProfile) : null;

  if (JSON.stringify(screenProfile) === JSON.stringify(currentProfile) && JSON.stringify(screenProfileAnalysis) === JSON.stringify(currentAnalysis)) {
    return state;
  }

  const next = cloneState(state);
  next.screenProfile = screenProfile;
  next.screenProfileAnalysis = screenProfileAnalysis;
  return next;
}

export function setNativeResourceBaseline(state, baselineValue) {
  const baseline = normalizeNativeResourceBaseline(baselineValue);
  if (!baseline) return state;
  const next = cloneState(state);
  next.nativeResourceBaseline = baseline;
  next.auditTrail = [
    {
      at: baseline.collectedAt || new Date().toISOString(),
      message: baseline.summary.withinBudget ? "已采集开发期资源基线" : "开发期资源基线超出预算"
    },
    ...next.auditTrail
  ].slice(0, 8);
  return next;
}

export function setNativeBridgeStatus(state, statusValue) {
  const bridgeStatus = normalizeNativeBridgeStatus(statusValue);
  if (!bridgeStatus) return state;
  const next = cloneState(state);
  next.nativeBridgeStatus = bridgeStatus;
  next.auditTrail = [
    {
      at: bridgeStatus.checkedAt || new Date().toISOString(),
      message: bridgeStatus.summary.filesystemBridgeReady ? "已检测开发期真实桌面桥接" : "真实桌面桥接仍有缺口"
    },
    ...next.auditTrail
  ].slice(0, 8);
  return next;
}

export function setNativeShellContract(state, contractValue) {
  const shellContract = normalizeNativeShellContract(contractValue);
  if (!shellContract) return state;
  const next = cloneState(state);
  next.nativeShellContract = shellContract;
  next.auditTrail = [
    {
      at: shellContract.checkedAt || new Date().toISOString(),
      message: shellContract.summary.hostBindingReady ? "已检测原生宿主绑定" : "已固化原生宿主契约"
    },
    ...next.auditTrail
  ].slice(0, 8);
  return next;
}

export function setNativeHostSmokeReport(state, reportValue) {
  const smokeReport = normalizeNativeHostSmokeReport(reportValue);
  if (!smokeReport) return state;
  const next = cloneState(state);
  next.nativeHostSmokeReport = smokeReport;
  if (smokeReport.bridgeStatus) next.nativeBridgeStatus = smokeReport.bridgeStatus;
  if (smokeReport.shellContract) next.nativeShellContract = smokeReport.shellContract;
  if (smokeReport.resourceBudget) next.nativeResourceBaseline = smokeReport.resourceBudget;
  next.auditTrail = [
    {
      at: smokeReport.checkedAt || new Date().toISOString(),
      message: smokeReport.summary.launchSmokeReady ? "原生宿主自检通过" : "原生宿主自检仍有缺口"
    },
    ...next.auditTrail
  ].slice(0, 8);
  return next;
}

function getWorkspaceScreenProfileDiagnostics(context) {
  const diagnostics = [];
  const errorText = context.profile.permissionError ? `：${context.profile.permissionError}` : "";

  if (context.profile.source === "window-management") {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "info",
        "SCREEN_NATIVE_ACTIVE",
        "系统多屏画像已启用",
        `已记录 ${context.profile.displayCount || 1} 个显示器及相对位置。`,
        "保存布局快照时会同步保存这份屏幕画像。"
      )
    );
  } else if (context.canRequestNativeProfile) {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "info",
        "SCREEN_NATIVE_PERMISSION_PROMPT",
        "等待系统多屏授权",
        "浏览器支持窗口管理权限，但当前只记录浏览器屏幕画像。",
        "点击检测系统多屏并允许权限后，可读取真实显示器数量、相对位置和可用区域。"
      )
    );
  } else if (context.permissionDenied) {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "warning",
        "SCREEN_NATIVE_PERMISSION_DENIED",
        "窗口管理权限被拒绝",
        "当前无法读取真实多屏位置，只能用浏览器屏幕尺寸估算布局适配。",
        "在浏览器站点权限里允许窗口管理或重置权限后，再点击重新检测。"
      )
    );
  } else if (context.permissionError) {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "warning",
        "SCREEN_NATIVE_CAPTURE_ERROR",
        `系统多屏读取失败${errorText}`,
        "getScreenDetails() 没有返回可用的系统屏幕画像，已退回浏览器屏幕画像。",
        "检查站点权限、浏览器版本或显示器连接状态后重新检测。"
      )
    );
  } else if (context.nativeUnsupported) {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "info",
        "SCREEN_NATIVE_UNSUPPORTED",
        "浏览器不支持系统多屏画像",
        "当前环境没有可用的窗口管理接口，只能记录浏览器屏幕画像。",
        "若需要真实多屏位置，请使用支持窗口管理权限的浏览器。"
      )
    );
  }

  if (context.clipped) {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "warning",
        "SCREEN_LAYOUT_CLIPPED",
        "当前画布可能超出可用屏幕",
        `画布与屏幕差值为 ${context.widthDelta}x${context.heightDelta}。`,
        `切换为${context.recommendedLabel}或保存快照后重新排布盒子。`
      )
    );
  } else if (context.profileMismatch) {
    diagnostics.push(
      buildWorkspaceScreenProfileDiagnostic(
        "warning",
        "SCREEN_LAYOUT_PROFILE_MISMATCH",
        "屏幕画像与当前画布不一致",
        `真实屏幕画像更接近${context.recommendedLabel}。`,
        `切换为${context.recommendedLabel}后查看跨屏迁移提示。`
      )
    );
  }

  return diagnostics.slice(0, 5);
}

function buildWorkspaceScreenProfileDiagnostic(severity, code, label, detail, nextStep) {
  return {
    severity,
    code,
    label,
    detail,
    nextStep
  };
}

function getWorkspaceScreenProfileRecommendation(profile) {
  const normalized = normalizeWorkspaceScreenProfile(profile);
  if (!normalized) return { profile: DEFAULT_WORKSPACE_DISPLAY_PROFILE, confidence: "low" };
  const screens = normalized.screens || [];

  if (screens.length > 1) {
    const bounds = getWorkspaceScreenVirtualBounds(screens);
    return {
      profile: bounds.width >= bounds.height ? "dual-horizontal" : "dual-vertical",
      confidence: "high"
    };
  }

  if (normalized.displayCount > 1) {
    const bounds = normalized.virtualBounds || normalized.screen || {};
    if ((bounds.width || 0) >= (bounds.height || 0) * 1.45) return { profile: "dual-horizontal", confidence: "medium" };
    if ((bounds.height || 0) >= (bounds.width || 0) * 1.2) return { profile: "dual-vertical", confidence: "medium" };
  }

  return { profile: "single", confidence: screens.length ? "high" : "medium" };
}

function getDisplayMigrationBoxChanges(box, targetBox) {
  return [
    box.x !== targetBox.x ? "x" : "",
    box.y !== targetBox.y ? "y" : "",
    box.width !== targetBox.width ? "width" : "",
    box.height !== targetBox.height ? "height" : ""
  ].filter(Boolean);
}

function pickBoxFrame(box = {}) {
  return {
    x: Math.round(Number(box.x) || 0),
    y: Math.round(Number(box.y) || 0),
    width: Math.round(Number(box.width) || 0),
    height: Math.round(Number(box.height) || 0)
  };
}

function normalizeBoxFrame(frame = {}) {
  return {
    x: Math.round(Number(frame.x) || 0),
    y: Math.round(Number(frame.y) || 0),
    width: Math.round(Number(frame.width) || 0),
    height: Math.round(Number(frame.height) || 0)
  };
}

function normalizeBounds(bounds = {}) {
  return {
    width: Math.max(0, Math.round(Number(bounds.width) || 0)),
    height: Math.max(0, Math.round(Number(bounds.height) || 0))
  };
}

function getWorkspaceThemeLabel(theme) {
  const labels = {
    classic: "清爽",
    graphite: "石墨",
    warm: "暖光"
  };
  return labels[normalizeWorkspaceTheme(theme)];
}

function getWorkspaceBoxAppearanceLabel(appearance) {
  const labels = {
    solid: "实色",
    translucent: "半透明",
    glass: "玻璃"
  };
  return labels[normalizeWorkspaceBoxAppearance(appearance)];
}

function getWorkspaceGridLabel(gridSize) {
  const labels = {
    16: "细密",
    24: "标准",
    32: "宽松",
    40: "展示"
  };
  return labels[normalizeWorkspaceGridSize(gridSize)];
}

function getWorkspaceDisplayLabel(displayProfile) {
  const labels = {
    single: "单屏",
    "dual-horizontal": "双屏横向",
    "dual-vertical": "双屏纵向"
  };
  return labels[normalizeWorkspaceDisplayProfile(displayProfile)];
}

function getWorkspaceVisibilityLabel(visibility) {
  const labels = {
    normal: "正常显示",
    hidden: "快速隐藏",
    peek: "临时窥视"
  };
  return labels[normalizeWorkspaceVisibility(visibility)];
}

function snapToGrid(value, gridSize) {
  const size = normalizeWorkspaceGridSize(gridSize);
  return Math.round((Number(value) || 0) / size) * size;
}

function snapDimensionToGrid(value, gridSize, min, max) {
  return clamp(snapToGrid(value, gridSize), min, max);
}

export function getBoxSnap(box, boxes, bounds = DESKTOP_BOUNDS, options = {}) {
  const thresholdValue = Number(options.threshold);
  const threshold = Number.isFinite(thresholdValue) ? thresholdValue : 12;
  const gridSize = normalizeWorkspaceGridSize(options.gridSize);
  const clamped = clampBox(box, bounds);
  const horizontalAnchors = buildSnapAnchors(box.id, boxes, bounds, "x");
  const verticalAnchors = buildSnapAnchors(box.id, boxes, bounds, "y");
  const horizontal = findSnapOffset(
    [
      { value: clamped.x, edge: "start" },
      { value: clamped.x + clamped.width / 2, edge: "center" },
      { value: clamped.x + clamped.width, edge: "end" }
    ],
    horizontalAnchors,
    threshold
  );
  const vertical = findSnapOffset(
    [
      { value: clamped.y, edge: "start" },
      { value: clamped.y + clamped.height / 2, edge: "center" },
      { value: clamped.y + clamped.height, edge: "end" }
    ],
    verticalAnchors,
    threshold
  );
  const snapped = clampBox(
    {
      ...clamped,
      x: horizontal ? clamped.x + horizontal.offset : snapToGrid(clamped.x, gridSize),
      y: vertical ? clamped.y + vertical.offset : snapToGrid(clamped.y, gridSize)
    },
    bounds
  );
  const guides = [];
  const gridSnapped = snapped.x !== clamped.x || snapped.y !== clamped.y;

  if (horizontal) guides.push({ axis: "x", value: horizontal.anchor });
  if (vertical) guides.push({ axis: "y", value: vertical.anchor });

  return {
    ...snapped,
    guides,
    snapped: Boolean(horizontal || vertical || gridSnapped)
  };
}

export function organizeInbox(state, options = {}) {
  if (!canRunWorkspaceAutomation(state)) return state;
  const includeAll = Boolean(options.includeAll);
  const next = cloneState(state);
  const rules = getClassificationRules(next);
  let changed = 0;

  next.items = next.items.map((item) => {
    if (!includeAll && item.boxId !== "inbox") return item;
    const target = classifyItem(item, rules);
    if (target === item.boxId) return item;
    changed += 1;
    return { ...item, boxId: target };
  });

  return record(next, changed ? `自动归类 ${changed} 个桌面项目` : "没有需要归类的桌面项目");
}

export function moveItemsToBox(state, itemIds, boxId) {
  const ids = new Set(itemIds);
  const knownBoxIds = new Set(state.boxes.map((box) => box.id));
  if (!knownBoxIds.has(boxId) || ids.size === 0) return state;

  const next = cloneState(state);
  let changed = 0;
  next.items = next.items.map((item) => {
    if (!ids.has(item.id) || item.boxId === boxId) return item;
    changed += 1;
    return { ...item, boxId };
  });
  next.selectedIds = [];

  const boxTitle = next.boxes.find((box) => box.id === boxId)?.title || boxId;
  return record(next, changed ? `移动 ${changed} 个项目到「${boxTitle}」` : "项目已经在目标盒子中");
}

export function moveSelectionByBoxStep(state, direction = "next") {
  const selectedIds = state.selectedIds || [];
  if (!selectedIds.length) return state;

  const firstSelected = state.items.find((item) => selectedIds.includes(item.id));
  if (!firstSelected) return state;

  const boxes = getBoxesInVisualOrder(state.boxes);
  const currentIndex = boxes.findIndex((box) => box.id === firstSelected.boxId);
  if (currentIndex < 0 || boxes.length < 2) return state;

  const step = direction === "previous" ? -1 : 1;
  const targetIndex = (currentIndex + step + boxes.length) % boxes.length;
  return moveItemsToBox(state, selectedIds, boxes[targetIndex].id);
}

export function updateBox(state, boxId, patch, bounds = DESKTOP_BOUNDS, options = {}) {
  const next = cloneState(state);
  const gridSize = normalizeWorkspaceGridSize(options.gridSize || next.gridSize);
  next.boxes = next.boxes.map((box) => {
    if (box.id !== boxId) return box;
    const patched = clampBox({ ...box, ...patch }, bounds);
    if (options.snapToGrid === "position") return snapBoxToGrid(patched, bounds, gridSize, { size: false });
    if (options.snapToGrid === "size") return snapBoxToGrid(patched, bounds, gridSize, { position: false });
    return options.snapToGrid ? snapBoxToGrid(patched, bounds, gridSize) : patched;
  });
  return record(next, "更新盒子布局");
}

export function toggleBoxFlag(state, boxId, flag) {
  const next = cloneState(state);
  next.boxes = next.boxes.map((box) => (box.id === boxId ? { ...box, [flag]: !box[flag] } : box));
  return record(next, "更新盒子状态");
}

export function toggleBoxViewMode(state, boxId) {
  const next = cloneState(state);
  let changedTitle = "";
  next.boxes = next.boxes.map((box) => {
    if (box.id !== boxId || box.portal) return box;
    const viewMode = normalizeBoxViewMode(box.viewMode) === "columns" ? "list" : "columns";
    changedTitle = box.title || box.id;
    return { ...box, viewMode };
  });

  return changedTitle ? record(next, `切换盒子视图：${changedTitle}`) : state;
}

export function toggleBoxDensity(state, boxId) {
  const next = cloneState(state);
  let changedTitle = "";
  next.boxes = next.boxes.map((box) => {
    if (box.id !== boxId || box.portal) return box;
    const density = normalizeBoxDensity(box.density) === "compact" ? "comfortable" : "compact";
    changedTitle = box.title || box.id;
    return { ...box, density };
  });

  return changedTitle ? record(next, `切换盒子密度：${changedTitle}`) : state;
}

export function setWorkspaceTheme(state, theme) {
  const nextTheme = normalizeWorkspaceTheme(theme);
  if (normalizeWorkspaceTheme(state.theme) === nextTheme) return state;

  const next = cloneState(state);
  next.theme = nextTheme;
  return record(next, `切换主题：${getWorkspaceThemeLabel(nextTheme)}`);
}

export function setWorkspaceBoxAppearance(state, appearance) {
  const nextAppearance = normalizeWorkspaceBoxAppearance(appearance);
  if (normalizeWorkspaceBoxAppearance(state.boxAppearance) === nextAppearance) return state;

  const next = cloneState(state);
  next.boxAppearance = nextAppearance;
  return record(next, `切换盒子外观：${getWorkspaceBoxAppearanceLabel(nextAppearance)}`);
}

export function setWorkspaceGridSize(state, gridSize) {
  const nextGridSize = normalizeWorkspaceGridSize(gridSize);
  if (normalizeWorkspaceGridSize(state.gridSize) === nextGridSize) return state;

  const next = cloneState(state);
  next.gridSize = nextGridSize;
  return record(next, `切换网格间距：${getWorkspaceGridLabel(nextGridSize)} ${nextGridSize}px`);
}

export function getWorkspaceVisibility(state) {
  return normalizeWorkspaceVisibility(state?.workspaceVisibility);
}

export function getWorkspaceAutomationState(state) {
  return normalizeWorkspaceAutomationState(state?.workspaceAutomation);
}

export function canRunWorkspaceAutomation(state) {
  return !getWorkspaceAutomationState(state).paused;
}

export function setWorkspaceAutomationPaused(state, paused, options = {}) {
  const current = getWorkspaceAutomationState(state);
  const nextPaused = Boolean(paused);
  const nextReason = nextPaused ? String(options.reason || current.reason || "manual") : "";
  if (current.paused === nextPaused && current.reason === nextReason) return state;

  const updatedAt = options.updatedAt || new Date().toISOString();
  const next = cloneState(state);
  next.workspaceAutomation = {
    paused: nextPaused,
    reason: nextReason,
    updatedAt,
    source: String(options.source || "browser-workbench")
  };
  next.auditTrail = [
    {
      at: updatedAt,
      message: nextPaused ? "已暂停桌面自动整理" : "已恢复桌面自动整理"
    },
    ...next.auditTrail
  ].slice(0, 8);
  return next;
}

export function getWorkspaceLifecycleProfile(state) {
  const automation = getWorkspaceAutomationState(state);
  const startupRestore = getWorkspaceStartupRestoreProfile(state);
  const shellContract = normalizeNativeShellContract(state?.nativeShellContract);
  const trayBinding = shellContract?.bindings?.find((binding) => binding.id === "tray-lifecycle");
  const startupBinding = shellContract?.bindings?.find((binding) => binding.id === "startup-resident");
  const trayActions = [
    buildWorkspaceLifecycleTrayAction("show-workspace", "显示盒子", "tray.showWorkspace", true),
    buildWorkspaceLifecycleTrayAction("hide-workspace", "隐藏盒子", "tray.hideWorkspace", true),
    buildWorkspaceLifecycleTrayAction("peek-workspace", "临时窥视", "tray.peekWorkspace", true),
    buildWorkspaceLifecycleTrayAction(
      "toggle-automation-pause",
      automation.paused ? "恢复整理" : "暂停整理",
      "tray.pauseAutomation",
      true
    ),
    buildWorkspaceLifecycleTrayAction("open-diagnostics", "打开诊断", "tray.openDiagnostics", true),
    buildWorkspaceLifecycleTrayAction("exit-host", "退出宿主", "tray.exit", false, Boolean(trayBinding?.present))
  ];
  const browserReadyCount = trayActions.filter((action) => action.browserReady).length;
  const hostReadyCount = trayActions.filter((action) => action.hostReady).length;

  return {
    mode: "workspace-lifecycle-profile",
    source: "browser-workbench",
    profileVersion: WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION,
    status: trayBinding?.present && startupBinding?.present ? "ready" : "planned",
    automation: {
      ...automation,
      blocksAutomation: automation.paused
    },
    trayMenu: {
      actions: trayActions,
      browserReadyCount,
      hostReadyCount
    },
    nativeBinding: {
      trayLifecycleReady: Boolean(trayBinding?.present),
      startupResidentReady: Boolean(startupBinding?.present),
      contractReady: Boolean(trayBinding || startupBinding)
    },
    summary: {
      trayActionCount: trayActions.length,
      browserReadyCount,
      hostReadyCount,
      automationPaused: automation.paused,
      blocksAutomation: automation.paused,
      sessionRestoreReady: startupRestore.summary.browserReady,
      startupRestoreChecks: startupRestore.summary.pass,
      nativeReady: Boolean(trayBinding?.present && startupBinding?.present)
    },
    nextStep:
      trayBinding?.present && startupBinding?.present
        ? "托盘生命周期和开机常驻宿主绑定已可进入验收。"
        : "把当前浏览器暂停整理、显示/隐藏/窥视和诊断入口映射到原生托盘菜单与开机常驻恢复。"
  };
}

export function getWorkspaceStartupRestoreProfile(state, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const normalizedVisibility = getWorkspaceVisibility(state);
  const automation = getWorkspaceAutomationState(state);
  const hotkeyProfile = getWorkspaceHotkeyProfile(state);
  const shellContract = normalizeNativeShellContract(state?.nativeShellContract);
  const startupBinding = shellContract?.bindings?.find((binding) => binding.id === "startup-resident");
  const boxes = Array.isArray(state?.boxes) ? state.boxes : [];
  const items = Array.isArray(state?.items) ? state.items : [];
  const snapshots = Array.isArray(state?.workspaceSnapshots) ? state.workspaceSnapshots : [];
  const undoCheckpoints = Array.isArray(state?.workspaceUndoStack) ? state.workspaceUndoStack : [];
  const hasScreenProfile = Boolean(state?.screenProfile);
  const checks = [
    buildWorkspaceStartupRestoreCheck(
      "hydrated-state",
      "本地状态",
      boxes.length && items.length ? "pass" : "fail",
      `${boxes.length} 盒 · ${items.length} 项`,
      "启动时需要先从本地存储恢复盒子、项目和工作区设置。"
    ),
    buildWorkspaceStartupRestoreCheck(
      "layout-state",
      "布局状态",
      boxes.length ? "pass" : "fail",
      `${boxes.length} 盒子`,
      "盒子 frame、折叠、固定、视图密度和项目归属需要随工作区恢复。"
    ),
    buildWorkspaceStartupRestoreCheck(
      "visibility-state",
      "显示状态",
      "pass",
      normalizedVisibility,
      "启动后应恢复正常、隐藏或窥视模式，并与托盘菜单状态一致。"
    ),
    buildWorkspaceStartupRestoreCheck(
      "automation-state",
      "整理暂停",
      "pass",
      automation.paused ? "已暂停" : "运行中",
      "暂停整理状态需要在开机常驻恢复时保留，避免登录后自动改动桌面。"
    ),
    buildWorkspaceStartupRestoreCheck(
      "hotkey-profile",
      "热键配置",
      hotkeyProfile.status === "ready" ? "pass" : "warning",
      `${hotkeyProfile.summary.active}/${hotkeyProfile.summary.total}`,
      hotkeyProfile.nextStep
    ),
    buildWorkspaceStartupRestoreCheck(
      "screen-profile",
      "屏幕画像",
      hasScreenProfile ? "pass" : "warning",
      hasScreenProfile ? `${state.screenProfile.displayCount || 1} 屏` : "未采集",
      hasScreenProfile ? "启动恢复可按最近屏幕画像校正桌面画布。" : "启动恢复前建议采集一次屏幕画像，避免跨屏布局误判。"
    ),
    buildWorkspaceStartupRestoreCheck(
      "restore-points",
      "恢复点",
      snapshots.length || undoCheckpoints.length ? "pass" : "warning",
      `${snapshots.length} 快照 · ${undoCheckpoints.length} 撤销`,
      "开机常驻应保留至少一个可回滚路径，便于异常恢复后撤回。"
    ),
    buildWorkspaceStartupRestoreCheck(
      "native-startup-binding",
      "原生自启动",
      startupBinding?.present ? "pass" : "missing",
      startupBinding?.present ? "已绑定" : shellContract ? "契约已固化" : "未检测",
      startupBinding?.present
        ? "原生宿主已暴露 startup-resident 绑定。"
        : "仍需 Electron/Tauri 或 Windows 原生宿主接入开机启动、恢复会话和崩溃重建。"
    )
  ];
  const summary = getWorkspaceStartupRestoreSummary(checks);
  const browserBlocking = checks.filter((check) => ["hydrated-state", "layout-state"].includes(check.id) && check.status === "fail");
  const browserReady = browserBlocking.length === 0 && hotkeyProfile.status !== "missing";
  const status = summary.fail ? "blocked" : summary.missing || summary.warning ? "planned" : "ready";

  return {
    mode: "workspace-startup-restore-profile",
    source: "browser-workbench",
    profileVersion: WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION,
    generatedAt,
    status,
    summary: {
      ...summary,
      browserReady,
      nativeReady: Boolean(startupBinding?.present),
      restorePointCount: snapshots.length + undoCheckpoints.length
    },
    checks,
    restorePlan: [
      "load-local-state",
      "hydrate-workspace",
      "restore-display-profile",
      "restore-visibility-and-automation",
      "register-hotkey-profile",
      "validate-screen-profile",
      "expose-tray-recovery"
    ],
    blockers: checks.filter((check) => check.status === "fail" || check.status === "missing"),
    nextStep: browserReady
      ? "浏览器启动恢复预检已通过；下一步把同一恢复计划接入原生开机常驻。"
      : "先修复本地状态、布局状态或热键配置，再接入原生开机常驻。"
  };
}

export function exportWorkspaceStartupRestoreProfile(state, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceStartupRestoreProfile",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      profile: getWorkspaceStartupRestoreProfile(state, options)
    },
    null,
    2
  );
}

export function getNativeHostLaunchPlan(state, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const shellContract = normalizeNativeShellContract(state?.nativeShellContract);
  const bridgeStatus = normalizeNativeBridgeStatus(state?.nativeBridgeStatus);
  const resourceBaseline = normalizeNativeResourceBaseline(state?.nativeResourceBaseline);
  const hostSmokeReport = normalizeNativeHostSmokeReport(state?.nativeHostSmokeReport);
  const startupRestore = getWorkspaceStartupRestoreProfile(state, { generatedAt });
  const hotkeyProfile = getWorkspaceHotkeyProfile(state);
  const lifecycleProfile = getWorkspaceLifecycleProfile(state);
  const desktopOverlayBinding = getNativeHostLaunchBinding(shellContract, "desktop-overlay");
  const hotkeyBinding = getNativeHostLaunchBinding(shellContract, "global-hotkeys");
  const startupBinding = getNativeHostLaunchBinding(shellContract, "startup-resident");
  const trayBinding = getNativeHostLaunchBinding(shellContract, "tray-lifecycle");
  const phases = [
    buildNativeHostLaunchPhase(
      "host-contract",
      "宿主契约",
      shellContract?.summary?.contractReady ? "pass" : "warning",
      shellContract ? `${shellContract.summary.requiredCount} 绑定 · ${shellContract.summary.acceptanceCount} 验收` : "未检测",
      shellContract
        ? "原生宿主所需 API 和验收项已固化，可作为 Electron/Tauri 迁移输入。"
        : "先在对标面板检测宿主契约，固化桌面覆盖层、热键、开机常驻和托盘绑定。",
      shellContract?.bindings?.map((binding) => binding.id) || [],
      ["nativeShellContract"]
    ),
    buildNativeHostLaunchPhase(
      "workbench-entry",
      "工作台入口",
      "pass",
      "index.html",
      `宿主需要加载静态工作台并保留 ${STORAGE_KEY} 本地状态键。`,
      ["app.loadWorkbench", "storage.persistState"],
      ["index.html", STORAGE_KEY]
    ),
    buildNativeHostLaunchPhase(
      "startup-restore",
      "启动恢复",
      startupRestore.summary.browserReady ? (startupBinding?.present ? "pass" : "warning") : "fail",
      `${startupRestore.summary.pass}/${startupRestore.summary.total}`,
      startupRestore.summary.browserReady
        ? `${startupRestore.nextStep} 宿主需按 ${startupRestore.restorePlan.length} 步恢复计划接入 startup-resident。`
        : startupRestore.nextStep,
      startupBinding?.requiredApis || ["startup.enable", "startup.restoreSession"],
      startupRestore.restorePlan
    ),
    buildNativeHostLaunchPhase(
      "desktop-overlay",
      "桌面覆盖层",
      desktopOverlayBinding?.present ? "pass" : "missing",
      getNativeHostLaunchBindingValue(desktopOverlayBinding),
      desktopOverlayBinding?.present
        ? "宿主已暴露桌面层窗口绑定，可进入多屏、焦点和恢复验收。"
        : "需要宿主把盒子窗口置于真实桌面层，并同步多屏边界和布局恢复。",
      desktopOverlayBinding?.requiredApis || ["overlay.create", "overlay.setDesktopLevel", "overlay.syncDisplays", "overlay.restoreLayout"],
      ["desktop-window", "display-sync", "layout-restore"]
    ),
    buildNativeHostLaunchPhase(
      "global-hotkeys",
      "全局热键",
      hotkeyBinding?.present ? (hotkeyProfile.status === "ready" ? "pass" : "warning") : "missing",
      `${hotkeyProfile.summary.active}/${hotkeyProfile.summary.total}`,
      hotkeyBinding?.present
        ? hotkeyProfile.nextStep
        : "浏览器热键已形成基线，宿主仍需注册 OS 级隐藏、窥视和恢复快捷键。",
      hotkeyBinding?.requiredApis || ["hotkeys.register", "hotkeys.detectConflict", "hotkeys.dispatchVisibility"],
      hotkeyProfile.bindings.map((binding) => `${binding.hostAction}:${binding.keys}`)
    ),
    buildNativeHostLaunchPhase(
      "tray-lifecycle",
      "托盘生命周期",
      trayBinding?.present ? "pass" : "missing",
      `${lifecycleProfile.trayMenu.browserReadyCount}/${lifecycleProfile.summary.trayActionCount}`,
      trayBinding?.present
        ? lifecycleProfile.nextStep
        : "宿主托盘需映射显示、隐藏、窥视、暂停整理、诊断和退出动作。",
      trayBinding?.requiredApis || ["tray.create", "tray.updateMenu", "tray.pauseAutomation", "tray.exit"],
      lifecycleProfile.trayMenu.actions.map((action) => action.hostAction)
    ),
    buildNativeHostLaunchPhase(
      "filesystem-bridge",
      "真实桌面桥接",
      bridgeStatus ? (bridgeStatus.summary.filesystemBridgeReady ? "pass" : "warning") : "missing",
      bridgeStatus ? `${bridgeStatus.summary.endpointCount} 端点` : "未检测",
      bridgeStatus
        ? `${bridgeStatus.nextStep || "开发期桥接已检测。"} 宿主阶段需迁入权限边界。`
        : "先检测开发期真实桌面桥接，再把扫描、移动、撤销、重命名和门户打开迁入宿主。",
      ["desktop.scan", "desktop.move", "desktop.undo", "portal.open"],
      bridgeStatus?.endpoints?.map((endpoint) => `${endpoint.method} ${endpoint.path}`) || []
    ),
    buildNativeHostLaunchPhase(
      "host-smoke",
      "宿主自检",
      getNativeHostSmokeLaunchStatus(hostSmokeReport),
      hostSmokeReport ? `${hostSmokeReport.summary.pass}/${hostSmokeReport.summary.total}` : "未采集",
      hostSmokeReport
        ? hostSmokeReport.nextStep || "原生宿主自检已采集，继续处理未通过项。"
        : "运行原生宿主 smoke test，确认工作台入口、宿主绑定、桥接端点和资源预算。",
      ["native.hostSmoke", "diagnostics.resourceBudget", "native.shellContract"],
      hostSmokeReport?.checks?.map((check) => `${check.id}:${check.status}`) || ["nativeHostSmokeReport"]
    ),
    buildNativeHostLaunchPhase(
      "resource-smoke",
      "资源复测",
      resourceBaseline ? (resourceBaseline.summary.withinBudget ? "pass" : "warning") : "missing",
      resourceBaseline ? `${resourceBaseline.metrics.rssMb}MB RSS · ${resourceBaseline.metrics.heapUsedMb}MB heap` : "未采集",
      resourceBaseline
        ? resourceBaseline.nextStep
        : "宿主启动后需要重新采集 RSS、Heap、CPU、冷启动和空闲占用基线。",
      ["diagnostics.resourceBudget", "diagnostics.startupTiming", "diagnostics.idleProbe"],
      ["nativeResourceBaseline"]
    )
  ];
  const summary = getNativeHostLaunchSummary(phases);
  const browserBaselineReady = startupRestore.summary.browserReady && hotkeyProfile.summary.ready;
  const hostBindingReady = Boolean(shellContract?.summary?.hostBindingReady);
  const launchReady = browserBaselineReady && hostBindingReady && !summary.fail && !summary.missing && !summary.warning;
  const status = summary.fail ? "blocked" : launchReady ? "ready" : "planned";

  return {
    mode: "native-host-launch-plan",
    source: "browser-workbench",
    profileVersion: WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION,
    generatedAt,
    status,
    summary: {
      ...summary,
      browserBaselineReady,
      hostBindingReady,
      launchReady
    },
    entrypoints: {
      workbench: "index.html",
      storageKey: STORAGE_KEY,
      benchmarkExport: "cleardesker.workspaceSnapshotBenchmarkReport",
      startupExport: "cleardesker.workspaceStartupRestoreProfile"
    },
    runtimeTargets: [
      {
        id: "electron",
        label: "Electron",
        hostSurface: "BrowserWindow + preload bridge + globalShortcut + Tray",
        fit: "Windows 托盘、全局热键和开机启动能力成熟，适合作为第一版原生壳。"
      },
      {
        id: "tauri",
        label: "Tauri",
        hostSurface: "Webview window + commands + tray plugin",
        fit: "更轻量，但桌面层窗口、全局热键和启动项需要逐项验证插件能力。"
      }
    ],
    phases,
    hostApiPlan: (shellContract?.bindings || []).map((binding) => ({
      id: binding.id,
      label: binding.label,
      phase: binding.phase,
      target: binding.target,
      present: binding.present,
      requiredApis: [...binding.requiredApis],
      acceptance: [...binding.acceptance]
    })),
    acceptanceQueue: phases
      .filter((phase) => phase.status !== "pass")
      .map((phase) => ({
        id: phase.id,
        label: phase.label,
        status: phase.status,
        detail: phase.detail
      })),
    nextStep: getNativeHostLaunchPlanNextStep(status, summary, shellContract, startupRestore)
  };
}

export function exportNativeHostLaunchPlan(state, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.nativeHostLaunchPlan",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      plan: getNativeHostLaunchPlan(state, options)
    },
    null,
    2
  );
}

export function getWorkspaceHotkeyProfile(state) {
  const bindings = normalizeWorkspaceHotkeyBindings(state?.workspaceHotkeys);
  const shellContract = normalizeNativeShellContract(state?.nativeShellContract);
  const globalHotkeyBinding = shellContract?.bindings?.find((binding) => binding.id === "global-hotkeys");
  const conflicts = getWorkspaceHotkeyConflicts(bindings);
  const enabledBindings = bindings.filter((binding) => binding.enabled);
  const conflictedActionIds = new Set(conflicts.flatMap((conflict) => conflict.actionIds || []));
  const activeBindings = enabledBindings.filter((binding) => binding.keys && !conflictedActionIds.has(binding.actionId));
  const status = !enabledBindings.length ? "missing" : conflicts.length ? "warning" : "ready";
  const hostBindingReady = Boolean(globalHotkeyBinding?.present);

  return {
    mode: "workspace-hotkey-profile",
    source: "browser-workbench",
    profileVersion: WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION,
    status,
    bindings,
    conflicts,
    summary: {
      total: bindings.length,
      enabled: enabledBindings.length,
      active: activeBindings.length,
      conflicts: conflicts.length,
      ready: status === "ready"
    },
    nativeBinding: {
      id: "global-hotkeys",
      hostBindingReady,
      nativeDispatchReady: hostBindingReady && status === "ready",
      contractReady: Boolean(globalHotkeyBinding)
    },
    nextStep: getWorkspaceHotkeyProfileNextStep(status, hostBindingReady)
  };
}

export function matchWorkspaceHotkeyEvent(state, event) {
  if (!event || event.defaultPrevented) return null;
  const keys = normalizeWorkspaceHotkeyEvent(event);
  if (!keys) return null;
  const profile = getWorkspaceHotkeyProfile(state);
  const conflictedActionIds = new Set(profile.conflicts.flatMap((conflict) => conflict.actionIds || []));
  const binding = profile.bindings.find(
    (entry) => entry.enabled && entry.keys === keys && !conflictedActionIds.has(entry.actionId)
  );
  return binding ? { ...binding, keys } : null;
}

export function setWorkspaceHotkeyBinding(state, actionId, updates = {}) {
  const bindings = normalizeWorkspaceHotkeyBindings(state?.workspaceHotkeys);
  const targetId = String(actionId || "");
  if (!bindings.some((binding) => binding.actionId === targetId)) return state;
  const nextBindings = bindings.map((binding) => {
    if (binding.actionId !== targetId) return binding;
    return {
      ...binding,
      keys: "keys" in updates ? normalizeWorkspaceHotkeyKeys(updates.keys, binding.keys) : binding.keys,
      enabled: "enabled" in updates ? Boolean(updates.enabled) : binding.enabled
    };
  });
  if (JSON.stringify(bindings) === JSON.stringify(nextBindings)) return state;

  const next = cloneState(state);
  next.workspaceHotkeys = nextBindings;
  const target = nextBindings.find((binding) => binding.actionId === targetId);
  return record(next, target ? `更新工作区热键：${target.label} ${target.keys}` : "更新工作区热键");
}

function getWorkspaceHotkeyConflicts(bindings) {
  const conflicts = [];
  const enabled = bindings.filter((binding) => binding.enabled);
  const byKeys = new Map();
  const reserved = new Map(
    WORKSPACE_RESERVED_HOTKEYS.map((entry) => [normalizeWorkspaceHotkeyKeys(entry.keys), entry]).filter(([keys]) => keys)
  );

  for (const binding of enabled) {
    if (!binding.keys) {
      conflicts.push({
        id: `${binding.actionId}-empty`,
        type: "invalid",
        keys: "",
        actionIds: [binding.actionId],
        message: `${binding.label} 缺少可注册热键。`
      });
      continue;
    }
    if (!hasWorkspaceHotkeyModifier(binding.keys)) {
      conflicts.push({
        id: `${binding.actionId}-weak`,
        type: "weak-modifier",
        keys: binding.keys,
        actionIds: [binding.actionId],
        message: `${binding.label} 需要至少包含 Ctrl、Alt 或 Meta 修饰键。`
      });
    }
    const reservedEntry = reserved.get(binding.keys);
    if (reservedEntry) {
      conflicts.push({
        id: `${binding.actionId}-reserved`,
        type: "reserved",
        keys: binding.keys,
        actionIds: [binding.actionId],
        reservedId: reservedEntry.id,
        message: `${binding.label} 与内置快捷键「${reservedEntry.label}」冲突。`
      });
    }
    const list = byKeys.get(binding.keys) || [];
    list.push(binding);
    byKeys.set(binding.keys, list);
  }

  for (const [keys, list] of byKeys) {
    if (list.length < 2) continue;
    conflicts.push({
      id: `${keys.toLowerCase().replaceAll("+", "-")}-duplicate`,
      type: "duplicate",
      keys,
      actionIds: list.map((binding) => binding.actionId),
      message: `${keys} 被多个工作区热键复用。`
    });
  }

  return conflicts.slice(0, 12);
}

function hasWorkspaceHotkeyModifier(keys) {
  return String(keys || "")
    .split("+")
    .some((part) => ["Ctrl", "Alt", "Meta"].includes(part));
}

function getWorkspaceHotkeyProfileNextStep(status, hostBindingReady) {
  if (status === "missing") return "先启用隐藏、窥视和恢复的工作区热键。";
  if (status === "warning") return "先处理重复、保留键或缺少修饰键的热键冲突，再交给原生宿主注册。";
  if (hostBindingReady) return "浏览器热键和原生宿主绑定均已就绪，可执行 OS 级热键验收。";
  return "浏览器热键已就绪；下一步把同一套动作映射到 OS 级 hotkeys.dispatchVisibility。";
}

function buildWorkspaceLifecycleTrayAction(id, label, hostAction, browserReady, hostReady = false) {
  return {
    id,
    label,
    hostAction,
    browserReady: Boolean(browserReady),
    hostReady: Boolean(hostReady)
  };
}

function buildWorkspaceStartupRestoreCheck(id, label, status, value, detail) {
  return { id, label, status, value, detail };
}

function getWorkspaceStartupRestoreSummary(checks) {
  const summary = { total: checks.length, pass: 0, warning: 0, fail: 0, missing: 0 };
  for (const check of checks) {
    if (check.status === "pass") summary.pass += 1;
    else if (check.status === "fail") summary.fail += 1;
    else if (check.status === "missing") summary.missing += 1;
    else summary.warning += 1;
  }
  return summary;
}

function getNativeHostLaunchBinding(contract, id) {
  return contract?.bindings?.find((binding) => binding.id === id) || null;
}

function getNativeHostLaunchBindingValue(binding) {
  if (!binding) return "未检测";
  return `${binding.present ? "已绑定" : "待绑定"} · ${binding.requiredApiCount || binding.requiredApis.length} API`;
}

function getNativeHostSmokeLaunchStatus(report) {
  if (!report) return "missing";
  if (report.summary.fail) return "fail";
  if (report.summary.missing || report.summary.warning) return "warning";
  return "pass";
}

function buildNativeHostLaunchPhase(id, label, status, value, detail, requirements = [], outputs = []) {
  return {
    id,
    label,
    status,
    value,
    detail,
    requirements: requirements.map(String).filter(Boolean).slice(0, 12),
    outputs: outputs.map(String).filter(Boolean).slice(0, 12)
  };
}

function getNativeHostLaunchSummary(phases) {
  const summary = { total: phases.length, pass: 0, warning: 0, fail: 0, missing: 0 };
  for (const phase of phases) {
    if (phase.status === "pass") summary.pass += 1;
    else if (phase.status === "fail") summary.fail += 1;
    else if (phase.status === "missing") summary.missing += 1;
    else summary.warning += 1;
  }
  return summary;
}

function getNativeHostLaunchPlanNextStep(status, summary, shellContract, startupRestore) {
  if (status === "ready") return "宿主启动计划已满足，可进入真实 Electron/Tauri 壳验收。";
  if (!startupRestore.summary.browserReady) return "先修复浏览器启动恢复预检，再把恢复链路交给原生宿主。";
  if (!shellContract?.summary?.contractReady) return "先检测并固化原生宿主契约，再按计划实现宿主 API。";
  if (summary.missing) return "优先实现缺失的桌面覆盖层、全局热键、托盘、真实桌面桥接和资源复测阶段。";
  if (summary.warning) return "复核预警阶段，补齐启动恢复、热键冲突和资源预算验收。";
  return "继续执行原生壳 smoke test，并把结果回填到对标基线。";
}

export function setWorkspaceVisibility(state, visibility) {
  const nextVisibility = normalizeWorkspaceVisibility(visibility);
  if (getWorkspaceVisibility(state) === nextVisibility) return state;

  const next = cloneState(state);
  next.workspaceVisibility = nextVisibility;
  return record(next, `桌面显示模式：${getWorkspaceVisibilityLabel(nextVisibility)}`);
}

export function setWorkspaceDisplayProfile(state, displayProfile) {
  const nextDisplayProfile = normalizeWorkspaceDisplayProfile(displayProfile);
  if (normalizeWorkspaceDisplayProfile(state.displayProfile) === nextDisplayProfile) return state;

  const next = cloneState(state);
  const migration = getWorkspaceDisplayMigrationPreview(next, nextDisplayProfile);
  next.displayProfile = nextDisplayProfile;
  const bounds = getWorkspaceDisplayBounds(nextDisplayProfile);
  next.boxes = next.boxes.map((box) => clampBox(box, bounds));
  next.lastDisplayMigration = migration;
  return record(
    next,
    migration.migratedCount
      ? `切换显示布局：${getWorkspaceDisplayLabel(nextDisplayProfile)}，迁移 ${migration.migratedCount} 个盒子`
      : `切换显示布局：${getWorkspaceDisplayLabel(nextDisplayProfile)}`
  );
}

export function getRuleSuggestionWeightMode(state) {
  return normalizeRuleSuggestionWeightMode(state?.ruleSuggestionWeightMode);
}

export function getRuleSuggestionWeightModeLabel(mode) {
  return RULE_SUGGESTION_WEIGHT_PRESETS[normalizeRuleSuggestionWeightMode(mode)].label;
}

export function getRuleSuggestionWeightModeNote(mode) {
  return RULE_SUGGESTION_WEIGHT_PRESETS[normalizeRuleSuggestionWeightMode(mode)].note;
}

export function setRuleSuggestionWeightMode(state, mode) {
  const nextMode = normalizeRuleSuggestionWeightMode(mode);
  if (getRuleSuggestionWeightMode(state) === nextMode) return state;

  const next = cloneState(state);
  next.ruleSuggestionWeightMode = nextMode;
  return record(next, `切换扫描建议权重：${getRuleSuggestionWeightModeLabel(nextMode)}`);
}

export function toggleSelection(state, itemId, force) {
  const selected = new Set(state.selectedIds);
  const shouldSelect = typeof force === "boolean" ? force : !selected.has(itemId);
  if (shouldSelect) selected.add(itemId);
  else selected.delete(itemId);

  return {
    ...state,
    selectedIds: [...selected]
  };
}

export function togglePortalItemSelection(state, itemId, force) {
  const visibleIds = new Set((state.portalItems || []).map((item) => item.id));
  if (!visibleIds.has(itemId)) return state;

  const selected = new Set((state.selectedPortalItemIds || []).filter((id) => visibleIds.has(id)));
  const shouldSelect = typeof force === "boolean" ? force : !selected.has(itemId);
  if (shouldSelect) selected.add(itemId);
  else selected.delete(itemId);

  return {
    ...state,
    selectedPortalItemIds: [...selected]
  };
}

export function clearSelection(state) {
  return {
    ...state,
    selectedIds: []
  };
}

export function clearPortalSelection(state) {
  if (!(state.selectedPortalItemIds || []).length) return state;
  return {
    ...state,
    selectedPortalItemIds: []
  };
}

export function selectVisibleItems(state, boxId) {
  const visibleIds = getVisibleItems(state)
    .filter((item) => !boxId || item.boxId === boxId)
    .map((item) => item.id);

  return {
    ...state,
    selectedIds: visibleIds
  };
}

export function selectVisiblePortalItems(state) {
  const visibleIds = (state.portalItems || []).filter((item) => item.path).map((item) => item.id);

  return {
    ...state,
    selectedPortalItemIds: visibleIds
  };
}

export function getPortalSort(state) {
  return normalizePortalSort(state?.portalSort);
}

export function setPortalSort(state, key, direction) {
  const nextSort = normalizePortalSort(typeof key === "object" ? key : { key, direction });
  const currentSort = getPortalSort(state);
  if (currentSort.key === nextSort.key && currentSort.direction === nextSort.direction) return state;

  const next = cloneState(state);
  next.portalSort = nextSort;
  next.portalItems = sortPortalItems(next.portalItems, nextSort);
  next.lastPortalPathCopyResult = null;

  return record(next, `切换文件夹门户排序：${getPortalSortLabel(nextSort)}`);
}

export function getPortalSortLabel(sort = DEFAULT_PORTAL_SORT) {
  const normalized = normalizePortalSort(sort);
  const labels = {
    natural: "原顺序",
    name: "名称",
    kind: "类型",
    modified: "修改时间",
    size: "大小"
  };
  const directionLabel = normalized.direction === "desc" ? "降序" : "升序";
  return normalized.key === "natural" ? labels.natural : `${labels[normalized.key]}${directionLabel}`;
}

export function sortPortalItems(items = [], sort = DEFAULT_PORTAL_SORT) {
  const normalized = normalizePortalSort(sort);
  const normalizedItems = (Array.isArray(items) ? items : []).map(normalizePortalItem).filter(Boolean);
  if (normalized.key === "natural") return normalizedItems;

  const direction = normalized.direction === "desc" ? -1 : 1;
  return normalizedItems
    .map((item, index) => ({ item, index }))
    .sort((left, right) => {
      const primary = comparePortalItems(left.item, right.item, normalized.key);
      if (primary !== 0) return primary * direction;
      const secondary = comparePortalItems(left.item, right.item, "name");
      if (secondary !== 0) return secondary;
      return left.index - right.index;
    })
    .map((entry) => entry.item);
}

export function selectItemsInRect(state, itemRects, selectionRect, options = {}) {
  const visibleIds = new Set(getVisibleItems(state).map((item) => item.id));
  const selected = new Set(options.additive ? state.selectedIds.filter((id) => state.items.some((item) => item.id === id)) : []);
  const marquee = normalizeRect(selectionRect);

  for (const itemRect of itemRects || []) {
    const itemId = itemRect?.itemId || itemRect?.id;
    if (!itemId || !visibleIds.has(itemId)) continue;
    if (rectsIntersect(marquee, normalizeRect(itemRect))) selected.add(itemId);
  }

  return {
    ...state,
    selectedIds: [...selected]
  };
}

export function buildItemDragModel(state, itemId) {
  const item = state.items.find((entry) => entry.id === itemId);
  if (!item) return null;

  const selected = new Set(state.selectedIds || []);
  const ids = selected.has(itemId) && selected.size > 1 ? [...selected] : [itemId];
  const items = ids.map((id) => state.items.find((entry) => entry.id === id)).filter(Boolean);
  const boxesById = new Map(state.boxes.map((box) => [box.id, box]));
  const boxTitles = [
    ...new Set(
      items
        .map((entry) => boxesById.get(entry.boxId)?.title || entry.boxId)
        .filter(Boolean)
    )
  ];

  return {
    ids: items.map((entry) => entry.id),
    count: items.length,
    title: items.length > 1 ? `移动 ${items.length} 项` : items[0]?.name || "移动项目",
    subtitle: boxTitles.length > 1 ? `${boxTitles.length} 个来源盒子` : boxTitles[0] || "",
    names: items.map((entry) => entry.name)
  };
}

export function buildContextMenuModel(state, target) {
  if (!target || typeof target !== "object") return null;

  if (target.type === "item") {
    const item = state.items.find((entry) => entry.id === target.itemId);
    if (!item) return null;

    const box = state.boxes.find((entry) => entry.id === item.boxId);
    const selected = state.selectedIds.includes(item.id);
    const moveIds = selected && state.selectedIds.length > 1 ? [...state.selectedIds] : [item.id];
    const selectedItems = state.items.filter((entry) => moveIds.includes(entry.id));
    const canOpenPath = Boolean(item.path && state.lastDesktopScan?.path);
    const canBatchDesktopPath =
      moveIds.length > 1 && Boolean(state.lastDesktopScan?.path) && selectedItems.every((entry) => Boolean(entry.path));
    const desktopPathDisabled = moveIds.length > 1 ? !canBatchDesktopPath : !canOpenPath;
    const desktopFolderFavorite = item.kind === "folder" && isPortalFavorite(state, item.path);

    return {
      type: "item",
      targetId: item.id,
      title: item.name,
      subtitle: box?.title || item.boxId,
      moveIds,
      items: [
        contextMenuGroup("选择"),
        { id: "toggle-item-selection", label: selected ? "取消选择项目" : "选择项目", tone: "selection" },
        { id: "select-current-box", label: "选择所在盒子", tone: "selection" },
        contextMenuGroup("真实桌面"),
        {
          id: "open-desktop-item",
          label: canBatchDesktopPath ? `打开所选 ${moveIds.length} 项预检` : "打开项目",
          disabled: desktopPathDisabled,
          tone: "system"
        },
        {
          id: "reveal-desktop-item",
          label: canBatchDesktopPath ? `定位所选 ${moveIds.length} 项位置` : "打开所在位置",
          disabled: desktopPathDisabled,
          tone: "system"
        },
        ...(item.kind === "folder"
          ? [
              {
                id: "open-desktop-folder-portal",
                label: "在门户中查看文件夹",
                disabled: moveIds.length > 1 || !canOpenPath,
                tone: "primary"
              },
              {
                id: "toggle-desktop-folder-favorite",
                label: desktopFolderFavorite ? "取消门户常用" : "收藏到门户常用",
                disabled: moveIds.length > 1 || !canOpenPath,
                tone: "system"
              }
            ]
          : []),
        {
          id: "copy-desktop-path",
          label: canBatchDesktopPath ? `复制所选 ${moveIds.length} 项路径` : "复制路径",
          disabled: desktopPathDisabled,
          tone: "system"
        },
        {
          id: "copy-desktop-name",
          label: canBatchDesktopPath ? `复制所选 ${moveIds.length} 项名称` : "复制名称",
          disabled: desktopPathDisabled,
          tone: "system"
        },
        {
          id: "copy-desktop-list",
          label: canBatchDesktopPath ? `复制所选 ${moveIds.length} 项清单` : "复制清单",
          disabled: desktopPathDisabled,
          tone: "system"
        },
        {
          id: "show-desktop-properties",
          label: canBatchDesktopPath ? `查看所选 ${moveIds.length} 项属性` : "查看属性",
          disabled: desktopPathDisabled,
          tone: "system"
        },
        {
          id: "rename-desktop-item",
          label: canBatchDesktopPath ? `批量重命名 ${moveIds.length} 项预案` : "重命名预案",
          disabled: desktopPathDisabled,
          tone: "primary"
        },
        {
          id: "preview-delete-desktop-item",
          label: canBatchDesktopPath ? `删除所选 ${moveIds.length} 项预案` : "删除预案",
          disabled: desktopPathDisabled,
          tone: "danger"
        },
        contextMenuGroup("移动到盒子"),
        ...state.boxes.map((entry) => ({
          id: "move-to-box",
          boxId: entry.id,
          label: moveIds.length > 1 ? `移动所选 ${moveIds.length} 项到 ${entry.title}` : `移动到 ${entry.title}`,
          disabled: selectedItems.length > 0 && selectedItems.every((selectedItem) => selectedItem.boxId === entry.id),
          tone: "move"
        }))
      ]
    };
  }

  if (target.type === "portal-item") {
    const item = state.portalItems.find((entry) => entry.id === target.itemId);
    if (!item) return null;
    const hasPath = Boolean(item.path);
    const isFolder = item.kind === "folder";

    return {
      type: "portal-item",
      targetId: item.id,
      title: item.name,
      subtitle: isFolder ? "文件夹门户 · 文件夹" : "文件夹门户 · 文件",
      items: [
        contextMenuGroup("文件夹门户"),
        ...(isFolder ? [{ id: "enter-portal-folder", label: "进入文件夹", disabled: !hasPath, tone: "primary" }] : []),
        ...(isFolder ? [] : [{ id: "open-portal-item", label: "打开文件", disabled: !hasPath, tone: "primary" }]),
        { id: "reveal-portal-item", label: "打开所在位置", disabled: !hasPath, tone: "system" },
        contextMenuGroup("同步"),
        { id: "refresh-portal-box", label: "刷新文件夹门户", tone: "sync" }
      ]
    };
  }

  if (target.type === "box") {
    const box = state.boxes.find((entry) => entry.id === target.boxId);
    if (!box) return null;
    if (box.portal) {
      const visibleItems = getVisibleItems(state).filter((item) => item.boxId === box.id);
      const selectedItems = state.items.filter((item) => state.selectedIds.includes(item.id));
      const canMoveSelection = selectedItems.some((item) => item.boxId !== box.id);

      return {
        type: "box",
        targetId: box.id,
        title: box.title,
        subtitle: `${visibleItems.length} 项`,
        items: [
          contextMenuGroup("同步"),
          { id: "refresh-portal-box", label: "刷新文件夹门户", tone: "sync" },
          contextMenuGroup("选择与移动"),
          {
            id: "clear-context-selection",
            label: state.selectedIds.length ? `取消选择 ${state.selectedIds.length} 项` : "取消当前选择",
            disabled: !state.selectedIds.length,
            tone: "selection"
          },
          { id: "select-box-items", label: "选择盒内项目", disabled: visibleItems.length === 0, tone: "selection" },
          {
            id: "move-selected-here",
            boxId: box.id,
            label: state.selectedIds.length ? `移动所选 ${state.selectedIds.length} 项到这里` : "移动所选项目到这里",
            disabled: !canMoveSelection,
            tone: "move"
          },
          contextMenuGroup("盒子状态"),
          { id: "toggle-box-pin", label: box.pinned ? "取消固定盒子" : "固定盒子", tone: "box" },
          { id: "toggle-box-collapse", label: box.collapsed ? "展开盒子" : "折叠盒子", tone: "box" }
        ]
      };
    }
  }

  if (target.type === "box") {
    const box = state.boxes.find((entry) => entry.id === target.boxId);
    if (!box) return null;

    const visibleItems = getVisibleItems(state).filter((item) => item.boxId === box.id);
    const selectedItems = state.items.filter((item) => state.selectedIds.includes(item.id));
    const canMoveSelection = selectedItems.some((item) => item.boxId !== box.id);

    return {
      type: "box",
      targetId: box.id,
      title: box.title,
      subtitle: `${visibleItems.length} 项`,
      items: [
        contextMenuGroup("同步"),
        { id: "refresh-current-box", label: "刷新当前盒子", tone: "sync" },
        { id: "refresh-desktop-box", label: "刷新真实桌面", tone: "sync" },
        contextMenuGroup("选择与移动"),
        {
          id: "clear-context-selection",
          label: state.selectedIds.length ? `取消选择 ${state.selectedIds.length} 项` : "取消当前选择",
          disabled: !state.selectedIds.length,
          tone: "selection"
        },
        { id: "select-box-items", label: "选择盒内项目", disabled: visibleItems.length === 0, tone: "selection" },
        {
          id: "move-selected-here",
          boxId: box.id,
          label: state.selectedIds.length ? `移动所选 ${state.selectedIds.length} 项到这里` : "移动所选项目到这里",
          disabled: !canMoveSelection,
          tone: "move"
        },
        contextMenuGroup("盒子状态"),
        {
          id: "toggle-box-view",
          label: normalizeBoxViewMode(box.viewMode) === "columns" ? "切换为单列列表" : "切换为多列列表",
          tone: "box"
        },
        {
          id: "toggle-box-density",
          label: normalizeBoxDensity(box.density) === "compact" ? "切换为舒适密度" : "切换为紧凑密度",
          tone: "box"
        },
        { id: "toggle-box-pin", label: box.pinned ? "取消固定盒子" : "固定盒子", tone: "box" },
        { id: "toggle-box-collapse", label: box.collapsed ? "展开盒子" : "折叠盒子", tone: "box" }
      ]
    };
  }

  return null;
}

function contextMenuGroup(label) {
  return {
    id: `group-${String(label || "").trim().replace(/\s+/g, "-")}`,
    group: true,
    label
  };
}

export function createWorkspaceSnapshot(state, options = {}) {
  const next = cloneState(state);
  const createdAt = options.createdAt || new Date().toISOString();
  const name = String(options.name || `快照 ${next.workspaceSnapshots.length + 1}`).trim() || "布局快照";
  const snapshot = {
    id: options.id || `snapshot-${createdAt.replace(/[^0-9A-Za-z]/g, "")}-${Math.random().toString(16).slice(2, 8)}`,
    name,
    createdAt,
    theme: normalizeWorkspaceTheme(next.theme),
    boxAppearance: normalizeWorkspaceBoxAppearance(next.boxAppearance),
    gridSize: normalizeWorkspaceGridSize(next.gridSize),
    displayProfile: normalizeWorkspaceDisplayProfile(next.displayProfile),
    screenProfile: normalizeWorkspaceScreenProfile(next.screenProfile),
    summary: {
      boxes: next.boxes.length,
      items: next.items.length
    },
    boxes: next.boxes.map(snapshotBox),
    items: next.items.map((item) => ({
      id: item.id,
      name: item.name,
      boxId: item.boxId
    }))
  };

  next.workspaceSnapshots = [snapshot, ...next.workspaceSnapshots].slice(0, 8);
  return record(next, `保存布局快照：${name}`);
}

export function restoreWorkspaceSnapshot(state, snapshotId, options = {}) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) return state;

  const restoredAt = options.restoredAt || new Date().toISOString();
  const diff = getWorkspaceSnapshotDiff(state, snapshotId);
  const risk = getWorkspaceSnapshotRestoreRisk(diff);
  if (risk.level === "high" && options.confirmHighRisk !== true) return state;
  const next = cloneState(state);
  const boxesById = new Map(snapshot.boxes.map((box) => [box.id, box]));
  const itemBoxesById = new Map(snapshot.items.map((item) => [item.id, item.boxId]));
  const knownBoxIds = new Set(next.boxes.map((box) => box.id));

  next.theme = normalizeWorkspaceTheme(snapshot.theme);
  next.boxAppearance = normalizeWorkspaceBoxAppearance(snapshot.boxAppearance);
  next.gridSize = normalizeWorkspaceGridSize(snapshot.gridSize);
  next.displayProfile = normalizeWorkspaceDisplayProfile(snapshot.displayProfile);
  const bounds = getWorkspaceDisplayBounds(next.displayProfile);
  next.boxes = next.boxes.map((box) => (boxesById.has(box.id) ? restoreSnapshotBoxFrame(box, boxesById.get(box.id), bounds) : box));
  next.items = next.items.map((item) => {
    const boxId = itemBoxesById.get(item.id);
    return boxId && knownBoxIds.has(boxId) ? { ...item, boxId } : item;
  });
  next.selectedIds = [];
  next.lastArrangePlan = null;
  next.lastExecutionPreview = null;
  next.lastExecutionResult = null;
  next.lastUndoResult = null;
  next.lastReconcileResult = null;
  next.workspaceSnapshotDiagnostics = addWorkspaceSnapshotDiagnostic(
    next.workspaceSnapshotDiagnostics,
    buildWorkspaceSnapshotRestoreDiagnostic(snapshot, diff, { createdAt: restoredAt })
  );

  return record(next, `恢复布局快照：${snapshot.name}`);
}

export function getWorkspaceSnapshotBoxRestorePreview(state, snapshotId, boxId) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  const normalizedBoxId = String(boxId || "");
  if (!snapshot) {
    return {
      mode: "workspace-snapshot-box-restore-preview",
      valid: false,
      status: "invalid",
      snapshotId: String(snapshotId || ""),
      snapshotName: "",
      boxId: normalizedBoxId,
      boxTitle: normalizedBoxId,
      message: "快照不存在",
      nextStep: "请选择仍在快照列表中的记录。",
      summary: {
        changedBoxes: 0,
        movedItems: 0,
        missingItems: 0,
        incomingItems: 0,
        outgoingItems: 0,
        retainedExtraItems: 0
      },
      risk: {
        level: "invalid",
        label: "不可恢复",
        score: 0,
        reasons: ["快照不存在"]
      },
      diff: getWorkspaceSnapshotBoxRestoreDiff(state, null, normalizedBoxId)
    };
  }

  const snapshotBox = (snapshot.boxes || []).find((box) => box.id === normalizedBoxId);
  const currentBox = (state.boxes || []).find((box) => box.id === normalizedBoxId);
  if (!snapshotBox || !currentBox) {
    return {
      mode: "workspace-snapshot-box-restore-preview",
      valid: false,
      status: "invalid",
      snapshotId: snapshot.id,
      snapshotName: snapshot.name || snapshot.id,
      boxId: normalizedBoxId,
      boxTitle: currentBox?.title || snapshotBox?.title || normalizedBoxId,
      message: !snapshotBox ? "快照中没有这个盒子" : "当前工作区没有这个盒子",
      nextStep: !snapshotBox ? "请选择快照中记录过的盒子。" : "先重新建立同 ID 的盒子，或使用跨设备快照映射导入。",
      summary: {
        changedBoxes: 0,
        movedItems: 0,
        missingItems: 0,
        incomingItems: 0,
        outgoingItems: 0,
        retainedExtraItems: 0
      },
      risk: {
        level: "invalid",
        label: "不可恢复",
        score: 0,
        reasons: [!snapshotBox ? "快照中没有这个盒子" : "当前工作区没有这个盒子"]
      },
      diff: getWorkspaceSnapshotBoxRestoreDiff(state, snapshot, normalizedBoxId)
    };
  }

  const diff = getWorkspaceSnapshotBoxRestoreDiff(state, snapshot, normalizedBoxId);
  const risk = getWorkspaceSnapshotRestoreRisk(diff);
  const boxTitle = currentBox.title || snapshotBox.title || normalizedBoxId;
  return {
    mode: "workspace-snapshot-box-restore-preview",
    valid: true,
    status: risk.level === "high" ? "warning" : "ready",
    snapshotId: snapshot.id,
    snapshotName: snapshot.name || snapshot.id,
    boxId: normalizedBoxId,
    boxTitle,
    message: `按盒恢复前风险：${risk.label}`,
    nextStep:
      risk.level === "high"
        ? "先复核这个盒子的缺失项目，再执行按盒恢复。"
        : "只会恢复这个盒子的框架和快照记录的项目归属。",
    summary: {
      changedBoxes: diff.changedBoxes || 0,
      movedItems: diff.movedItems || 0,
      missingItems: diff.missingItems || 0,
      incomingItems: diff.details?.incomingItems?.length || 0,
      outgoingItems: diff.details?.outgoingItems?.length || 0,
      retainedExtraItems: diff.details?.retainedExtraItems?.length || 0
    },
    risk,
    diff
  };
}

export function restoreWorkspaceSnapshotBox(state, snapshotId, boxId, options = {}) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) return state;

  const normalizedBoxId = String(boxId || "");
  const snapshotBox = (snapshot.boxes || []).find((box) => box.id === normalizedBoxId);
  const currentBox = (state.boxes || []).find((box) => box.id === normalizedBoxId);
  if (!snapshotBox || !currentBox) return state;

  const restoredAt = options.restoredAt || new Date().toISOString();
  const diff = getWorkspaceSnapshotBoxRestoreDiff(state, snapshot, normalizedBoxId);
  if (!(diff.changedBoxes || diff.movedItems || diff.missingItems)) return state;

  const next = cloneState(state);
  const bounds = getWorkspaceDisplayBounds(next.displayProfile);
  const knownBoxIds = new Set(next.boxes.map((box) => box.id));
  const snapshotItemsById = new Map((snapshot.items || []).map((item) => [item.id, item]));

  next.boxes = next.boxes.map((box) =>
    box.id === normalizedBoxId ? restoreSnapshotBoxFrame(box, snapshotBox, bounds) : box
  );
  next.items = next.items.map((item) => {
    const snapshotItem = snapshotItemsById.get(item.id);
    if (!snapshotItem) return item;
    if (snapshotItem.boxId === normalizedBoxId) return { ...item, boxId: normalizedBoxId };
    if (item.boxId === normalizedBoxId && knownBoxIds.has(snapshotItem.boxId)) {
      return { ...item, boxId: snapshotItem.boxId };
    }
    return item;
  });
  next.selectedIds = [];
  next.lastArrangePlan = null;
  next.lastExecutionPreview = null;
  next.lastExecutionResult = null;
  next.lastUndoResult = null;
  next.lastReconcileResult = null;
  next.workspaceSnapshotDiagnostics = addWorkspaceSnapshotDiagnostic(
    next.workspaceSnapshotDiagnostics,
    buildWorkspaceSnapshotBoxRestoreDiagnostic(snapshot, diff, normalizedBoxId, currentBox.title || snapshotBox.title || normalizedBoxId, {
      createdAt: restoredAt
    })
  );

  return record(next, `按盒恢复布局快照：${snapshot.name} / ${currentBox.title || snapshotBox.title || normalizedBoxId}`);
}

export function deleteWorkspaceSnapshot(state, snapshotId) {
  if (!state.workspaceSnapshots?.some((entry) => entry.id === snapshotId)) return state;
  const next = cloneState(state);
  next.workspaceSnapshots = next.workspaceSnapshots.filter((entry) => entry.id !== snapshotId);
  return record(next, "删除布局快照");
}

export function getWorkspaceSnapshotDiff(state, snapshotId) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) {
    return {
      changedBoxes: 0,
      movedItems: 0,
      missingItems: 0,
      changedWorkspaceSettings: 0,
      details: {
        workspaceSettings: [],
        boxes: [],
        movedItems: [],
        missingItems: []
      },
      summary: "快照不存在"
    };
  }

  const boxesById = new Map((state.boxes || []).map((box) => [box.id, box]));
  const boxTitlesById = new Map((state.boxes || []).map((box) => [box.id, box.title || box.id]));
  const itemsById = new Map((state.items || []).map((item) => [item.id, item]));
  let changedBoxes = 0;
  let movedItems = 0;
  let missingItems = 0;
  const details = {
    workspaceSettings: getWorkspaceSnapshotSettingDiffs(state, snapshot),
    boxes: [],
    movedItems: [],
    missingItems: []
  };
  const changedWorkspaceSettings = details.workspaceSettings.length ? 1 : 0;

  for (const box of snapshot.boxes || []) {
    const current = boxesById.get(box.id);
    if (!current) continue;
    const changes = getWorkspaceSnapshotBoxDiffs(current, box);
    if (changes.length) {
      changedBoxes += 1;
      details.boxes.push({
        id: box.id,
        title: current.title || box.id,
        changes
      });
    }
  }

  for (const item of snapshot.items || []) {
    const current = itemsById.get(item.id);
    if (!current) {
      missingItems += 1;
      details.missingItems.push({
        id: item.id,
        name: item.name || item.id,
        boxId: item.boxId,
        boxTitle: boxTitlesById.get(item.boxId) || item.boxId
      });
      continue;
    }
    if (current.boxId !== item.boxId) {
      movedItems += 1;
      details.movedItems.push({
        id: item.id,
        name: current.name || item.name || item.id,
        fromBoxId: current.boxId,
        fromBoxTitle: boxTitlesById.get(current.boxId) || current.boxId,
        toBoxId: item.boxId,
        toBoxTitle: boxTitlesById.get(item.boxId) || item.boxId
      });
    }
  }

  return {
    changedBoxes,
    movedItems,
    missingItems,
    changedWorkspaceSettings,
    details,
    summary: formatSnapshotDiffSummary(changedBoxes, movedItems, missingItems, changedWorkspaceSettings)
  };
}

export function getWorkspaceSnapshotVersionComparison(state, snapshotId, options = {}) {
  const snapshots = state.workspaceSnapshots || [];
  const targetIndex = snapshots.findIndex((entry) => entry.id === snapshotId);
  const targetSnapshot = targetIndex >= 0 ? snapshots[targetIndex] : null;
  const compareSnapshotId = String(options.compareSnapshotId || "");
  const sourceSnapshot = compareSnapshotId
    ? snapshots.find((entry) => entry.id === compareSnapshotId)
    : targetIndex >= 0
      ? snapshots[targetIndex + 1]
      : null;
  const generatedAt = options.generatedAt || new Date().toISOString();

  if (!targetSnapshot || !sourceSnapshot) {
    return {
      mode: "workspace-snapshot-version-comparison",
      valid: false,
      status: "invalid",
      generatedAt,
      snapshotId: String(snapshotId || ""),
      snapshotName: targetSnapshot?.name || "",
      compareSnapshotId,
      compareSnapshotName: sourceSnapshot?.name || "",
      message: !targetSnapshot ? "快照不存在" : "没有可对比的上一版快照",
      nextStep: !targetSnapshot ? "请选择仍在快照列表中的记录。" : "至少保留两条布局快照后再导出版本对比。",
      summary: {
        totalChanges: 0,
        changedWorkspaceSettings: 0,
        changedBoxes: 0,
        movedItems: 0,
        addedBoxes: 0,
        removedBoxes: 0,
        addedItems: 0,
        removedItems: 0
      },
      details: {
        workspaceSettings: [],
        boxes: [],
        movedItems: [],
        addedBoxes: [],
        removedBoxes: [],
        addedItems: [],
        removedItems: []
      },
      focusTargets: [],
      recommendations: [],
      convergenceActions: []
    };
  }

  const details = getWorkspaceSnapshotVersionComparisonDetails(sourceSnapshot, targetSnapshot);
  const summary = {
    changedWorkspaceSettings: details.workspaceSettings.length,
    changedBoxes: details.boxes.length,
    movedItems: details.movedItems.length,
    addedBoxes: details.addedBoxes.length,
    removedBoxes: details.removedBoxes.length,
    addedItems: details.addedItems.length,
    removedItems: details.removedItems.length
  };
  summary.totalChanges =
    summary.changedWorkspaceSettings +
    summary.changedBoxes +
    summary.movedItems +
    summary.addedBoxes +
    summary.removedBoxes +
    summary.addedItems +
    summary.removedItems;

  return {
    mode: "workspace-snapshot-version-comparison",
    valid: true,
    status: summary.totalChanges ? "changed" : "clean",
    generatedAt,
    snapshotId: targetSnapshot.id,
    snapshotName: targetSnapshot.name || targetSnapshot.id,
    compareSnapshotId: sourceSnapshot.id,
    compareSnapshotName: sourceSnapshot.name || sourceSnapshot.id,
    message: summary.totalChanges
      ? `版本对比发现 ${summary.totalChanges} 处变化`
      : "两个快照版本一致",
    nextStep: summary.totalChanges ? "按差异决定恢复整版、按盒恢复或保留当前版本。" : "无需处理，可继续保存新的布局快照。",
    summary,
    details,
    focusTargets: getWorkspaceSnapshotVersionComparisonFocusTargets(sourceSnapshot, targetSnapshot, summary),
    recommendations: getWorkspaceSnapshotVersionComparisonRecommendations(summary),
    convergenceActions: getWorkspaceSnapshotVersionConvergenceActions(state, sourceSnapshot, targetSnapshot)
  };
}

export function exportWorkspaceSnapshotVersionComparison(state, snapshotId, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotVersionComparison",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      comparison: getWorkspaceSnapshotVersionComparison(state, snapshotId, options)
    },
    null,
    2
  );
}

export function getWorkspaceSnapshotVersionComparisonBatch(state, options = {}) {
  const snapshots = state.workspaceSnapshots || [];
  const generatedAt = options.generatedAt || new Date().toISOString();
  const filter = normalizeWorkspaceSnapshotVersionComparisonFilter(options.filter);
  const pairs = [];

  for (let index = 0; index < snapshots.length - 1; index += 1) {
    pairs.push(
      getWorkspaceSnapshotVersionComparison(state, snapshots[index].id, {
        compareSnapshotId: snapshots[index + 1].id,
        generatedAt
      })
    );
  }

  const validPairs = pairs.filter((entry) => entry.valid);
  const filters = [
    { id: "all", label: "全部", count: validPairs.length },
    { id: "changed", label: "有变化", count: validPairs.filter((entry) => entry.status === "changed").length },
    { id: "clean", label: "一致", count: validPairs.filter((entry) => entry.status === "clean").length },
    {
      id: "settings",
      label: "设置",
      count: validPairs.filter((entry) => (entry.summary?.changedWorkspaceSettings || 0) > 0).length
    },
    {
      id: "boxes",
      label: "盒子",
      count: validPairs.filter((entry) => getWorkspaceSnapshotVersionBoxChangeCount(entry.summary) > 0).length
    },
    {
      id: "items",
      label: "项目",
      count: validPairs.filter((entry) => getWorkspaceSnapshotVersionItemChangeCount(entry.summary) > 0).length
    }
  ];
  const comparisons = validPairs.filter((entry) => workspaceSnapshotVersionComparisonMatchesFilter(entry, filter));
  const summary = getWorkspaceSnapshotVersionComparisonBatchSummary(validPairs);

  if (snapshots.length < 2) {
    return {
      mode: "workspace-snapshot-version-comparison-batch",
      valid: false,
      status: "invalid",
      generatedAt,
      filter,
      message: "没有足够的快照可对比",
      nextStep: "至少保存两条布局快照后再查看版本对比。",
      filters,
      summary,
      comparisons: []
    };
  }

  return {
    mode: "workspace-snapshot-version-comparison-batch",
    valid: true,
    status: summary.changedPairs ? "changed" : "clean",
    generatedAt,
    filter,
    message: summary.changedPairs
      ? `${summary.changedPairs} 组快照版本存在变化`
      : "相邻快照版本均一致",
    nextStep: comparisons.length
      ? "按筛选结果复核变化较大的快照版本，必要时导出报告留档。"
      : "当前筛选没有命中的版本变化，可切换筛选条件。",
    filters,
    summary,
    comparisons
  };
}

export function exportWorkspaceSnapshotVersionComparisonBatch(state, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotVersionComparisonBatch",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      report: getWorkspaceSnapshotVersionComparisonBatch(state, options)
    },
    null,
    2
  );
}

export function getWorkspaceSnapshotRestorePreview(state, snapshotId) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) {
    return {
      mode: "workspace-snapshot-restore-preview",
      valid: false,
      status: "invalid",
      snapshotId: String(snapshotId || ""),
      snapshotName: "",
      message: "快照不存在",
      nextStep: "请选择仍在快照列表中的记录。",
      summary: {
        changedWorkspaceSettings: 0,
        changedBoxes: 0,
        movedItems: 0,
        missingItems: 0
      },
      risk: {
        level: "invalid",
        label: "不可恢复",
        score: 0,
        reasons: ["快照不存在"]
      },
      focusTargets: [],
      repairSuggestions: [],
      diff: getWorkspaceSnapshotDiff(state, snapshotId)
    };
  }

  const diff = getWorkspaceSnapshotDiff(state, snapshotId);
  const risk = getWorkspaceSnapshotRestoreRisk(diff);
  const missingItemAudit = getWorkspaceSnapshotMissingItemAudit(state, snapshotId);
  return {
    mode: "workspace-snapshot-restore-preview",
    valid: true,
    status: risk.level === "high" ? "warning" : "ready",
    snapshotId: snapshot.id,
    snapshotName: snapshot.name || snapshot.id,
    message: `恢复前风险：${risk.label}`,
    nextStep: getWorkspaceSnapshotRestorePreviewNextStep(risk, diff),
    summary: {
      changedWorkspaceSettings: diff.changedWorkspaceSettings || 0,
      changedBoxes: diff.changedBoxes || 0,
      movedItems: diff.movedItems || 0,
      missingItems: diff.missingItems || 0
    },
    risk,
    missingItemAudit,
    focusTargets: getWorkspaceSnapshotRestoreFocusTargets(snapshot, diff),
    repairSuggestions: getWorkspaceSnapshotRestoreRepairSuggestions(diff, missingItemAudit),
    diff
  };
}

export function getWorkspaceSnapshotRestoreStrategyComparison(state, snapshotId) {
  const preview = getWorkspaceSnapshotRestorePreview(state, snapshotId);
  if (!preview.valid) {
    return {
      mode: "workspace-snapshot-restore-strategy-comparison",
      valid: false,
      status: "invalid",
      snapshotId: String(snapshotId || ""),
      snapshotName: "",
      message: preview.message || "快照不存在",
      nextStep: preview.nextStep || "请选择仍在快照列表中的记录。",
      recommendedStrategyId: "",
      summary: {
        strategies: 0,
        changedWorkspaceSettings: 0,
        changedBoxes: 0,
        movedItems: 0,
        missingItems: 0,
        estimatedFullActions: 0,
        boxStrategies: 0
      },
      strategies: []
    };
  }

  const diff = preview.diff || getWorkspaceSnapshotDiff(state, snapshotId);
  const boxStrategies = getWorkspaceSnapshotBoxRestoreStrategies(state, snapshotId);
  const estimatedFullActions =
    (diff.details?.workspaceSettings?.length || 0) +
    (diff.changedBoxes || 0) +
    (diff.movedItems || 0) +
    (diff.missingItems || 0);
  const strategies = [];

  if (preview.risk?.level === "high") {
    strategies.push({
      id: "review-first",
      label: "先复核风险",
      action: "review",
      status: "required",
      riskLevel: preview.risk.level,
      riskLabel: preview.risk.label,
      estimatedActions: 0,
      detail: preview.nextStep || "处理缺失项、屏幕画像或高风险差异后再恢复。",
      reasons: (preview.risk.reasons || []).slice(0, 3)
    });
  }

  strategies.push({
    id: "keep-current",
    label: "保留当前",
    action: "none",
    status: preview.risk?.level === "none" ? "clean" : "available",
    riskLevel: "none",
    riskLabel: "无",
    estimatedActions: 0,
    detail:
      preview.risk?.level === "none"
        ? "当前工作区已经与该快照一致。"
        : "不回放快照差异，保留当前桌面状态。",
    reasons: []
  });

  strategies.push({
    id: "restore-full",
    label: "整版恢复",
    action: "restore-snapshot",
    snapshotId: preview.snapshotId,
    status: preview.risk?.level === "high" ? "requires-confirmation" : estimatedFullActions ? "available" : "clean",
    riskLevel: preview.risk?.level || "none",
    riskLabel: preview.risk?.label || "无",
    requiresConfirmation: preview.risk?.level === "high",
    estimatedActions: estimatedFullActions,
    detail: `${diff.details?.workspaceSettings?.length || 0} 项设置 · ${diff.changedBoxes || 0} 个盒子 · ${diff.movedItems || 0} 个项目`,
    reasons: (preview.risk?.reasons || []).slice(0, 3)
  });

  if (boxStrategies.length) {
    const highestRisk = getHighestWorkspaceSnapshotStrategyRisk(boxStrategies);
    strategies.push({
      id: "restore-boxes",
      label: "按盒收敛",
      action: "restore-snapshot-boxes",
      snapshotId: preview.snapshotId,
      status: highestRisk.level === "high" ? "requires-review" : "available",
      riskLevel: highestRisk.level,
      riskLabel: highestRisk.label,
      estimatedActions: boxStrategies.reduce((total, strategy) => total + (strategy.estimatedActions || 0), 0),
      detail: `${boxStrategies.length} 个盒子可单独回放，避免覆盖无关设置。`,
      boxActions: boxStrategies,
      reasons: boxStrategies.flatMap((strategy) => strategy.reasons || []).slice(0, 3)
    });
  }

  const recommendedStrategyId = getWorkspaceSnapshotRecommendedStrategyId(preview, boxStrategies, estimatedFullActions);
  const decoratedStrategies = strategies.map((strategy) => ({
    ...strategy,
    recommended: strategy.id === recommendedStrategyId
  }));

  return {
    mode: "workspace-snapshot-restore-strategy-comparison",
    valid: true,
    status: preview.risk?.level === "high" ? "warning" : preview.risk?.level === "none" ? "clean" : "ready",
    snapshotId: preview.snapshotId,
    snapshotName: preview.snapshotName,
    message: `恢复方案对比：推荐 ${decoratedStrategies.find((entry) => entry.recommended)?.label || "复核差异"}`,
    nextStep: getWorkspaceSnapshotRestoreStrategyNextStep(recommendedStrategyId, preview, boxStrategies),
    recommendedStrategyId,
    summary: {
      strategies: decoratedStrategies.length,
      changedWorkspaceSettings: diff.details?.workspaceSettings?.length || 0,
      changedBoxes: diff.changedBoxes || 0,
      movedItems: diff.movedItems || 0,
      missingItems: diff.missingItems || 0,
      estimatedFullActions,
      boxStrategies: boxStrategies.length
    },
    strategies: decoratedStrategies
  };
}

export function exportWorkspaceSnapshotRestoreStrategyComparison(state, snapshotId, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotRestoreStrategyComparison",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      report: getWorkspaceSnapshotRestoreStrategyComparison(state, snapshotId)
    },
    null,
    2
  );
}

export function getWorkspaceSnapshotConvergenceReview(state, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const snapshotId = String(options.snapshotId || "");
  const filter = normalizeWorkspaceSnapshotConvergenceReviewFilter(options.filter);
  const records = normalizeWorkspaceSnapshotDiagnostics(state?.workspaceSnapshotDiagnostics)
    .filter((record) => record.kind === "restore")
    .filter((record) => !snapshotId || record.snapshotId === snapshotId);
  const allRecords = records.map(normalizeWorkspaceSnapshotConvergenceRecord);
  const filteredRecords = allRecords.filter((record) => workspaceSnapshotConvergenceRecordMatchesFilter(record, filter));
  const filters = getWorkspaceSnapshotConvergenceReviewFilters(allRecords);
  const decoratedRecords = filteredRecords;
  const affectedSnapshotIds = new Set(decoratedRecords.map((record) => record.snapshotId).filter(Boolean));
  const summary = {
    total: decoratedRecords.length,
    fullRestores: decoratedRecords.filter((record) => record.scope === "workspace").length,
    boxRestores: decoratedRecords.filter((record) => record.scope === "box").length,
    warnings: decoratedRecords.filter((record) => record.status === "warning").length,
    affectedSnapshots: affectedSnapshotIds.size,
    totalIssues: decoratedRecords.reduce((total, record) => total + (record.impact.issues || 0), 0),
    changedWorkspaceSettings: decoratedRecords.reduce((total, record) => total + (record.impact.changedWorkspaceSettings || 0), 0),
    changedBoxes: decoratedRecords.reduce((total, record) => total + (record.impact.changedBoxes || 0), 0),
    movedItems: decoratedRecords.reduce((total, record) => total + (record.impact.movedItems || 0), 0),
    missingItems: decoratedRecords.reduce((total, record) => total + (record.impact.missingItems || 0), 0)
  };
  const status = summary.warnings ? "warning" : summary.total ? "ready" : "empty";

  return {
    mode: "workspace-snapshot-convergence-review",
    valid: true,
    status,
    generatedAt,
    filter,
    snapshotId,
    message: summary.total ? `已复盘 ${summary.total} 次快照收敛` : "还没有快照收敛记录",
    nextStep: getWorkspaceSnapshotConvergenceReviewNextStep(summary),
    filters,
    summary,
    recommendations: getWorkspaceSnapshotConvergenceReviewRecommendations(summary),
    trends: getWorkspaceSnapshotConvergenceTrends(decoratedRecords),
    rollbackPaths: getWorkspaceSnapshotRollbackPaths(state, decoratedRecords),
    records: decoratedRecords.slice(0, 8)
  };
}

export function exportWorkspaceSnapshotConvergenceReview(state, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotConvergenceReview",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      review: getWorkspaceSnapshotConvergenceReview(state, options)
    },
    null,
    2
  );
}

export function getWorkspaceSnapshotBenchmarkReport(state, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const stability = getWorkspaceSnapshotStabilityReport(state, { generatedAt });
  const capabilities = WORKSPACE_SNAPSHOT_BENCHMARK_CAPABILITIES.map((capability) => ({
    ...capability,
    competitors: capability.competitors.map((id) => {
      const source = WORKSPACE_SNAPSHOT_BENCHMARK_SOURCES.find((entry) => entry.id === id);
      return source ? { id: source.id, product: source.product, type: source.type } : { id, product: id, type: "unknown" };
    })
  }));
  const summary = getWorkspaceSnapshotBenchmarkSummary(capabilities);
  const nativeReadiness = getWorkspaceSnapshotNativeReadinessReport(state, summary, stability, capabilities);
  const thresholdStatus = stability.thresholdSummary?.status || "pass";
  const status =
    summary.gap || thresholdStatus === "fail" || stability.level === "risk" || stability.level === "fragile" ? "warning" : "ready";

  return {
    mode: "workspace-snapshot-benchmark-report",
    valid: true,
    status,
    generatedAt,
    baselineVersion: WORKSPACE_SNAPSHOT_BENCHMARK_BASELINE_VERSION,
    message: `对标基线 ${summary.total} 项，已覆盖 ${summary.ready + summary.ahead} 项，待补 ${summary.partial + summary.gap} 项`,
    nextStep: getWorkspaceSnapshotBenchmarkNextStep(summary, stability, nativeReadiness),
    summary,
    stability,
    nativeReadiness,
    nativeBridgeStatus: normalizeNativeBridgeStatus(state?.nativeBridgeStatus),
    nativeShellContract: normalizeNativeShellContract(state?.nativeShellContract),
    hotkeyProfile: getWorkspaceHotkeyProfile(state),
    lifecycleProfile: getWorkspaceLifecycleProfile(state),
    startupRestoreProfile: getWorkspaceStartupRestoreProfile(state, { generatedAt }),
    nativeHostLaunchPlan: getNativeHostLaunchPlan(state, { generatedAt }),
    nativeResourceBaseline: normalizeNativeResourceBaseline(state?.nativeResourceBaseline),
    nativeHostSmokeReport: normalizeNativeHostSmokeReport(state?.nativeHostSmokeReport),
    sources: WORKSPACE_SNAPSHOT_BENCHMARK_SOURCES.map((source) => ({ ...source })),
    capabilities,
    focus: getWorkspaceSnapshotBenchmarkFocus(summary, stability, capabilities, nativeReadiness)
  };
}

export function exportWorkspaceSnapshotBenchmarkReport(state, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotBenchmarkReport",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      report: getWorkspaceSnapshotBenchmarkReport(state, options)
    },
    null,
    2
  );
}

export function getWorkspaceSnapshotMissingItemAudit(state, snapshotId) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) {
    return {
      mode: "workspace-snapshot-missing-item-audit",
      valid: false,
      status: "invalid",
      message: "快照不存在",
      nextStep: "请选择仍在快照列表中的记录。",
      summary: {
        total: 0,
        matchedByName: 0,
        stillMissing: 0,
        scanAvailable: false
      },
      items: []
    };
  }

  const diff = getWorkspaceSnapshotDiff(state, snapshotId);
  const missingItems = diff.details?.missingItems || [];
  if (!missingItems.length) {
    return {
      mode: "workspace-snapshot-missing-item-audit",
      valid: true,
      status: "clean",
      snapshotId: snapshot.id,
      snapshotName: snapshot.name || snapshot.id,
      message: "没有缺失项目",
      nextStep: "可继续按恢复前风险预览复核其他差异。",
      summary: {
        total: 0,
        matchedByName: 0,
        stillMissing: 0,
        scanAvailable: Boolean(state.lastDesktopScan)
      },
      items: []
    };
  }

  const currentItemsByName = new Map();
  for (const item of state.items || []) {
    const key = normalizeSnapshotItemName(item.name);
    if (key && !currentItemsByName.has(key)) currentItemsByName.set(key, item);
  }

  const items = missingItems.map((item) => {
    const matched = currentItemsByName.get(normalizeSnapshotItemName(item.name));
    return {
      ...item,
      status: matched ? "matched-by-name" : "missing",
      matchedItemId: matched?.id || "",
      matchedBoxId: matched?.boxId || "",
      matchedName: matched?.name || ""
    };
  });
  const matchedByName = items.filter((item) => item.status === "matched-by-name").length;
  const stillMissing = items.length - matchedByName;
  const scanAvailable = Boolean(state.lastDesktopScan);
  const status = !scanAvailable ? "needs-scan" : stillMissing ? (matchedByName ? "partial" : "missing") : "matched-by-name";

  return {
    mode: "workspace-snapshot-missing-item-audit",
    valid: true,
    status,
    snapshotId: snapshot.id,
    snapshotName: snapshot.name || snapshot.id,
    message: getWorkspaceSnapshotMissingItemAuditMessage(status, items.length, matchedByName, stillMissing),
    nextStep: getWorkspaceSnapshotMissingItemAuditNextStep(status),
    summary: {
      total: items.length,
      matchedByName,
      stillMissing,
      scanAvailable,
      scannedAt: state.lastDesktopScan?.scannedAt || "",
      scanPath: state.lastDesktopScan?.path || ""
    },
    items: items.slice(0, 8)
  };
}

export function getWorkspaceSnapshotRehearsalReport(state, snapshotId, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const preview = getWorkspaceSnapshotRestorePreview(state, snapshotId);
  if (!preview.valid) {
    return {
      mode: "workspace-snapshot-rehearsal-report",
      valid: false,
      generatedAt,
      dryRun: true,
      snapshotId: String(snapshotId || ""),
      snapshotName: "",
      status: "invalid",
      message: preview.message || "快照不存在",
      nextStep: preview.nextStep || "请选择仍在快照列表中的记录。",
      summary: {
        estimatedActions: 0,
        blockers: 1,
        warnings: 1
      },
      blockers: [
        {
          severity: "warning",
          code: "SNAPSHOT_REHEARSAL_INVALID_SNAPSHOT",
          message: "快照不存在",
          detail: "无法为不存在的快照生成恢复演练。"
        }
      ],
      planSteps: [],
      details: {}
    };
  }

  const diff = preview.diff || getWorkspaceSnapshotDiff(state, snapshotId);
  const missingItemAudit = preview.missingItemAudit || getWorkspaceSnapshotMissingItemAudit(state, snapshotId);
  const blockers = getWorkspaceSnapshotRehearsalBlockers(preview, missingItemAudit);
  const details = {
    workspaceSettings: (diff.details?.workspaceSettings || []).slice(0, 12),
    boxes: (diff.details?.boxes || []).slice(0, 12),
    movedItems: (diff.details?.movedItems || []).slice(0, 12),
    missingItems: (diff.details?.missingItems || []).slice(0, 12),
    missingItemAudit: {
      status: missingItemAudit.status,
      message: missingItemAudit.message,
      summary: missingItemAudit.summary,
      items: (missingItemAudit.items || []).slice(0, 8)
    }
  };
  const estimatedActions =
    (diff.details?.workspaceSettings?.length || 0) +
    (diff.changedBoxes || 0) +
    (diff.movedItems || 0) +
    (diff.missingItems || 0);

  return {
    mode: "workspace-snapshot-rehearsal-report",
    valid: true,
    generatedAt,
    dryRun: true,
    snapshotId: preview.snapshotId,
    snapshotName: preview.snapshotName,
    status: blockers.some((entry) => entry.severity === "warning") ? "warning" : "ready",
    message: blockers.length ? `恢复演练发现 ${blockers.length} 个需要处理的问题` : "恢复演练通过",
    nextStep: blockers.length ? "先处理演练报告中的阻断项，再执行恢复。" : "可按恢复前预览执行恢复。",
    risk: preview.risk,
    requiresConfirmation: preview.risk?.level === "high",
    wouldRestore: preview.risk?.level !== "high" || options.confirmHighRisk === true,
    summary: {
      estimatedActions,
      blockers: blockers.length,
      warnings: blockers.filter((entry) => entry.severity === "warning").length,
      changedWorkspaceSettings: diff.details?.workspaceSettings?.length || 0,
      changedBoxes: diff.changedBoxes || 0,
      movedItems: diff.movedItems || 0,
      missingItems: diff.missingItems || 0
    },
    blockers,
    planSteps: getWorkspaceSnapshotRehearsalPlanSteps(preview, diff, missingItemAudit),
    details
  };
}

export function exportWorkspaceSnapshotRehearsalReport(state, snapshotId, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotRehearsalReport",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      report: getWorkspaceSnapshotRehearsalReport(state, snapshotId, options)
    },
    null,
    2
  );
}

export function exportWorkspaceSnapshot(state, snapshotId, options = {}) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) return "";

  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshot",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      snapshot
    },
    null,
    2
  );
}

export function getWorkspaceSnapshotImportPreview(state, payload, options = {}) {
  const snapshot = normalizeWorkspaceSnapshot(readWorkspaceSnapshotPayload(payload));
  if (!snapshot) {
    return {
      mode: "workspace-snapshot-import-preview",
      valid: false,
      status: "invalid",
      message: "无法读取布局快照",
      nextStep: "请粘贴由 ClearDesker 导出的布局快照 JSON。",
      issues: [],
      summary: {
        issues: 0,
        warnings: 0,
        infos: 0,
        boxes: 0,
        items: 0,
        missingItems: 0,
        unknownBoxes: 0,
        boxMappings: 0,
        boxMappingRules: 0,
        boxMappingConflicts: 0
      }
    };
  }

  const preferredId = String(options.id || snapshot.id);
  const preferredName = String(options.name || snapshot.name || "导入快照").trim() || "导入快照";
  const resolvedId = getImportedSnapshotId(state, preferredId);
  const resolvedName = getImportedSnapshotName(state, preferredName);
  const currentBoxIds = new Set((state.boxes || []).map((box) => box.id));
  const currentItemIds = new Set((state.items || []).map((item) => item.id));
  const boxMappingConflicts = getWorkspaceSnapshotBoxMappingConflicts(state, snapshot, options.boxMappings);
  const boxMappings = getWorkspaceSnapshotBoxMappings(state, snapshot, options.boxMappings);
  const ruleMappings = boxMappings.filter((mapping) => mapping.reason === "rule");
  const mappedRemoteBoxIds = new Set(boxMappings.map((mapping) => mapping.fromBoxId));
  const issues = [];

  if (resolvedId !== preferredId) {
    issues.push(buildSnapshotImportIssue("warning", "SNAPSHOT_ID_CONFLICT", "快照 ID 已存在", `导入后会使用新 ID：${resolvedId}`));
  }

  if (resolvedName !== preferredName) {
    issues.push(buildSnapshotImportIssue("warning", "SNAPSHOT_NAME_CONFLICT", "快照名称重复", `导入后会重命名为「${resolvedName}」。`));
  }

  if (boxMappingConflicts.length) {
    const previewText = boxMappingConflicts
      .slice(0, 3)
      .map((conflict) => conflict.message)
      .join("；");
    issues.push(
      buildSnapshotImportIssue(
        "warning",
        "SNAPSHOT_BOX_MAPPING_CONFLICTS",
        "跨设备盒子映射存在冲突",
        `${boxMappingConflicts.length} 个映射需要处理：${previewText}${boxMappingConflicts.length > 3 ? " 等" : ""}。`
      )
    );
  }

  const unknownBoxes = (snapshot.boxes || []).filter((box) => !currentBoxIds.has(box.id) && !mappedRemoteBoxIds.has(box.id));
  if (boxMappings.length) {
    const previewText = boxMappings
      .slice(0, 3)
      .map((mapping) => `${mapping.fromTitle} -> ${mapping.toTitle}`)
      .join("、");
    issues.push(
      buildSnapshotImportIssue(
        "info",
        "SNAPSHOT_BOX_MAPPINGS",
        "已生成跨设备盒子映射",
        `${boxMappings.length} 个远端盒子会映射到当前设备：${previewText}${boxMappings.length > 3 ? " 等" : ""}。`
      )
    );
  }
  if (ruleMappings.length) {
    issues.push(
      buildSnapshotImportIssue(
        "info",
        "SNAPSHOT_BOX_MAPPING_RULES",
        "已应用跨设备映射规则",
        `${ruleMappings.length} 个远端盒子按已保存规则映射。`
      )
    );
  }
  if (unknownBoxes.length) {
    issues.push(
      buildSnapshotImportIssue(
        "warning",
        "SNAPSHOT_UNKNOWN_BOXES",
        "包含当前工作区没有的盒子",
        `${unknownBoxes.length} 个盒子在当前设备上不存在且未能自动映射，恢复时会忽略这些盒子的布局。`
      )
    );
  }

  const missingItems = (snapshot.items || []).filter((item) => !currentItemIds.has(item.id));
  if (missingItems.length) {
    issues.push(
      buildSnapshotImportIssue(
        "info",
        "SNAPSHOT_MISSING_ITEMS",
        "包含当前桌面没有的项目",
        `${missingItems.length} 个项目当前不存在，恢复时会在差异明细中提示。`
      )
    );
  }

  const snapshotDisplayProfile = normalizeWorkspaceDisplayProfile(snapshot.displayProfile);
  const currentDisplayProfile = normalizeWorkspaceDisplayProfile(state.displayProfile);
  if (snapshotDisplayProfile !== currentDisplayProfile) {
    issues.push(
      buildSnapshotImportIssue(
        "info",
        "SNAPSHOT_DISPLAY_PROFILE_DIFF",
        "显示布局不同",
        `快照使用${getWorkspaceDisplayLabel(snapshotDisplayProfile)}，当前是${getWorkspaceDisplayLabel(currentDisplayProfile)}。`
      )
    );
  }

  const snapshotScreenProfile = normalizeWorkspaceScreenProfile(snapshot.screenProfile);
  const currentScreenProfile = normalizeWorkspaceScreenProfile(state.screenProfile);
  if (snapshotScreenProfile && snapshotScreenProfile.fingerprint !== currentScreenProfile?.fingerprint) {
    issues.push(
      buildSnapshotImportIssue(
        "info",
        "SNAPSHOT_SCREEN_PROFILE_DIFF",
        "屏幕画像不同",
        `快照记录 ${formatWorkspaceScreenProfileSummary(snapshotScreenProfile)}，当前是${formatWorkspaceScreenProfileSummary(currentScreenProfile)}。`
      )
    );
  }

  if ((state.workspaceSnapshots || []).length >= 8) {
    issues.push(buildSnapshotImportIssue("info", "SNAPSHOT_LIMIT_TRIM", "快照数量已满", "导入后列表只保留最近 8 个快照。"));
  }

  const warnings = issues.filter((issue) => issue.severity === "warning").length;
  const infos = issues.filter((issue) => issue.severity === "info").length;

  return {
    mode: "workspace-snapshot-import-preview",
    valid: true,
    status: warnings ? "warning" : "ready",
    snapshot,
    resolved: {
      id: resolvedId,
      name: resolvedName,
      createdAt: options.createdAt || snapshot.createdAt || new Date().toISOString()
    },
    summary: {
      issues: issues.length,
      warnings,
      infos,
      boxes: (snapshot.boxes || []).length,
      items: (snapshot.items || []).length,
      missingItems: missingItems.length,
      unknownBoxes: unknownBoxes.length,
      boxMappings: boxMappings.length,
      boxMappingRules: ruleMappings.length,
      boxMappingConflicts: boxMappingConflicts.length
    },
    boxMappings,
    boxMappingConflicts,
    unmappedBoxes: unknownBoxes.map((box) => ({
      id: String(box.id),
      title: String(box.title || box.name || box.id)
    })),
    issues,
    message: warnings ? `导入前发现 ${warnings} 个需要注意的问题` : "布局快照可导入",
    nextStep: warnings ? "确认自动改名和缺失项提示后再导入。" : "导入后可在快照列表中预览并恢复。"
  };
}

export function importWorkspaceSnapshot(state, payload, options = {}) {
  const preview = getWorkspaceSnapshotImportPreview(state, payload, options);
  if (!preview.valid) return state;

  const next = cloneState(state);
  const imported = applyWorkspaceSnapshotBoxMappings(
    {
      ...preview.snapshot,
      id: preview.resolved.id,
      name: preview.resolved.name,
      createdAt: preview.resolved.createdAt
    },
    preview.boxMappings,
    next
  );

  next.workspaceSnapshotBoxMappingRules = updateWorkspaceSnapshotBoxMappingRules(
    next.workspaceSnapshotBoxMappingRules,
    preview.boxMappings,
    preview.snapshot,
    next,
    { usedAt: preview.resolved.createdAt }
  );
  next.workspaceSnapshots = [imported, ...(next.workspaceSnapshots || [])].slice(0, 8);
  next.workspaceSnapshotDiagnostics = addWorkspaceSnapshotDiagnostic(
    next.workspaceSnapshotDiagnostics,
    buildWorkspaceSnapshotImportDiagnostic(preview, imported)
  );
  return record(next, `导入布局快照：${imported.name}`);
}

export function exportWorkspaceSnapshotDiagnostics(state, options = {}) {
  const records = normalizeWorkspaceSnapshotDiagnostics(state?.workspaceSnapshotDiagnostics);
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotDiagnostics",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      count: records.length,
      records
    },
    null,
    2
  );
}

export function clearWorkspaceSnapshotDiagnostics(state) {
  const records = normalizeWorkspaceSnapshotDiagnostics(state?.workspaceSnapshotDiagnostics);
  if (!records.length) return state;
  const next = cloneState(state);
  next.workspaceSnapshotDiagnostics = [];
  return record(next, `清理快照诊断记录 ${records.length} 条`);
}

export function getWorkspaceSnapshotDiagnosticView(state, options = {}) {
  const filter = normalizeWorkspaceSnapshotDiagnosticFilter(options.filter);
  const records = normalizeWorkspaceSnapshotDiagnostics(state?.workspaceSnapshotDiagnostics);
  const snapshotIds = new Set((state?.workspaceSnapshots || []).map((snapshot) => snapshot.id));
  const filteredRecords = records.filter((entry) => workspaceSnapshotDiagnosticMatchesFilter(entry, filter));
  const issueGroups = getWorkspaceSnapshotDiagnosticIssueGroups(filteredRecords);
  const repairSuggestions = getWorkspaceSnapshotDiagnosticRepairSuggestions(filteredRecords);
  const decoratedRecords = filteredRecords.map((entry) => ({
    ...entry,
    focusTargets: getWorkspaceSnapshotDiagnosticFocusTargets(entry, snapshotIds),
    repairSuggestions: getWorkspaceSnapshotDiagnosticRepairSuggestions([entry]).slice(0, 3),
    replay: snapshotIds.has(entry.snapshotId)
      ? entry.details?.scope === "box" && entry.details?.boxId
        ? {
            action: "restore-snapshot-box",
            snapshotId: entry.snapshotId,
            boxId: entry.details.boxId,
            label: "按记录恢复盒子"
          }
        : {
            action: "restore-snapshot",
            snapshotId: entry.snapshotId,
            label: "按记录恢复"
          }
      : null
  }));

  return {
    mode: "workspace-snapshot-diagnostic-view",
    filter,
    filters: [
      { id: "all", label: "全部", count: records.length },
      { id: "warning", label: "警告", count: records.filter((entry) => entry.status === "warning").length },
      { id: "import", label: "导入", count: records.filter((entry) => entry.kind === "import").length },
      { id: "restore", label: "恢复", count: records.filter((entry) => entry.kind === "restore").length }
    ],
    summary: {
      total: records.length,
      filtered: decoratedRecords.length,
      imports: records.filter((entry) => entry.kind === "import").length,
      restores: records.filter((entry) => entry.kind === "restore").length,
      warnings: records.filter((entry) => entry.status === "warning").length,
      ready: records.filter((entry) => entry.status === "ready").length,
      replayable: decoratedRecords.filter((entry) => entry.replay).length,
      issueGroups: issueGroups.length,
      repairSuggestions: repairSuggestions.length
    },
    issueGroups,
    repairSuggestions,
    records: decoratedRecords
  };
}

function buildWorkspaceSnapshotImportDiagnostic(preview, importedSnapshot) {
  const summary = preview.summary || {};
  return normalizeWorkspaceSnapshotDiagnostic({
    kind: "import",
    createdAt: preview.resolved?.createdAt || new Date().toISOString(),
    status: preview.status,
    snapshotId: importedSnapshot?.id || preview.resolved?.id || "",
    snapshotName: importedSnapshot?.name || preview.resolved?.name || preview.snapshot?.name || "",
    message: preview.message || "布局快照已导入",
    nextStep: preview.nextStep || "",
    summary: {
      issues: summary.issues || 0,
      warnings: summary.warnings || 0,
      infos: summary.infos || 0,
      boxes: summary.boxes || 0,
      items: summary.items || 0,
      missingItems: summary.missingItems || 0,
      unknownBoxes: summary.unknownBoxes || 0,
      boxMappings: summary.boxMappings || 0,
      boxMappingRules: summary.boxMappingRules || 0,
      boxMappingConflicts: summary.boxMappingConflicts || 0
    },
    issues: preview.issues || [],
    recommendations: getWorkspaceSnapshotImportRecommendations(preview),
    details: {
      boxMappings: (preview.boxMappings || []).slice(0, 8).map((mapping) => ({
        fromBoxId: mapping.fromBoxId,
        fromTitle: mapping.fromTitle,
        toBoxId: mapping.toBoxId,
        toTitle: mapping.toTitle,
        reason: mapping.reason
      })),
      boxMappingConflicts: (preview.boxMappingConflicts || []).slice(0, 8).map((conflict) => ({
        type: conflict.type,
        targetBoxId: conflict.targetBoxId,
        targetTitle: conflict.targetTitle,
        sourceBoxIds: Array.isArray(conflict.sourceBoxIds) ? conflict.sourceBoxIds.slice(0, 8) : [],
        message: conflict.message || ""
      })),
      unmappedBoxes: (preview.unmappedBoxes || []).slice(0, 8)
    }
  });
}

function buildWorkspaceSnapshotRestoreDiagnostic(snapshot, diff, options = {}) {
  const summary = {
    changedWorkspaceSettings: diff.changedWorkspaceSettings || 0,
    changedBoxes: diff.changedBoxes || 0,
    movedItems: diff.movedItems || 0,
    missingItems: diff.missingItems || 0,
    issues:
      (diff.changedWorkspaceSettings || 0) +
      (diff.changedBoxes || 0) +
      (diff.movedItems || 0) +
      (diff.missingItems || 0),
    warnings: diff.missingItems ? 1 : 0,
    infos: (diff.changedWorkspaceSettings || 0) + (diff.changedBoxes || 0) + (diff.movedItems || 0) ? 1 : 0
  };
  const issues = [];
  if (diff.missingItems) {
    issues.push({
      severity: "warning",
      code: "SNAPSHOT_RESTORE_MISSING_ITEMS",
      message: "恢复前存在缺失项目",
      detail: `${diff.missingItems} 个快照项目当前不存在，恢复后仍会保留在差异回溯中。`
    });
  }
  if (diff.changedWorkspaceSettings) {
    issues.push({
      severity: "info",
      code: "SNAPSHOT_RESTORE_SETTINGS_CHANGED",
      message: "恢复会切换工作区设置",
      detail: "主题、盒子外观、网格或显示布局会按快照回放。"
    });
  }
  if (diff.changedBoxes || diff.movedItems) {
    issues.push({
      severity: "info",
      code: "SNAPSHOT_RESTORE_LAYOUT_CHANGES",
      message: "恢复会回放盒子和项目分盒",
      detail: `${diff.changedBoxes || 0} 个盒子位置/状态变化，${diff.movedItems || 0} 个项目会回到快照分盒。`
    });
  }

  return normalizeWorkspaceSnapshotDiagnostic({
    kind: "restore",
    createdAt: options.createdAt || new Date().toISOString(),
    status: diff.missingItems ? "warning" : "ready",
    snapshotId: snapshot.id,
    snapshotName: snapshot.name,
    message: diff.summary,
    nextStep: diff.missingItems ? "刷新真实桌面或重新导入缺失项目后，再对照诊断记录复核。" : "如恢复结果不符合预期，可使用工作区撤销回到恢复前状态。",
    summary,
    issues,
    recommendations: getWorkspaceSnapshotRestoreRecommendations(diff),
    details: {
      workspaceSettings: (diff.details?.workspaceSettings || []).slice(0, 8),
      boxes: (diff.details?.boxes || []).slice(0, 8),
      movedItems: (diff.details?.movedItems || []).slice(0, 8),
      missingItems: (diff.details?.missingItems || []).slice(0, 8)
    }
  });
}

function buildWorkspaceSnapshotBoxRestoreDiagnostic(snapshot, diff, boxId, boxTitle, options = {}) {
  const summary = {
    changedWorkspaceSettings: 0,
    changedBoxes: diff.changedBoxes || 0,
    movedItems: diff.movedItems || 0,
    missingItems: diff.missingItems || 0,
    incomingItems: diff.details?.incomingItems?.length || 0,
    outgoingItems: diff.details?.outgoingItems?.length || 0,
    retainedExtraItems: diff.details?.retainedExtraItems?.length || 0,
    issues: (diff.changedBoxes || 0) + (diff.movedItems || 0) + (diff.missingItems || 0),
    warnings: diff.missingItems ? 1 : 0,
    infos: (diff.changedBoxes || 0) + (diff.movedItems || 0) ? 1 : 0
  };
  const issues = [];
  if (diff.missingItems) {
    issues.push({
      severity: "warning",
      code: "SNAPSHOT_BOX_RESTORE_MISSING_ITEMS",
      message: "按盒恢复前存在缺失项目",
      detail: `${diff.missingItems} 个属于「${boxTitle}」的快照项目当前不存在。`
    });
  }
  if (diff.changedBoxes || diff.movedItems) {
    issues.push({
      severity: "info",
      code: "SNAPSHOT_BOX_RESTORE_LAYOUT_CHANGES",
      message: "按盒恢复会回放单个盒子",
      detail: `${diff.changedBoxes || 0} 个盒子框架会回放，${diff.movedItems || 0} 个项目会按快照分盒调整。`
    });
  }

  return normalizeWorkspaceSnapshotDiagnostic({
    kind: "restore",
    createdAt: options.createdAt || new Date().toISOString(),
    status: diff.missingItems ? "warning" : "ready",
    snapshotId: snapshot.id,
    snapshotName: snapshot.name,
    message: diff.summary,
    nextStep: diff.missingItems ? "刷新真实桌面或确认缺失项目可忽略后，再复核这个盒子的恢复结果。" : "如恢复结果不符合预期，可使用工作区撤销回到恢复前状态。",
    summary,
    issues,
    recommendations: diff.missingItems
      ? ["先刷新真实桌面复核缺失项目", "必要时改用完整恢复演练报告确认影响范围"]
      : ["按盒恢复已完成，可继续恢复其他盒子或保存新快照"],
    details: {
      scope: "box",
      boxId,
      boxTitle,
      boxes: (diff.details?.boxes || []).slice(0, 4),
      movedItems: (diff.details?.movedItems || []).slice(0, 8),
      incomingItems: (diff.details?.incomingItems || []).slice(0, 8),
      outgoingItems: (diff.details?.outgoingItems || []).slice(0, 8),
      missingItems: (diff.details?.missingItems || []).slice(0, 8),
      retainedExtraItems: (diff.details?.retainedExtraItems || []).slice(0, 8)
    }
  });
}

function addWorkspaceSnapshotDiagnostic(records, recordValue) {
  const record = normalizeWorkspaceSnapshotDiagnostic(recordValue);
  if (!record) return normalizeWorkspaceSnapshotDiagnostics(records);
  return [record, ...normalizeWorkspaceSnapshotDiagnostics(records).filter((entry) => entry.id !== record.id)].slice(
    0,
    MAX_WORKSPACE_SNAPSHOT_DIAGNOSTICS
  );
}

function normalizeWorkspaceSnapshotDiagnostics(records) {
  if (!Array.isArray(records)) return [];
  const normalized = [];
  const seen = new Set();
  for (const record of records) {
    const nextRecord = normalizeWorkspaceSnapshotDiagnostic(record);
    if (!nextRecord || seen.has(nextRecord.id)) continue;
    seen.add(nextRecord.id);
    normalized.push(nextRecord);
    if (normalized.length >= MAX_WORKSPACE_SNAPSHOT_DIAGNOSTICS) break;
  }
  return normalized;
}

function normalizeWorkspaceSnapshotDiagnosticFilter(filter) {
  const value = String(filter || "").toLowerCase();
  return ["all", "warning", "import", "restore"].includes(value) ? value : "all";
}

function workspaceSnapshotDiagnosticMatchesFilter(record, filter) {
  if (filter === "warning") return record.status === "warning";
  if (filter === "import") return record.kind === "import";
  if (filter === "restore") return record.kind === "restore";
  return true;
}

function getWorkspaceSnapshotDiagnosticIssueGroups(records) {
  const groups = new Map();
  for (const record of records) {
    for (const issue of record.issues || []) {
      const code = issue.code || "SNAPSHOT_DIAGNOSTIC_NOTE";
      const group = groups.get(code) || {
        code,
        severity: issue.severity || "info",
        message: issue.message || code,
        count: 0,
        recordIds: [],
        snapshotNames: []
      };
      group.count += 1;
      if (!group.recordIds.includes(record.id)) group.recordIds.push(record.id);
      if (record.snapshotName && !group.snapshotNames.includes(record.snapshotName)) group.snapshotNames.push(record.snapshotName);
      if (issue.severity === "warning") group.severity = "warning";
      groups.set(code, group);
    }
  }

  return [...groups.values()]
    .sort((a, b) => {
      if (a.severity !== b.severity) return a.severity === "warning" ? -1 : 1;
      return b.count - a.count || a.code.localeCompare(b.code);
    })
    .map((group) => ({
      ...group,
      recordIds: group.recordIds.slice(0, 8),
      snapshotNames: group.snapshotNames.slice(0, 5)
    }));
}

function getWorkspaceSnapshotRestoreRisk(diff) {
  const score =
    (diff.missingItems || 0) * 4 +
    (diff.changedWorkspaceSettings || 0) * 3 +
    (diff.changedBoxes || 0) * 2 +
    (diff.movedItems || 0);
  const reasons = [];
  if (diff.missingItems) reasons.push(`${diff.missingItems} 个快照项目当前缺失`);
  if (diff.changedWorkspaceSettings) reasons.push("会切换主题、外观、网格、显示布局或屏幕画像");
  if (diff.changedBoxes) reasons.push(`${diff.changedBoxes} 个盒子的位置或状态会回放`);
  if (diff.movedItems) reasons.push(`${diff.movedItems} 个项目会回到快照分盒`);

  let level = "none";
  let label = "无风险";
  if (diff.missingItems || score >= 12) {
    level = "high";
    label = "高";
  } else if (score >= 5 || diff.changedWorkspaceSettings || diff.changedBoxes > 1 || diff.movedItems > 3) {
    level = "medium";
    label = "中";
  } else if (score > 0) {
    level = "low";
    label = "低";
  }

  return {
    level,
    label,
    score,
    reasons: reasons.length ? reasons : ["快照与当前工作区一致"]
  };
}

function getWorkspaceSnapshotRestorePreviewNextStep(risk, diff) {
  if (risk.level === "high") return "先处理缺失项目或屏幕差异，再执行恢复。";
  if (risk.level === "medium") return "先复核盒子、项目分盒和工作区设置变化，再决定是否恢复。";
  if (risk.level === "low") return "差异较小，可在确认预览后恢复。";
  if (diff.summary) return "当前快照与工作区一致，无需额外处理。";
  return "确认快照后恢复。";
}

function getWorkspaceSnapshotBoxRestoreStrategies(state, snapshotId) {
  const snapshot = state.workspaceSnapshots?.find((entry) => entry.id === snapshotId);
  if (!snapshot) return [];
  const currentBoxIds = new Set((state.boxes || []).map((box) => box.id));
  return (snapshot.boxes || [])
    .filter((box) => currentBoxIds.has(box.id))
    .map((box) => {
      const preview = getWorkspaceSnapshotBoxRestorePreview(state, snapshot.id, box.id);
      const estimatedActions =
        (preview.summary?.changedBoxes || 0) +
        (preview.summary?.incomingItems || 0) +
        (preview.summary?.outgoingItems || 0) +
        (preview.summary?.missingItems || 0);
      return {
        id: `restore-box-${box.id}`,
        label: box.title || box.id,
        action: "restore-snapshot-box",
        snapshotId: snapshot.id,
        boxId: box.id,
        status: preview.risk?.level === "high" ? "requires-review" : estimatedActions ? "available" : "clean",
        riskLevel: preview.risk?.level || "none",
        riskLabel: preview.risk?.label || "无",
        estimatedActions,
        detail: `${preview.summary?.changedBoxes || 0} 个框架 · ${preview.summary?.incomingItems || 0} 个移入 · ${preview.summary?.outgoingItems || 0} 个移出`,
        reasons: (preview.risk?.reasons || []).slice(0, 2)
      };
    })
    .filter((strategy) => strategy.estimatedActions > 0)
    .sort((a, b) => b.estimatedActions - a.estimatedActions || a.label.localeCompare(b.label))
    .slice(0, 4);
}

function getWorkspaceSnapshotRecommendedStrategyId(preview, boxStrategies, estimatedFullActions) {
  if (preview.risk?.level === "high") return "review-first";
  if (!estimatedFullActions) return "keep-current";
  if (!(preview.summary?.changedWorkspaceSettings || 0) && boxStrategies.length) return "restore-boxes";
  return "restore-full";
}

function getWorkspaceSnapshotRestoreStrategyNextStep(recommendedStrategyId, preview, boxStrategies) {
  if (recommendedStrategyId === "review-first") return preview.nextStep || "先复核高风险差异，再执行恢复。";
  if (recommendedStrategyId === "keep-current") return "无需恢复；可把当前状态另存为新的基线快照。";
  if (recommendedStrategyId === "restore-boxes") return `${boxStrategies.length} 个盒子可单独收敛，优先使用按盒恢复减少覆盖面。`;
  return "整版恢复会同时回放工作区设置、盒子框架和项目分盒。";
}

function normalizeWorkspaceSnapshotConvergenceRecord(record) {
  const summary = record.summary || {};
  const scope = record.details?.scope === "box" ? "box" : "workspace";
  const impact = {
    changedWorkspaceSettings: summary.changedWorkspaceSettings || 0,
    changedBoxes: summary.changedBoxes || 0,
    movedItems: summary.movedItems || 0,
    missingItems: summary.missingItems || 0,
    incomingItems: summary.incomingItems || 0,
    outgoingItems: summary.outgoingItems || 0,
    issues:
      summary.issues ||
      (summary.changedWorkspaceSettings || 0) +
        (summary.changedBoxes || 0) +
        (summary.movedItems || 0) +
        (summary.missingItems || 0) +
        (summary.incomingItems || 0) +
        (summary.outgoingItems || 0)
  };
  return {
    id: record.id,
    createdAt: record.createdAt,
    status: record.status,
    scope,
    label: scope === "box" ? `按盒收敛：${record.details?.boxTitle || record.details?.boxId || record.snapshotName}` : "整版收敛",
    snapshotId: record.snapshotId,
    snapshotName: record.snapshotName,
    boxId: scope === "box" ? record.details?.boxId || "" : "",
    boxTitle: scope === "box" ? record.details?.boxTitle || "" : "",
    impact,
    message: record.message || "",
    nextStep: record.nextStep || "",
    issueCodes: (record.issues || []).map((issue) => issue.code).filter(Boolean).slice(0, 4),
    recommendations: (record.recommendations || []).slice(0, 3)
  };
}

function normalizeWorkspaceSnapshotConvergenceReviewFilter(filter) {
  const value = String(filter || "").toLowerCase();
  return ["all", "warning", "workspace", "box"].includes(value) ? value : "all";
}

function workspaceSnapshotConvergenceRecordMatchesFilter(record, filter) {
  if (filter === "warning") return record.status === "warning";
  if (filter === "workspace") return record.scope === "workspace";
  if (filter === "box") return record.scope === "box";
  return true;
}

function getWorkspaceSnapshotConvergenceReviewFilters(records) {
  return [
    { id: "all", label: "全部", count: records.length },
    { id: "warning", label: "警告", count: records.filter((record) => record.status === "warning").length },
    { id: "workspace", label: "整版", count: records.filter((record) => record.scope === "workspace").length },
    { id: "box", label: "按盒", count: records.filter((record) => record.scope === "box").length }
  ];
}

function getWorkspaceSnapshotConvergenceTrends(records) {
  const groups = new Map();
  for (const record of records || []) {
    const key = record.snapshotId || "unknown";
    const group = groups.get(key) || {
      snapshotId: record.snapshotId || "",
      snapshotName: record.snapshotName || record.snapshotId || "未知快照",
      count: 0,
      workspace: 0,
      boxes: 0,
      warnings: 0,
      totalIssues: 0,
      lastConvergedAt: ""
    };
    group.count += 1;
    if (record.scope === "box") group.boxes += 1;
    else group.workspace += 1;
    if (record.status === "warning") group.warnings += 1;
    group.totalIssues += record.impact?.issues || 0;
    if (!group.lastConvergedAt || String(record.createdAt || "") > group.lastConvergedAt) {
      group.lastConvergedAt = record.createdAt || "";
    }
    groups.set(key, group);
  }

  return [...groups.values()]
    .sort((a, b) => String(b.lastConvergedAt).localeCompare(String(a.lastConvergedAt)) || b.count - a.count)
    .slice(0, 6);
}

function getWorkspaceSnapshotRollbackPaths(state, records) {
  const paths = [
    {
      id: "keep-current",
      label: "保留当前",
      action: "none",
      status: "available",
      estimatedActions: 0,
      detail: "不回滚，保留当前收敛结果。"
    }
  ];
  const latestRecord = (records || [])[0];
  if (!latestRecord) {
    return paths.map((path) => ({ ...path, recommended: path.id === "keep-current" }));
  }

  if ((state?.workspaceUndoStack || []).length) {
    paths.push({
      id: "workspace-undo",
      label: "工作区撤销",
      action: "restore-workspace-undo",
      status: "available",
      estimatedActions: latestRecord.impact?.issues || 0,
      detail: "回到最近一次收敛前的工作区检查点。"
    });
  }

  const currentSnapshot = (state?.workspaceSnapshots || []).find((snapshot) => snapshot.id === latestRecord.snapshotId);
  if (currentSnapshot) {
    const preview = getWorkspaceSnapshotRestorePreview(state, currentSnapshot.id);
    paths.push({
      id: "restore-converged-snapshot",
      label: "回到收敛快照",
      action: "restore-snapshot",
      snapshotId: currentSnapshot.id,
      status: preview.risk?.level === "high" ? "requires-confirmation" : "available",
      riskLevel: preview.risk?.level || "none",
      riskLabel: preview.risk?.label || "无",
      estimatedActions: getWorkspaceSnapshotRestorePreviewActionCount(preview),
      detail: currentSnapshot.name || currentSnapshot.id
    });
  }

  const adjacentSnapshot = getWorkspaceSnapshotAdjacentRollbackSnapshot(state, latestRecord.snapshotId);
  if (adjacentSnapshot) {
    const preview = getWorkspaceSnapshotRestorePreview(state, adjacentSnapshot.id);
    paths.push({
      id: "restore-adjacent-snapshot",
      label: "回到相邻快照",
      action: "restore-snapshot",
      snapshotId: adjacentSnapshot.id,
      status: preview.risk?.level === "high" ? "requires-confirmation" : "available",
      riskLevel: preview.risk?.level || "none",
      riskLabel: preview.risk?.label || "无",
      estimatedActions: getWorkspaceSnapshotRestorePreviewActionCount(preview),
      detail: adjacentSnapshot.name || adjacentSnapshot.id
    });
  }

  const recommendedId = paths.some((path) => path.id === "workspace-undo")
    ? "workspace-undo"
    : paths.some((path) => path.id === "restore-adjacent-snapshot")
      ? "restore-adjacent-snapshot"
      : "keep-current";
  return paths.map((path) => ({
    ...path,
    recommended: path.id === recommendedId
  }));
}

function getWorkspaceSnapshotRestorePreviewActionCount(preview) {
  const summary = preview?.summary || {};
  return (
    (summary.changedWorkspaceSettings || 0) +
    (summary.changedBoxes || 0) +
    (summary.movedItems || 0) +
    (summary.missingItems || 0)
  );
}

function getWorkspaceSnapshotAdjacentRollbackSnapshot(state, snapshotId) {
  const snapshots = state?.workspaceSnapshots || [];
  const index = snapshots.findIndex((snapshot) => snapshot.id === snapshotId);
  if (index < 0) return null;
  return snapshots[index + 1] || snapshots[index - 1] || null;
}

function getWorkspaceSnapshotConvergenceReviewNextStep(summary) {
  if (!summary.total) return "执行快照恢复或按盒恢复后，这里会沉淀收敛复盘。";
  if (summary.warnings) return "优先复盘警告记录，确认缺失项目或高风险收敛是否已经处理。";
  if (summary.boxRestores > summary.fullRestores) return "按盒收敛占比更高，可继续用小范围恢复减少覆盖面。";
  return "可导出复盘 JSON，作为布局稳定性和恢复决策留痕。";
}

function getWorkspaceSnapshotConvergenceReviewRecommendations(summary) {
  const recommendations = [];
  if (!summary.total) {
    recommendations.push("先通过恢复预览、版本收敛或按盒恢复产生第一条收敛记录。");
    return recommendations;
  }
  if (summary.warnings) {
    recommendations.push("存在带警告的收敛记录，先刷新真实桌面并复核缺失项目。");
  }
  if (summary.boxRestores && summary.boxRestores >= summary.fullRestores) {
    recommendations.push("按盒收敛已覆盖主要恢复动作，适合继续优先使用低覆盖面的恢复方案。");
  }
  if (summary.fullRestores > summary.boxRestores) {
    recommendations.push("整版恢复较多，建议导出方案对比并复核是否可以拆成按盒收敛。");
  }
  if (summary.missingItems) {
    recommendations.push("复盘中仍有缺失项目影响，保存新快照前先完成真实桌面复核。");
  }
  if (!recommendations.length) recommendations.push("收敛记录稳定，可将当前布局保存为新的基线快照。");
  return recommendations.slice(0, 4);
}

function getWorkspaceSnapshotStabilityReport(state, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const snapshots = (state?.workspaceSnapshots || []).map(normalizeWorkspaceSnapshot).filter(Boolean);
  const diagnostics = normalizeWorkspaceSnapshotDiagnostics(state?.workspaceSnapshotDiagnostics);
  const restorePreviews = snapshots.map((snapshot) => getWorkspaceSnapshotRestorePreview(state, snapshot.id));
  const versionBatch = snapshots.length >= 2 ? getWorkspaceSnapshotVersionComparisonBatch(state, { filter: "all" }) : null;
  const convergenceReview = getWorkspaceSnapshotConvergenceReview(state, { filter: "all", generatedAt });
  const warningDiagnostics = diagnostics.filter((record) => record.status === "warning").length;
  const highRiskRestores = restorePreviews.filter((preview) => preview.risk?.level === "high").length;
  const missingItems = restorePreviews.reduce((total, preview) => total + (preview.summary?.missingItems || 0), 0);
  const screenProfileSnapshots = snapshots.filter((snapshot) => Boolean(normalizeWorkspaceScreenProfile(snapshot.screenProfile))).length;
  const summary = {
    snapshots: snapshots.length,
    snapshotCapacity: 8,
    capacityUsed: Math.round((snapshots.length / 8) * 100),
    versionPairs: versionBatch?.summary?.totalPairs || 0,
    changedPairs: versionBatch?.summary?.changedPairs || 0,
    totalChanges: versionBatch?.summary?.totalChanges || 0,
    diagnostics: diagnostics.length,
    warningDiagnostics,
    restoreDiagnostics: diagnostics.filter((record) => record.kind === "restore").length,
    highRiskRestores,
    missingItems,
    screenProfileCoverage: snapshots.length ? Math.round((screenProfileSnapshots / snapshots.length) * 100) : 0,
    convergenceRecords: convergenceReview.summary?.total || 0,
    convergenceWarnings: convergenceReview.summary?.warnings || 0,
    rollbackPaths: convergenceReview.rollbackPaths?.length || 0,
    lastSnapshotAt: snapshots[0]?.createdAt || ""
  };
  const score = getWorkspaceSnapshotStabilityScore(summary);
  const level = getWorkspaceSnapshotStabilityLevel(score, summary);
  const thresholds = getWorkspaceSnapshotStabilityThresholds(summary, score);
  const thresholdSummary = getWorkspaceSnapshotStabilityThresholdSummary(thresholds);
  const longTerm = getWorkspaceSnapshotLongTermStabilityMetrics(snapshots, summary, score, thresholdSummary, convergenceReview, versionBatch);

  return {
    mode: "workspace-snapshot-stability-report",
    generatedAt,
    score,
    level,
    label: getWorkspaceSnapshotStabilityLabel(level),
    summary,
    signals: getWorkspaceSnapshotStabilitySignals(summary),
    thresholds,
    thresholdSummary,
    longTerm,
    drift: getWorkspaceSnapshotStabilityDrift(versionBatch),
    rollbackPaths: (convergenceReview.rollbackPaths || []).slice(0, 4),
    recommendations: getWorkspaceSnapshotStabilityRecommendations(summary, level, longTerm)
  };
}

function getWorkspaceSnapshotStabilityScore(summary) {
  let score = 100;
  if (!summary.snapshots) score -= 40;
  else if (summary.snapshots < 2) score -= 15;
  else if (summary.snapshots < 3) score -= 8;
  if (summary.screenProfileCoverage < 100) score -= summary.screenProfileCoverage ? 6 : 12;
  score -= Math.min(24, (summary.warningDiagnostics || 0) * 6);
  score -= Math.min(24, (summary.highRiskRestores || 0) * 12);
  score -= Math.min(20, (summary.missingItems || 0) * 4);
  score -= Math.min(14, Math.max(0, (summary.totalChanges || 0) - (summary.versionPairs || 0) * 2));
  score -= Math.min(10, (summary.convergenceWarnings || 0) * 5);
  if (summary.convergenceRecords && summary.rollbackPaths <= 1) score -= 6;
  return Math.round(clamp(score, 0, 100));
}

function getWorkspaceSnapshotStabilityLevel(score, summary) {
  if (!summary.snapshots || score < 50) return "fragile";
  if (summary.highRiskRestores || score < 70) return "risk";
  if (summary.warningDiagnostics || summary.missingItems || score < 85) return "watch";
  return "stable";
}

function getWorkspaceSnapshotStabilityLabel(level) {
  const labels = {
    stable: "稳定",
    watch: "观察",
    risk: "风险",
    fragile: "脆弱"
  };
  return labels[level] || labels.watch;
}

function getWorkspaceSnapshotStabilitySignals(summary) {
  return [
    buildWorkspaceSnapshotStabilitySignal(
      "snapshot-depth",
      "快照深度",
      summary.snapshots,
      summary.snapshots >= 3 ? "good" : summary.snapshots >= 1 ? "warning" : "missing",
      summary.snapshots >= 3 ? "已有多版基线可回看。" : "至少保留 3 个关键布局快照，便于识别稳定基线。"
    ),
    buildWorkspaceSnapshotStabilitySignal(
      "version-drift",
      "版本漂移",
      summary.totalChanges,
      summary.changedPairs ? "warning" : summary.versionPairs ? "good" : "missing",
      summary.changedPairs ? `${summary.changedPairs} 组相邻快照存在变化。` : "相邻快照未发现明显布局漂移。"
    ),
    buildWorkspaceSnapshotStabilitySignal(
      "restore-risk",
      "恢复风险",
      summary.highRiskRestores,
      summary.highRiskRestores ? "risk" : "good",
      summary.highRiskRestores ? "存在高风险恢复，恢复前需要确认。" : "当前快照恢复风险可控。"
    ),
    buildWorkspaceSnapshotStabilitySignal(
      "diagnostics",
      "诊断警告",
      summary.warningDiagnostics,
      summary.warningDiagnostics ? "warning" : "good",
      summary.warningDiagnostics ? "先处理导入、恢复或屏幕画像诊断警告。" : "诊断留痕未发现警告。"
    ),
    buildWorkspaceSnapshotStabilitySignal(
      "screen-profile",
      "屏幕画像覆盖",
      `${summary.screenProfileCoverage}%`,
      summary.screenProfileCoverage >= 100 ? "good" : summary.screenProfileCoverage ? "warning" : "missing",
      summary.screenProfileCoverage >= 100 ? "快照均记录屏幕画像。" : "保存新快照前先刷新真实屏幕画像。"
    ),
    buildWorkspaceSnapshotStabilitySignal(
      "rollback-paths",
      "回滚路径",
      summary.rollbackPaths,
      summary.convergenceRecords ? (summary.rollbackPaths > 1 ? "good" : "warning") : "missing",
      summary.convergenceRecords ? "收敛复盘已生成可比较的回滚路径。" : "执行一次快照收敛后才能沉淀回滚路径。"
    )
  ];
}

function getWorkspaceSnapshotStabilityThresholds(summary, score) {
  const driftPerPair = summary.versionPairs ? Number(((summary.totalChanges || 0) / summary.versionPairs).toFixed(1)) : 0;
  return [
    buildWorkspaceSnapshotStabilityThreshold(
      "score",
      "稳定分",
      ">=85",
      score,
      score >= 85 ? "pass" : score >= 70 ? "warning" : "fail",
      score >= 85 ? "稳定分达到基线。" : "稳定分未达到 85，不能作为长期基线。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "snapshot-depth",
      "快照深度",
      ">=3",
      summary.snapshots,
      summary.snapshots >= 3 ? "pass" : summary.snapshots ? "warning" : "fail",
      summary.snapshots >= 3 ? "已有足够相邻版本。" : "至少需要 3 个关键布局快照。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "screen-profile-coverage",
      "屏幕画像覆盖",
      "100%",
      `${summary.screenProfileCoverage}%`,
      summary.screenProfileCoverage >= 100 ? "pass" : summary.screenProfileCoverage ? "warning" : "missing",
      summary.screenProfileCoverage >= 100 ? "快照均记录屏幕画像。" : "保存新快照前需要刷新屏幕画像。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "high-risk-restores",
      "高风险恢复",
      "0",
      summary.highRiskRestores,
      summary.highRiskRestores ? "fail" : "pass",
      summary.highRiskRestores ? "仍存在高风险恢复预览。" : "没有高风险恢复阻断。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "diagnostic-warnings",
      "诊断警告",
      "0",
      summary.warningDiagnostics,
      summary.warningDiagnostics ? "warning" : "pass",
      summary.warningDiagnostics ? "仍有诊断警告需要复核。" : "诊断留痕无警告。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "missing-items",
      "缺失项",
      "0",
      summary.missingItems,
      summary.missingItems ? "warning" : "pass",
      summary.missingItems ? "仍有快照项目缺失。" : "恢复预览未发现缺失项。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "version-drift",
      "版本漂移",
      "<=2/组",
      summary.versionPairs ? `${driftPerPair}/组` : "无版本组",
      !summary.versionPairs ? "missing" : driftPerPair <= 2 ? "pass" : driftPerPair <= 5 ? "warning" : "fail",
      !summary.versionPairs
        ? "至少需要两条快照才能验证版本漂移。"
        : driftPerPair <= 2
          ? "相邻快照漂移在阈值内。"
          : "相邻快照漂移偏高，需要确认哪些变化应固化。"
    ),
    buildWorkspaceSnapshotStabilityThreshold(
      "rollback-paths",
      "回滚路径",
      ">=2",
      summary.rollbackPaths,
      summary.convergenceRecords ? (summary.rollbackPaths >= 2 ? "pass" : "warning") : "missing",
      summary.convergenceRecords ? "收敛复盘已有回滚路径可比较。" : "执行快照收敛后才能验证回滚路径。"
    )
  ];
}

function buildWorkspaceSnapshotStabilityThreshold(id, label, target, value, status, detail) {
  return { id, label, target, value, status, detail };
}

function getWorkspaceSnapshotStabilityThresholdSummary(thresholds) {
  const summary = {
    total: thresholds.length,
    pass: 0,
    warning: 0,
    fail: 0,
    missing: 0,
    status: "pass"
  };
  for (const threshold of thresholds) {
    if (threshold.status === "pass") summary.pass += 1;
    else if (threshold.status === "fail") summary.fail += 1;
    else if (threshold.status === "missing") summary.missing += 1;
    else summary.warning += 1;
  }
  summary.status = summary.fail ? "fail" : summary.warning || summary.missing ? "warning" : "pass";
  return summary;
}

function getWorkspaceSnapshotLongTermStabilityMetrics(snapshots, summary, score, thresholdSummary, convergenceReview, versionBatch) {
  const createdTimes = (snapshots || [])
    .map((snapshot) => Date.parse(snapshot.createdAt))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const firstSnapshotAt = createdTimes.length ? new Date(createdTimes[0]).toISOString() : "";
  const lastSnapshotAt = createdTimes.length ? new Date(createdTimes[createdTimes.length - 1]).toISOString() : "";
  const validationDays =
    createdTimes.length >= 2 ? Math.max(0, Math.round((createdTimes[createdTimes.length - 1] - createdTimes[0]) / DAY_MS)) : 0;
  const cleanPairs = versionBatch?.summary?.cleanPairs || 0;
  const driftPerPair = summary.versionPairs ? Number(((summary.totalChanges || 0) / summary.versionPairs).toFixed(1)) : 0;
  const convergenceWarningRate = summary.convergenceRecords
    ? Math.round(((summary.convergenceWarnings || 0) / summary.convergenceRecords) * 100)
    : 0;
  const diagnosticWarningRate = summary.diagnostics ? Math.round(((summary.warningDiagnostics || 0) / summary.diagnostics) * 100) : 0;

  const metrics = [
    buildWorkspaceSnapshotLongTermMetric(
      "validation-window",
      "验证窗口",
      ">=7天",
      `${validationDays}天`,
      validationDays >= 7 ? "pass" : validationDays > 0 ? "warning" : "missing",
      validationDays >= 7 ? "快照链路已经跨越至少一周。" : "继续跨工作日保存关键布局快照。"
    ),
    buildWorkspaceSnapshotLongTermMetric(
      "stable-chain",
      "稳定链路",
      ">=3快照",
      `${summary.snapshots}/${summary.snapshotCapacity}`,
      summary.snapshots >= 3 ? "pass" : summary.snapshots ? "warning" : "missing",
      summary.snapshots >= 3 ? "已有多版布局可比对。" : "至少需要 3 条快照才能判断长期稳定性。"
    ),
    buildWorkspaceSnapshotLongTermMetric(
      "clean-restore",
      "恢复干净度",
      "0高危/缺失",
      `${summary.highRiskRestores}高危 · ${summary.missingItems}缺失`,
      summary.highRiskRestores ? "fail" : summary.missingItems ? "warning" : "pass",
      summary.highRiskRestores ? "仍有高风险恢复阻断。" : summary.missingItems ? "仍有缺失项目需要复核。" : "恢复预览未发现高危或缺失项。"
    ),
    buildWorkspaceSnapshotLongTermMetric(
      "convergence-proof",
      "收敛证据",
      ">=2记录",
      `${summary.convergenceRecords}次 · ${summary.convergenceWarnings}警告`,
      summary.convergenceRecords >= 2 ? (summary.convergenceWarnings ? "warning" : "pass") : "missing",
      summary.convergenceRecords >= 2 ? "已有可复盘的恢复/按盒收敛记录。" : "需要至少两条收敛记录证明恢复路径可重复。"
    ),
    buildWorkspaceSnapshotLongTermMetric(
      "rollback-readiness",
      "回滚就绪",
      ">=2路径",
      summary.rollbackPaths,
      summary.convergenceRecords ? (summary.rollbackPaths >= 2 ? "pass" : "warning") : "missing",
      summary.rollbackPaths >= 2 ? "已有多条回滚路径可选。" : "还需要沉淀撤销或相邻快照回滚路径。"
    ),
    buildWorkspaceSnapshotLongTermMetric(
      "diagnostic-clean",
      "诊断干净度",
      "0警告",
      summary.warningDiagnostics,
      summary.warningDiagnostics ? "warning" : "pass",
      summary.warningDiagnostics ? "诊断留痕仍有警告。" : "诊断警告为 0。"
    ),
    buildWorkspaceSnapshotLongTermMetric(
      "drift-control",
      "漂移控制",
      "<=2/组",
      summary.versionPairs ? `${driftPerPair}/组` : "无版本组",
      !summary.versionPairs ? "missing" : driftPerPair <= 2 ? "pass" : driftPerPair <= 5 ? "warning" : "fail",
      !summary.versionPairs ? "至少需要两条快照验证版本漂移。" : driftPerPair <= 2 ? "相邻快照变化可控。" : "相邻快照变化偏高。"
    )
  ];
  const statusSummary = getWorkspaceSnapshotLongTermMetricSummary(metrics);
  const baselineCandidate =
    score >= 85 &&
    thresholdSummary.status === "pass" &&
    validationDays >= 7 &&
    summary.snapshots >= 3 &&
    summary.convergenceRecords >= 2 &&
    summary.rollbackPaths >= 2 &&
    !summary.highRiskRestores &&
    !summary.warningDiagnostics &&
    !summary.missingItems &&
    driftPerPair <= 2;
  const status = getWorkspaceSnapshotLongTermStatus(baselineCandidate, statusSummary, score, thresholdSummary);

  return {
    status,
    maturity: getWorkspaceSnapshotLongTermMaturity(status),
    label: getWorkspaceSnapshotLongTermLabel(status),
    decision: getWorkspaceSnapshotLongTermDecision(status),
    summary: {
      baselineCandidate,
      validationDays,
      firstSnapshotAt,
      lastSnapshotAt,
      cleanVersionPairs: cleanPairs,
      changedVersionPairs: summary.changedPairs || 0,
      convergenceWarningRate,
      diagnosticWarningRate,
      metricPass: statusSummary.pass,
      metricWarnings: statusSummary.warning,
      metricMissing: statusSummary.missing,
      metricFailures: statusSummary.fail
    },
    metrics,
    nextStep: getWorkspaceSnapshotLongTermNextStep(status, statusSummary)
  };
}

function buildWorkspaceSnapshotLongTermMetric(id, label, target, value, status, detail) {
  return { id, label, target, value, status, detail };
}

function getWorkspaceSnapshotLongTermMetricSummary(metrics) {
  const summary = { total: metrics.length, pass: 0, warning: 0, fail: 0, missing: 0 };
  for (const metric of metrics) {
    if (metric.status === "pass") summary.pass += 1;
    else if (metric.status === "fail") summary.fail += 1;
    else if (metric.status === "missing") summary.missing += 1;
    else summary.warning += 1;
  }
  return summary;
}

function getWorkspaceSnapshotLongTermStatus(baselineCandidate, metricSummary, score, thresholdSummary) {
  if (baselineCandidate) return "ready";
  if (metricSummary.fail || thresholdSummary.fail || score < 70) return "blocked";
  if (metricSummary.missing) return "collecting";
  return "watch";
}

function getWorkspaceSnapshotLongTermMaturity(status) {
  const values = {
    ready: "baseline",
    watch: "candidate",
    collecting: "warming-up",
    blocked: "unstable"
  };
  return values[status] || values.collecting;
}

function getWorkspaceSnapshotLongTermLabel(status) {
  const labels = {
    ready: "长期基线可用",
    watch: "长期观察",
    collecting: "积累样本",
    blocked: "暂不达标"
  };
  return labels[status] || labels.collecting;
}

function getWorkspaceSnapshotLongTermDecision(status) {
  if (status === "ready") return "当前布局可作为长期稳定基线，并进入原生桌面层验收。";
  if (status === "blocked") return "当前布局暂不适合作为长期基线，先处理失败指标。";
  if (status === "watch") return "当前布局接近长期基线，继续观察预警指标。";
  return "继续积累跨日期快照、收敛记录和回滚证据。";
}

function getWorkspaceSnapshotLongTermNextStep(status, metricSummary) {
  if (status === "ready") return "把当前布局标记为长期基线候选，并开始原生桌面层验证。";
  if (status === "blocked") return "优先处理失败指标，再重新导出长期稳定性报告。";
  if (metricSummary.missing) return "继续保存跨工作日快照，并执行至少两次可复盘的收敛动作。";
  return "复核预警指标，确认漂移和诊断警告是否需要收敛。";
}

function buildWorkspaceSnapshotStabilitySignal(id, label, value, status, detail) {
  return { id, label, value, status, detail };
}

function getWorkspaceSnapshotStabilityDrift(versionBatch) {
  const comparisons = versionBatch?.comparisons || [];
  return comparisons.slice(0, 4).map((comparison) => ({
    snapshotId: comparison.snapshotId,
    snapshotName: comparison.snapshotName,
    compareSnapshotId: comparison.compareSnapshotId,
    compareSnapshotName: comparison.compareSnapshotName,
    changes: comparison.summary?.totalChanges || 0,
    settings: comparison.summary?.workspaceSettings || 0,
    boxes: getWorkspaceSnapshotVersionBoxChangeCount(comparison.summary),
    items: getWorkspaceSnapshotVersionItemChangeCount(comparison.summary)
  }));
}

function getWorkspaceSnapshotStabilityRecommendations(summary, level, longTerm) {
  const recommendations = [];
  if (!summary.snapshots) recommendations.push("先保存当前桌面布局作为第一条稳定性基线。");
  if (summary.snapshots && summary.snapshots < 3) recommendations.push("继续保留工作日、项目交付和临时整理等多类快照。");
  if (summary.screenProfileCoverage < 100) recommendations.push("保存新快照前刷新屏幕画像，避免跨屏恢复误判。");
  if (summary.highRiskRestores) recommendations.push("优先处理高风险恢复预览，必要时改用按盒恢复。");
  if (summary.warningDiagnostics) recommendations.push("清理或复核诊断警告后再把当前布局设为基线。");
  if (summary.changedPairs) recommendations.push("查看版本漂移最高的相邻快照，确认哪些变化应固化为新版基线。");
  if (longTerm?.status === "collecting") recommendations.push("继续积累跨日期快照和收敛记录，形成长期稳定性样本。");
  if (longTerm?.status === "blocked") recommendations.push("长期稳定性仍有失败指标，暂缓作为长期基线。");
  if (level === "stable" && !recommendations.length) recommendations.push("当前快照链路稳定，可进入原生桌面层和竞品差距收敛。");
  return recommendations.slice(0, 5);
}

function getWorkspaceSnapshotBenchmarkSummary(capabilities) {
  const summary = {
    total: capabilities.length,
    ready: 0,
    ahead: 0,
    partial: 0,
    gap: 0,
    openSourceReferences: WORKSPACE_SNAPSHOT_BENCHMARK_SOURCES.filter((source) => source.type === "open-source").length,
    commercialReferences: WORKSPACE_SNAPSHOT_BENCHMARK_SOURCES.filter((source) => source.type === "commercial").length,
    coverageScore: 0
  };
  for (const capability of capabilities) {
    if (capability.status === "ahead") summary.ahead += 1;
    else if (capability.status === "ready") summary.ready += 1;
    else if (capability.status === "partial") summary.partial += 1;
    else if (capability.status === "gap") summary.gap += 1;
  }
  summary.coverageScore = Math.round(((summary.ready + summary.ahead + summary.partial * 0.5) / Math.max(1, summary.total)) * 100);
  return summary;
}

function getWorkspaceSnapshotNativeReadinessReport(state, benchmarkSummary, stability, capabilities) {
  const nativeCapability = capabilities.find((capability) => capability.id === "native-shell");
  const quickHideCapability = capabilities.find((capability) => capability.id === "quick-hide-peek");
  const bridgeStatus = normalizeNativeBridgeStatus(state?.nativeBridgeStatus);
  const shellContract = normalizeNativeShellContract(state?.nativeShellContract);
  const hotkeyProfile = getWorkspaceHotkeyProfile(state);
  const lifecycleProfile = getWorkspaceLifecycleProfile(state);
  const startupRestoreProfile = getWorkspaceStartupRestoreProfile(state);
  const resourceBaseline = normalizeNativeResourceBaseline(state?.nativeResourceBaseline);
  const hostSmokeReport = normalizeNativeHostSmokeReport(state?.nativeHostSmokeReport);
  const bridgeValue = bridgeStatus ? `${bridgeStatus.summary.endpointCount} 端点` : "未检测";
  const filesystemBridgeStatus = bridgeStatus ? (bridgeStatus.summary.filesystemBridgeReady ? "pass" : "warning") : "warning";
  const filesystemBridgeDetail = bridgeStatus
    ? `${bridgeStatus.nextStep || "已检测开发期真实桌面桥接。"} 原生阶段仍需迁入宿主权限边界。`
    : "开发服务器已覆盖真实桌面扫描、移动、重命名、软删除和撤销预检；点击检测桥接后可固化为迁移基线。";
  const permissionPromptStatus = bridgeStatus
    ? bridgeStatus.summary.safetyPromptsReady && bridgeStatus.summary.diagnosticsReady
      ? "pass"
      : "warning"
    : "warning";
  const permissionPromptValue = bridgeStatus
    ? `${bridgeStatus.summary.safetyPromptsReady ? "强确认" : "待补强确认"} · ${bridgeStatus.summary.diagnosticsReady ? "诊断" : "待补诊断"}`
    : "原型就绪";
  const permissionPromptDetail = bridgeStatus
    ? `强确认 ${bridgeStatus.summary.safetyPromptsReady ? "已覆盖" : "待补"}，诊断 ${bridgeStatus.summary.diagnosticsReady ? "已覆盖" : "待补"}；原生宿主仍需补系统权限文案和失败路径。`
    : "当前已有屏幕画像权限提示、文件操作强确认和打开诊断；原生宿主需补系统权限文案和失败路径。";
  const resourceStatus = resourceBaseline ? (resourceBaseline.summary.withinBudget ? "pass" : "warning") : "missing";
  const resourceValue = resourceBaseline
    ? `${resourceBaseline.metrics.rssMb}MB RSS · ${resourceBaseline.metrics.heapUsedMb}MB heap`
    : "未采集";
  const resourceDetail = resourceBaseline
    ? `最近采集 ${resourceBaseline.collectedAt}，RSS 预算 ${resourceBaseline.summary.rssBudgetMb}MB，Heap 预算 ${resourceBaseline.summary.heapUsedBudgetMb}MB。${resourceBaseline.nextStep || ""}`
    : "轻量常驻需要 CPU、内存、启动耗时和空闲占用基线，当前尚未采集开发期资源基线。";
  const hostSmokeStatus = getNativeHostSmokeLaunchStatus(hostSmokeReport);
  const hostSmokeValue = hostSmokeReport ? `${hostSmokeReport.summary.pass}/${hostSmokeReport.summary.total}` : "未采集";
  const hostSmokeDetail = hostSmokeReport
    ? `${hostSmokeReport.nextStep || "原生宿主自检已采集。"} 自检覆盖工作台入口、宿主绑定、桥接端点和资源预算。`
    : "原生宿主启动计划需要 smoke test 结果，确认工作台入口、宿主绑定、桥接端点和资源预算。";
  const overlayContract = getNativeShellBindingCheck(
    shellContract,
    "desktop-overlay",
    nativeCapability?.status === "ready" ? "pass" : "fail",
    nativeCapability?.status === "ready" ? "已接入" : "未接入",
    "需要原生宿主把盒子窗口置于真实桌面层，并处理多屏、焦点、显示隐藏和重启恢复。"
  );
  const hotkeyContract = getNativeShellBindingCheck(
    shellContract,
    "global-hotkeys",
    nativeCapability?.status === "ready" && quickHideCapability?.status === "ready" ? "pass" : "fail",
    quickHideCapability?.status === "ready" ? "浏览器就绪" : "未验证",
    "浏览器内快捷隐藏已经可用，但还缺 OS 级全局热键注册、冲突提示和失效回退。"
  );
  const hotkeyValue = `${hotkeyContract.value} · 浏览器 ${hotkeyProfile.summary.active}/${hotkeyProfile.summary.total}`;
  const hotkeyDetail = `${hotkeyContract.detail} 浏览器热键：${hotkeyProfile.nextStep}`;
  const startupContract = getNativeShellBindingCheck(
    shellContract,
    "startup-resident",
    "missing",
    "未接入",
    "需要原生阶段验证开机启动、恢复上次布局、异常退出后重建和用户可关闭策略。"
  );
  const trayContract = getNativeShellBindingCheck(
    shellContract,
    "tray-lifecycle",
    "missing",
    "未接入",
    "需要托盘菜单承载显示、隐藏、暂停整理、退出和诊断入口。"
  );
  const startupValue = `${startupContract.value} · 启动预检 ${startupRestoreProfile.summary.pass}/${startupRestoreProfile.summary.total}`;
  const startupDetail = `${startupContract.detail} 浏览器启动恢复预检：${startupRestoreProfile.nextStep} 恢复计划 ${startupRestoreProfile.restorePlan.length} 步，仍需原生开机常驻绑定。`;
  const trayValue = `${trayContract.value} · 浏览器 ${lifecycleProfile.trayMenu.browserReadyCount}/${lifecycleProfile.summary.trayActionCount}`;
  const trayDetail = `${trayContract.detail} 浏览器托盘基线：${lifecycleProfile.nextStep}`;
  const checks = [
    buildWorkspaceSnapshotNativeReadinessCheck(
      "workbench-parity",
      "工作台对标覆盖",
      ">=85%",
      `${benchmarkSummary.coverageScore || 0}%`,
      (benchmarkSummary.coverageScore || 0) >= 85 ? "pass" : "warning",
      "浏览器工作台已覆盖 Coodesker 风格核心工作流，是原生化迁移的功能基线。",
      "baseline",
      "high"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "long-term-baseline",
      "长期稳定基线",
      "ready",
      stability.longTerm?.label || "未验证",
      stability.longTerm?.status === "ready" ? "pass" : stability.longTerm?.status === "blocked" ? "fail" : "warning",
      stability.longTerm?.decision || "需要先形成长期稳定性样本。",
      "baseline",
      "high"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "desktop-overlay",
      "桌面覆盖层",
      "原生窗口",
      overlayContract.value,
      overlayContract.status,
      overlayContract.detail,
      "host",
      "high"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "global-hotkeys",
      "全局快捷键",
      "隐藏/窥视/恢复",
      hotkeyValue,
      hotkeyContract.status,
      hotkeyDetail,
      "control",
      "high"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "startup-resident",
      "开机常驻",
      "自启动/恢复",
      startupValue,
      startupContract.status,
      startupDetail,
      "lifecycle",
      "medium"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "tray-lifecycle",
      "托盘生命周期",
      "显示/隐藏/退出",
      trayValue,
      trayContract.status,
      trayDetail,
      "lifecycle",
      "medium"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "filesystem-bridge",
      "真实桌面桥接",
      "扫描/移动/撤销",
      bridgeValue,
      filesystemBridgeStatus,
      filesystemBridgeDetail,
      "integration",
      "high"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "permission-prompts",
      "权限与强确认",
      "文件/屏幕/打开",
      permissionPromptValue,
      permissionPromptStatus,
      permissionPromptDetail,
      "safety",
      "medium"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "resource-budget",
      "资源基线",
      "CPU/内存",
      resourceValue,
      resourceStatus,
      resourceDetail,
      "validation",
      "medium"
    ),
    buildWorkspaceSnapshotNativeReadinessCheck(
      "native-host-smoke",
      "宿主自检",
      "启动/绑定/资源",
      hostSmokeValue,
      hostSmokeStatus,
      hostSmokeDetail,
      "validation",
      "high"
    )
  ];
  const summary = getWorkspaceSnapshotNativeReadinessSummary(checks);
  const score = Math.round(((summary.pass + summary.warning * 0.5) / Math.max(1, summary.total)) * 100);
  const status = summary.fail ? "blocked" : summary.missing || summary.warning ? "planned" : "ready";

  return {
    mode: "native-shell-readiness",
    status,
    label: getWorkspaceSnapshotNativeReadinessLabel(status),
    score,
    summary,
    nextStep: getWorkspaceSnapshotNativeReadinessNextStep(status, summary, shellContract),
    checks,
    blockers: checks
      .filter((check) => check.status === "fail" || check.status === "missing")
      .map((check) => ({
        id: check.id,
        label: check.label,
        priority: check.priority,
        detail: check.detail
      }))
      .slice(0, 6)
  };
}

function getNativeShellBindingCheck(contract, id, fallbackStatus, fallbackValue, fallbackDetail) {
  const binding = contract?.bindings?.find((entry) => entry.id === id);
  if (!binding) {
    return {
      status: fallbackStatus,
      value: fallbackValue,
      detail: fallbackDetail
    };
  }

  const requirementSummary = `${binding.requiredApiCount || binding.requiredApis?.length || 0} API · ${
    binding.acceptanceCount || binding.acceptance?.length || 0
  } 验收`;
  if (binding.present) {
    return {
      status: "pass",
      value: `宿主已绑定 · ${requirementSummary}`,
      detail: `${binding.detail || "原生宿主绑定已可用。"} ${fallbackDetail}`
    };
  }

  return {
    status: fallbackStatus,
    value: `契约已固化 · ${requirementSummary}`,
    detail: `${binding.detail || "原生宿主绑定尚未暴露。"} ${contract.nextStep || fallbackDetail}`
  };
}

function buildWorkspaceSnapshotNativeReadinessCheck(id, label, target, value, status, detail, phase, priority) {
  return { id, label, target, value, status, detail, phase, priority };
}

function getWorkspaceSnapshotNativeReadinessSummary(checks) {
  const summary = { total: checks.length, pass: 0, warning: 0, fail: 0, missing: 0 };
  for (const check of checks) {
    if (check.status === "pass") summary.pass += 1;
    else if (check.status === "fail") summary.fail += 1;
    else if (check.status === "missing") summary.missing += 1;
    else summary.warning += 1;
  }
  return summary;
}

function getWorkspaceSnapshotNativeReadinessLabel(status) {
  const labels = {
    ready: "原生验收通过",
    planned: "原生验收待补",
    blocked: "原生宿主待接入"
  };
  return labels[status] || labels.planned;
}

function getWorkspaceSnapshotNativeReadinessNextStep(status, summary, shellContract) {
  if (status === "ready") return "原生验收项已通过，可进入竞品体验细节和性能对比。";
  if (summary.fail && shellContract?.summary?.contractReady) {
    return "按已固化的宿主契约实现桌面覆盖层、全局快捷键、开机常驻和托盘生命周期绑定。";
  }
  if (summary.fail) return "先确定 Electron/Tauri 或 Windows 原生宿主，并补桌面覆盖层与全局快捷键。";
  return "按缺失项补齐开机常驻、托盘生命周期和资源基线。";
}

function getWorkspaceSnapshotBenchmarkNextStep(summary, stability, nativeReadiness) {
  if (stability.thresholdSummary?.fail) return "先处理未达标的快照稳定性阈值，再把当前布局设为长期基线。";
  if (stability.longTerm?.status === "collecting") return "继续积累长期稳定性样本，再进入原生桌面层和全局快捷键验收。";
  if (stability.longTerm?.status === "watch") return "复核长期稳定性预警指标，再推进原生桌面层。";
  if (stability.level === "fragile") return "先补足快照数量、屏幕画像和回滚路径，再推进原生桌面层。";
  if (stability.level === "risk") return "先处理高风险恢复和诊断警告，避免把不稳定布局固化为基线。";
  if (nativeReadiness?.status !== "ready") return nativeReadiness.nextStep;
  if (summary.gap) return "下一步优先补原生桌面层和全局快捷键能力。";
  if (summary.partial) return "继续把 partial 能力推进到可验证的原生体验。";
  return "对标覆盖已较完整，可以进入竞品体验细节和性能指标对比。";
}

function getWorkspaceSnapshotBenchmarkFocus(summary, stability, capabilities, nativeReadiness) {
  const focus = [];
  if (stability.level !== "stable") {
    focus.push({
      id: "snapshot-stability",
      label: "快照稳定性",
      priority: stability.level === "fragile" || stability.level === "risk" ? "high" : "medium",
      detail: `当前 ${stability.label}，评分 ${stability.score}。`
    });
  }
  if (stability.longTerm && stability.longTerm.status !== "ready") {
    focus.push({
      id: "long-term-stability",
      label: "长期稳定性",
      priority: stability.longTerm.status === "blocked" ? "high" : "medium",
      detail: `${stability.longTerm.label}：${stability.longTerm.decision}`
    });
  }
  if (nativeReadiness && nativeReadiness.status !== "ready") {
    focus.push({
      id: "native-readiness",
      label: "原生宿主验收",
      priority: nativeReadiness.status === "blocked" ? "high" : "medium",
      detail: `${nativeReadiness.label}：${nativeReadiness.nextStep}`
    });
  }
  for (const capability of capabilities) {
    if (capability.status !== "gap" && capability.status !== "partial") continue;
    focus.push({
      id: capability.id,
      label: capability.label,
      priority: capability.status === "gap" ? "high" : "medium",
      detail: capability.detail
    });
  }
  return focus.slice(0, 5);
}

function getHighestWorkspaceSnapshotStrategyRisk(strategies) {
  const order = { none: 0, low: 1, medium: 2, high: 3, invalid: 4 };
  return (strategies || []).reduce(
    (highest, strategy) => {
      const level = strategy.riskLevel || "none";
      if ((order[level] || 0) > (order[highest.level] || 0)) {
        return { level, label: strategy.riskLabel || level };
      }
      return highest;
    },
    { level: "none", label: "无" }
  );
}

function getWorkspaceSnapshotRehearsalBlockers(preview, missingItemAudit) {
  const blockers = [];
  if (preview.risk?.level === "high") {
    blockers.push({
      severity: "warning",
      code: "SNAPSHOT_REHEARSAL_HIGH_RISK_CONFIRMATION",
      message: "高风险恢复需要确认",
      detail: preview.nextStep || "恢复前需要复核缺失项、屏幕差异或大规模布局变化。"
    });
  }
  if (missingItemAudit?.status === "needs-scan") {
    blockers.push({
      severity: "warning",
      code: "SNAPSHOT_REHEARSAL_MISSING_ITEMS_NEED_SCAN",
      message: "缺失项尚未扫描复核",
      detail: missingItemAudit.message || "先刷新真实桌面，再重新演练恢复。"
    });
  } else if (["missing", "partial"].includes(missingItemAudit?.status)) {
    blockers.push({
      severity: "warning",
      code: "SNAPSHOT_REHEARSAL_MISSING_ITEMS_UNRESOLVED",
      message: "仍有缺失项未解决",
      detail: missingItemAudit.message || "确认缺失项目是否可忽略后再恢复。"
    });
  }
  return blockers;
}

function getWorkspaceSnapshotRehearsalPlanSteps(preview, diff, missingItemAudit) {
  const steps = [];
  if (missingItemAudit?.summary?.total) {
    steps.push({
      id: "audit-missing-items",
      label: "复核缺失项目",
      status: missingItemAudit.status,
      detail: missingItemAudit.message || ""
    });
  }
  if (diff.details?.workspaceSettings?.length) {
    steps.push({
      id: "restore-workspace-settings",
      label: "回放工作区设置",
      status: "planned",
      detail: `${diff.details.workspaceSettings.length} 项设置会切换`
    });
  }
  if (diff.changedBoxes) {
    steps.push({
      id: "restore-box-layout",
      label: "回放盒子布局",
      status: "planned",
      detail: `${diff.changedBoxes} 个盒子会调整位置或状态`
    });
  }
  if (diff.movedItems) {
    steps.push({
      id: "restore-item-boxes",
      label: "回放项目分盒",
      status: "planned",
      detail: `${diff.movedItems} 个项目会回到快照分盒`
    });
  }
  if (preview.risk?.level === "high") {
    steps.push({
      id: "confirm-high-risk",
      label: "确认高风险恢复",
      status: "required",
      detail: "未确认前不会执行恢复。"
    });
  }
  if (!steps.length) {
    steps.push({
      id: "noop",
      label: "无需恢复",
      status: "clean",
      detail: "快照与当前工作区一致。"
    });
  }
  return steps;
}

function getWorkspaceSnapshotMissingItemAuditMessage(status, total, matchedByName, stillMissing) {
  if (status === "clean") return "没有缺失项目";
  if (status === "needs-scan") return `${total} 个快照项目缺失，尚未用真实桌面扫描复核`;
  if (status === "matched-by-name") return `${matchedByName} 个缺失项目已在当前项目中按名称找回`;
  if (status === "partial") return `${matchedByName} 个缺失项目按名称找回，仍有 ${stillMissing} 个缺失`;
  return `${stillMissing || total} 个快照项目仍缺失`;
}

function getWorkspaceSnapshotMissingItemAuditNextStep(status) {
  if (status === "needs-scan") return "先刷新真实桌面，再重新查看该快照的恢复前风险。";
  if (status === "matched-by-name") return "按名称找回的项目可能需要重新导入快照或补充映射后再恢复。";
  if (status === "partial") return "继续补齐仍缺失的项目，或确认这些项目可忽略后再恢复。";
  if (status === "missing") return "确认缺失项目是否已迁移、删除或需要重新扫描。";
  return "无需处理缺失项。";
}

function normalizeSnapshotItemName(name) {
  return String(name || "").trim().toLowerCase();
}

function getWorkspaceSnapshotRestoreFocusTargets(snapshot, diff) {
  const targets = [
    {
      id: "snapshot-row",
      label: "定位快照",
      target: "snapshot-row",
      snapshotId: snapshot.id,
      detail: snapshot.name || snapshot.id
    }
  ];
  const settingFields = new Set((diff.details?.workspaceSettings || []).map((entry) => entry.field));
  if (settingFields.has("screenProfile") || settingFields.has("displayProfile")) {
    targets.push({
      id: "screen-profile",
      label: "屏幕画像",
      target: "screen-profile",
      detail: "复核当前显示布局和快照屏幕画像"
    });
  }
  if (diff.missingItems) {
    targets.push({
      id: "desktop-scan",
      label: "刷新桌面",
      target: "desktop-scan",
      detail: `${diff.missingItems} 个项目缺失`
    });
  }
  if (diff.changedBoxes || diff.movedItems) {
    targets.push({
      id: "snapshot-diff",
      label: "差异明细",
      target: "snapshot-row",
      snapshotId: snapshot.id,
      detail: `${diff.changedBoxes || 0} 盒 · ${diff.movedItems || 0} 项`
    });
  }
  return dedupeWorkspaceSnapshotTargets(targets).slice(0, 4);
}

function getWorkspaceSnapshotRestoreRepairSuggestions(diff, missingItemAudit = null) {
  const suggestions = [];
  if (diff.missingItems) {
    suggestions.push({
      id: "refresh-desktop-before-restore",
      label: "刷新桌面后复核缺失项",
      action: "refresh-desktop",
      target: "desktop-scan",
      detail: missingItemAudit?.message || `${diff.missingItems} 个快照项目当前缺失`,
      count: diff.missingItems
    });
  }
  if ((diff.details?.workspaceSettings || []).some((entry) => ["screenProfile", "displayProfile"].includes(entry.field))) {
    suggestions.push({
      id: "review-screen-before-restore",
      label: "复核屏幕画像",
      action: "focus",
      target: "screen-profile",
      detail: "当前显示环境与快照记录不一致",
      count: 1
    });
  }
  if (diff.changedBoxes || diff.movedItems || diff.changedWorkspaceSettings) {
    suggestions.push({
      id: "review-restore-diff",
      label: "批量复核恢复差异",
      action: "focus",
      target: "snapshot-row",
      detail: `${diff.changedBoxes || 0} 盒 · ${diff.movedItems || 0} 项 · ${diff.changedWorkspaceSettings || 0} 项设置`,
      count: (diff.changedBoxes || 0) + (diff.movedItems || 0) + (diff.changedWorkspaceSettings || 0)
    });
  }
  if (!suggestions.length) {
    suggestions.push({
      id: "restore-preview-clean",
      label: "无需修复",
      action: "focus",
      target: "snapshot-row",
      detail: "快照与当前工作区一致",
      count: 0
    });
  }
  return suggestions.slice(0, 4);
}

function getWorkspaceSnapshotDiagnosticFocusTargets(record, snapshotIds = new Set()) {
  const targets = [];
  if (record.snapshotId && snapshotIds.has(record.snapshotId)) {
    targets.push({
      id: "snapshot-row",
      label: "定位快照",
      target: "snapshot-row",
      snapshotId: record.snapshotId,
      detail: record.snapshotName || record.snapshotId
    });
  }

  const codes = new Set((record.issues || []).map((issue) => issue.code));
  if (codes.has("SNAPSHOT_BOX_MAPPING_CONFLICTS") || codes.has("SNAPSHOT_BOX_MAPPING_RULES")) {
    targets.push({
      id: "snapshot-mapping-rules",
      label: "映射规则",
      target: "snapshot-mapping-rules",
      detail: "复核跨设备盒子映射"
    });
  }
  if (codes.has("SNAPSHOT_UNKNOWN_BOXES") || codes.has("SNAPSHOT_BOX_MAPPING_CONFLICTS")) {
    targets.push({
      id: "snapshot-transfer",
      label: "导入预览",
      target: "snapshot-transfer",
      detail: "补充远端盒子映射后重新导入"
    });
  }
  if (codes.has("SNAPSHOT_SCREEN_PROFILE_DIFF") || codes.has("SNAPSHOT_DISPLAY_PROFILE_DIFF") || codes.has("SNAPSHOT_RESTORE_SETTINGS_CHANGED")) {
    targets.push({
      id: "screen-profile",
      label: "屏幕画像",
      target: "screen-profile",
      detail: "复核当前显示环境"
    });
  }
  if (codes.has("SNAPSHOT_MISSING_ITEMS") || codes.has("SNAPSHOT_RESTORE_MISSING_ITEMS")) {
    targets.push({
      id: "desktop-scan",
      label: "刷新桌面",
      target: "desktop-scan",
      detail: "刷新真实桌面后复核缺失项"
    });
  }

  return dedupeWorkspaceSnapshotTargets(targets).slice(0, 4);
}

function getWorkspaceSnapshotDiagnosticRepairSuggestions(records) {
  const suggestions = new Map();
  for (const record of records || []) {
    const codes = new Set((record.issues || []).map((issue) => issue.code));
    const summary = record.summary || {};
    if (codes.has("SNAPSHOT_MISSING_ITEMS") || codes.has("SNAPSHOT_RESTORE_MISSING_ITEMS")) {
      addWorkspaceSnapshotRepairSuggestion(suggestions, {
        id: "refresh-desktop-for-missing-items",
        label: "批量刷新桌面并复核缺失项",
        action: "refresh-desktop",
        target: "desktop-scan",
        detail: `${summary.missingItems || 0} 个缺失项待复核`,
        recordId: record.id,
        count: summary.missingItems || 1
      });
    }
    if (codes.has("SNAPSHOT_UNKNOWN_BOXES") || codes.has("SNAPSHOT_BOX_MAPPING_CONFLICTS")) {
      addWorkspaceSnapshotRepairSuggestion(suggestions, {
        id: "review-snapshot-box-mappings",
        label: "批量复核跨设备映射",
        action: "focus",
        target: "snapshot-transfer",
        detail: `${summary.unknownBoxes || summary.boxMappingConflicts || 1} 个映射问题`,
        recordId: record.id,
        count: (summary.unknownBoxes || 0) + (summary.boxMappingConflicts || 0) || 1
      });
    }
    if (codes.has("SNAPSHOT_BOX_MAPPING_RULES")) {
      addWorkspaceSnapshotRepairSuggestion(suggestions, {
        id: "review-saved-mapping-rules",
        label: "复核已保存映射规则",
        action: "focus",
        target: "snapshot-mapping-rules",
        detail: `${summary.boxMappingRules || 1} 条规则参与导入`,
        recordId: record.id,
        count: summary.boxMappingRules || 1
      });
    }
    if (codes.has("SNAPSHOT_SCREEN_PROFILE_DIFF") || codes.has("SNAPSHOT_DISPLAY_PROFILE_DIFF") || codes.has("SNAPSHOT_RESTORE_SETTINGS_CHANGED")) {
      addWorkspaceSnapshotRepairSuggestion(suggestions, {
        id: "review-screen-profile-for-snapshots",
        label: "批量复核屏幕画像",
        action: "focus",
        target: "screen-profile",
        detail: "显示布局或屏幕画像存在差异",
        recordId: record.id,
        count: 1
      });
    }
    if (record.snapshotId) {
      addWorkspaceSnapshotRepairSuggestion(suggestions, {
        id: "review-related-snapshots",
        label: "逐条定位相关快照",
        action: "focus",
        target: "snapshot-row",
        snapshotId: record.snapshotId,
        detail: record.snapshotName || record.snapshotId,
        recordId: record.id,
        count: 1
      });
    }
  }

  return [...suggestions.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => ({
      ...entry,
      recordIds: entry.recordIds.slice(0, 8)
    }))
    .slice(0, 5);
}

function addWorkspaceSnapshotRepairSuggestion(suggestions, value) {
  const id = value.id || value.target || "snapshot-diagnostic-suggestion";
  const existing = suggestions.get(id) || {
    id,
    label: value.label || "复核诊断",
    target: value.target || "snapshot-row",
    action: value.action || "focus",
    snapshotId: value.snapshotId || "",
    detail: value.detail || "",
    count: 0,
    recordIds: []
  };
  existing.count += Number(value.count) || 0;
  if (value.recordId && !existing.recordIds.includes(value.recordId)) existing.recordIds.push(value.recordId);
  if (!existing.snapshotId && value.snapshotId) existing.snapshotId = value.snapshotId;
  if (existing.action === "focus" && value.action && value.action !== "focus") existing.action = value.action;
  if (!existing.detail && value.detail) existing.detail = value.detail;
  suggestions.set(id, existing);
}

function dedupeWorkspaceSnapshotTargets(targets) {
  const seen = new Set();
  const result = [];
  for (const target of targets || []) {
    const key = `${target.target || ""}:${target.snapshotId || ""}:${target.id || ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(target);
  }
  return result;
}

function normalizeWorkspaceSnapshotDiagnostic(record) {
  if (!record || typeof record !== "object") return null;
  const kind = ["import", "restore"].includes(record.kind) ? record.kind : "import";
  const createdAt = String(record.createdAt || new Date().toISOString());
  const snapshotId = String(record.snapshotId || "");
  const id = String(record.id || `snapshot-diagnostic-${kind}-${snapshotId || createdAt}-${createdAt}`)
    .replace(/[^0-9A-Za-z_-]/g, "-")
    .slice(0, 96);
  const issues = Array.isArray(record.issues)
    ? record.issues
        .map((issue) => ({
          severity: ["warning", "info"].includes(issue?.severity) ? issue.severity : "info",
          code: String(issue?.code || ""),
          message: String(issue?.message || issue?.label || issue?.code || ""),
          detail: String(issue?.detail || "")
        }))
        .filter((issue) => issue.message || issue.code)
        .slice(0, 12)
    : [];
  const warnings = issues.filter((issue) => issue.severity === "warning").length;
  const summary = normalizeWorkspaceSnapshotDiagnosticSummary(record.summary, issues);
  const status = ["ready", "warning", "invalid"].includes(record.status) ? record.status : warnings ? "warning" : "ready";
  return {
    id,
    kind,
    createdAt,
    status,
    snapshotId,
    snapshotName: String(record.snapshotName || snapshotId || ""),
    message: String(record.message || ""),
    nextStep: String(record.nextStep || ""),
    summary,
    issues,
    recommendations: Array.isArray(record.recommendations) ? record.recommendations.map(String).filter(Boolean).slice(0, 5) : [],
    details: record.details && typeof record.details === "object" ? structuredClone(record.details) : {}
  };
}

function normalizeWorkspaceSnapshotDiagnosticSummary(summaryValue, issues = []) {
  const summary = summaryValue && typeof summaryValue === "object" ? summaryValue : {};
  const normalized = {};
  for (const [key, value] of Object.entries(summary)) {
    const number = Number(value);
    if (Number.isFinite(number)) normalized[key] = Math.max(0, Math.round(number));
  }
  if (!("issues" in normalized)) normalized.issues = issues.length;
  if (!("warnings" in normalized)) normalized.warnings = issues.filter((issue) => issue.severity === "warning").length;
  if (!("infos" in normalized)) normalized.infos = issues.filter((issue) => issue.severity === "info").length;
  return normalized;
}

function getWorkspaceSnapshotImportRecommendations(preview) {
  const codes = new Set((preview.issues || []).map((issue) => issue.code));
  const recommendations = [];
  if (codes.has("SNAPSHOT_BOX_MAPPING_CONFLICTS")) {
    recommendations.push("先清除冲突映射，或为每个远端盒子选择不同的本地盒子。");
  }
  if (codes.has("SNAPSHOT_UNKNOWN_BOXES")) {
    recommendations.push("为未知远端盒子补建同名盒子，或在导入预览里手动映射到当前盒子。");
  }
  if (codes.has("SNAPSHOT_SCREEN_PROFILE_DIFF") || codes.has("SNAPSHOT_DISPLAY_PROFILE_DIFF")) {
    recommendations.push("导入后先对照屏幕画像和显示布局，再决定是否恢复该快照。");
  }
  if (codes.has("SNAPSHOT_MISSING_ITEMS")) {
    recommendations.push("恢复前刷新真实桌面，确认缺失项目是否已经迁移或被删除。");
  }
  if (codes.has("SNAPSHOT_BOX_MAPPING_RULES")) {
    recommendations.push("本次复用了跨设备映射规则，恢复前可在映射规则区复核命中目标。");
  }
  if (!recommendations.length) recommendations.push("导入完成后可在快照列表查看差异，再决定是否恢复。");
  return recommendations.slice(0, 5);
}

function getWorkspaceSnapshotRestoreRecommendations(diff) {
  const recommendations = [];
  if (diff.missingItems) {
    recommendations.push("对缺失项目执行真实桌面刷新或重新扫描后，再复核快照差异。");
  }
  if (diff.changedWorkspaceSettings) {
    recommendations.push("恢复已切换工作区设置，如不符合预期可使用顶部撤销。");
  }
  if (diff.changedBoxes || diff.movedItems) {
    recommendations.push("恢复后检查盒子位置和项目分盒，确认跨屏迁移没有遮挡。");
  }
  if (!recommendations.length) recommendations.push("快照与当前工作区一致，无需额外处理。");
  return recommendations.slice(0, 5);
}

export function exportWorkspaceSnapshotBoxMappingRules(state, options = {}) {
  const knownBoxIds = new Set((state.boxes || []).map((box) => box.id));
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotBoxMappingRules",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      rules: normalizeWorkspaceSnapshotBoxMappingRules(state.workspaceSnapshotBoxMappingRules, knownBoxIds)
    },
    null,
    2
  );
}

export function importWorkspaceSnapshotBoxMappingRules(state, payload, options = {}) {
  const importedRules = readWorkspaceSnapshotBoxMappingRulesPayload(payload);
  if (!importedRules.length) return state;

  const next = cloneState(state);
  const currentBoxes = next.boxes || [];
  const currentBoxIds = new Set(currentBoxes.map((box) => box.id));
  const normalized = [];

  for (const rule of importedRules) {
    const target = resolveWorkspaceSnapshotBoxMappingRuleTarget(rule, currentBoxes);
    if (!target) continue;

    const imported = normalizeWorkspaceSnapshotBoxMappingRule(
      {
        ...rule,
        targetBoxId: target.id,
        targetTitle: target.title || target.id,
        updatedAt: options.importedAt || new Date().toISOString()
      },
      currentBoxIds
    );
    if (imported) normalized.push(imported);
  }

  if (!normalized.length) return state;
  next.workspaceSnapshotBoxMappingRules = mergeWorkspaceSnapshotBoxMappingRules(normalized, next.workspaceSnapshotBoxMappingRules, currentBoxIds);
  return record(next, `导入跨设备映射规则 ${normalized.length} 条`);
}

export function getWorkspaceSnapshotBoxMappingRuleAudit(state, payload = "", options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const currentBoxes = Array.isArray(state?.boxes) ? state.boxes : [];
  const currentBoxIds = new Set(currentBoxes.map((box) => box.id));
  const currentRules = normalizeWorkspaceSnapshotBoxMappingRules(state?.workspaceSnapshotBoxMappingRules, currentBoxIds);
  const importedRules = String(payload || "").trim() ? readWorkspaceSnapshotBoxMappingRulesPayload(payload) : [];
  const imported = [];
  const issues = [];
  const existingBySource = new Map(currentRules.map((rule) => [getWorkspaceSnapshotBoxMappingRuleKey(rule), rule]));
  const importSourceCounts = new Map();

  for (const [index, rule] of importedRules.entries()) {
    const sourceTitle = String(rule?.sourceTitle ?? rule?.fromTitle ?? rule?.title ?? rule?.sourceBoxId ?? rule?.fromBoxId ?? "").trim();
    const sourceKey = normalizeSnapshotBoxTitle(rule?.sourceTitleKey || sourceTitle || rule?.sourceBoxId || rule?.fromBoxId);
    const target = resolveWorkspaceSnapshotBoxMappingRuleTarget(rule, currentBoxes);
    if (!sourceKey) {
      issues.push(buildSnapshotMappingRuleIssue("warning", "SNAPSHOT_MAPPING_RULE_IMPORT_MISSING_SOURCE", "导入规则缺少远端盒子", "该条规则会被跳过。", { index }));
      continue;
    }
    if (!target) {
      issues.push(
        buildSnapshotMappingRuleIssue(
          "warning",
          "SNAPSHOT_MAPPING_RULE_IMPORT_INVALID_TARGET",
          `${sourceTitle || sourceKey} 的目标盒子不存在`,
          "该条规则会被跳过；可确认当前设备盒子名称或先导入对应盒子。",
          { index, sourceKey }
        )
      );
      continue;
    }

    const normalized = normalizeWorkspaceSnapshotBoxMappingRule(
      {
        ...rule,
        targetBoxId: target.id,
        targetTitle: target.title || target.id
      },
      currentBoxIds
    );
    if (!normalized) continue;

    const key = getWorkspaceSnapshotBoxMappingRuleKey(normalized);
    importSourceCounts.set(key, (importSourceCounts.get(key) || 0) + 1);
    const existing = existingBySource.get(key);
    if (existing && existing.targetBoxId !== normalized.targetBoxId) {
      issues.push(
        buildSnapshotMappingRuleIssue(
          "info",
          "SNAPSHOT_MAPPING_RULE_IMPORT_OVERWRITE",
          `${normalized.sourceTitle} 将改派到 ${normalized.targetTitle}`,
          `现有规则指向 ${existing.targetTitle || existing.targetBoxId}，导入后会以新规则为准。`,
          { index, ruleId: existing.id, sourceKey }
        )
      );
    }
    imported.push(normalized);
  }

  for (const [sourceKey, count] of importSourceCounts.entries()) {
    if (count < 2) continue;
    issues.push(
      buildSnapshotMappingRuleIssue(
        "warning",
        "SNAPSHOT_MAPPING_RULE_IMPORT_DUPLICATE_SOURCE",
        "导入规则包含重复远端盒子",
        `${count} 条导入规则使用同一个远端盒子来源，只会保留排序靠前的一条。`,
        { sourceKey }
      )
    );
  }

  const mergedRules = mergeWorkspaceSnapshotBoxMappingRules(imported, currentRules, currentBoxIds);
  const targetGroups = new Map();
  for (const rule of mergedRules) {
    const group = targetGroups.get(rule.targetBoxId) || [];
    group.push(rule);
    targetGroups.set(rule.targetBoxId, group);
  }

  for (const [targetBoxId, rules] of targetGroups.entries()) {
    if (rules.length < 2) continue;
    const target = currentBoxes.find((box) => box.id === targetBoxId);
    issues.push(
      buildSnapshotMappingRuleIssue(
        "warning",
        "SNAPSHOT_MAPPING_RULE_TARGET_CONFLICT",
        `${rules.length} 条规则指向 ${target?.title || targetBoxId}`,
        "同一次跨设备快照中若多个远端盒子同时命中这些规则，只会优先使用第一条，其余会被跳过。",
        {
          targetBoxId,
          targetTitle: target?.title || targetBoxId,
          ruleIds: rules.map((rule) => rule.id),
          ruleIdsToRemove: rules.slice(1).map((rule) => rule.id),
          repair: {
            action: "dedupe-target",
            targetBoxId,
            label: "清理同目标规则",
            auto: false
          }
        }
      )
    );
  }

  const warnings = issues.filter((issue) => issue.severity === "warning").length;
  const infos = issues.filter((issue) => issue.severity === "info").length;
  const repairable = issues.filter((issue) => issue.repair).length;

  return {
    mode: "workspace-snapshot-box-mapping-rule-audit",
    generatedAt,
    status: warnings ? "warning" : "ready",
    summary: {
      current: currentRules.length,
      incoming: importedRules.length,
      accepted: imported.length,
      skipped: Math.max(0, importedRules.length - imported.length),
      issues: issues.length,
      warnings,
      infos,
      repairable
    },
    issues,
    message: issues.length ? `映射规则预检发现 ${issues.length} 项提示` : "映射规则预检通过",
    nextStep: issues.length ? "处理无效目标或同目标冲突后再导入规则。" : "可直接导入规则，后续快照导入会自动复用。"
  };
}

export function exportWorkspaceSnapshotBoxMappingRuleAudit(state, payload = "", options = {}) {
  const exportedAt = options.exportedAt || new Date().toISOString();
  return JSON.stringify(
    {
      type: "cleardesker.workspaceSnapshotBoxMappingRuleAudit",
      version: 1,
      exportedAt,
      audit: getWorkspaceSnapshotBoxMappingRuleAudit(state, payload, {
        ...options,
        generatedAt: options.generatedAt || exportedAt
      })
    },
    null,
    2
  );
}

export function repairWorkspaceSnapshotBoxMappingRuleIssues(state, options = {}) {
  const audit = getWorkspaceSnapshotBoxMappingRuleAudit(state, "", options);
  const targetBoxId = String(options.targetBoxId || "");
  const ruleIdsToRemove = new Set(
    audit.issues
      .filter((issue) => issue.code === "SNAPSHOT_MAPPING_RULE_TARGET_CONFLICT")
      .filter((issue) => !targetBoxId || issue.targetBoxId === targetBoxId)
      .flatMap((issue) => issue.ruleIdsToRemove || [])
  );
  if (!ruleIdsToRemove.size) return state;

  const knownBoxIds = new Set((state.boxes || []).map((box) => box.id));
  const currentRules = normalizeWorkspaceSnapshotBoxMappingRules(state.workspaceSnapshotBoxMappingRules, knownBoxIds);
  const next = cloneState(state);
  next.workspaceSnapshotBoxMappingRules = currentRules.filter((rule) => !ruleIdsToRemove.has(rule.id));
  return record(next, `清理跨设备映射规则冲突 ${ruleIdsToRemove.size} 条`);
}

export function deleteWorkspaceSnapshotBoxMappingRule(state, ruleId) {
  const targetId = String(ruleId || "");
  const knownBoxIds = new Set((state.boxes || []).map((box) => box.id));
  const currentRules = normalizeWorkspaceSnapshotBoxMappingRules(state.workspaceSnapshotBoxMappingRules, knownBoxIds);
  if (!currentRules.some((rule) => rule.id === targetId)) return state;

  const next = cloneState(state);
  next.workspaceSnapshotBoxMappingRules = currentRules.filter((rule) => rule.id !== targetId);
  return record(next, "删除跨设备映射规则");
}

export function clearWorkspaceSnapshotBoxMappingRules(state) {
  const knownBoxIds = new Set((state.boxes || []).map((box) => box.id));
  const currentRules = normalizeWorkspaceSnapshotBoxMappingRules(state.workspaceSnapshotBoxMappingRules, knownBoxIds);
  if (!currentRules.length) return state;

  const next = cloneState(state);
  next.workspaceSnapshotBoxMappingRules = [];
  return record(next, `清空跨设备映射规则 ${currentRules.length} 条`);
}

function getWorkspaceSnapshotBoxMappings(state, snapshot, manualMappings = null) {
  const currentBoxes = Array.isArray(state?.boxes) ? state.boxes : [];
  const currentBoxesById = new Map(currentBoxes.map((box) => [String(box.id), box]));
  const currentBoxIds = new Set(currentBoxesById.keys());
  const currentByTitle = new Map();
  const usedTargets = new Set();
  const manualByBoxId = normalizeWorkspaceSnapshotManualBoxMappings(manualMappings);
  const savedRules = normalizeWorkspaceSnapshotBoxMappingRules(state?.workspaceSnapshotBoxMappingRules, currentBoxIds);
  const snapshotUnknownBoxes = (snapshot.boxes || []).filter((box) => box?.id && !currentBoxIds.has(box.id));
  const mappings = [];

  for (const box of currentBoxes) {
    const titleKey = normalizeSnapshotBoxTitle(box.title || box.id);
    if (titleKey && !currentByTitle.has(titleKey)) currentByTitle.set(titleKey, box);
  }

  for (const box of snapshotUnknownBoxes) {
    const targetId = manualByBoxId.get(String(box.id));
    const target = targetId ? currentBoxes.find((entry) => entry.id === targetId) : null;
    if (!target || usedTargets.has(target.id)) continue;
    usedTargets.add(target.id);
    mappings.push({
      fromBoxId: String(box.id),
      fromTitle: String(box.title || box.name || box.id),
      toBoxId: target.id,
      toTitle: target.title || target.id,
      reason: "manual",
      confidence: "user"
    });
  }

  for (const box of snapshotUnknownBoxes) {
    if (mappings.some((mapping) => mapping.fromBoxId === String(box.id))) continue;
    const match = findWorkspaceSnapshotBoxMappingRule(savedRules, box, currentBoxesById, usedTargets);
    if (!match) continue;
    usedTargets.add(match.target.id);
    mappings.push({
      fromBoxId: String(box.id),
      fromTitle: String(box.title || box.name || box.id),
      toBoxId: match.target.id,
      toTitle: match.target.title || match.target.id,
      reason: "rule",
      confidence: "saved",
      ruleId: match.rule.id
    });
  }

  for (const box of snapshotUnknownBoxes) {
    if (mappings.some((mapping) => mapping.fromBoxId === String(box.id))) continue;
    const titleKey = normalizeSnapshotBoxTitle(box.title || box.name || box.id);
    const target = titleKey ? currentByTitle.get(titleKey) : null;
    if (!target || usedTargets.has(target.id)) continue;
    usedTargets.add(target.id);
    mappings.push({
      fromBoxId: String(box.id),
      fromTitle: String(box.title || box.name || box.id),
      toBoxId: target.id,
      toTitle: target.title || target.id,
      reason: "title",
      confidence: "high"
    });
  }

  return mappings;
}

function getWorkspaceSnapshotBoxMappingConflicts(state, snapshot, manualMappings = null) {
  const currentBoxes = Array.isArray(state?.boxes) ? state.boxes : [];
  const currentBoxesById = new Map(currentBoxes.map((box) => [box.id, box]));
  const currentBoxIds = new Set(currentBoxesById.keys());
  const snapshotUnknownBoxes = (snapshot.boxes || []).filter((box) => box?.id && !currentBoxIds.has(box.id));
  const snapshotUnknownBoxesById = new Map(snapshotUnknownBoxes.map((box) => [String(box.id), box]));
  const manualByBoxId = normalizeWorkspaceSnapshotManualBoxMappings(manualMappings);
  const validByTarget = new Map();
  const conflicts = [];

  for (const [fromBoxId, toBoxId] of manualByBoxId.entries()) {
    const source = snapshotUnknownBoxesById.get(fromBoxId);
    const target = currentBoxesById.get(toBoxId);
    if (!source) {
      conflicts.push({
        type: "unknown-source",
        sourceBoxIds: [fromBoxId],
        targetBoxId: toBoxId,
        message: `远端盒子 ${fromBoxId} 不在导入快照中`
      });
      continue;
    }
    if (!target) {
      conflicts.push({
        type: "invalid-target",
        sourceBoxIds: [fromBoxId],
        fromBoxId,
        fromTitle: String(source.title || source.name || source.id),
        targetBoxId: toBoxId,
        message: `${source.title || source.name || source.id} 指向了当前不存在的盒子`
      });
      continue;
    }
    const entries = validByTarget.get(toBoxId) || [];
    entries.push({ source, target, fromBoxId, toBoxId });
    validByTarget.set(toBoxId, entries);
  }

  for (const [toBoxId, entries] of validByTarget.entries()) {
    if (entries.length < 2) continue;
    const target = currentBoxesById.get(toBoxId);
    conflicts.push({
      type: "duplicate-target",
      sourceBoxIds: entries.slice(1).map((entry) => entry.fromBoxId),
      keptSourceBoxId: entries[0].fromBoxId,
      targetBoxId: toBoxId,
      targetTitle: target?.title || toBoxId,
      fromTitles: entries.map((entry) => String(entry.source.title || entry.source.name || entry.source.id)),
      message: `${entries.length} 个远端盒子同时指向 ${target?.title || toBoxId}`
    });
  }

  return conflicts;
}

function normalizeWorkspaceSnapshotManualBoxMappings(value) {
  const entries = Array.isArray(value)
    ? value.map((mapping) => [mapping?.fromBoxId ?? mapping?.sourceBoxId ?? mapping?.id, mapping?.toBoxId ?? mapping?.targetBoxId ?? mapping?.boxId])
    : Object.entries(value && typeof value === "object" ? value : {});
  const normalized = new Map();

  for (const [fromBoxId, toBoxId] of entries) {
    const from = String(fromBoxId || "").trim();
    const to = String(toBoxId || "").trim();
    if (from && to) normalized.set(from, to);
  }

  return normalized;
}

function normalizeWorkspaceSnapshotBoxMappingRules(value, knownBoxIds = null) {
  if (!Array.isArray(value)) return [];

  const allowedBoxIds = knownBoxIds ? new Set([...knownBoxIds].map((id) => String(id))) : null;
  const normalized = [];
  const seen = new Set();

  for (const rule of value) {
    const nextRule = normalizeWorkspaceSnapshotBoxMappingRule(rule, allowedBoxIds);
    if (!nextRule) continue;

    const key = getWorkspaceSnapshotBoxMappingRuleKey(nextRule);
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push(nextRule);
  }

  return normalized.slice(0, MAX_WORKSPACE_SNAPSHOT_BOX_MAPPING_RULES);
}

function normalizeWorkspaceSnapshotBoxMappingRule(rule, knownBoxIds = null) {
  if (!rule || typeof rule !== "object") return null;

  const allowedBoxIds = knownBoxIds ? new Set([...knownBoxIds].map((id) => String(id))) : null;
  const sourceBoxId = String(rule.sourceBoxId ?? rule.fromBoxId ?? "").trim();
  const sourceTitle = String(rule.sourceTitle ?? rule.fromTitle ?? rule.title ?? sourceBoxId).trim();
  const sourceTitleKey = normalizeSnapshotBoxTitle(rule.sourceTitleKey || sourceTitle || sourceBoxId);
  const targetBoxId = String(rule.targetBoxId ?? rule.toBoxId ?? rule.boxId ?? "").trim();
  if ((!sourceBoxId && !sourceTitleKey) || !targetBoxId) return null;
  if (allowedBoxIds && !allowedBoxIds.has(targetBoxId)) return null;

  const targetTitle = String(rule.targetTitle ?? rule.toTitle ?? targetBoxId).trim() || targetBoxId;
  const id = String(rule.id || createWorkspaceSnapshotBoxMappingRuleId(sourceTitleKey || sourceBoxId, targetBoxId)).trim();

  return {
    id,
    sourceBoxId,
    sourceTitle: sourceTitle || sourceBoxId,
    sourceTitleKey,
    targetBoxId,
    targetTitle,
    createdAt: String(rule.createdAt || rule.updatedAt || "").trim(),
    updatedAt: String(rule.updatedAt || rule.createdAt || "").trim(),
    useCount: Math.max(0, Math.floor(Number(rule.useCount) || 0)),
    lastUsedAt: String(rule.lastUsedAt || "").trim()
  };
}

function buildSnapshotMappingRuleIssue(severity, code, message, detail, extra = {}) {
  return {
    severity,
    code,
    message,
    detail,
    ...extra
  };
}

function mergeWorkspaceSnapshotBoxMappingRules(primaryRules, existingRules, knownBoxIds = null) {
  const allowedBoxIds = knownBoxIds ? new Set([...knownBoxIds].map((id) => String(id))) : null;
  const merged = [];
  const seen = new Set();

  for (const rule of [...(primaryRules || []), ...(existingRules || [])]) {
    const normalized = normalizeWorkspaceSnapshotBoxMappingRule(rule, allowedBoxIds);
    if (!normalized) continue;

    const key = getWorkspaceSnapshotBoxMappingRuleKey(normalized);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(normalized);
  }

  return merged.slice(0, MAX_WORKSPACE_SNAPSHOT_BOX_MAPPING_RULES);
}

function resolveWorkspaceSnapshotBoxMappingRuleTarget(rule, currentBoxes = []) {
  const targetBoxId = String(rule?.targetBoxId ?? rule?.toBoxId ?? rule?.boxId ?? "").trim();
  const targetTitleKey = normalizeSnapshotBoxTitle(rule?.targetTitle ?? rule?.toTitle ?? "");
  const byId = targetBoxId ? currentBoxes.find((box) => String(box.id) === targetBoxId) : null;
  if (byId) return byId;
  if (!targetTitleKey) return null;

  return currentBoxes.find((box) => normalizeSnapshotBoxTitle(box.title || box.id) === targetTitleKey) || null;
}

function findWorkspaceSnapshotBoxMappingRule(rules, box, currentBoxesById, usedTargets) {
  const sourceBoxId = String(box?.id || "");
  const sourceTitleKey = normalizeSnapshotBoxTitle(box?.title || box?.name || box?.id);

  for (const rule of rules) {
    if (usedTargets.has(rule.targetBoxId)) continue;
    const sourceMatches = (sourceBoxId && rule.sourceBoxId === sourceBoxId) || (sourceTitleKey && rule.sourceTitleKey === sourceTitleKey);
    if (!sourceMatches) continue;

    const target = currentBoxesById.get(rule.targetBoxId);
    if (target) return { rule, target };
  }

  return null;
}

function updateWorkspaceSnapshotBoxMappingRules(rules, mappings = [], snapshot = {}, state = {}, options = {}) {
  const currentBoxes = Array.isArray(state?.boxes) ? state.boxes : [];
  const currentBoxesById = new Map(currentBoxes.map((box) => [String(box.id), box]));
  const knownBoxIds = new Set(currentBoxesById.keys());
  const snapshotBoxesById = new Map((snapshot.boxes || []).filter((box) => box?.id).map((box) => [String(box.id), box]));
  const usedAt = options.usedAt || new Date().toISOString();
  let nextRules = normalizeWorkspaceSnapshotBoxMappingRules(rules, knownBoxIds);

  for (const mapping of mappings || []) {
    if (mapping?.reason !== "manual" && mapping?.reason !== "rule") continue;

    const sourceBoxId = String(mapping.fromBoxId || "").trim();
    const targetBoxId = String(mapping.toBoxId || "").trim();
    const sourceBox = snapshotBoxesById.get(sourceBoxId);
    const targetBox = currentBoxesById.get(targetBoxId);
    if (!sourceBox || !targetBox) continue;

    const sourceTitle = String(sourceBox.title || sourceBox.name || mapping.fromTitle || sourceBox.id).trim();
    const sourceTitleKey = normalizeSnapshotBoxTitle(sourceTitle || sourceBoxId);
    const existingIndex = findWorkspaceSnapshotBoxMappingRuleIndex(nextRules, {
      id: mapping.ruleId,
      sourceBoxId,
      sourceTitleKey
    });
    const existingRule = existingIndex >= 0 ? nextRules[existingIndex] : null;
    if (mapping.reason === "rule" && !existingRule) continue;

    const learnedRule = normalizeWorkspaceSnapshotBoxMappingRule(
      {
        ...(existingRule || {}),
        id: existingRule?.id || createWorkspaceSnapshotBoxMappingRuleId(sourceTitleKey || sourceBoxId, targetBox.id),
        sourceBoxId,
        sourceTitle,
        sourceTitleKey,
        targetBoxId: targetBox.id,
        targetTitle: targetBox.title || targetBox.id,
        createdAt: existingRule?.createdAt || usedAt,
        updatedAt: usedAt,
        lastUsedAt: usedAt,
        useCount: (Number(existingRule?.useCount) || 0) + 1
      },
      knownBoxIds
    );
    if (!learnedRule) continue;

    nextRules = nextRules.filter((rule, index) => index !== existingIndex && getWorkspaceSnapshotBoxMappingRuleKey(rule) !== getWorkspaceSnapshotBoxMappingRuleKey(learnedRule));
    nextRules.unshift(learnedRule);
  }

  return nextRules.slice(0, MAX_WORKSPACE_SNAPSHOT_BOX_MAPPING_RULES);
}

function findWorkspaceSnapshotBoxMappingRuleIndex(rules, matcher) {
  const ruleId = matcher.id ? String(matcher.id) : "";
  if (ruleId) {
    const idIndex = rules.findIndex((rule) => rule.id === ruleId);
    if (idIndex >= 0) return idIndex;
  }

  return rules.findIndex(
    (rule) =>
      (matcher.sourceTitleKey && rule.sourceTitleKey === matcher.sourceTitleKey) ||
      (matcher.sourceBoxId && rule.sourceBoxId === matcher.sourceBoxId)
  );
}

function getWorkspaceSnapshotBoxMappingRuleKey(rule) {
  return rule.sourceTitleKey || `id:${rule.sourceBoxId}`;
}

function createWorkspaceSnapshotBoxMappingRuleId(sourceKey, targetBoxId) {
  const input = `${sourceKey || "source"}:${targetBoxId || "target"}`;
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return `box-map-${hash.toString(36)}`;
}

function applyWorkspaceSnapshotBoxMappings(snapshot, mappings = [], state = {}) {
  const mappingByBoxId = new Map((mappings || []).map((mapping) => [mapping.fromBoxId, mapping.toBoxId]));
  if (!mappingByBoxId.size) return normalizeWorkspaceSnapshot(snapshot);

  const currentBoxesById = new Map((state.boxes || []).map((box) => [box.id, box]));
  const boxesById = new Map();
  for (const box of snapshot.boxes || []) {
    const targetBoxId = mappingByBoxId.get(box.id);
    const targetBox = targetBoxId ? currentBoxesById.get(targetBoxId) : null;
    const nextBox = targetBoxId
      ? {
          ...box,
          id: targetBoxId,
          title: targetBox?.title || box.title || targetBoxId
        }
      : box;
    const previous = boxesById.get(nextBox.id);
    if (!previous || targetBoxId) boxesById.set(nextBox.id, nextBox);
  }

  return normalizeWorkspaceSnapshot({
    ...snapshot,
    boxes: Array.from(boxesById.values()),
    items: (snapshot.items || []).map((item) => ({
      ...item,
      boxId: mappingByBoxId.get(item.boxId) || item.boxId
    }))
  });
}

function normalizeSnapshotBoxTitle(value) {
  return String(value || "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function pushWorkspaceUndo(state, previousState, label = "工作区操作", options = {}) {
  if (!previousState || workspaceDigest(state) === workspaceDigest(previousState)) return state;

  const next = cloneState(state);
  const createdAt = options.createdAt || new Date().toISOString();
  const checkpoint = {
    id: options.id || `undo-${createdAt.replace(/[^0-9A-Za-z]/g, "")}-${Math.random().toString(16).slice(2, 8)}`,
    label: String(label || "工作区操作"),
    createdAt,
    workspace: snapshotWorkspace(previousState)
  };

  next.workspaceUndoStack = [checkpoint, ...(next.workspaceUndoStack || [])].slice(0, 8);
  return next;
}

export function getWorkspaceUndoHint(state) {
  const checkpoint = state?.workspaceUndoStack?.[0];
  if (!checkpoint) return null;

  const label = String(checkpoint.label || "工作区操作");
  return {
    id: checkpoint.id || "",
    label,
    createdAt: checkpoint.createdAt || "",
    actionLabel: "撤销",
    message: `可撤销：${label}`
  };
}

export function restoreWorkspaceUndo(state) {
  const checkpoint = state.workspaceUndoStack?.[0];
  if (!checkpoint) return state;

  const next = cloneState(state);
  restoreWorkspace(next, checkpoint.workspace);
  next.workspaceUndoStack = (state.workspaceUndoStack || []).slice(1);
  next.lastArrangePlan = null;
  next.lastExecutionPreview = null;
  next.lastReconcileResult = null;

  return record(next, `撤销：${checkpoint.label}`);
}

export function setFilter(state, filter) {
  return {
    ...state,
    filter: String(filter || "")
  };
}

export function addVirtualItem(state, name) {
  const cleanName = String(name || "").trim();
  if (!cleanName) return state;

  const now = new Date();
  const item = {
    id: `item-${now.getTime()}-${Math.random().toString(16).slice(2)}`,
    name: cleanName,
    kind: getExtension(cleanName) ? "file" : "folder",
    size: getExtension(cleanName) ? "新文件" : "新文件夹",
    modified: "刚刚",
    boxId: "inbox"
  };

  const next = cloneState(state);
  next.items = [item, ...next.items];
  next.selectedIds = [item.id];
  return record(next, `新增「${cleanName}」到收件箱`);
}

export function getClassificationRules(state) {
  return [...(state.customRules || []), ...DEFAULT_RULES];
}

export function getClassificationRulePreviews(state, options = {}) {
  const sampleLimit = Number.isFinite(options.sampleLimit) ? Math.max(0, options.sampleLimit) : 3;
  const customRuleIds = new Set((state.customRules || []).map((rule) => rule.id));
  const rules = getClassificationRules(state);
  const previews = rules.map((rule, index) => ({
    ruleKey: getClassificationRuleKey(rule, index),
    ruleId: rule.id || "",
    custom: Boolean(rule.id && customRuleIds.has(rule.id)),
    label: rule.label || rule.name || "",
    boxId: rule.boxId,
    matchMode: normalizeRuleMatchMode(rule.matchMode),
    matches: 0,
    inboxMatches: 0,
    shadowed: 0,
    shadowedBy: [],
    samples: [],
    sampleExplanations: []
  }));

  for (const item of state.items || []) {
    const extension = getExtension(item.name);
    const matchingIndexes = [];
    rules.forEach((rule, index) => {
      if (matchesClassificationRule(item, extension, rule)) matchingIndexes.push(index);
    });
    if (!matchingIndexes.length) continue;

    const effectivePreview = previews[matchingIndexes[0]];
    effectivePreview.matches += 1;
    if (item.boxId === "inbox") effectivePreview.inboxMatches += 1;
    if (effectivePreview.samples.length < sampleLimit) {
      effectivePreview.samples.push(item.name || item.id);
      effectivePreview.sampleExplanations.push({
        itemId: item.id || "",
        name: item.name || item.id,
        reasons: getClassificationRuleMatchReasons(item, rules[matchingIndexes[0]], extension)
      });
    }

    for (const shadowedIndex of matchingIndexes.slice(1)) {
      previews[shadowedIndex].shadowed += 1;
      addShadowedBy(previews[shadowedIndex], effectivePreview);
    }
  }

  return previews;
}

export function getClassificationRuleAudit(state, options = {}) {
  const customRules = state.customRules || [];
  const rules = getClassificationRules(state);
  const previews = getClassificationRulePreviews(state, { sampleLimit: 0 });
  const knownBoxIds = new Set((state.boxes || []).map((box) => box.id));
  const issues = [];
  const customSignatures = new Map();
  const defaultSignatures = new Map();

  rules.forEach((rule, index) => {
    const signature = getRuleConditionSignature(rule, { includeBox: false });
    if (!signature) return;
    const target = index < customRules.length ? customSignatures : defaultSignatures;
    if (!target.has(signature)) target.set(signature, []);
    target.get(signature).push({ rule, index, preview: previews[index] });
  });

  customRules.forEach((rule, index) => {
    const preview = previews[index];
    const descriptor = getRuleAuditDescriptor(rule, index, preview);
    const conditions = getRuleConditionParts(rule);
    const conditionCount =
      conditions.extensions.length +
      conditions.keywords.length +
      conditions.wildcards.length +
      conditions.pathKeywords.length +
      conditions.timeConditions.length;
    const signature = getRuleConditionSignature(rule, { includeBox: false });
    const customSameSignature = customSignatures.get(signature) || [];
    const defaultSameSignature = defaultSignatures.get(signature) || [];
    const firstCustom = customSameSignature[0];

    if (!knownBoxIds.has(rule.boxId)) {
      issues.push(
        buildRuleAuditIssue(
          descriptor,
          "warning",
          "RULE_TARGET_MISSING",
          "目标盒子不存在",
          "该规则指向的盒子不在当前工作区中。",
          "删除该规则或重新导入到有效盒子。",
          buildRuleDeleteRepair(descriptor, "删除缺失目标规则")
        )
      );
    }

    if (!conditionCount) {
      issues.push(
        buildRuleAuditIssue(
          descriptor,
          "warning",
          "RULE_EMPTY",
          "规则没有可用条件",
          "该规则没有扩展名、关键词、通配符、路径或时间条件。",
          "补充至少一个匹配条件后再使用。",
          buildRuleDeleteRepair(descriptor, "删除空规则")
        )
      );
    }

    if (customSameSignature.length > 1 && firstCustom?.index !== index) {
      const firstLabel = firstCustom.preview?.label || firstCustom.rule.label || "更高优先级规则";
      const differentTarget = customSameSignature.some((entry) => entry.rule.boxId !== rule.boxId);
      issues.push(
        buildRuleAuditIssue(
          descriptor,
          "warning",
          differentTarget ? "RULE_CONDITION_CONFLICT" : "RULE_DUPLICATE_CONDITIONS",
          differentTarget ? "同条件指向多个盒子" : "规则条件重复",
          differentTarget
            ? `与「${firstLabel}」使用同一组条件但目标盒子不同，当前优先级会决定最终归类。`
            : `与「${firstLabel}」使用同一组条件和目标盒子，较低优先级规则不会产生新效果。`,
          differentTarget ? "调整优先级、改目标盒子，或拆分条件以避免误归类。" : "删除重复规则，或改成更具体的条件。",
          differentTarget
            ? buildRuleDeleteRepair(descriptor, "删除低优先级冲突规则", { auto: false })
            : buildRuleDeleteRepair(descriptor, "删除重复规则")
        )
      );
    }

    if (defaultSameSignature.length) {
      const defaultRule = defaultSameSignature[0].rule;
      const sameTarget = defaultRule.boxId === rule.boxId;
      issues.push(
        buildRuleAuditIssue(
          descriptor,
          sameTarget ? "suggestion" : "info",
          sameTarget ? "RULE_DEFAULT_DUPLICATE" : "RULE_DEFAULT_OVERRIDE",
          sameTarget ? "与默认规则重复" : "覆盖默认规则",
          sameTarget
            ? `默认规则「${defaultRule.label || defaultRule.category}」已经覆盖同一组条件。`
            : `同一组条件默认会进入「${defaultRule.label || defaultRule.boxId}」，当前自定义规则会优先生效。`,
          sameTarget ? "保留默认规则即可，或把自定义规则改成更具体的条件。" : "确认这是有意覆盖；如果不是，请调整条件或目标盒子。",
          sameTarget ? buildRuleDeleteRepair(descriptor, "删除默认重复规则") : null
        )
      );
    }

    if (preview?.shadowed > 0) {
      const fullyShadowed = preview.matches === 0;
      issues.push(
        buildRuleAuditIssue(
          descriptor,
          fullyShadowed ? "warning" : "suggestion",
          fullyShadowed ? "RULE_FULLY_SHADOWED" : "RULE_PARTIALLY_SHADOWED",
          fullyShadowed ? "规则被完全覆盖" : "规则存在部分覆盖",
          fullyShadowed
            ? `${preview.shadowed} 个当前项目先命中了更高优先级规则，该规则没有实际生效样本。`
            : `${preview.shadowed} 个当前项目先命中了更高优先级规则。`,
          "上移规则、细化条件，或删除不再需要的低优先级规则。",
          fullyShadowed ? buildRuleDeleteRepair(descriptor, "删除被覆盖规则", { auto: false }) : null
        )
      );
    }

    if ((state.items || []).length && preview?.matches === 0 && !preview.shadowed) {
      issues.push(
        buildRuleAuditIssue(
          descriptor,
          "suggestion",
          rule.matchMode === "all" && conditionCount > 1 ? "RULE_ALL_NO_MATCHES" : "RULE_NO_CURRENT_MATCHES",
          rule.matchMode === "all" && conditionCount > 1 ? "全部条件当前无命中" : "当前无命中",
          rule.matchMode === "all" && conditionCount > 1
            ? "全部满足规则可能过严，当前桌面项目没有同时满足所有条件。"
            : "当前桌面项目没有命中该规则。",
          "检查关键词、扩展名、通配符、路径或时间条件；也可以保留作为未来规则。"
        )
      );
    }
  });

  const summary = {
    custom: customRules.length,
    defaults: DEFAULT_RULES.length,
    total: rules.length,
    issues: issues.length,
    warnings: issues.filter((issue) => issue.severity === "warning").length,
    suggestions: issues.filter((issue) => issue.severity === "suggestion").length,
    info: issues.filter((issue) => issue.severity === "info").length,
    shadowed: issues.filter((issue) => issue.code === "RULE_FULLY_SHADOWED" || issue.code === "RULE_PARTIALLY_SHADOWED").length,
    duplicates: issues.filter((issue) => issue.code === "RULE_DUPLICATE_CONDITIONS" || issue.code === "RULE_CONDITION_CONFLICT").length,
    repairable: issues.filter((issue) => issue.repair).length,
    safeRepairs: issues.filter((issue) => issue.repair?.auto).length
  };

  return {
    mode: "rule-audit",
    generatedAt: options.generatedAt || new Date().toISOString(),
    summary,
    issues,
    message: issues.length ? `规则校验发现 ${summary.warnings} 个警告、${summary.suggestions} 个建议` : "规则校验通过",
    nextStep: issues.length ? "优先处理警告项，再根据建议精简规则。" : "当前规则没有发现重复、覆盖或无命中问题。"
  };
}

export function getClassificationRuleSuggestions(state, options = {}) {
  if (!state?.lastDesktopScan) return [];

  const limit = Number.isFinite(options.limit) ? Math.max(0, options.limit) : 3;
  if (!limit) return [];
  const weightMode = normalizeRuleSuggestionWeightMode(options.weightMode || state.ruleSuggestionWeightMode);
  const includeBelowWeight = options.includeBelowWeight === true;

  const desktopItems = (state.items || []).filter((item) => isDesktopBackedItem(item));
  if (!desktopItems.length) return [];

  const suggestions = [];
  const ignoredSuggestionIds = new Set(normalizeRuleSuggestionIds(state.ignoredRuleSuggestionIds));
  const pinnedSuggestionIds = new Set(normalizeRuleSuggestionIds(state.pinnedRuleSuggestionIds));
  const existingRules = getClassificationRules(state);
  const existingSignatures = new Set(
    existingRules.map((rule) => getRuleConditionSignature(rule)).filter(Boolean)
  );

  for (const definition of SCAN_KEYWORD_RULE_SUGGESTIONS) {
    const matchedKeywords = definition.keywords.filter((keyword) =>
      desktopItems.some((item) => itemMatchesKeywordSuggestion(item, keyword))
    );
    if (!matchedKeywords.length) continue;

    suggestions.push(
      buildClassificationRuleSuggestion(state, desktopItems, existingRules, existingSignatures, {
        id: definition.id,
        label: definition.label,
        boxId: definition.boxId,
        matchMode: definition.matchMode,
        fields: buildRuleSuggestionKeywordFields(matchedKeywords),
        reason: "根据真实扫描中的文件名关键词生成",
        sourceDetail: `命中关键词：${matchedKeywords.join("、")}`
      })
    );
  }

  for (const definition of SCAN_EXTENSION_RULE_SUGGESTIONS) {
    const matchedExtensions = definition.extensions.filter((extension) =>
      desktopItems.some((item) => getExtension(item.name) === extension)
    );
    if (!matchedExtensions.length) continue;

    suggestions.push(
      buildClassificationRuleSuggestion(state, desktopItems, existingRules, existingSignatures, {
        id: definition.id,
        label: definition.label,
        boxId: definition.boxId,
        matchMode: "any",
        fields: buildRuleSuggestionExtensionFields(matchedExtensions),
        reason: "根据真实扫描中的未覆盖扩展名生成",
        sourceDetail: `发现扩展：${matchedExtensions.map((entry) => `.${entry}`).join("、")}`
      })
    );
  }

  return suggestions
    .filter(Boolean)
    .filter((suggestion) => !ignoredSuggestionIds.has(suggestion.id))
    .map((suggestion) => ({
      ...suggestion,
      pinned: pinnedSuggestionIds.has(suggestion.id),
      score: getClassificationRuleSuggestionScore(suggestion)
    }))
    .filter((suggestion) => includeBelowWeight || suggestion.pinned || matchesRuleSuggestionWeightMode(suggestion, weightMode))
    .sort(
      (left, right) =>
        Number(right.pinned) - Number(left.pinned) ||
        right.score - left.score ||
        right.wouldMove - left.wouldMove ||
        right.matches - left.matches ||
        left.label.localeCompare(right.label, "zh-CN")
    )
    .slice(0, limit);
}

export function getIgnoredClassificationRuleSuggestions(state, options = {}) {
  const ignoredIds = normalizeRuleSuggestionIds(state?.ignoredRuleSuggestionIds);
  if (!ignoredIds.length) return [];

  const limit = Number.isFinite(options.limit) ? Math.max(0, options.limit) : ignoredIds.length;
  if (!limit) return [];

  const currentSuggestions = getClassificationRuleSuggestions(
    {
      ...state,
      ignoredRuleSuggestionIds: []
    },
    { limit: 32, includeBelowWeight: true }
  );
  const suggestionById = new Map(currentSuggestions.map((suggestion) => [suggestion.id, suggestion]));

  return ignoredIds.slice(0, limit).map((id) => {
    const suggestion = suggestionById.get(id);
    if (suggestion) {
      return {
        ...suggestion,
        ignored: true,
        stale: false
      };
    }

    return {
      id,
      label: id,
      ruleLabel: id,
      boxId: "",
      boxTitle: "",
      matchMode: "any",
      fields: normalizeRuleSuggestionFields(),
      matches: 0,
      wouldMove: 0,
      sampleNames: [],
      ignored: true,
      stale: true,
      pinned: false,
      reason: "该建议当前不可用",
      sourceDetail: "当前扫描不再产生该建议",
      detail: "可清理该失效忽略项"
    };
  });
}

export function ignoreClassificationRuleSuggestion(state, suggestionId) {
  const id = String(suggestionId || "").trim();
  if (!id) return state;

  const suggestions = getClassificationRuleSuggestions(
    {
      ...state,
      ignoredRuleSuggestionIds: []
    },
    { limit: 32 }
  );
  const suggestion = suggestions.find((entry) => entry.id === id);
  if (!suggestion) return state;

  const ignored = normalizeRuleSuggestionIds(state.ignoredRuleSuggestionIds);
  if (ignored.includes(id)) return state;

  const next = cloneState(state);
  next.ignoredRuleSuggestionIds = [id, ...ignored].slice(0, 32);
  next.pinnedRuleSuggestionIds = normalizeRuleSuggestionIds(next.pinnedRuleSuggestionIds).filter((entry) => entry !== id);
  return record(next, `忽略扫描建议：${suggestion.label}`);
}

export function restoreIgnoredClassificationRuleSuggestion(state, suggestionId) {
  const id = String(suggestionId || "").trim();
  if (!id) return state;

  const ignored = normalizeRuleSuggestionIds(state.ignoredRuleSuggestionIds);
  if (!ignored.includes(id)) return state;

  const ignoredSuggestion = getIgnoredClassificationRuleSuggestions(state, { limit: 32 }).find((entry) => entry.id === id);
  const next = cloneState(state);
  next.ignoredRuleSuggestionIds = ignored.filter((entry) => entry !== id);
  return record(next, `恢复扫描建议：${ignoredSuggestion?.label || id}`);
}

export function restoreIgnoredClassificationRuleSuggestions(state) {
  const ignored = normalizeRuleSuggestionIds(state.ignoredRuleSuggestionIds);
  if (!ignored.length) return state;

  const next = cloneState(state);
  next.ignoredRuleSuggestionIds = [];
  return record(next, `恢复忽略的扫描建议 ${ignored.length} 条`);
}

export function clearStaleIgnoredClassificationRuleSuggestions(state) {
  const ignored = getIgnoredClassificationRuleSuggestions(state, { limit: 32 });
  const staleIds = new Set(ignored.filter((suggestion) => suggestion.stale).map((suggestion) => suggestion.id));
  if (!staleIds.size) return state;

  const next = cloneState(state);
  next.ignoredRuleSuggestionIds = normalizeRuleSuggestionIds(next.ignoredRuleSuggestionIds).filter((id) => !staleIds.has(id));
  return record(next, `清理失效扫描建议 ${staleIds.size} 条`);
}

export function toggleClassificationRuleSuggestionPin(state, suggestionId) {
  const id = String(suggestionId || "").trim();
  if (!id) return state;

  const suggestions = getClassificationRuleSuggestions(
    {
      ...state,
      ignoredRuleSuggestionIds: []
    },
    { limit: 32 }
  );
  const suggestion = suggestions.find((entry) => entry.id === id);
  if (!suggestion) return state;

  const pinned = normalizeRuleSuggestionIds(state.pinnedRuleSuggestionIds);
  const next = cloneState(state);
  if (pinned.includes(id)) {
    next.pinnedRuleSuggestionIds = pinned.filter((entry) => entry !== id);
    return record(next, `取消固定扫描建议：${suggestion.label}`);
  }

  next.pinnedRuleSuggestionIds = [id, ...pinned].slice(0, 32);
  next.ignoredRuleSuggestionIds = normalizeRuleSuggestionIds(next.ignoredRuleSuggestionIds).filter((entry) => entry !== id);
  return record(next, `固定扫描建议：${suggestion.label}`);
}

export function getClassificationRuleSuggestionAcceptancePreview(state, options = {}) {
  const limit = Number.isFinite(options.limit) ? Math.max(0, options.limit) : 3;
  const weightMode = normalizeRuleSuggestionWeightMode(options.weightMode || state?.ruleSuggestionWeightMode);
  const suggestions = getClassificationRuleSuggestions(state, { limit, weightMode });
  const existingRuleCount = Array.isArray(state?.customRules) ? state.customRules.length : 0;
  const availableSlots = Math.max(0, MAX_CUSTOM_RULES - existingRuleCount);
  const proposedRules = [];
  const entries = [];

  for (const suggestion of suggestions) {
    const rule = buildCustomRuleFromSuggestion(state, proposedRules, suggestion);
    if (!rule) {
      entries.push(buildRuleSuggestionPreviewEntry(suggestion, null, "invalid"));
      continue;
    }

    if (proposedRules.length >= availableSlots) {
      entries.push(buildRuleSuggestionPreviewEntry(suggestion, rule, "overflow"));
      continue;
    }

    proposedRules.push(rule);
    entries.push(buildRuleSuggestionPreviewEntry(suggestion, rule, "ready"));
  }

  const readyEntries = entries.filter((entry) => entry.status === "ready");
  const impact = buildRuleSuggestionAcceptanceImpact(state, proposedRules);
  const arrangePreview = buildRuleSuggestionArrangePreview(state, proposedRules, impact, options);
  const totalWouldMove = impact.movedItems.length;

  return {
    mode: "rule-suggestion-acceptance-preview",
    generatedAt: options.generatedAt || new Date().toISOString(),
    limit,
    weightMode,
    weightLabel: getRuleSuggestionWeightModeLabel(weightMode),
    existingRuleCount,
    maxCustomRules: MAX_CUSTOM_RULES,
    availableSlots,
    acceptedCount: proposedRules.length,
    overflowCount: entries.filter((entry) => entry.status === "overflow").length,
    invalidCount: entries.filter((entry) => entry.status === "invalid").length,
    totalMatches: readyEntries.reduce((sum, entry) => sum + entry.matches, 0),
    totalWouldMove,
    impact,
    arrangePreview,
    suggestions: entries,
    rules: proposedRules,
    message: proposedRules.length
      ? `将新增 ${proposedRules.length} 条规则，预计调整 ${totalWouldMove} 项`
      : suggestions.length
        ? "自定义规则已达上限，当前建议无法批量采纳"
        : "当前没有可采纳的扫描建议"
  };
}

export function acceptClassificationRuleSuggestions(state, options = {}) {
  const preview = getClassificationRuleSuggestionAcceptancePreview(state, options);
  if (!preview.rules.length) return state;

  const next = cloneState(state);
  const acceptedIds = new Set(preview.suggestions.filter((suggestion) => suggestion.status === "ready").map((suggestion) => suggestion.id));
  next.customRules = [...preview.rules, ...(next.customRules || [])].slice(0, MAX_CUSTOM_RULES);
  next.pinnedRuleSuggestionIds = normalizeRuleSuggestionIds(next.pinnedRuleSuggestionIds).filter((id) => !acceptedIds.has(id));
  return record(next, `批量采纳扫描建议 ${preview.rules.length} 条`);
}

export function acceptClassificationRuleSuggestionsAndSaveArrangePlan(state, options = {}) {
  const preview = getClassificationRuleSuggestionAcceptancePreview(state, options);
  if (!preview.rules.length) return state;

  const next = cloneState(state);
  const acceptedIds = new Set(preview.suggestions.filter((suggestion) => suggestion.status === "ready").map((suggestion) => suggestion.id));
  next.customRules = [...preview.rules, ...(next.customRules || [])].slice(0, MAX_CUSTOM_RULES);
  next.pinnedRuleSuggestionIds = normalizeRuleSuggestionIds(next.pinnedRuleSuggestionIds).filter((id) => !acceptedIds.has(id));
  const rules = getClassificationRules(next);
  next.items = next.items.map((item) => {
    if (!isDesktopBackedItem(item)) return item;
    return {
      ...item,
      boxId: classifyItem(item, rules)
    };
  });
  next.lastArrangePlan = buildArrangePlan(next, {
    conflictStrategy: options.conflictStrategy || next.conflictStrategy,
    desktopRoot: options.desktopRoot,
    targetRoot: options.targetRoot,
    existingPaths: options.existingPaths,
    generatedAt: options.generatedAt
  });

  const conflicts = Number(next.lastArrangePlan.summary.conflicts) || 0;
  return record(
    next,
    conflicts
      ? `采纳扫描建议 ${preview.rules.length} 条并生成整理预案：${next.lastArrangePlan.summary.ready} 项可移动，${conflicts} 项冲突`
      : `采纳扫描建议 ${preview.rules.length} 条并生成整理预案：${next.lastArrangePlan.summary.ready} 项可移动`
  );
}

function buildClassificationRuleSuggestion(state, desktopItems, existingRules, existingSignatures, draft) {
  const box = (state.boxes || []).find((entry) => entry.id === draft.boxId && entry.id !== "inbox");
  if (!box) return null;

  const tokens = getRuleSuggestionFieldTokens(draft.fields);
  const parsed = parseRuleTokens(tokens, { matchMode: draft.matchMode });
  if (!hasRuleTokens(parsed)) return null;

  const rule = {
    id: `suggestion-${draft.id}`,
    label: draft.label,
    boxId: draft.boxId,
    matchMode: parsed.matchMode,
    extensions: parsed.extensions,
    keywords: parsed.keywords,
    wildcards: parsed.wildcards,
    pathKeywords: parsed.pathKeywords,
    timeConditions: parsed.timeConditions
  };
  const signature = getRuleConditionSignature(rule);
  if (!signature || existingSignatures.has(signature)) return null;

  let matches = 0;
  let wouldMove = 0;
  const sampleNames = [];
  const boxTitleById = getBoxTitleMap(state);
  const matchedItems = [];

  for (const item of desktopItems) {
    const extension = getExtension(item.name);
    if (!matchesClassificationRule(item, extension, rule)) continue;

    matches += 1;
    if (sampleNames.length < 3) sampleNames.push(item.name || item.id);
    const currentBoxId = classifyItem(item, existingRules);
    const itemWouldMove = currentBoxId !== rule.boxId;
    if (itemWouldMove) wouldMove += 1;
    matchedItems.push({
      id: item.id || item.path || item.name,
      name: item.name || item.id,
      kind: item.kind || "file",
      path: item.path || "",
      currentBoxId,
      currentBoxTitle: boxTitleById.get(currentBoxId) || currentBoxId,
      targetBoxId: rule.boxId,
      targetBoxTitle: box.title,
      wouldMove: itemWouldMove,
      reasons: getClassificationRuleMatchReasons(item, rule, extension)
    });
  }

  if (!matches || !wouldMove) return null;

  return {
    id: draft.id,
    label: draft.label,
    ruleLabel: draft.label,
    boxId: rule.boxId,
    boxTitle: box.title,
    matchMode: rule.matchMode,
    fields: normalizeRuleSuggestionFields(draft.fields),
    matches,
    wouldMove,
    sampleNames,
    matchedItems,
    reason: draft.reason || "根据真实扫描生成",
    sourceDetail: draft.sourceDetail || "",
    detail: `命中 ${matches} 项，${wouldMove} 项可调整到「${box.title}」`
  };
}

function buildCustomRuleFromSuggestion(state, pendingRules, suggestion) {
  const tokens = getRuleSuggestionFieldTokens(suggestion.fields);
  const parsed = parseRuleTokens(tokens, { matchMode: suggestion.matchMode });
  if (!hasRuleTokens(parsed)) return null;

  return {
    id: getImportedRuleId(state, pendingRules, "", `rule-${suggestion.id}`),
    label: suggestion.ruleLabel || suggestion.label || "扫描建议",
    boxId: suggestion.boxId,
    matchMode: parsed.matchMode,
    extensions: parsed.extensions,
    keywords: parsed.keywords,
    wildcards: parsed.wildcards,
    pathKeywords: parsed.pathKeywords,
    timeConditions: parsed.timeConditions
  };
}

function buildRuleSuggestionPreviewEntry(suggestion, rule, status) {
  return {
    id: suggestion.id,
    label: suggestion.label,
    ruleLabel: rule?.label || suggestion.ruleLabel || suggestion.label || "扫描建议",
    ruleId: rule?.id || "",
    boxId: suggestion.boxId,
    boxTitle: suggestion.boxTitle || suggestion.boxId,
    matchMode: suggestion.matchMode,
    fields: normalizeRuleSuggestionFields(suggestion.fields),
    matches: Number(suggestion.matches) || 0,
    wouldMove: Number(suggestion.wouldMove) || 0,
    score: Number(suggestion.score) || getClassificationRuleSuggestionScore(suggestion),
    sampleNames: Array.isArray(suggestion.sampleNames) ? suggestion.sampleNames.slice(0, 3) : [],
    matchedItems: Array.isArray(suggestion.matchedItems) ? suggestion.matchedItems.map((item) => ({ ...item })) : [],
    sourceDetail: suggestion.sourceDetail || "",
    detail: suggestion.detail || "",
    status
  };
}

function buildRuleSuggestionAcceptanceImpact(state, proposedRules) {
  const desktopItems = (state?.items || []).filter((item) => isDesktopBackedItem(item));
  const boxTitleById = getBoxTitleMap(state);
  const beforeRules = getClassificationRules(state);
  const afterRules = [...(proposedRules || []), ...beforeRules];
  const beforeCounts = new Map((state?.boxes || []).map((box) => [box.id, 0]));
  const afterCounts = new Map((state?.boxes || []).map((box) => [box.id, 0]));
  const movedItems = [];

  for (const item of desktopItems) {
    const beforeBoxId = classifyItem(item, beforeRules);
    const afterBoxId = classifyItem(item, afterRules);
    beforeCounts.set(beforeBoxId, (beforeCounts.get(beforeBoxId) || 0) + 1);
    afterCounts.set(afterBoxId, (afterCounts.get(afterBoxId) || 0) + 1);
    if (beforeBoxId === afterBoxId) continue;

    movedItems.push({
      id: item.id || item.path || item.name,
      name: item.name || item.id,
      kind: item.kind || "file",
      path: item.path || "",
      fromBoxId: beforeBoxId,
      fromBoxTitle: boxTitleById.get(beforeBoxId) || beforeBoxId,
      toBoxId: afterBoxId,
      toBoxTitle: boxTitleById.get(afterBoxId) || afterBoxId
    });
  }

  const boxChanges = (state?.boxes || [])
    .map((box) => {
      const before = beforeCounts.get(box.id) || 0;
      const after = afterCounts.get(box.id) || 0;
      return {
        boxId: box.id,
        boxTitle: box.title || box.id,
        before,
        after,
        delta: after - before
      };
    })
    .filter((entry) => entry.delta !== 0);

  return {
    movedItems,
    movedCount: movedItems.length,
    boxChanges,
    beforeCounts: Object.fromEntries(beforeCounts),
    afterCounts: Object.fromEntries(afterCounts)
  };
}

function buildRuleSuggestionArrangePreview(state, proposedRules, impact, options = {}) {
  if (!state?.lastDesktopScan || !Array.isArray(proposedRules) || !proposedRules.length) return null;

  const acceptedState = buildRuleSuggestionAcceptedPreviewState(state, proposedRules);
  const plan = buildArrangePlan(acceptedState, {
    conflictStrategy: options.conflictStrategy || state.conflictStrategy,
    desktopRoot: options.desktopRoot,
    targetRoot: options.targetRoot,
    existingPaths: options.existingPaths,
    generatedAt: options.generatedAt
  });
  const impactedIds = new Set((impact?.movedItems || []).map((item) => item.id));
  const linkedActions = plan.actions.filter((action) => impactedIds.has(action.itemId)).map(toArrangeActionPreview);
  const conflictActions = plan.actions.filter((action) => action.status === "conflict").slice(0, 5).map(toArrangeActionPreview);

  return {
    mode: "rule-suggestion-arrange-preview",
    targetRoot: plan.targetRoot,
    conflictStrategy: plan.conflictStrategy,
    summary: plan.summary,
    linkedSummary: {
      total: linkedActions.length,
      ready: linkedActions.filter((action) => action.status === "ready").length,
      conflicts: linkedActions.filter((action) => action.status === "conflict").length,
      skipped: linkedActions.filter((action) => action.status === "skipped").length
    },
    linkedActions: linkedActions.slice(0, 6),
    conflictActions,
    undoCount: plan.undoManifest.length
  };
}

function buildRuleSuggestionAcceptedPreviewState(state, proposedRules) {
  const rules = [...(proposedRules || []), ...getClassificationRules(state)];
  return {
    ...state,
    customRules: [...(proposedRules || []), ...(state.customRules || [])],
    items: (state.items || []).map((item) => {
      if (!isDesktopBackedItem(item)) return { ...item };
      return {
        ...item,
        boxId: classifyItem(item, rules)
      };
    })
  };
}

function toArrangeActionPreview(action) {
  return {
    itemId: action.itemId,
    name: action.name,
    kind: action.kind,
    boxId: action.boxId,
    boxTitle: action.boxTitle,
    fromPath: action.fromPath,
    toPath: action.toPath,
    originalToPath: action.originalToPath || "",
    backupPath: action.backupPath || "",
    status: action.status,
    reason: action.reason || ""
  };
}

function getBoxTitleMap(state) {
  return new Map((state?.boxes || []).map((box) => [box.id, box.title || box.id]));
}

function getClassificationRuleSuggestionScore(suggestion) {
  const fields = normalizeRuleSuggestionFields(suggestion.fields);
  const fieldCount = Object.values(fields).filter((value) => String(value || "").trim()).length;
  const matchModeWeight = suggestion.matchMode === "all" && fieldCount > 1 ? 1 : 0;
  return Math.max(1, (Number(suggestion.wouldMove) || 0) * 2 + (Number(suggestion.matches) || 0) + fieldCount + matchModeWeight);
}

function matchesRuleSuggestionWeightMode(suggestion, mode) {
  const preset = RULE_SUGGESTION_WEIGHT_PRESETS[normalizeRuleSuggestionWeightMode(mode)];
  return (Number(suggestion.wouldMove) || 0) >= preset.minWouldMove && (Number(suggestion.score) || 0) >= preset.minScore;
}

function buildRuleSuggestionKeywordFields(keywords) {
  const [keyword, ...advancedKeywords] = keywords;
  return {
    keyword: keyword || "",
    advanced: advancedKeywords.join(" ")
  };
}

function buildRuleSuggestionExtensionFields(extensions) {
  const [extension, ...advancedExtensions] = extensions;
  return {
    extension: extension ? `.${extension}` : "",
    advanced: advancedExtensions.map((entry) => `.${entry}`).join(" ")
  };
}

function normalizeRuleSuggestionFields(fields = {}) {
  return {
    extension: String(fields.extension || ""),
    keyword: String(fields.keyword || ""),
    wildcard: String(fields.wildcard || ""),
    path: String(fields.path || ""),
    time: String(fields.time || ""),
    advanced: String(fields.advanced || "")
  };
}

function getRuleSuggestionFieldTokens(fields = {}) {
  const normalized = normalizeRuleSuggestionFields(fields);
  const tokens = [];
  if (normalized.extension) tokens.push(normalized.extension.startsWith(".") ? normalized.extension : `.${normalized.extension}`);
  if (normalized.keyword) tokens.push(normalized.keyword);
  if (normalized.wildcard) {
    tokens.push(
      normalized.wildcard.startsWith("wildcard:") || normalized.wildcard.startsWith("glob:") || normalized.wildcard.startsWith("name:")
        ? normalized.wildcard
        : `wildcard:${normalized.wildcard}`
    );
  }
  if (normalized.path) tokens.push(normalized.path.startsWith("path:") || normalized.path.startsWith("from:") ? normalized.path : `path:${normalized.path}`);
  if (normalized.time) tokens.push(normalized.time);
  tokens.push(
    ...normalized.advanced
      .split(/[,，\s]+/)
      .map((entry) => entry.trim())
      .filter(Boolean)
  );
  return tokens;
}

function itemMatchesKeywordSuggestion(item, keyword) {
  const needle = String(keyword || "").trim().toLowerCase();
  if (!needle) return false;
  const name = String(item?.name || "").toLowerCase();
  const path = String(item?.path || "").replaceAll("\\", "/").toLowerCase();
  return name.includes(needle) || path.includes(needle);
}

function addShadowedBy(preview, effectivePreview) {
  const key = effectivePreview.ruleId || effectivePreview.ruleKey;
  const existing = preview.shadowedBy.find((entry) => entry.ruleKey === key);
  if (existing) {
    existing.count += 1;
    return;
  }

  preview.shadowedBy.push({
    ruleKey: key,
    ruleId: effectivePreview.ruleId,
    label: effectivePreview.label,
    boxId: effectivePreview.boxId,
    count: 1
  });
}

function getRuleAuditDescriptor(rule, index, preview = {}) {
  return {
    ruleKey: getClassificationRuleKey(rule, index),
    ruleId: rule.id || "",
    label: rule.label || rule.name || preview.label || "自定义规则",
    boxId: rule.boxId || "",
    matchMode: normalizeRuleMatchMode(rule.matchMode),
    index
  };
}

function buildRuleAuditIssue(descriptor, severity, code, message, detail, nextStep, repair = null) {
  const issue = {
    ...descriptor,
    severity,
    code,
    message,
    detail,
    nextStep
  };
  if (repair) {
    issue.repair = {
      ...repair,
      auto: repair.auto ?? SAFE_RULE_DELETE_REPAIR_CODES.has(code)
    };
  }
  return issue;
}

function buildRuleDeleteRepair(descriptor, label, options = {}) {
  if (!descriptor.ruleId) return null;
  const repair = {
    action: "delete-rule",
    ruleId: descriptor.ruleId,
    label
  };
  if ("auto" in options) repair.auto = options.auto;
  return repair;
}

function applyClassificationRuleRepairs(state, repairs = [], message = "修复规则问题") {
  const deleteRuleIds = new Set(
    repairs
      .filter((repair) => repair?.action === "delete-rule" && repair.ruleId)
      .map((repair) => repair.ruleId)
  );
  if (!deleteRuleIds.size) return state;

  const currentRules = state.customRules || [];
  const remainingRules = currentRules.filter((rule) => !deleteRuleIds.has(rule.id));
  if (remainingRules.length === currentRules.length) return state;

  const next = cloneState(state);
  next.customRules = remainingRules;
  return record(next, message);
}

function getRuleConditionSignature(rule, options = {}) {
  const parts = getRuleConditionParts(rule);
  const conditionText = [
    `mode:${normalizeRuleMatchMode(rule?.matchMode)}`,
    `ext:${parts.extensions.join("|")}`,
    `kw:${parts.keywords.join("|")}`,
    `wild:${parts.wildcards.join("|")}`,
    `path:${parts.pathKeywords.join("|")}`,
    `time:${parts.timeConditions.join("|")}`
  ].join(";");
  if (
    !parts.extensions.length &&
    !parts.keywords.length &&
    !parts.wildcards.length &&
    !parts.pathKeywords.length &&
    !parts.timeConditions.length
  ) {
    return "";
  }
  return options.includeBox === false ? conditionText : `${conditionText};box:${rule?.boxId || ""}`;
}

function getRuleConditionParts(rule) {
  return {
    extensions: normalizeRuleTextList(rule?.extensions).map((entry) => entry.replace(/^\./, "")),
    keywords: normalizeRuleTextList(rule?.keywords),
    wildcards: normalizeRuleTextList(rule?.wildcards || rule?.namePatterns || rule?.wildcardPatterns),
    pathKeywords: normalizeRuleTextList(rule?.pathKeywords || rule?.paths).map((entry) => entry.replaceAll("\\", "/")),
    timeConditions: normalizeRuleTextList((rule?.timeConditions || []).map(serializeTimeCondition))
  };
}

function normalizeRuleTextList(value) {
  return [...new Set((Array.isArray(value) ? value : []).map((entry) => String(entry || "").trim().toLowerCase()).filter(Boolean))].sort();
}

function getClassificationRuleMatchReasons(item, rule, extension = getExtension(item?.name)) {
  const reasons = [];
  const extensions = Array.isArray(rule?.extensions) ? rule.extensions.map((entry) => String(entry).toLowerCase().replace(/^\./, "")) : [];
  const keywords = Array.isArray(rule?.keywords) ? rule.keywords.map((entry) => String(entry).toLowerCase()).filter(Boolean) : [];
  const wildcards = Array.isArray(rule?.wildcards)
    ? rule.wildcards.map((entry) => String(entry).toLowerCase()).filter(Boolean)
    : [];
  const pathKeywords = Array.isArray(rule?.pathKeywords)
    ? rule.pathKeywords.map((entry) => String(entry).replaceAll("\\", "/").toLowerCase()).filter(Boolean)
    : [];
  const timeConditions = Array.isArray(rule?.timeConditions) ? rule.timeConditions : [];
  const name = String(item?.name || "").toLowerCase();
  const path = String(item?.path || "").replaceAll("\\", "/").toLowerCase();

  const matchedExtensions = extensions.filter((entry) => entry === extension);
  if (matchedExtensions.length) reasons.push(`扩展名 .${matchedExtensions[0]}`);

  const matchedKeyword = keywords.find((keyword) => name.includes(keyword));
  if (matchedKeyword) reasons.push(`名称包含「${matchedKeyword}」`);

  const matchedWildcard = wildcards.find((pattern) => matchesWildcardPattern(name, pattern));
  if (matchedWildcard) reasons.push(`通配符 ${matchedWildcard}`);

  const matchedPath = pathKeywords.find((keyword) => path.includes(keyword));
  if (matchedPath) reasons.push(`路径包含 ${matchedPath}`);

  const matchedTime = timeConditions.find((condition) => matchesTimeCondition(item, condition));
  const serializedTime = serializeTimeCondition(matchedTime);
  if (serializedTime) reasons.push(`时间满足 ${serializedTime}`);

  return reasons;
}

function getWorkspaceSnapshotSettingDiffs(state, snapshot) {
  const changes = [];
  const currentTheme = normalizeWorkspaceTheme(state.theme);
  const snapshotTheme = normalizeWorkspaceTheme(snapshot.theme);
  const currentBoxAppearance = normalizeWorkspaceBoxAppearance(state.boxAppearance);
  const snapshotBoxAppearance = normalizeWorkspaceBoxAppearance(snapshot.boxAppearance);
  const currentGridSize = normalizeWorkspaceGridSize(state.gridSize);
  const snapshotGridSize = normalizeWorkspaceGridSize(snapshot.gridSize);
  const currentDisplayProfile = normalizeWorkspaceDisplayProfile(state.displayProfile);
  const snapshotDisplayProfile = normalizeWorkspaceDisplayProfile(snapshot.displayProfile);

  if (currentTheme !== snapshotTheme) {
    changes.push({
      field: "theme",
      label: "工作区主题",
      current: getWorkspaceThemeLabel(currentTheme),
      snapshot: getWorkspaceThemeLabel(snapshotTheme)
    });
  }

  if (currentBoxAppearance !== snapshotBoxAppearance) {
    changes.push({
      field: "boxAppearance",
      label: "盒子外观",
      current: getWorkspaceBoxAppearanceLabel(currentBoxAppearance),
      snapshot: getWorkspaceBoxAppearanceLabel(snapshotBoxAppearance)
    });
  }

  if (currentGridSize !== snapshotGridSize) {
    changes.push({
      field: "gridSize",
      label: "网格间距",
      current: `${currentGridSize}px`,
      snapshot: `${snapshotGridSize}px`
    });
  }

  if (currentDisplayProfile !== snapshotDisplayProfile) {
    changes.push({
      field: "displayProfile",
      label: "显示布局",
      current: getWorkspaceDisplayLabel(currentDisplayProfile),
      snapshot: getWorkspaceDisplayLabel(snapshotDisplayProfile)
    });
  }

  const currentScreenProfile = normalizeWorkspaceScreenProfile(state.screenProfile);
  const snapshotScreenProfile = normalizeWorkspaceScreenProfile(snapshot.screenProfile);
  if (currentScreenProfile?.fingerprint !== snapshotScreenProfile?.fingerprint) {
    changes.push({
      field: "screenProfile",
      label: "屏幕画像",
      current: currentScreenProfile ? formatWorkspaceScreenProfileSummary(currentScreenProfile) : "未记录",
      snapshot: snapshotScreenProfile ? formatWorkspaceScreenProfileSummary(snapshotScreenProfile) : "未记录"
    });
  }

  return changes;
}

function getWorkspaceSnapshotVersionComparisonDetails(sourceSnapshot, targetSnapshot) {
  const sourceBoxesById = new Map((sourceSnapshot.boxes || []).map((box) => [box.id, box]));
  const targetBoxesById = new Map((targetSnapshot.boxes || []).map((box) => [box.id, box]));
  const sourceItemsById = new Map((sourceSnapshot.items || []).map((item) => [item.id, item]));
  const targetItemsById = new Map((targetSnapshot.items || []).map((item) => [item.id, item]));
  const sourceBoxTitlesById = new Map((sourceSnapshot.boxes || []).map((box) => [box.id, box.title || box.id]));
  const targetBoxTitlesById = new Map((targetSnapshot.boxes || []).map((box) => [box.id, box.title || box.id]));
  const details = {
    workspaceSettings: getWorkspaceSnapshotVersionSettingDiffs(sourceSnapshot, targetSnapshot),
    boxes: [],
    movedItems: [],
    addedBoxes: [],
    removedBoxes: [],
    addedItems: [],
    removedItems: []
  };

  for (const targetBox of targetSnapshot.boxes || []) {
    const sourceBox = sourceBoxesById.get(targetBox.id);
    if (!sourceBox) {
      details.addedBoxes.push({
        id: targetBox.id,
        title: targetBox.title || targetBox.id
      });
      continue;
    }
    const changes = getWorkspaceSnapshotBoxDiffs(sourceBox, targetBox).map((change) => ({
      field: change.field,
      label: change.label,
      from: change.current,
      to: change.snapshot
    }));
    if (changes.length) {
      details.boxes.push({
        id: targetBox.id,
        title: targetBox.title || sourceBox.title || targetBox.id,
        changes
      });
    }
  }

  for (const sourceBox of sourceSnapshot.boxes || []) {
    if (targetBoxesById.has(sourceBox.id)) continue;
    details.removedBoxes.push({
      id: sourceBox.id,
      title: sourceBox.title || sourceBox.id
    });
  }

  for (const targetItem of targetSnapshot.items || []) {
    const sourceItem = sourceItemsById.get(targetItem.id);
    if (!sourceItem) {
      details.addedItems.push({
        id: targetItem.id,
        name: targetItem.name || targetItem.id,
        boxId: targetItem.boxId,
        boxTitle: targetBoxTitlesById.get(targetItem.boxId) || targetItem.boxId
      });
      continue;
    }
    if (sourceItem.boxId !== targetItem.boxId) {
      details.movedItems.push({
        id: targetItem.id,
        name: targetItem.name || sourceItem.name || targetItem.id,
        fromBoxId: sourceItem.boxId,
        fromBoxTitle: sourceBoxTitlesById.get(sourceItem.boxId) || sourceItem.boxId,
        toBoxId: targetItem.boxId,
        toBoxTitle: targetBoxTitlesById.get(targetItem.boxId) || targetItem.boxId
      });
    }
  }

  for (const sourceItem of sourceSnapshot.items || []) {
    if (targetItemsById.has(sourceItem.id)) continue;
    details.removedItems.push({
      id: sourceItem.id,
      name: sourceItem.name || sourceItem.id,
      boxId: sourceItem.boxId,
      boxTitle: sourceBoxTitlesById.get(sourceItem.boxId) || sourceItem.boxId
    });
  }

  return details;
}

function getWorkspaceSnapshotVersionComparisonFocusTargets(sourceSnapshot, targetSnapshot, summary = {}) {
  const targets = [
    {
      id: "snapshot-version-target",
      target: "snapshot-row",
      snapshotId: targetSnapshot.id,
      label: "定位新版",
      detail: targetSnapshot.name || targetSnapshot.id
    },
    {
      id: "snapshot-version-source",
      target: "snapshot-row",
      snapshotId: sourceSnapshot.id,
      label: "定位旧版",
      detail: sourceSnapshot.name || sourceSnapshot.id
    }
  ];
  if (summary.changedWorkspaceSettings) {
    targets.push({
      id: "snapshot-version-settings",
      target: "screen-profile",
      label: "看屏幕画像",
      detail: "复核显示布局和屏幕画像差异"
    });
  }
  return targets;
}

function getWorkspaceSnapshotVersionComparisonRecommendations(summary = {}) {
  const recommendations = [];
  if (!summary.totalChanges) {
    recommendations.push("两个版本一致，可保留最新快照作为基线。");
    return recommendations;
  }
  if (summary.changedWorkspaceSettings) {
    recommendations.push("先复核主题、网格、显示布局和屏幕画像变化，再决定是否恢复整版。");
  }
  if (getWorkspaceSnapshotVersionBoxChangeCount(summary)) {
    recommendations.push("盒子框架变化可优先使用按盒恢复收敛，避免覆盖无关盒子。");
  }
  if (getWorkspaceSnapshotVersionItemChangeCount(summary)) {
    recommendations.push("项目分盒变化较多时先导出演练报告，确认缺失项目和高风险恢复影响。");
  }
  if (summary.addedBoxes || summary.removedBoxes || summary.addedItems || summary.removedItems) {
    recommendations.push("存在新增或移除项，建议保存当前版本后再执行恢复或导入。");
  }
  if (!recommendations.length) recommendations.push("按差异明细选择恢复新版、旧版或继续保留当前版本。");
  return recommendations.slice(0, 4);
}

function getWorkspaceSnapshotVersionConvergenceActions(state, sourceSnapshot, targetSnapshot) {
  return [
    getWorkspaceSnapshotVersionConvergenceAction(state, targetSnapshot, {
      id: "snapshot-version-converge-target",
      label: "收敛新版",
      versionRole: "target"
    }),
    getWorkspaceSnapshotVersionConvergenceAction(state, sourceSnapshot, {
      id: "snapshot-version-converge-source",
      label: "收敛旧版",
      versionRole: "source"
    })
  ];
}

function getWorkspaceSnapshotVersionConvergenceAction(state, snapshot, options = {}) {
  const preview = getWorkspaceSnapshotRestorePreview(state, snapshot.id);
  const summary = preview.summary || {};
  const estimatedActions =
    (summary.changedWorkspaceSettings || 0) + (summary.changedBoxes || 0) + (summary.movedItems || 0) + (summary.missingItems || 0);
  return {
    id: options.id,
    label: options.label,
    action: "restore-snapshot",
    versionRole: options.versionRole,
    snapshotId: snapshot.id,
    snapshotName: snapshot.name || snapshot.id,
    status: preview.risk?.level === "high" ? "requires-confirmation" : estimatedActions ? "ready" : "clean",
    riskLevel: preview.risk?.level || "none",
    riskLabel: preview.risk?.label || "无",
    requiresConfirmation: preview.risk?.level === "high",
    estimatedActions,
    detail:
      preview.risk?.level === "high"
        ? "高风险恢复会先进入确认拦截"
        : estimatedActions
          ? `${estimatedActions} 处当前工作区差异会被回放到该版本`
          : "当前工作区已接近该版本"
  };
}

function getWorkspaceSnapshotVersionSettingDiffs(sourceSnapshot, targetSnapshot) {
  const comparisons = [
    [
      "theme",
      "工作区主题",
      getWorkspaceThemeLabel(normalizeWorkspaceTheme(sourceSnapshot.theme)),
      getWorkspaceThemeLabel(normalizeWorkspaceTheme(targetSnapshot.theme))
    ],
    [
      "boxAppearance",
      "盒子外观",
      getWorkspaceBoxAppearanceLabel(normalizeWorkspaceBoxAppearance(sourceSnapshot.boxAppearance)),
      getWorkspaceBoxAppearanceLabel(normalizeWorkspaceBoxAppearance(targetSnapshot.boxAppearance))
    ],
    [
      "gridSize",
      "网格间距",
      `${normalizeWorkspaceGridSize(sourceSnapshot.gridSize)}px`,
      `${normalizeWorkspaceGridSize(targetSnapshot.gridSize)}px`
    ],
    [
      "displayProfile",
      "显示布局",
      getWorkspaceDisplayLabel(normalizeWorkspaceDisplayProfile(sourceSnapshot.displayProfile)),
      getWorkspaceDisplayLabel(normalizeWorkspaceDisplayProfile(targetSnapshot.displayProfile))
    ],
    [
      "screenProfile",
      "屏幕画像",
      normalizeWorkspaceScreenProfile(sourceSnapshot.screenProfile)
        ? formatWorkspaceScreenProfileSummary(sourceSnapshot.screenProfile)
        : "未记录",
      normalizeWorkspaceScreenProfile(targetSnapshot.screenProfile)
        ? formatWorkspaceScreenProfileSummary(targetSnapshot.screenProfile)
        : "未记录"
    ]
  ];

  return comparisons
    .filter(([, , from, to]) => from !== to)
    .map(([field, label, from, to]) => ({
      field,
      label,
      from,
      to
    }));
}

function normalizeWorkspaceSnapshotVersionComparisonFilter(filter) {
  const value = String(filter || "").toLowerCase();
  return ["all", "changed", "clean", "settings", "boxes", "items"].includes(value) ? value : "all";
}

function workspaceSnapshotVersionComparisonMatchesFilter(comparison, filter) {
  if (filter === "changed") return comparison.status === "changed";
  if (filter === "clean") return comparison.status === "clean";
  if (filter === "settings") return (comparison.summary?.changedWorkspaceSettings || 0) > 0;
  if (filter === "boxes") return getWorkspaceSnapshotVersionBoxChangeCount(comparison.summary) > 0;
  if (filter === "items") return getWorkspaceSnapshotVersionItemChangeCount(comparison.summary) > 0;
  return true;
}

function getWorkspaceSnapshotVersionComparisonBatchSummary(comparisons) {
  const summary = {
    totalPairs: comparisons.length,
    changedPairs: 0,
    cleanPairs: 0,
    totalChanges: 0,
    changedWorkspaceSettings: 0,
    boxChanges: 0,
    itemChanges: 0,
    addedBoxes: 0,
    removedBoxes: 0,
    changedBoxes: 0,
    movedItems: 0,
    addedItems: 0,
    removedItems: 0
  };

  for (const comparison of comparisons) {
    const item = comparison.summary || {};
    if (comparison.status === "changed") summary.changedPairs += 1;
    if (comparison.status === "clean") summary.cleanPairs += 1;
    summary.totalChanges += item.totalChanges || 0;
    summary.changedWorkspaceSettings += item.changedWorkspaceSettings || 0;
    summary.changedBoxes += item.changedBoxes || 0;
    summary.addedBoxes += item.addedBoxes || 0;
    summary.removedBoxes += item.removedBoxes || 0;
    summary.movedItems += item.movedItems || 0;
    summary.addedItems += item.addedItems || 0;
    summary.removedItems += item.removedItems || 0;
    summary.boxChanges += getWorkspaceSnapshotVersionBoxChangeCount(item);
    summary.itemChanges += getWorkspaceSnapshotVersionItemChangeCount(item);
  }

  return summary;
}

function getWorkspaceSnapshotVersionBoxChangeCount(summary = {}) {
  return (summary.changedBoxes || 0) + (summary.addedBoxes || 0) + (summary.removedBoxes || 0);
}

function getWorkspaceSnapshotVersionItemChangeCount(summary = {}) {
  return (summary.movedItems || 0) + (summary.addedItems || 0) + (summary.removedItems || 0);
}

function formatWorkspaceScreenProfileSummary(profileValue) {
  const profile = normalizeWorkspaceScreenProfile(profileValue);
  if (!profile) return "未记录";
  const bounds = profile.virtualBounds || profile.screen || {};
  return `${profile.displayCount || 1} 屏 ${bounds.width || 0}x${bounds.height || 0}`;
}

function getWorkspaceSnapshotBoxDiffs(current, snapshotBoxValue) {
  const changes = [];
  const comparisons = [
    ["x", "横向位置", current.x, snapshotBoxValue.x],
    ["y", "纵向位置", current.y, snapshotBoxValue.y],
    ["width", "宽度", current.width, snapshotBoxValue.width],
    ["height", "高度", current.height, snapshotBoxValue.height],
    ["collapsed", "折叠状态", Boolean(current.collapsed), Boolean(snapshotBoxValue.collapsed)],
    ["pinned", "固定状态", Boolean(current.pinned), Boolean(snapshotBoxValue.pinned)],
    ["viewMode", "列表视图", normalizeBoxViewMode(current.viewMode), normalizeBoxViewMode(snapshotBoxValue.viewMode)],
    ["density", "列表密度", normalizeBoxDensity(current.density), normalizeBoxDensity(snapshotBoxValue.density)]
  ];

  for (const [field, label, currentValue, snapshotValue] of comparisons) {
    if (currentValue === snapshotValue) continue;
    changes.push({
      field,
      label,
      current: formatSnapshotDiffValue(field, currentValue),
      snapshot: formatSnapshotDiffValue(field, snapshotValue)
    });
  }

  return changes;
}

function getWorkspaceSnapshotBoxRestoreDiff(state, snapshot, boxId) {
  const normalizedBoxId = String(boxId || "");
  const boxesById = new Map((state?.boxes || []).map((box) => [box.id, box]));
  const boxTitlesById = new Map((state?.boxes || []).map((box) => [box.id, box.title || box.id]));
  const currentItemsById = new Map((state?.items || []).map((item) => [item.id, item]));
  const snapshotItemsById = new Map((snapshot?.items || []).map((item) => [item.id, item]));
  const knownBoxIds = new Set((state?.boxes || []).map((box) => box.id));
  const currentBox = boxesById.get(normalizedBoxId);
  const snapshotBox = (snapshot?.boxes || []).find((box) => box.id === normalizedBoxId);
  const boxTitle = currentBox?.title || snapshotBox?.title || normalizedBoxId;
  const details = {
    workspaceSettings: [],
    boxes: [],
    movedItems: [],
    missingItems: [],
    incomingItems: [],
    outgoingItems: [],
    retainedExtraItems: []
  };
  let changedBoxes = 0;
  let movedItems = 0;
  let missingItems = 0;

  if (currentBox && snapshotBox) {
    const changes = getWorkspaceSnapshotBoxDiffs(currentBox, snapshotBox);
    if (changes.length) {
      changedBoxes = 1;
      details.boxes.push({
        id: normalizedBoxId,
        title: boxTitle,
        changes
      });
    }
  }

  for (const snapshotItem of snapshot?.items || []) {
    if (snapshotItem.boxId !== normalizedBoxId) continue;
    const current = currentItemsById.get(snapshotItem.id);
    if (!current) {
      missingItems += 1;
      details.missingItems.push({
        id: snapshotItem.id,
        name: snapshotItem.name || snapshotItem.id,
        boxId: normalizedBoxId,
        boxTitle
      });
      continue;
    }
    if (current.boxId !== normalizedBoxId) {
      const entry = {
        id: snapshotItem.id,
        name: current.name || snapshotItem.name || snapshotItem.id,
        fromBoxId: current.boxId,
        fromBoxTitle: boxTitlesById.get(current.boxId) || current.boxId,
        toBoxId: normalizedBoxId,
        toBoxTitle: boxTitle
      };
      movedItems += 1;
      details.movedItems.push(entry);
      details.incomingItems.push(entry);
    }
  }

  for (const current of state?.items || []) {
    if (current.boxId !== normalizedBoxId) continue;
    const snapshotItem = snapshotItemsById.get(current.id);
    if (!snapshotItem) {
      details.retainedExtraItems.push({
        id: current.id,
        name: current.name || current.id,
        boxId: normalizedBoxId,
        boxTitle
      });
      continue;
    }
    if (snapshotItem.boxId && snapshotItem.boxId !== normalizedBoxId && knownBoxIds.has(snapshotItem.boxId)) {
      const entry = {
        id: current.id,
        name: current.name || snapshotItem.name || current.id,
        fromBoxId: normalizedBoxId,
        fromBoxTitle: boxTitle,
        toBoxId: snapshotItem.boxId,
        toBoxTitle: boxTitlesById.get(snapshotItem.boxId) || snapshotItem.boxId
      };
      movedItems += 1;
      details.movedItems.push(entry);
      details.outgoingItems.push(entry);
    }
  }

  return {
    changedBoxes,
    movedItems,
    missingItems,
    changedWorkspaceSettings: 0,
    details,
    summary: formatSnapshotDiffSummary(changedBoxes, movedItems, missingItems, 0)
  };
}

function formatSnapshotDiffValue(field, value) {
  if (field === "collapsed") return value ? "折叠" : "展开";
  if (field === "pinned") return value ? "固定" : "未固定";
  if (field === "viewMode") return value === "columns" ? "多列" : "单列";
  if (field === "density") return value === "compact" ? "紧凑" : "舒适";
  if (["x", "y", "width", "height"].includes(field)) return `${value}px`;
  return String(value ?? "");
}

export function addCustomRule(state, input = {}) {
  const knownBoxIds = new Set(state.boxes.map((box) => box.id));
  const boxId = knownBoxIds.has(input.boxId) ? input.boxId : "inbox";
  const tokens = parseRuleTokens(input.pattern || input.tokens || "", { matchMode: input.matchMode });
  if (!hasRuleTokens(tokens)) return state;

  const next = cloneState(state);
  const name = String(input.name || input.label || input.pattern || tokens.raw.join(", ")).trim();
  const rule = {
    id: input.id || `rule-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    label: name || "自定义规则",
    boxId,
    matchMode: tokens.matchMode,
    extensions: tokens.extensions,
    keywords: tokens.keywords,
    wildcards: tokens.wildcards,
    pathKeywords: tokens.pathKeywords,
    timeConditions: tokens.timeConditions
  };

  next.customRules = [rule, ...next.customRules].slice(0, MAX_CUSTOM_RULES);
  return record(next, `新增自定义规则：${rule.label}`);
}

export function deleteCustomRule(state, ruleId) {
  if (!state.customRules?.some((rule) => rule.id === ruleId)) return state;
  const next = cloneState(state);
  next.customRules = next.customRules.filter((rule) => rule.id !== ruleId);
  return record(next, "删除自定义规则");
}

export function moveCustomRule(state, ruleId, direction = "up") {
  const rules = state.customRules || [];
  const index = rules.findIndex((rule) => rule.id === ruleId);
  if (index < 0) return state;

  const step = direction === "down" ? 1 : -1;
  const targetIndex = index + step;
  if (targetIndex < 0 || targetIndex >= rules.length) return state;

  const next = cloneState(state);
  const reordered = [...next.customRules];
  const [rule] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, rule);
  next.customRules = reordered;
  return record(next, `调整自定义规则优先级：${rule.label}`);
}

export function updateCustomRuleTarget(state, ruleId, boxId) {
  const rules = state.customRules || [];
  const index = rules.findIndex((rule) => rule.id === ruleId);
  if (index < 0) return state;

  const targetBox = state.boxes.find((box) => box.id === boxId && box.id !== "inbox");
  if (!targetBox || rules[index].boxId === targetBox.id) return state;

  const next = cloneState(state);
  next.customRules[index].boxId = targetBox.id;
  return record(next, `调整规则目标：${next.customRules[index].label} -> ${targetBox.title}`);
}

export function repairClassificationRuleIssue(state, reference = {}) {
  const ruleId = String(reference.ruleId || "");
  const code = String(reference.code || "");
  if (!ruleId || !code) return state;

  const issue = getClassificationRuleAudit(state).issues.find((entry) => entry.ruleId === ruleId && entry.code === code);
  if (!issue?.repair) return state;

  return applyClassificationRuleRepairs(state, [issue.repair], `修复规则问题：${issue.message}`);
}

export function repairClassificationRuleIssues(state) {
  const audit = getClassificationRuleAudit(state);
  const repairs = audit.issues.map((issue) => issue.repair).filter((repair) => repair?.auto);
  if (!repairs.length) return state;

  return applyClassificationRuleRepairs(state, repairs, `批量修复规则问题：${repairs.length} 项`);
}

export function exportCustomRules(state, options = {}) {
  return JSON.stringify(
    {
      type: "cleardesker.customRules",
      version: 1,
      exportedAt: options.exportedAt || new Date().toISOString(),
      rules: (state.customRules || []).map((rule) => structuredClone(rule))
    },
    null,
    2
  );
}

export function importCustomRules(state, payload, options = {}) {
  const rules = readCustomRulesPayload(payload);
  if (!rules.length) return state;

  const next = cloneState(state);
  const knownBoxIds = new Set(next.boxes.map((box) => box.id));
  const imported = [];

  for (const rule of rules) {
    const normalized = normalizeCustomRule(rule, knownBoxIds);
    if (!normalized) continue;
    imported.push({
      ...normalized,
      id: getImportedRuleId(next, imported, options.idPrefix, normalized.id)
    });
  }

  if (!imported.length) return state;
  next.customRules = [...imported, ...(next.customRules || [])].slice(0, MAX_CUSTOM_RULES);
  return record(next, `导入自定义规则 ${imported.length} 条`);
}

export function importDesktopSnapshot(state, snapshot, options = {}) {
  if (!snapshot || !Array.isArray(snapshot.items)) return state;

  const autoClassify = options.autoClassify !== false;
  const next = cloneState(state);
  const rules = getClassificationRules(next);
  const importedItems = snapshot.items.map((item) => normalizeImportedDesktopItem(item, autoClassify, rules));

  next.items = importedItems;
  next.portalPath = snapshot.path || next.portalPath;
  next.portalHistory = addPortalHistoryEntry(next.portalHistory, next.portalPath);
  next.portalItems = importedItems
    .filter((item) => item.kind === "folder")
    .map((item) => ({
      id: `portal-${item.id}`,
      name: item.name,
      kind: item.kind,
      size: item.size,
      modified: item.modified,
      path: item.path
    }));
  next.lastDesktopScan = {
    path: snapshot.path || "",
    scannedAt: snapshot.scannedAt || new Date().toISOString(),
    total: Number(snapshot.total) || importedItems.length,
    returned: importedItems.length,
    truncated: Boolean(snapshot.truncated)
  };
  next.lastArrangePlan = null;
  next.lastPortalOpenPreview = null;
  next.lastPortalOpenResult = null;
  next.lastPortalOpenReconcileResult = null;
  next.lastPortalOpenDiagnosticResult = null;
  next.lastPortalOpenObservationResult = null;
  next.lastPortalOpenObservationExport = null;
  next.lastPortalPathCopyResult = null;
  next.lastRenamePreview = null;
  next.selectedIds = [];
  next.selectedPortalItemIds = [];
  next.filter = "";

  return record(
    next,
    next.lastDesktopScan.truncated
      ? `扫描桌面 ${importedItems.length} 项（已截断），并按规则分盒`
      : `扫描桌面 ${importedItems.length} 项，并按规则分盒`
  );
}

export function refreshBoxFromDesktopSnapshot(state, boxId, snapshot, options = {}) {
  if (!snapshot || !Array.isArray(snapshot.items)) return state;
  const box = state.boxes.find((entry) => entry.id === boxId);
  if (!box || box.portal) return state;

  const autoClassify = options.autoClassify !== false;
  const next = cloneState(state);
  const rules = getClassificationRules(next);
  const importedItems = snapshot.items.map((item) => normalizeImportedDesktopItem(item, autoClassify, rules));
  const refreshedItems = importedItems.filter((item) => item.boxId === box.id);
  const refreshedKeys = new Set(refreshedItems.map(getDesktopItemKey).filter(Boolean));
  const previousItems = next.items.filter((item) => item.boxId === box.id && isDesktopBackedItem(item));
  const scopedDiff = buildScopedRefreshDiff(previousItems, refreshedItems);

  next.items = [
    ...next.items.filter((item) => {
      const key = getDesktopItemKey(item);
      if (key && refreshedKeys.has(key)) return false;
      return item.boxId !== box.id || !isDesktopBackedItem(item);
    }),
    ...refreshedItems
  ];

  const itemIds = new Set(next.items.map((item) => item.id));
  next.selectedIds = next.selectedIds.filter((id) => itemIds.has(id));
  next.lastDesktopScan = {
    path: snapshot.path || next.lastDesktopScan?.path || "",
    scannedAt: snapshot.scannedAt || new Date().toISOString(),
    total: Number(snapshot.total) || importedItems.length,
    returned: Number(snapshot.returned) || importedItems.length,
    truncated: Boolean(snapshot.truncated),
    scopedBoxId: box.id,
    scopedBoxTitle: box.title,
    scopedReturned: refreshedItems.length,
    scopedDiff
  };
  next.lastArrangePlan = null;
  next.lastRenamePreview = null;

  return record(
    next,
    next.lastDesktopScan.truncated
      ? `刷新${box.title} ${refreshedItems.length} 项：新增 ${scopedDiff.added}、移除 ${scopedDiff.removed}、更新 ${scopedDiff.updated}（真实桌面已截断）`
      : `刷新${box.title} ${refreshedItems.length} 项：新增 ${scopedDiff.added}、移除 ${scopedDiff.removed}、更新 ${scopedDiff.updated}`
  );
}

export function importPortalSnapshot(state, snapshot) {
  if (!snapshot || !Array.isArray(snapshot.items)) return state;

  const next = cloneState(state);
  const portalItems = sortPortalItems(snapshot.items, next.portalSort);
  next.portalPath = snapshot.path || next.portalPath;
  next.portalItems = portalItems;
  next.portalHistory = addPortalHistoryEntry(next.portalHistory, next.portalPath);
  next.lastPortalScan = {
    path: snapshot.path || next.portalPath,
    parentPath: snapshot.parentPath || "",
    scannedAt: snapshot.scannedAt || new Date().toISOString(),
    total: Number(snapshot.total) || portalItems.length,
    returned: Number(snapshot.returned) || portalItems.length,
    truncated: Boolean(snapshot.truncated)
  };
  next.selectedPortalItemIds = [];
  next.lastPortalPathCopyResult = null;
  next.lastPortalOpenPreview = null;
  next.lastPortalOpenResult = null;
  next.lastPortalOpenReconcileResult = null;
  next.lastPortalOpenDiagnosticResult = null;
  next.lastPortalOpenObservationResult = null;
  next.lastPortalOpenObservationExport = null;

  return record(
    next,
    next.lastPortalScan.truncated
      ? `刷新文件夹门户 ${portalItems.length} 项（已截断）`
      : `刷新文件夹门户 ${portalItems.length} 项`
  );
}

export function buildRenamePreview(state, itemId, proposedName, options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const item = state.items.find((entry) => entry.id === itemId);
  const desktopRoot = normalizePath(options.desktopRoot || state.lastDesktopScan?.path || "");
  const existingPaths = new Set(
    (options.existingPaths || state.items.map((entry) => entry.path))
      .map((entry) => normalizePath(entry).toLowerCase())
      .filter(Boolean)
  );

  const missingAction = {
    id: `rename-${itemId || "missing"}`,
    itemId: itemId || "",
    name: "",
    proposedName: String(proposedName || "").trim(),
    fromPath: "",
    toPath: "",
    status: "blocked",
    reason: "项目不存在"
  };

  if (!item) {
    return createRenamePreviewEnvelope(generatedAt, desktopRoot, missingAction);
  }

  const currentName = String(item.name || "").trim();
  const nextName = String(proposedName ?? currentName).trim();
  const fromPath = normalizePath(item.path || "");
  const parentPath = getParentPath(fromPath);
  const toPath = parentPath && nextName ? joinPath(parentPath, nextName) : "";
  const baseAction = {
    id: `rename-${item.id}`,
    itemId: item.id,
    name: currentName,
    proposedName: nextName,
    kind: item.kind || "file",
    boxId: item.boxId,
    fromPath,
    toPath,
    status: "ready",
    reason: ""
  };

  const blocked = (reason, patch = {}) =>
    createRenamePreviewEnvelope(generatedAt, desktopRoot, {
      ...baseAction,
      ...patch,
      status: "blocked",
      reason
    });

  if (!fromPath || !desktopRoot) return blocked("缺少真实桌面路径");
  if (!isPathInsideRoot(fromPath, desktopRoot)) return blocked("不在当前桌面扫描根目录下");
  if (!parentPath) return blocked("缺少父目录");
  if (!nextName) return blocked("新名称不能为空", { toPath: "" });

  const nameIssue = getRenameFileNameIssue(nextName);
  if (nameIssue) return blocked(nameIssue);

  if (options.draft && currentName.toLowerCase() === nextName.toLowerCase()) {
    return createRenamePreviewEnvelope(generatedAt, desktopRoot, {
      ...baseAction,
      status: "draft",
      reason: "输入新名称后预检"
    });
  }

  if (currentName.toLowerCase() === nextName.toLowerCase()) return blocked("新名称与当前名称相同");

  const sourceKey = fromPath.toLowerCase();
  const targetKey = toPath.toLowerCase();
  if (targetKey !== sourceKey && existingPaths.has(targetKey)) return blocked("同目录已存在同名项目");

  return createRenamePreviewEnvelope(generatedAt, desktopRoot, baseAction);
}

export function buildBatchRenamePreview(state, itemIds = [], options = {}) {
  const generatedAt = options.generatedAt || new Date().toISOString();
  const desktopRoot = normalizePath(options.desktopRoot || state.lastDesktopScan?.path || "");
  const ids = Array.isArray(itemIds) ? itemIds : [itemIds];
  const prefix = String(options.prefix ?? "批量重命名").trim();
  const startIndex = Math.max(1, Number.parseInt(options.startIndex, 10) || 1);
  const digits = Math.max(2, String(startIndex + Math.max(0, ids.length - 1)).length);
  const existingPaths = new Set(
    (options.existingPaths || state.items.map((entry) => entry.path))
      .map((entry) => normalizePath(entry).toLowerCase())
      .filter(Boolean)
  );
  const usedTargetPaths = new Set();

  const actions = ids.map((itemId, index) => {
    const item = state.items.find((entry) => entry.id === itemId);
    if (!item) {
      return {
        id: `rename-${itemId || "missing"}`,
        itemId: itemId || "",
        name: "",
        proposedName: "",
        fromPath: "",
        toPath: "",
        status: "blocked",
        reason: "项目不存在",
        batchIndex: index
      };
    }

    const currentName = String(item.name || "").trim();
    const fromPath = normalizePath(item.path || "");
    const parentPath = getParentPath(fromPath);
    const { extension } = splitFileNameExtension(currentName, item.kind);
    const proposedName = prefix ? `${prefix}-${String(startIndex + index).padStart(digits, "0")}${extension}` : "";
    const toPath = parentPath && proposedName ? joinPath(parentPath, proposedName) : "";
    const baseAction = {
      id: `rename-${item.id}`,
      itemId: item.id,
      name: currentName,
      proposedName,
      kind: item.kind || "file",
      boxId: item.boxId,
      fromPath,
      toPath,
      status: options.draft ? "draft" : "ready",
      reason: options.draft ? "输入批量前缀后预检" : "",
      batchIndex: index
    };
    const blocked = (reason, patch = {}) => ({
      ...baseAction,
      ...patch,
      status: "blocked",
      reason
    });

    if (!fromPath || !desktopRoot) return blocked("缺少真实桌面路径");
    if (!isPathInsideRoot(fromPath, desktopRoot)) return blocked("不在当前桌面扫描根目录下");
    if (!parentPath) return blocked("缺少父目录");
    if (!prefix) return blocked("批量前缀不能为空", { proposedName: "", toPath: "" });

    const nameIssue = getRenameFileNameIssue(proposedName);
    if (nameIssue) return blocked(nameIssue);
    if (currentName.toLowerCase() === proposedName.toLowerCase()) return blocked("新名称与当前名称相同");

    const sourceKey = fromPath.toLowerCase();
    const targetKey = toPath.toLowerCase();
    if (targetKey !== sourceKey && existingPaths.has(targetKey)) return blocked("同目录已存在同名项目");
    if (usedTargetPaths.has(targetKey)) return blocked("预案内目标重名");
    usedTargetPaths.add(targetKey);
    return baseAction;
  });
  const ready = actions.filter((action) => action.status === "ready").length;
  const blocked = actions.filter((action) => action.status === "blocked").length;
  const draft = actions.filter((action) => action.status === "draft").length;

  return {
    version: 1,
    generatedAt,
    mode: "rename-batch-preview-only",
    batch: true,
    desktopRoot,
    strategy: {
      prefix,
      startIndex,
      digits
    },
    summary: {
      total: actions.length,
      ready,
      blocked,
      draft
    },
    actions
  };
}

export function buildArrangePlan(state, options = {}) {
  const desktopRoot = normalizePath(options.desktopRoot || state.lastDesktopScan?.path || state.portalPath || "");
  const targetRoot = normalizePath(options.targetRoot || joinPath(desktopRoot, "ClearDesker整理"));
  const existingPaths = new Set((options.existingPaths || []).map((entry) => normalizePath(entry).toLowerCase()));
  const boxesById = new Map(state.boxes.map((box) => [box.id, box]));
  const generatedAt = options.generatedAt || new Date().toISOString();
  const conflictStrategy = normalizeConflictStrategy(options.conflictStrategy || state.conflictStrategy);
  const usedTargetPaths = new Set();

  const actions = state.items.map((item) => {
    const box = boxesById.get(item.boxId);
    const folderName = ARRANGE_FOLDER_NAMES[item.boxId] || box?.title || item.boxId || "未分类";
    const fromPath = normalizePath(item.path || "");
    const toPath = normalizePath(joinPath(targetRoot, folderName, item.name));
    const baseAction = {
      id: `move-${item.id}`,
      itemId: item.id,
      name: item.name,
      kind: item.kind,
      boxId: item.boxId,
      boxTitle: box?.title || item.boxId,
      fromPath,
      toPath,
      conflictStrategy,
      status: "ready",
      reason: ""
    };

    if (!fromPath) {
      return { ...baseAction, status: "skipped", reason: "没有真实文件路径" };
    }
    if (item.boxId === "inbox") {
      return { ...baseAction, status: "skipped", reason: "仍在收件箱，尚未归类" };
    }
    if (!desktopRoot || !fromPath.toLowerCase().startsWith(desktopRoot.toLowerCase())) {
      return { ...baseAction, status: "skipped", reason: "不在当前桌面扫描根目录下" };
    }
    if (normalizePath(fromPath).toLowerCase() === toPath.toLowerCase()) {
      return { ...baseAction, status: "skipped", reason: "已经在目标位置" };
    }
    const targetKey = toPath.toLowerCase();
    const targetExists = existingPaths.has(targetKey);
    const duplicateInPlan = usedTargetPaths.has(targetKey);

    if (targetExists || duplicateInPlan) {
      if (conflictStrategy === "rename") {
        const renamedPath = createUniqueTargetPath(toPath, usedTargetPaths, existingPaths);
        usedTargetPaths.add(renamedPath.toLowerCase());
        return {
          ...baseAction,
          toPath: renamedPath,
          originalToPath: toPath,
          reason: targetExists ? "同名目标自动重命名" : "预案内同名目标自动重命名"
        };
      }

      if (conflictStrategy === "backup" && targetExists && !duplicateInPlan) {
        usedTargetPaths.add(targetKey);
        return {
          ...baseAction,
          backupPath: createBackupPath(targetRoot, folderName, item.name, generatedAt, existingPaths),
          reason: "执行前备份已有同名目标"
        };
      }

      return {
        ...baseAction,
        status: "conflict",
        reason: duplicateInPlan ? "预案内存在同名目标" : "目标位置已存在同名项目"
      };
    }

    usedTargetPaths.add(targetKey);
    return baseAction;
  });

  const resolvedActions = actions;

  const readyActions = resolvedActions.filter((action) => action.status === "ready");
  const conflictActions = resolvedActions.filter((action) => action.status === "conflict");
  const skippedActions = resolvedActions.filter((action) => action.status === "skipped");

  return {
    version: 1,
    generatedAt,
    mode: "preview-only",
    conflictStrategy,
    desktopRoot,
    targetRoot,
    summary: {
      total: resolvedActions.length,
      ready: readyActions.length,
      conflicts: conflictActions.length,
      skipped: skippedActions.length,
      renamed: readyActions.filter((action) => action.conflictStrategy === "rename" && action.originalToPath).length,
      backups: readyActions.filter((action) => action.conflictStrategy === "backup" && action.backupPath).length
    },
    actions: resolvedActions,
    undoManifest: readyActions.map(createUndoAction),
    snapshot: {
      items: state.items.map((item) => ({
        id: item.id,
        name: item.name,
        boxId: item.boxId,
        path: item.path || ""
      })),
      boxes: state.boxes.map((box) => ({
        id: box.id,
        title: box.title,
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height
      }))
    }
  };
}

export function saveArrangePlan(state, options = {}) {
  const next = cloneState(state);
  const plan = buildArrangePlan(next, options);
  next.lastArrangePlan = plan;

  return record(
    next,
    plan.summary.conflicts
      ? `生成整理预案：${plan.summary.ready} 项可移动，${plan.summary.conflicts} 项冲突`
      : `生成整理预案：${plan.summary.ready} 项可移动`
  );
}

export function clearArrangePlan(state) {
  if (!state.lastArrangePlan) return state;
  const next = cloneState(state);
  next.lastArrangePlan = null;
  return record(next, "清空整理预案");
}

export function setConflictStrategy(state, strategy) {
  const conflictStrategy = normalizeConflictStrategy(strategy);
  if (state.conflictStrategy === conflictStrategy) return state;

  const next = cloneState(state);
  next.conflictStrategy = conflictStrategy;
  next.lastArrangePlan = null;
  return record(next, `更新同名冲突策略：${conflictStrategy}`);
}

export function repairArrangePreflightBlockers(state, options = {}) {
  const mode = options.mode || "skip-blocked";
  const plan = state.lastArrangePlan;
  const preview = state.lastExecutionPreview;
  if (!plan || !Array.isArray(plan.actions) || !preview || !Array.isArray(preview.checks)) return state;

  const blockedChecks = getFilteredPreflightBlockerChecks(preview, options);
  if (!blockedChecks.length) return state;

  if (mode === "rename-conflicts") {
    const conflictChecks = blockedChecks.filter((check) => check.reason === "TARGET_EXISTS" || check.reason === "BACKUP_EXISTS");
    if (!conflictChecks.length) return state;

    const next = cloneState(state);
    if (hasPreflightBlockerFilter(options)) {
      next.lastArrangePlan = rebuildArrangePlanWithRenamedConflictActions(plan, conflictChecks);
    } else {
      const existingPaths = collectPreflightConflictPaths(conflictChecks);
      next.conflictStrategy = "rename";
      next.lastArrangePlan = buildArrangePlan(next, {
        conflictStrategy: "rename",
        desktopRoot: plan.desktopRoot,
        targetRoot: plan.targetRoot,
        existingPaths,
        generatedAt: options.generatedAt
      });
    }
    clearArrangeExecutionState(next);
    return record(
      next,
      hasPreflightBlockerFilter(options)
        ? `修复预检同名阻断 ${conflictChecks.length} 项：自动重命名并重建预案`
        : `修复预检同名阻断：改用自动重命名并重建预案`
    );
  }

  if (mode === "skip-blocked") {
    const blockedByActionId = new Map(blockedChecks.map((check) => [check.actionId, check]));
    const next = cloneState(state);
    next.lastArrangePlan = rebuildArrangePlanWithSkippedActions(plan, blockedByActionId);
    clearArrangeExecutionState(next);
    return record(next, `排除预检阻断项 ${blockedByActionId.size} 项并重建整理预案`);
  }

  return state;
}

export function getVisibleItems(state) {
  const query = state.filter.trim().toLowerCase();
  if (!query) return state.items;
  return state.items.filter((item) => item.name.toLowerCase().includes(query));
}

export function getItemsForBox(state, boxId) {
  return getVisibleItems(state).filter((item) => item.boxId === boxId);
}

export function getCounts(state) {
  const counts = Object.fromEntries(state.boxes.map((box) => [box.id, 0]));
  for (const item of state.items) {
    counts[item.boxId] = (counts[item.boxId] || 0) + 1;
  }
  return counts;
}

export function getDesktopHealth(state) {
  const counts = getCounts(state);
  const inboxCount = counts.inbox || 0;
  const arranged = state.items.length - inboxCount;
  const arrangedRatio = state.items.length ? Math.round((arranged / state.items.length) * 100) : 100;
  const pinnedBoxes = state.boxes.filter((box) => box.pinned).length;

  return {
    totalItems: state.items.length,
    inboxCount,
    arranged,
    arrangedRatio,
    pinnedBoxes,
    selectedCount: state.selectedIds.length
  };
}

function cloneState(state) {
  return {
    ...state,
    boxes: state.boxes.map((box) => ({ ...box })),
    items: state.items.map((item) => ({ ...item })),
    portalItems: state.portalItems.map((item) => ({ ...item })),
    portalSort: normalizePortalSort(state.portalSort),
    portalFavorites: normalizePortalPathEntries(state.portalFavorites, MAX_PORTAL_FAVORITES),
    portalHistory: normalizePortalPathEntries(state.portalHistory, MAX_PORTAL_HISTORY),
    selectedIds: [...state.selectedIds],
    selectedPortalItemIds: [...(state.selectedPortalItemIds || [])],
    auditTrail: [...state.auditTrail],
    customRules: (state.customRules || []).map((rule) => structuredClone(rule)),
    ignoredRuleSuggestionIds: normalizeRuleSuggestionIds(state.ignoredRuleSuggestionIds),
    pinnedRuleSuggestionIds: normalizeRuleSuggestionIds(state.pinnedRuleSuggestionIds),
    ruleSuggestionWeightMode: normalizeRuleSuggestionWeightMode(state.ruleSuggestionWeightMode),
    workspaceSnapshots: (state.workspaceSnapshots || []).map((snapshot) => structuredClone(snapshot)),
    workspaceSnapshotDiagnostics: normalizeWorkspaceSnapshotDiagnostics(state.workspaceSnapshotDiagnostics),
    workspaceSnapshotBoxMappingRules: (state.workspaceSnapshotBoxMappingRules || []).map((rule) => structuredClone(rule)),
    workspaceUndoStack: (state.workspaceUndoStack || []).map((checkpoint) => structuredClone(checkpoint)),
    lastDisplayMigration: state.lastDisplayMigration ? structuredClone(state.lastDisplayMigration) : null,
    workspaceAutomation: normalizeWorkspaceAutomationState(state.workspaceAutomation),
    workspaceHotkeys: normalizeWorkspaceHotkeyBindings(state.workspaceHotkeys),
    screenProfile: state.screenProfile ? structuredClone(state.screenProfile) : null,
    screenProfileAnalysis: state.screenProfileAnalysis ? structuredClone(state.screenProfileAnalysis) : null,
    lastScreenProfileDiagnosticExport: state.lastScreenProfileDiagnosticExport
      ? structuredClone(state.lastScreenProfileDiagnosticExport)
      : null,
    nativeBridgeStatus: state.nativeBridgeStatus ? structuredClone(state.nativeBridgeStatus) : null,
    nativeShellContract: state.nativeShellContract ? structuredClone(state.nativeShellContract) : null,
    nativeResourceBaseline: state.nativeResourceBaseline ? structuredClone(state.nativeResourceBaseline) : null,
    nativeHostSmokeReport: state.nativeHostSmokeReport ? structuredClone(state.nativeHostSmokeReport) : null,
    lastDesktopScan: state.lastDesktopScan ? structuredClone(state.lastDesktopScan) : null,
    lastDesktopProperties: state.lastDesktopProperties ? structuredClone(state.lastDesktopProperties) : null,
    lastDesktopPathCopyResult: state.lastDesktopPathCopyResult ? structuredClone(state.lastDesktopPathCopyResult) : null,
    lastDesktopDeletePreview: state.lastDesktopDeletePreview ? structuredClone(state.lastDesktopDeletePreview) : null,
    lastDesktopDeleteResult: state.lastDesktopDeleteResult ? structuredClone(state.lastDesktopDeleteResult) : null,
    lastDesktopDeleteUndoResult: state.lastDesktopDeleteUndoResult ? structuredClone(state.lastDesktopDeleteUndoResult) : null,
    lastDesktopDeleteReconcileResult: state.lastDesktopDeleteReconcileResult ? structuredClone(state.lastDesktopDeleteReconcileResult) : null,
    lastPortalScan: state.lastPortalScan ? structuredClone(state.lastPortalScan) : null,
    lastPortalPathCopyResult: state.lastPortalPathCopyResult ? structuredClone(state.lastPortalPathCopyResult) : null,
    lastPortalOpenPreview: state.lastPortalOpenPreview ? structuredClone(state.lastPortalOpenPreview) : null,
    lastPortalOpenResult: state.lastPortalOpenResult ? structuredClone(state.lastPortalOpenResult) : null,
    lastPortalOpenReconcileResult: state.lastPortalOpenReconcileResult ? structuredClone(state.lastPortalOpenReconcileResult) : null,
    lastPortalOpenDiagnosticResult: state.lastPortalOpenDiagnosticResult ? structuredClone(state.lastPortalOpenDiagnosticResult) : null,
    lastPortalOpenObservationResult: state.lastPortalOpenObservationResult ? structuredClone(state.lastPortalOpenObservationResult) : null,
    portalOpenObservationStats: normalizePortalOpenObservationStats(state.portalOpenObservationStats),
    portalOpenObservationHistory: normalizePortalOpenObservationHistory(state.portalOpenObservationHistory),
    lastPortalOpenObservationExport: state.lastPortalOpenObservationExport ? structuredClone(state.lastPortalOpenObservationExport) : null,
    portalOpenHistory: Array.isArray(state.portalOpenHistory) ? state.portalOpenHistory.map((entry) => structuredClone(entry)).slice(0, 8) : [],
    lastPortalOpenHistoryExport: state.lastPortalOpenHistoryExport ? structuredClone(state.lastPortalOpenHistoryExport) : null,
    lastRenamePreview: state.lastRenamePreview ? structuredClone(state.lastRenamePreview) : null,
    lastRenameResult: state.lastRenameResult ? structuredClone(state.lastRenameResult) : null,
    lastRenameUndoResult: state.lastRenameUndoResult ? structuredClone(state.lastRenameUndoResult) : null,
    lastRenameReconcileResult: state.lastRenameReconcileResult ? structuredClone(state.lastRenameReconcileResult) : null,
    lastArrangePlan: state.lastArrangePlan ? structuredClone(state.lastArrangePlan) : null
  };
}

function parseRuleTokens(value, options = {}) {
  const raw = Array.isArray(value)
    ? value.map((entry) => String(entry || "").trim()).filter(Boolean)
    : String(value || "")
        .split(/[,，\s]+/)
        .map((entry) => entry.trim())
        .filter(Boolean);
  let matchMode = normalizeRuleMatchMode(options.matchMode);
  const parsedRaw = [];
  const extensions = [];
  const keywords = [];
  const wildcards = [];
  const pathKeywords = [];
  const timeConditions = [];

  for (const rawToken of raw) {
    const modeToken = parseRuleMatchModeToken(rawToken);
    if (modeToken.matchMode) matchMode = modeToken.matchMode;
    const token = modeToken.token;
    if (!token) continue;

    parsedRaw.push(token);
    const normalized = token.toLowerCase();
    const timeCondition = parseTimeCondition(normalized);
    if (timeCondition) {
      timeConditions.push(timeCondition);
      continue;
    }
    if (normalized.startsWith(".") && normalized.length > 1) {
      extensions.push(normalized.slice(1));
      continue;
    }
    if (normalized.startsWith("wildcard:") && normalized.length > 9) {
      wildcards.push(normalized.slice(9));
      continue;
    }
    if (normalized.startsWith("glob:") && normalized.length > 5) {
      wildcards.push(normalized.slice(5));
      continue;
    }
    if (normalized.startsWith("name:") && normalized.length > 5) {
      const namePattern = normalized.slice(5);
      if (hasWildcardSyntax(namePattern)) {
        wildcards.push(namePattern);
      } else {
        keywords.push(namePattern);
      }
      continue;
    }
    if (normalized.startsWith("path:") && normalized.length > 5) {
      pathKeywords.push(normalized.slice(5));
      continue;
    }
    if (normalized.startsWith("from:") && normalized.length > 5) {
      pathKeywords.push(normalized.slice(5));
      continue;
    }
    if (hasWildcardSyntax(normalized)) {
      wildcards.push(normalized);
      continue;
    }
    keywords.push(token.toLowerCase());
  }

  return {
    raw: parsedRaw,
    matchMode,
    extensions: [...new Set(extensions)],
    keywords: [...new Set(keywords)],
    wildcards: [...new Set(wildcards)],
    pathKeywords: [...new Set(pathKeywords)],
    timeConditions: dedupeTimeConditions(timeConditions)
  };
}

function parseRuleMatchModeToken(token) {
  const normalized = String(token || "").trim().toLowerCase();
  if (normalized === "all" || normalized === "and") return { matchMode: "all", token: "" };
  if (normalized === "any" || normalized === "or") return { matchMode: "any", token: "" };
  if (normalized.startsWith("all:")) return { matchMode: "all", token: token.slice(4) };
  if (normalized.startsWith("and:")) return { matchMode: "all", token: token.slice(4) };
  if (normalized.startsWith("any:")) return { matchMode: "any", token: token.slice(4) };
  if (normalized.startsWith("or:")) return { matchMode: "any", token: token.slice(3) };
  return { matchMode: "", token };
}

function normalizeRuleMatchMode(matchMode) {
  return String(matchMode || "").toLowerCase() === "all" ? "all" : "any";
}

function hasRuleTokens(tokens) {
  return Boolean(
    tokens?.extensions?.length ||
      tokens?.keywords?.length ||
      tokens?.wildcards?.length ||
      tokens?.pathKeywords?.length ||
      tokens?.timeConditions?.length
  );
}

function parseTimeCondition(token) {
  if (token.startsWith("modified:") && token.length > 9) {
    return parseTimeValue(token.slice(9), `modified:${token.slice(9)}`);
  }
  if (token.startsWith("mtime:") && token.length > 6) {
    return parseTimeValue(token.slice(6), `modified:${token.slice(6)}`);
  }
  if (token.startsWith("newer:") && token.length > 6) {
    const days = parseDaysValue(token.slice(6));
    return days ? { operator: "newer", days, raw: `newer:${days}d` } : null;
  }
  if (token.startsWith("older:") && token.length > 6) {
    const days = parseDaysValue(token.slice(6));
    return days ? { operator: "older", days, raw: `older:${days}d` } : null;
  }
  return null;
}

function parseTimeValue(value, raw) {
  if (value === "today" || value === "今天") return { operator: "today", raw: "modified:today" };
  if (value === "yesterday" || value === "昨天") return { operator: "yesterday", raw: "modified:yesterday" };
  if (value === "week" || value === "7d" || value === "本周") return { operator: "newer", days: 7, raw: "modified:week" };
  if (value === "month" || value === "30d" || value === "本月") return { operator: "newer", days: 30, raw: "modified:month" };

  const days = parseDaysValue(value);
  return days ? { operator: "newer", days, raw } : null;
}

function parseDaysValue(value) {
  const match = String(value || "").match(/^(\d{1,4})(?:d|day|days|天)?$/);
  if (!match) return null;
  const days = Number(match[1]);
  return Number.isFinite(days) && days > 0 ? days : null;
}

function dedupeTimeConditions(conditions) {
  const seen = new Set();
  const result = [];
  for (const condition of conditions) {
    const key = `${condition.operator}:${condition.days || ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(condition);
  }
  return result;
}

function serializeTimeCondition(condition) {
  if (typeof condition === "string") return condition;
  if (!condition || typeof condition !== "object") return "";
  if (condition.raw) return String(condition.raw);
  if (condition.operator === "today") return "modified:today";
  if (condition.operator === "yesterday") return "modified:yesterday";
  if (condition.operator === "older" && condition.days) return `older:${condition.days}d`;
  if (condition.operator === "newer" && condition.days) return `newer:${condition.days}d`;
  return "";
}

function normalizeCustomRule(rule, knownBoxIds = new Set()) {
  if (!rule || typeof rule !== "object" || !rule.boxId || !knownBoxIds.has(rule.boxId)) return null;
  const tokens = parseRuleTokens([
    ...(rule.extensions || []).map((entry) => `.${entry}`),
    ...(rule.keywords || []),
    ...(rule.wildcards || rule.namePatterns || rule.wildcardPatterns || []).map((entry) => `wildcard:${entry}`),
    ...(rule.pathKeywords || rule.paths || []).map((entry) => `path:${entry}`),
    ...(rule.timeConditions || rule.modifiedConditions || []).map(serializeTimeCondition)
  ], { matchMode: rule.matchMode });
  if (!hasRuleTokens(tokens)) return null;

  return {
    id: String(rule.id || `rule-${rule.boxId}-${tokens.raw.join("-")}`),
    label: String(rule.label || rule.name || tokens.raw.join(", ") || "自定义规则"),
    boxId: rule.boxId,
    matchMode: tokens.matchMode,
    extensions: tokens.extensions,
    keywords: tokens.keywords,
    wildcards: tokens.wildcards,
    pathKeywords: tokens.pathKeywords,
    timeConditions: tokens.timeConditions
  };
}

function getClassificationRuleKey(rule, index) {
  return rule.id || `default-${rule.category || rule.boxId || index}`;
}

function matchesClassificationRule(item, extension, rule) {
  if (!rule || !rule.boxId) return false;
  const extensions = Array.isArray(rule.extensions) ? rule.extensions.map((entry) => String(entry).toLowerCase().replace(/^\./, "")) : [];
  const keywords = Array.isArray(rule.keywords) ? rule.keywords.map((entry) => String(entry).toLowerCase()).filter(Boolean) : [];
  const wildcards = Array.isArray(rule.wildcards)
    ? rule.wildcards.map((entry) => String(entry).toLowerCase()).filter(Boolean)
    : [];
  const pathKeywords = Array.isArray(rule.pathKeywords)
    ? rule.pathKeywords.map((entry) => String(entry).replaceAll("\\", "/").toLowerCase()).filter(Boolean)
    : [];
  const timeConditions = Array.isArray(rule.timeConditions) ? rule.timeConditions : [];
  const name = String(item.name || "").toLowerCase();
  const path = String(item.path || "").replaceAll("\\", "/").toLowerCase();
  const conditionMatches = [];

  if (extensions.length) conditionMatches.push(extensions.includes(extension));
  if (keywords.length) conditionMatches.push(keywords.some((keyword) => name.includes(keyword)));
  if (wildcards.length) conditionMatches.push(wildcards.some((pattern) => matchesWildcardPattern(name, pattern)));
  if (pathKeywords.length) conditionMatches.push(pathKeywords.some((keyword) => path.includes(keyword)));
  if (timeConditions.length) conditionMatches.push(timeConditions.some((condition) => matchesTimeCondition(item, condition)));
  if (!conditionMatches.length) return false;

  return normalizeRuleMatchMode(rule.matchMode) === "all" ? conditionMatches.every(Boolean) : conditionMatches.some(Boolean);
}

function hasWildcardSyntax(value) {
  return /[*?]/.test(String(value || ""));
}

function matchesWildcardPattern(value, pattern) {
  const normalizedValue = String(value || "").toLowerCase();
  const normalizedPattern = String(pattern || "").toLowerCase();
  if (!normalizedPattern) return false;
  const expression = wildcardToRegExp(normalizedPattern);
  return expression.test(normalizedValue);
}

function wildcardToRegExp(pattern) {
  const escaped = String(pattern)
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`, "i");
}

function matchesTimeCondition(item, condition) {
  const modified = getItemModifiedDate(item);
  if (!modified) return false;

  const now = new Date();
  if (condition.operator === "today") return isSameLocalDay(modified, now);
  if (condition.operator === "yesterday") {
    const today = startOfLocalDay(now);
    const yesterday = new Date(today.getTime() - DAY_MS);
    return modified >= yesterday && modified < today;
  }

  const days = Number(condition.days);
  if (!Number.isFinite(days) || days <= 0) return false;
  const threshold = now.getTime() - days * DAY_MS;
  if (condition.operator === "older") return modified.getTime() < threshold;
  return modified.getTime() >= threshold;
}

function getItemModifiedDate(item) {
  const modifiedAt = item?.modifiedAt ? new Date(item.modifiedAt) : null;
  if (modifiedAt && !Number.isNaN(modifiedAt.getTime())) return modifiedAt;

  const label = String(item?.modified || "").trim().toLowerCase();
  if (!label) return null;
  const now = new Date();
  if (label === "今天" || label === "today" || /^\d{1,2}:\d{2}$/.test(label)) return now;
  if (label === "昨天" || label === "yesterday") return new Date(now.getTime() - DAY_MS);

  const monthDay = label.match(/^(\d{1,2})[-/](\d{1,2})$/);
  if (monthDay) {
    const candidate = new Date(now.getFullYear(), Number(monthDay[1]) - 1, Number(monthDay[2]));
    if (!Number.isNaN(candidate.getTime())) return candidate;
  }

  return null;
}

function isSameLocalDay(left, right) {
  return startOfLocalDay(left).getTime() === startOfLocalDay(right).getTime();
}

function startOfLocalDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function snapshotBox(box) {
  return {
    id: box.id,
    title: String(box.title || box.id),
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    collapsed: Boolean(box.collapsed),
    pinned: Boolean(box.pinned),
    viewMode: normalizeBoxViewMode(box.viewMode),
    density: normalizeBoxDensity(box.density)
  };
}

function restoreSnapshotBoxFrame(currentBox, snapshotBoxValue, bounds) {
  return clampBox(
    {
      ...currentBox,
      x: snapshotBoxValue.x,
      y: snapshotBoxValue.y,
      width: snapshotBoxValue.width,
      height: snapshotBoxValue.height,
      collapsed: Boolean(snapshotBoxValue.collapsed),
      pinned: Boolean(snapshotBoxValue.pinned),
      viewMode: normalizeBoxViewMode(snapshotBoxValue.viewMode),
      density: normalizeBoxDensity(snapshotBoxValue.density)
    },
    bounds
  );
}

function snapshotItem(item) {
  return {
    ...item,
    id: String(item.id),
    boxId: item.boxId || "inbox"
  };
}

function snapshotWorkspace(state) {
  return {
    theme: normalizeWorkspaceTheme(state.theme),
    boxAppearance: normalizeWorkspaceBoxAppearance(state.boxAppearance),
    gridSize: normalizeWorkspaceGridSize(state.gridSize),
    displayProfile: normalizeWorkspaceDisplayProfile(state.displayProfile),
    workspaceVisibility: normalizeWorkspaceVisibility(state.workspaceVisibility),
    boxes: (state.boxes || []).map(snapshotBox),
    items: (state.items || []).map(snapshotItem),
    selectedIds: [...(state.selectedIds || [])],
    selectedPortalItemIds: [...(state.selectedPortalItemIds || [])],
    filter: state.filter || "",
    portalPath: state.portalPath || "",
    portalItems: (state.portalItems || []).map(snapshotItem),
    portalSort: normalizePortalSort(state.portalSort),
    portalFavorites: normalizePortalPathEntries(state.portalFavorites, MAX_PORTAL_FAVORITES),
    portalHistory: normalizePortalPathEntries(state.portalHistory, MAX_PORTAL_HISTORY),
    lastDisplayMigration: normalizeWorkspaceDisplayMigration(state.lastDisplayMigration),
    workspaceSnapshotBoxMappingRules: normalizeWorkspaceSnapshotBoxMappingRules(
      state.workspaceSnapshotBoxMappingRules,
      new Set((state.boxes || []).map((box) => box.id))
    )
  };
}

function restoreWorkspace(state, workspace) {
  state.theme = normalizeWorkspaceTheme(workspace.theme);
  state.boxAppearance = normalizeWorkspaceBoxAppearance(workspace.boxAppearance);
  state.gridSize = normalizeWorkspaceGridSize(workspace.gridSize);
  state.displayProfile = normalizeWorkspaceDisplayProfile(workspace.displayProfile);
  state.workspaceVisibility = normalizeWorkspaceVisibility(workspace.workspaceVisibility);
  const bounds = getWorkspaceDisplayBounds(state.displayProfile);
  state.boxes = (workspace.boxes || []).map((box) => clampBox({ ...box }, bounds));
  state.items = (workspace.items || []).map(snapshotItem);
  state.portalSort = normalizePortalSort(workspace.portalSort);
  state.portalItems = sortPortalItems((workspace.portalItems || []).map(snapshotItem), state.portalSort);
  state.portalPath = workspace.portalPath || state.portalPath;
  state.portalFavorites = normalizePortalPathEntries(workspace.portalFavorites, MAX_PORTAL_FAVORITES);
  state.portalHistory = normalizePortalPathEntries(workspace.portalHistory, MAX_PORTAL_HISTORY);
  state.lastDisplayMigration = normalizeWorkspaceDisplayMigration(workspace.lastDisplayMigration);
  state.workspaceSnapshotBoxMappingRules = normalizeWorkspaceSnapshotBoxMappingRules(
    workspace.workspaceSnapshotBoxMappingRules,
    new Set(state.boxes.map((box) => box.id))
  );
  state.filter = workspace.filter || "";
  state.selectedIds = (workspace.selectedIds || []).filter((id) => state.items.some((item) => item.id === id));
  state.selectedPortalItemIds = (workspace.selectedPortalItemIds || []).filter((id) =>
    state.portalItems.some((item) => item.id === id)
  );
}

function workspaceDigest(state) {
  return JSON.stringify(snapshotWorkspace(state));
}

function normalizeWorkspaceSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || !snapshot.id) return null;
  const boxes = Array.isArray(snapshot.boxes) ? snapshot.boxes.filter((box) => box && box.id).map(snapshotBox) : [];
  const items = Array.isArray(snapshot.items)
    ? snapshot.items
        .filter((item) => item && item.id && item.boxId)
        .map((item) => ({
          id: item.id,
          name: item.name || item.id,
          boxId: item.boxId
        }))
    : [];

  return {
    id: String(snapshot.id),
    name: String(snapshot.name || "布局快照"),
    createdAt: snapshot.createdAt || new Date().toISOString(),
    theme: normalizeWorkspaceTheme(snapshot.theme),
    boxAppearance: normalizeWorkspaceBoxAppearance(snapshot.boxAppearance),
    gridSize: normalizeWorkspaceGridSize(snapshot.gridSize),
    displayProfile: normalizeWorkspaceDisplayProfile(snapshot.displayProfile),
    screenProfile: normalizeWorkspaceScreenProfile(snapshot.screenProfile),
    summary: {
      boxes: Number(snapshot.summary?.boxes) || boxes.length,
      items: Number(snapshot.summary?.items) || items.length
    },
    boxes,
    items
  };
}

function normalizeWorkspaceUndoCheckpoint(checkpoint) {
  if (!checkpoint || typeof checkpoint !== "object") return null;
  const workspace = checkpoint.workspace && typeof checkpoint.workspace === "object" ? checkpoint.workspace : null;
  if (!workspace) return null;

  return {
    id: String(checkpoint.id || `undo-${Date.now()}`),
    label: String(checkpoint.label || "工作区操作"),
    createdAt: checkpoint.createdAt || new Date().toISOString(),
    workspace: snapshotWorkspace({
      theme: workspace.theme,
      boxAppearance: workspace.boxAppearance,
      gridSize: workspace.gridSize,
      displayProfile: workspace.displayProfile,
      boxes: Array.isArray(workspace.boxes) ? workspace.boxes : [],
      items: Array.isArray(workspace.items) ? workspace.items : [],
      selectedIds: Array.isArray(workspace.selectedIds) ? workspace.selectedIds : [],
      selectedPortalItemIds: Array.isArray(workspace.selectedPortalItemIds) ? workspace.selectedPortalItemIds : [],
      filter: typeof workspace.filter === "string" ? workspace.filter : "",
      portalPath: typeof workspace.portalPath === "string" ? workspace.portalPath : "",
      portalItems: Array.isArray(workspace.portalItems) ? workspace.portalItems : [],
      portalSort: normalizePortalSort(workspace.portalSort),
      portalFavorites: Array.isArray(workspace.portalFavorites) ? workspace.portalFavorites : [],
      portalHistory: Array.isArray(workspace.portalHistory) ? workspace.portalHistory : [],
      lastDisplayMigration: normalizeWorkspaceDisplayMigration(workspace.lastDisplayMigration),
      workspaceSnapshotBoxMappingRules: Array.isArray(workspace.workspaceSnapshotBoxMappingRules)
        ? workspace.workspaceSnapshotBoxMappingRules
        : []
    })
  };
}

function readCustomRulesPayload(payload) {
  let value = payload;
  if (typeof payload === "string") {
    try {
      value = JSON.parse(payload);
    } catch {
      return [];
    }
  }

  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];
  if (value.type === "cleardesker.customRules" && Array.isArray(value.rules)) return value.rules;
  if (Array.isArray(value.rules)) return value.rules;
  if (value.rule && typeof value.rule === "object") return [value.rule];
  return [];
}

function readWorkspaceSnapshotPayload(payload) {
  let value = payload;
  if (typeof payload === "string") {
    try {
      value = JSON.parse(payload);
    } catch {
      return null;
    }
  }

  if (!value || typeof value !== "object") return null;
  if (value.type === "cleardesker.workspaceSnapshot" && value.snapshot) return value.snapshot;
  return value;
}

function readWorkspaceSnapshotBoxMappingRulesPayload(payload) {
  let value = payload;
  if (typeof payload === "string") {
    try {
      value = JSON.parse(payload);
    } catch {
      return [];
    }
  }

  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];
  if (value.type === "cleardesker.workspaceSnapshotBoxMappingRules" && Array.isArray(value.rules)) return value.rules;
  if (Array.isArray(value.rules)) return value.rules;
  if (value.rule && typeof value.rule === "object") return [value.rule];
  return [];
}

function getImportedRuleId(state, pendingRules, prefix, preferredId) {
  const existing = new Set([
    ...(state.customRules || []).map((rule) => rule.id),
    ...(pendingRules || []).map((rule) => rule.id)
  ]);
  const rawBase = prefix ? `${prefix}-${preferredId || Date.now()}` : preferredId || `rule-import-${Date.now()}`;
  const base = String(rawBase).replace(/[^0-9A-Za-z_-]/g, "") || `rule-import-${Date.now()}`;
  if (!existing.has(base)) return base;

  let index = 1;
  while (existing.has(`${base}-${index}`)) index += 1;
  return `${base}-${index}`;
}

function getImportedSnapshotId(state, preferredId) {
  const existing = new Set((state.workspaceSnapshots || []).map((snapshot) => snapshot.id));
  const base = String(preferredId || `snapshot-import-${Date.now()}`).replace(/[^0-9A-Za-z_-]/g, "") || `snapshot-import-${Date.now()}`;
  if (!existing.has(base)) return base;

  let index = 1;
  while (existing.has(`${base}-${index}`)) index += 1;
  return `${base}-${index}`;
}

function getImportedSnapshotName(state, preferredName) {
  const base = String(preferredName || "导入快照").trim() || "导入快照";
  const existing = new Set((state.workspaceSnapshots || []).map((snapshot) => normalizeSnapshotName(snapshot.name)));
  if (!existing.has(normalizeSnapshotName(base))) return base;

  let index = 2;
  let nextName = `${base}（导入 ${index}）`;
  while (existing.has(normalizeSnapshotName(nextName))) {
    index += 1;
    nextName = `${base}（导入 ${index}）`;
  }
  return nextName;
}

function normalizeSnapshotName(name) {
  return String(name || "").trim().toLowerCase();
}

function buildSnapshotImportIssue(severity, code, message, detail) {
  return {
    severity,
    code,
    message,
    detail
  };
}

function normalizePortalPathEntry(entry) {
  const rawPath = typeof entry === "string" ? entry : entry?.path;
  const path = String(rawPath || "").trim();
  if (!path) return null;

  const label = typeof entry === "object" ? String(entry.label || "").trim() : "";
  return {
    label: label || getPortalPathLabel(path) || path,
    path
  };
}

function normalizePortalPathEntries(entries, limit) {
  if (!Array.isArray(entries)) return [];
  const seen = new Set();
  const normalized = [];

  for (const entry of entries) {
    const normalizedEntry = normalizePortalPathEntry(entry);
    if (!normalizedEntry) continue;
    const key = portalPathKey(normalizedEntry.path);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    normalized.push(normalizedEntry);
    if (normalized.length >= limit) break;
  }

  return normalized;
}

function normalizePortalOpenObservationStats(stats = {}) {
  return {
    observed: Math.max(0, Math.trunc(Number(stats.observed) || 0)),
    noResponse: Math.max(0, Math.trunc(Number(stats.noResponse) || 0)),
    falsePositiveCorrections: Math.max(0, Math.trunc(Number(stats.falsePositiveCorrections) || 0))
  };
}

export function addPortalOpenObservationHistoryEntry(state, observation = {}) {
  const entry = buildPortalOpenObservationHistoryEntry(observation);
  if (!entry) return state;

  const entries = normalizePortalOpenObservationHistory(state?.portalOpenObservationHistory);
  const nextEntries = [entry, ...entries.filter((item) => item.key !== entry.key)].slice(0, MAX_PORTAL_OBSERVATION_HISTORY);
  return {
    ...state,
    portalOpenObservationHistory: nextEntries
  };
}

export function buildPortalOpenObservationHistoryEntry(observation = {}) {
  if (!observation || typeof observation !== "object") return null;
  const status = normalizeObservationStatus(observation.status);
  const observedAt = String(observation.observedAt || observation.executedAt || new Date().toISOString());
  const executedAt = String(observation.executedAt || observedAt);
  const source = String(observation.source || "");
  const summary = observation.summary && typeof observation.summary === "object" ? observation.summary : {};
  const total = Math.max(0, Math.trunc(Number(summary.total) || Number(observation.count) || 0));
  const detected = Math.max(0, Math.trunc(Number(summary.detected) || 0));
  const detectedRatio = Number.isFinite(Number(summary.detectedRatio))
    ? clamp(Number(summary.detectedRatio), 0, 1)
    : total
      ? clamp(detected / total, 0, 1)
      : null;
  const minDetectedRatio = Number(summary.threshold?.minDetectedRatio ?? observation.strategy?.minDetectedRatio);
  const commands = Array.isArray(observation.commands)
    ? observation.commands
        .map((command) => String(command?.command || command || "").trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];
  const samples = Array.isArray(observation.samples)
    ? observation.samples.map((sample) => String(sample || "").trim()).filter(Boolean).slice(0, 3)
    : [];
  const correctionType = observation.correction?.type ? String(observation.correction.type) : "";
  const automaticStatus = getObservationAutomaticStatus(observation, status);
  const key = getPortalOpenObservationHistoryKey({
    source,
    executedAt,
    count: Number(observation.count) || total || 1,
    commands,
    samples
  });

  return {
    key,
    source,
    status,
    automaticStatus,
    observedAt,
    executedAt,
    responseMs: Number.isFinite(Number(observation.responseMs)) ? Math.max(0, Math.round(Number(observation.responseMs))) : null,
    count: Math.max(1, Math.trunc(Number(observation.count) || total || 1)),
    total,
    detected,
    notDetected: Math.max(0, Math.trunc(Number(summary.notDetected) || 0)),
    unsupported: Math.max(0, Math.trunc(Number(summary.unsupported) || 0)),
    falsePositiveRisk: Math.max(0, Math.trunc(Number(summary.falsePositiveRisk) || 0)),
    detectedRatio,
    minDetectedRatio: Number.isFinite(minDetectedRatio) ? clamp(minDetectedRatio, 0, 1) : null,
    correctionType,
    commands,
    samples
  };
}

export function getPortalOpenObservationTrend(history = []) {
  const entries = normalizePortalOpenObservationHistory(history);
  const total = entries.length;
  const positiveStatuses = new Set(["observed", "auto-detected", "partial-detected"]);
  const negativeStatuses = new Set(["no-response", "not-detected", "unsupported"]);
  const detectedRatioEntries = entries.filter((entry) => entry.detectedRatio != null);
  const observed = entries.filter((entry) => entry.status === "observed").length;
  const autoDetected = entries.filter((entry) => entry.status === "auto-detected" || entry.status === "partial-detected").length;
  const noResponse = entries.filter((entry) => entry.status === "no-response").length;
  const notDetected = entries.filter((entry) => entry.status === "not-detected" || entry.status === "unsupported").length;
  const falsePositiveCorrections = entries.filter((entry) => entry.correctionType === "false-positive").length;
  const automaticSignals = entries.filter(
    (entry) => entry.automaticStatus === "auto-detected" || entry.automaticStatus === "partial-detected"
  ).length;
  const consecutiveAnomalies = countLeading(entries, (entry) => negativeStatuses.has(entry.status));
  const successCount = entries.filter((entry) => positiveStatuses.has(entry.status)).length;
  const averageDetectedRatio = detectedRatioEntries.length
    ? detectedRatioEntries.reduce((totalRatio, entry) => totalRatio + entry.detectedRatio, 0) / detectedRatioEntries.length
    : null;

  return {
    total,
    observed,
    autoDetected,
    noResponse,
    notDetected,
    falsePositiveCorrections,
    automaticSignals,
    consecutiveAnomalies,
    successRate: total ? successCount / total : null,
    averageDetectedRatio,
    latest: entries[0] || null,
    recent: entries.slice(0, 5)
  };
}

export function getPortalOpenObservationAlerts(history = [], stats = {}) {
  const trend = getPortalOpenObservationTrend(history);
  const normalizedStats = normalizePortalOpenObservationStats(stats);
  const falsePositiveCorrections = Math.max(
    trend.falsePositiveCorrections,
    normalizedStats.falsePositiveCorrections
  );
  const falsePositiveRate = trend.automaticSignals ? falsePositiveCorrections / trend.automaticSignals : 0;
  const alerts = [];

  if (trend.latest?.correctionType === "false-positive") {
    alerts.push({
      severity: "warning",
      title: "刚修正自动探测误报",
      message: "本次系统进程信号与屏幕反馈不一致，建议运行系统打开诊断并抽查同类命令。"
    });
  }

  if (trend.consecutiveAnomalies >= 2) {
    alerts.push({
      severity: "warning",
      title: `连续 ${trend.consecutiveAnomalies} 次响应异常`,
      message: "最近定位没有稳定看到窗口响应，优先检查资源管理器、默认应用或系统权限。"
    });
  }

  if (trend.total >= 3 && trend.averageDetectedRatio != null && trend.averageDetectedRatio < 0.5) {
    alerts.push({
      severity: "info",
      title: "近期自动命中率偏低",
      message: "自动观测经常低于阈值，可结合定位路径核对和系统打开诊断确认环境状态。"
    });
  }

  if (falsePositiveCorrections >= 2 && falsePositiveRate >= 0.5) {
    alerts.push({
      severity: "warning",
      title: "误报修正偏高",
      message: "进程级信号可能被既有窗口或常驻进程干扰，后续定位应以人工确认和诊断结果为准。"
    });
  }

  return alerts.slice(0, 3);
}

export function getPortalOpenObservationCommandStats(history = []) {
  const entries = normalizePortalOpenObservationHistory(history);
  const groups = new Map();
  const positiveStatuses = new Set(["observed", "auto-detected", "partial-detected"]);

  for (const entry of entries) {
    const commands = entry.commands.length ? entry.commands : ["系统打开命令"];
    for (const command of commands) {
      if (!groups.has(command)) {
        groups.set(command, {
          command,
          total: 0,
          observed: 0,
          autoDetected: 0,
          noResponse: 0,
          notDetected: 0,
          falsePositiveCorrections: 0,
          falsePositiveRisk: 0,
          detectedRatioTotal: 0,
          detectedRatioCount: 0,
          latestAt: "",
          latestStatus: ""
        });
      }
      const group = groups.get(command);
      group.total += 1;
      if (entry.status === "observed") group.observed += 1;
      if (entry.status === "auto-detected" || entry.status === "partial-detected") group.autoDetected += 1;
      if (entry.status === "no-response") group.noResponse += 1;
      if (entry.status === "not-detected" || entry.status === "unsupported") group.notDetected += 1;
      if (entry.correctionType === "false-positive") group.falsePositiveCorrections += 1;
      group.falsePositiveRisk += entry.falsePositiveRisk;
      if (entry.detectedRatio != null) {
        group.detectedRatioTotal += entry.detectedRatio;
        group.detectedRatioCount += 1;
      }
      if (!group.latestAt || new Date(entry.observedAt).getTime() >= new Date(group.latestAt).getTime()) {
        group.latestAt = entry.observedAt;
        group.latestStatus = entry.status;
      }
    }
  }

  return [...groups.values()]
    .map((group) => {
      const successCount = group.observed + group.autoDetected;
      const averageDetectedRatio = group.detectedRatioCount
        ? group.detectedRatioTotal / group.detectedRatioCount
        : null;
      const advice = getPortalOpenObservationCommandAdvice({
        ...group,
        averageDetectedRatio,
        responseRate: group.total ? successCount / group.total : null
      });
      return {
        command: group.command,
        total: group.total,
        observed: group.observed,
        autoDetected: group.autoDetected,
        noResponse: group.noResponse,
        notDetected: group.notDetected,
        falsePositiveCorrections: group.falsePositiveCorrections,
        falsePositiveRisk: group.falsePositiveRisk,
        responseRate: group.total ? successCount / group.total : null,
        averageDetectedRatio,
        latestAt: group.latestAt,
        latestStatus: group.latestStatus,
        hasAnomaly: group.noResponse + group.notDetected + group.falsePositiveCorrections > 0,
        stable: positiveStatuses.has(group.latestStatus) && group.falsePositiveCorrections === 0,
        suggestedMinDetectedRatio: advice.suggestedMinDetectedRatio,
        thresholdAdvice: advice.thresholdAdvice,
        diagnosticRecommended: advice.diagnosticRecommended,
        diagnosticReason: advice.diagnosticReason,
        adviceSeverity: advice.severity
      };
    })
    .sort(
      (a, b) =>
        b.falsePositiveCorrections - a.falsePositiveCorrections ||
        b.noResponse + b.notDetected - (a.noResponse + a.notDetected) ||
        b.total - a.total ||
        a.command.localeCompare(b.command)
    );
}

function getPortalOpenObservationCommandAdvice(group = {}) {
  const anomalyCount = Number(group.noResponse || 0) + Number(group.notDetected || 0);
  const falsePositiveCorrections = Number(group.falsePositiveCorrections) || 0;
  const averageDetectedRatio = group.averageDetectedRatio;
  const responseRate = group.responseRate;
  const falsePositiveRisk = Number(group.falsePositiveRisk) || 0;

  if (falsePositiveCorrections > 0) {
    return {
      suggestedMinDetectedRatio: 1,
      thresholdAdvice: "误报修正已出现，批量定位建议提高到 100% 命中后再视为自动响应。",
      diagnosticRecommended: true,
      diagnosticReason: "进程信号与人工反馈不一致，建议运行系统打开诊断并复核默认应用。",
      severity: "warning"
    };
  }

  if (anomalyCount >= 2 || (responseRate != null && responseRate < 0.5)) {
    return {
      suggestedMinDetectedRatio: 0.75,
      thresholdAdvice: "近期响应异常偏多，建议至少 75% 命中后再放行自动响应判断。",
      diagnosticRecommended: true,
      diagnosticReason: "连续未响应或未探测到较多，建议检查系统打开命令、资源管理器和权限。",
      severity: "warning"
    };
  }

  if (averageDetectedRatio != null && averageDetectedRatio < 0.5) {
    return {
      suggestedMinDetectedRatio: 0.75,
      thresholdAdvice: "自动命中率偏低，建议提高到 75% 并先确认系统打开环境。",
      diagnosticRecommended: true,
      diagnosticReason: "命中率长期低于默认阈值，建议运行系统打开诊断。",
      severity: "info"
    };
  }

  if (falsePositiveRisk > 0) {
    return {
      suggestedMinDetectedRatio: 0.75,
      thresholdAdvice: "存在进程级误报风险，批量定位建议采用 75% 谨慎阈值。",
      diagnosticRecommended: false,
      diagnosticReason: "",
      severity: "info"
    };
  }

  return {
    suggestedMinDetectedRatio: 0.5,
    thresholdAdvice: "近期命令表现稳定，可保持 50% 默认批量阈值。",
    diagnosticRecommended: false,
    diagnosticReason: "",
    severity: "ok"
  };
}

export function buildPortalOpenObservationExport(history = [], stats = {}, options = {}) {
  const entries = normalizePortalOpenObservationHistory(history);
  return {
    type: "cleardesker.portalOpenObservation",
    version: 1,
    exportedAt: options.exportedAt || new Date().toISOString(),
    source: options.source || "",
    excludeSource: options.excludeSource || "",
    count: entries.length,
    stats: normalizePortalOpenObservationStats(stats),
    trend: getPortalOpenObservationTrend(entries),
    alerts: getPortalOpenObservationAlerts(entries, stats),
    commands: getPortalOpenObservationCommandStats(entries),
    entries
  };
}

function normalizePortalOpenObservationHistory(entries, limit = MAX_PORTAL_OBSERVATION_HISTORY) {
  if (!Array.isArray(entries)) return [];
  const seen = new Set();
  const normalized = [];

  for (const entry of entries) {
    const normalizedEntry = normalizePortalOpenObservationHistoryEntry(entry);
    if (!normalizedEntry || seen.has(normalizedEntry.key)) continue;
    seen.add(normalizedEntry.key);
    normalized.push(normalizedEntry);
    if (normalized.length >= limit) break;
  }

  return normalized;
}

function normalizePortalOpenObservationHistoryEntry(entry = {}) {
  if (!entry || typeof entry !== "object") return null;
  const status = normalizeObservationStatus(entry.status);
  const observedAt = String(entry.observedAt || entry.executedAt || "").trim();
  const executedAt = String(entry.executedAt || observedAt || "").trim();
  if (!executedAt && !observedAt) return null;
  const source = String(entry.source || "");
  const commands = Array.isArray(entry.commands)
    ? entry.commands.map((command) => String(command || "").trim()).filter(Boolean).slice(0, 3)
    : [];
  const samples = Array.isArray(entry.samples)
    ? entry.samples.map((sample) => String(sample || "").trim()).filter(Boolean).slice(0, 3)
    : [];
  const count = Math.max(1, Math.trunc(Number(entry.count) || 1));
  const key =
    String(entry.key || "").trim() ||
    getPortalOpenObservationHistoryKey({
      source,
      executedAt,
      count,
      commands,
      samples
    });
  const detectedRatio = Number.isFinite(Number(entry.detectedRatio)) ? clamp(Number(entry.detectedRatio), 0, 1) : null;
  const minDetectedRatio = Number.isFinite(Number(entry.minDetectedRatio)) ? clamp(Number(entry.minDetectedRatio), 0, 1) : null;

  return {
    key,
    source,
    status,
    automaticStatus: normalizeObservationStatus(entry.automaticStatus || ""),
    observedAt: observedAt || executedAt,
    executedAt: executedAt || observedAt,
    responseMs: Number.isFinite(Number(entry.responseMs)) ? Math.max(0, Math.round(Number(entry.responseMs))) : null,
    count,
    total: Math.max(0, Math.trunc(Number(entry.total) || 0)),
    detected: Math.max(0, Math.trunc(Number(entry.detected) || 0)),
    notDetected: Math.max(0, Math.trunc(Number(entry.notDetected) || 0)),
    unsupported: Math.max(0, Math.trunc(Number(entry.unsupported) || 0)),
    falsePositiveRisk: Math.max(0, Math.trunc(Number(entry.falsePositiveRisk) || 0)),
    detectedRatio,
    minDetectedRatio,
    correctionType: String(entry.correctionType || ""),
    commands,
    samples
  };
}

function getObservationAutomaticStatus(observation, status) {
  const previousStatus = normalizeObservationStatus(observation.previousStatus || "");
  const automaticStatuses = new Set(["auto-detected", "partial-detected", "not-detected", "unsupported"]);
  if (automaticStatuses.has(previousStatus)) return previousStatus;
  if (automaticStatuses.has(status)) return status;
  return "";
}

function getPortalOpenObservationHistoryKey(entry = {}) {
  return [
    entry.source || "",
    entry.executedAt || "",
    entry.count || 1,
    ...(entry.commands || []),
    ...(entry.samples || [])
  ].join("\u0000");
}

function normalizeObservationStatus(status) {
  const value = String(status || "").trim();
  const knownStatuses = new Set([
    "pending",
    "observed",
    "no-response",
    "auto-detected",
    "partial-detected",
    "not-detected",
    "unsupported"
  ]);
  return knownStatuses.has(value) ? value : value || "pending";
}

function countLeading(entries, predicate) {
  let count = 0;
  for (const entry of entries) {
    if (!predicate(entry)) break;
    count += 1;
  }
  return count;
}

function addPortalHistoryEntry(entries, path) {
  const entry = normalizePortalPathEntry(path);
  const existing = normalizePortalPathEntries(entries, MAX_PORTAL_HISTORY);
  if (!entry) return existing;

  const targetKey = portalPathKey(entry.path);
  return [entry, ...existing.filter((item) => portalPathKey(item.path) !== targetKey)].slice(0, MAX_PORTAL_HISTORY);
}

function portalPathKey(path) {
  return normalizePath(path).toLowerCase();
}

function normalizeImportedDesktopItem(item, autoClassify, rules = DEFAULT_RULES) {
  const normalized = {
    id: item.id || `desktop-${String(item.path || item.name || "").toLowerCase()}`,
    name: item.name || "Untitled",
    kind: item.kind || "file",
    size: item.size || "",
    modified: item.modified || "",
    modifiedAt: item.modifiedAt || "",
    path: item.path || "",
    source: "desktop"
  };

  return {
    ...normalized,
    boxId: autoClassify ? classifyItem(normalized, rules) : "inbox"
  };
}

function normalizePortalItem(item) {
  if (!item || typeof item !== "object") return null;
  const name = String(item.name || "").trim();
  if (!name) return null;
  const sizeBytes = Number(item.sizeBytes);

  return {
    id: String(item.id || `portal-${String(item.path || name).toLowerCase()}`),
    name,
    kind: item.kind || "file",
    sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : null,
    size: item.size || "",
    modified: item.modified || "",
    modifiedAt: item.modifiedAt || "",
    path: item.path || ""
  };
}

function comparePortalItems(left, right, key) {
  if (key === "kind") {
    const leftRank = getPortalKindRank(left.kind);
    const rightRank = getPortalKindRank(right.kind);
    if (leftRank !== rightRank) return leftRank - rightRank;
    return comparePortalText(left.kind, right.kind);
  }

  if (key === "modified") return getPortalModifiedTime(left) - getPortalModifiedTime(right);
  if (key === "size") return getPortalSizeBytes(left) - getPortalSizeBytes(right);
  return comparePortalText(left.name, right.name);
}

function getPortalKindRank(kind) {
  if (kind === "folder") return 0;
  if (kind === "shortcut") return 1;
  return 2;
}

function getPortalModifiedTime(item) {
  const timestamp = Date.parse(item?.modifiedAt || item?.modified || "");
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getPortalSizeBytes(item) {
  const explicit = Number(item?.sizeBytes);
  if (Number.isFinite(explicit)) return explicit;

  const match = String(item?.size || "").trim().match(/^([\d,.]+)\s*(B|KB|MB|GB|TB|bytes?)?$/i);
  if (!match) return 0;

  const value = Number(match[1].replaceAll(",", ""));
  if (!Number.isFinite(value)) return 0;

  const units = {
    b: 1,
    byte: 1,
    bytes: 1,
    kb: 1024,
    mb: 1024 ** 2,
    gb: 1024 ** 3,
    tb: 1024 ** 4
  };
  return value * (units[String(match[2] || "b").toLowerCase()] || 1);
}

function comparePortalText(left = "", right = "") {
  return String(left).localeCompare(String(right), "zh-CN", { numeric: true, sensitivity: "base" });
}

function getDesktopItemKey(item) {
  const path = normalizePath(item?.path || "");
  if (path) return `path:${path.toLowerCase()}`;
  return item?.id ? `id:${String(item.id).toLowerCase()}` : "";
}

function isDesktopBackedItem(item) {
  return item?.source === "desktop" || Boolean(item?.path);
}

function buildScopedRefreshDiff(previousItems, refreshedItems) {
  const previousByKey = new Map(previousItems.map((item) => [getDesktopItemKey(item), item]).filter(([key]) => key));
  const refreshedByKey = new Map(refreshedItems.map((item) => [getDesktopItemKey(item), item]).filter(([key]) => key));
  const addedItems = [];
  const removedItems = [];
  const updatedItems = [];
  let unchanged = 0;

  for (const [key, item] of refreshedByKey) {
    const previous = previousByKey.get(key);
    if (!previous) {
      addedItems.push(item);
      continue;
    }
    if (getRefreshComparableSignature(previous) !== getRefreshComparableSignature(item)) {
      updatedItems.push(item);
    } else {
      unchanged += 1;
    }
  }

  for (const [key, item] of previousByKey) {
    if (!refreshedByKey.has(key)) removedItems.push(item);
  }

  return {
    before: previousItems.length,
    after: refreshedItems.length,
    added: addedItems.length,
    removed: removedItems.length,
    updated: updatedItems.length,
    unchanged,
    addedNames: addedItems.map((item) => item.name).slice(0, 4),
    removedNames: removedItems.map((item) => item.name).slice(0, 4),
    updatedNames: updatedItems.map((item) => item.name).slice(0, 4)
  };
}

function getRefreshComparableSignature(item) {
  return [item?.name || "", item?.kind || "", item?.size || "", item?.modified || "", item?.modifiedAt || ""].join("\u0000");
}

function record(state, message) {
  const at = new Date().toISOString();
  return {
    ...state,
    updatedAt: at,
    auditTrail: [{ at, message }, ...state.auditTrail].slice(0, 8)
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function buildSnapAnchors(activeBoxId, boxes, bounds, axis) {
  const size = axis === "x" ? "width" : "height";
  const position = axis === "x" ? "x" : "y";
  const limit = Number(bounds[size]) || DESKTOP_BOUNDS[size];
  const anchors = [0, limit / 2, limit];

  for (const box of boxes || []) {
    if (!box || box.id === activeBoxId) continue;
    const start = Number(box[position]) || 0;
    const length = Number(box[size]) || 0;
    anchors.push(start, start + length / 2, start + length);
  }

  return [...new Set(anchors.map((value) => Math.round(value)))];
}

function findSnapOffset(edges, anchors, threshold) {
  let best = null;

  for (const edge of edges) {
    for (const anchor of anchors) {
      const offset = anchor - edge.value;
      const distance = Math.abs(offset);
      if (distance > threshold) continue;
      if (!best || distance < best.distance) {
        best = { offset, distance, anchor };
      }
    }
  }

  return best;
}

function getBoxesInVisualOrder(boxes = []) {
  return [...boxes].sort((a, b) => {
    const topDelta = (Number(a.y) || 0) - (Number(b.y) || 0);
    if (Math.abs(topDelta) > 12) return topDelta;
    return (Number(a.x) || 0) - (Number(b.x) || 0);
  });
}

function formatSnapshotDiffSummary(changedBoxes, movedItems, missingItems, changedWorkspaceSettings = 0) {
  const parts = [];
  if (changedWorkspaceSettings) parts.push("工作区设置");
  if (changedBoxes) parts.push(`${changedBoxes} 个盒子布局`);
  if (movedItems) parts.push(`${movedItems} 个项目分盒`);
  if (missingItems) parts.push(`${missingItems} 个项目已不存在`);
  return parts.length ? `恢复将调整 ${parts.join("、")}` : "与当前工作区一致";
}

function normalizeRect(rect = {}) {
  const left = Number(rect.left ?? rect.x) || 0;
  const top = Number(rect.top ?? rect.y) || 0;
  const right = Number(rect.right ?? left + (Number(rect.width) || 0)) || 0;
  const bottom = Number(rect.bottom ?? top + (Number(rect.height) || 0)) || 0;

  return {
    left: Math.min(left, right),
    top: Math.min(top, bottom),
    right: Math.max(left, right),
    bottom: Math.max(top, bottom)
  };
}

function rectsIntersect(a, b) {
  return a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
}

function createUndoAction(action) {
  const undoAction = {
    itemId: action.itemId,
    name: action.name,
    fromPath: action.toPath,
    toPath: action.fromPath
  };

  if (action.conflictStrategy === "backup" && action.backupPath) {
    undoAction.conflictStrategy = "backup";
    undoAction.backupPath = action.backupPath;
    undoAction.originalTargetPath = action.toPath;
  }

  return undoAction;
}

function collectPreflightConflictPaths(checks) {
  const paths = [];
  for (const check of checks) {
    if (check.originalTargetPath) paths.push(check.originalTargetPath);
    if (check.toPath) paths.push(check.toPath);
  }
  return [...new Set(paths.map((entry) => normalizePath(entry)).filter(Boolean))];
}

function getFilteredPreflightBlockerChecks(preview, options = {}) {
  const actionIds = new Set([options.actionId, ...(options.actionIds || [])].filter(Boolean).map(String));
  const reasons = new Set([options.reason, ...(options.reasons || [])].filter(Boolean).map(String));
  return preview.checks.filter((check) => {
    if (!check || check.status === "ok" || !check.actionId) return false;
    if (actionIds.size && !actionIds.has(String(check.actionId))) return false;
    if (reasons.size && !reasons.has(String(check.reason || ""))) return false;
    return true;
  });
}

function hasPreflightBlockerFilter(options = {}) {
  return Boolean(options.actionId || options.reason || options.actionIds?.length || options.reasons?.length);
}

function rebuildArrangePlanWithRenamedConflictActions(plan, conflictChecks) {
  const conflictByActionId = new Map(conflictChecks.map((check) => [check.actionId, check]));
  const existingPaths = new Set(collectPreflightConflictPaths(conflictChecks).map((entry) => entry.toLowerCase()));
  const usedTargetPaths = new Set(
    plan.actions
      .filter((action) => action.status === "ready" && !conflictByActionId.has(action.id))
      .map((action) => normalizePath(action.toPath).toLowerCase())
  );

  const actions = plan.actions.map((action) => {
    const check = conflictByActionId.get(action.id);
    if (!check) return action;

    const originalToPath = normalizePath(action.originalToPath || check.originalTargetPath || check.toPath || action.toPath);
    const renamedPath = createUniqueTargetPath(originalToPath, usedTargetPaths, existingPaths);
    usedTargetPaths.add(renamedPath.toLowerCase());
    const { backupPath, ...actionWithoutBackup } = action;
    return {
      ...actionWithoutBackup,
      status: "ready",
      reason: "预检同名目标自动重命名",
      conflictStrategy: "rename",
      toPath: renamedPath,
      originalToPath
    };
  });

  return rebuildArrangePlanWithActions(plan, actions);
}

function rebuildArrangePlanWithSkippedActions(plan, blockedByActionId) {
  const actions = plan.actions.map((action) => {
    const blocker = blockedByActionId.get(action.id);
    if (!blocker) return action;
    return {
      ...action,
      status: "skipped",
      reason: `预检阻断：${getArrangePreflightReasonLabel(blocker.reason)}`
    };
  });

  return rebuildArrangePlanWithActions(plan, actions);
}

function rebuildArrangePlanWithActions(plan, actions) {
  const readyActions = actions.filter((action) => action.status === "ready");
  const conflictActions = actions.filter((action) => action.status === "conflict");
  const skippedActions = actions.filter((action) => action.status === "skipped");

  return {
    ...plan,
    generatedAt: new Date().toISOString(),
    summary: {
      ...(plan.summary || {}),
      total: actions.length,
      ready: readyActions.length,
      conflicts: conflictActions.length,
      skipped: skippedActions.length,
      renamed: readyActions.filter((action) => action.conflictStrategy === "rename" && action.originalToPath).length,
      backups: readyActions.filter((action) => action.conflictStrategy === "backup" && action.backupPath).length
    },
    actions,
    undoManifest: readyActions.map(createUndoAction)
  };
}

function clearArrangeExecutionState(state) {
  state.lastExecutionPreview = null;
  state.lastExecutionResult = null;
  state.lastUndoResult = null;
  state.lastReconcileResult = null;
}

function getArrangePreflightReasonLabel(reason) {
  switch (reason) {
    case "SOURCE_MISSING":
      return "源文件不存在";
    case "TARGET_EXISTS":
      return "目标已存在";
    case "BACKUP_EXISTS":
      return "备份目标已存在";
    case "UNSAFE_PATH":
      return "路径越界";
    case "PROTECTED_PATH":
      return "受保护路径";
    default:
      return reason || "未知原因";
  }
}

function createBackupPath(targetRoot, folderName, name, generatedAt, existingPaths) {
  const stamp = String(generatedAt || "snapshot")
    .replace(/[^0-9A-Za-z]/g, "")
    .slice(0, 15) || "snapshot";
  return createUniqueTargetPath(joinPath(targetRoot, ".cleardesker-backups", stamp, folderName, name), new Set(), existingPaths, {
    allowOriginal: true
  });
}

function createUniqueTargetPath(targetPath, usedTargetPaths, existingPaths, options = {}) {
  const normalized = normalizePath(targetPath);
  if (options.allowOriginal && !usedTargetPaths.has(normalized.toLowerCase()) && !existingPaths.has(normalized.toLowerCase())) {
    return normalized;
  }

  const slashIndex = normalized.lastIndexOf("/");
  const directory = slashIndex >= 0 ? normalized.slice(0, slashIndex) : "";
  const fileName = slashIndex >= 0 ? normalized.slice(slashIndex + 1) : normalized;
  const dotIndex = fileName.lastIndexOf(".");
  const hasExtension = dotIndex > 0;
  const baseName = hasExtension ? fileName.slice(0, dotIndex) : fileName;
  const extension = hasExtension ? fileName.slice(dotIndex) : "";

  let suffix = 1;
  let candidate = normalized;
  do {
    candidate = joinPath(directory, `${baseName} (${suffix})${extension}`);
    suffix += 1;
  } while (usedTargetPaths.has(candidate.toLowerCase()) || existingPaths.has(candidate.toLowerCase()));

  return candidate;
}

function normalizeConflictStrategy(strategy) {
  return CONFLICT_STRATEGIES.includes(strategy) ? strategy : "skip";
}

function createRenamePreviewEnvelope(generatedAt, desktopRoot, action) {
  const status = action.status || "blocked";
  return {
    version: 1,
    generatedAt,
    mode: "rename-preview-only",
    desktopRoot,
    summary: {
      ready: status === "ready" ? 1 : 0,
      blocked: status === "blocked" ? 1 : 0,
      draft: status === "draft" ? 1 : 0
    },
    action
  };
}

function getParentPath(path) {
  const normalized = normalizePath(path);
  const slashIndex = normalized.lastIndexOf("/");
  if (slashIndex > 0) return normalized.slice(0, slashIndex);
  if (slashIndex === 0) return "/";
  return "";
}

function getRenameFileNameIssue(name) {
  const value = String(name || "");
  if (/[<>:"/\\|?*\u0000-\u001f]/.test(value)) return "名称不能包含路径分隔符或 Windows 保留字符";
  if (value === "." || value === "..") return "名称不能是 . 或 ..";
  if (/[. ]$/.test(value)) return "名称不能以空格或句点结尾";
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(value)) return "名称不能使用 Windows 保留设备名";
  return "";
}

function splitFileNameExtension(name, kind = "file") {
  const value = String(name || "");
  if (kind === "folder") return { base: value, extension: "" };
  const lastDot = value.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === value.length - 1) return { base: value, extension: "" };
  return {
    base: value.slice(0, lastDot),
    extension: value.slice(lastDot)
  };
}

function isPathInsideRoot(path, root) {
  const normalizedPath = normalizePath(path).toLowerCase();
  const normalizedRoot = normalizePath(root).toLowerCase();
  return normalizedPath === normalizedRoot || normalizedPath.startsWith(`${normalizedRoot}/`);
}

function normalizePath(value) {
  return String(value || "").replaceAll("\\", "/").replace(/\/+/g, "/").replace(/\/$/, "");
}

function joinPath(...parts) {
  return parts
    .filter(Boolean)
    .map((part, index) => {
      const normalized = normalizePath(part);
      if (index === 0) return normalized.replace(/\/$/, "");
      return normalized.replace(/^\/+|\/+$/g, "");
    })
    .filter(Boolean)
    .join("/");
}
