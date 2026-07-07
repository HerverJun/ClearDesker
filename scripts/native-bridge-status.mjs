import { NATIVE_BINDING_IDS, getNativeHostBindingsFromEnvironment, parseNativeHostBindings } from "./native-host-bindings.mjs";

export function buildNativeBridgeStatus(options = {}) {
  const endpoints = [
    buildEndpoint("desktop-scan", "GET", "/api/desktop", "扫描真实桌面第一层项目。"),
    buildEndpoint("folder-portal", "GET", "/api/folder", "读取文件夹门户第一层内容。"),
    buildEndpoint("desktop-properties", "POST", "/api/desktop/properties", "只读读取真实桌面项目属性。"),
    buildEndpoint("arrange-execute", "POST", "/api/arrange/execute", "整理预案 dry-run、强确认执行和 token 校验。"),
    buildEndpoint("arrange-undo", "POST", "/api/arrange/undo", "整理执行撤销和 token 校验。"),
    buildEndpoint("arrange-reconcile", "POST", "/api/arrange/reconcile", "整理执行结果核对。"),
    buildEndpoint("desktop-rename", "POST", "/api/desktop/rename", "单项/批量重命名 dry-run、强确认执行和 token 校验。"),
    buildEndpoint("desktop-rename-undo", "POST", "/api/desktop/rename/undo", "重命名撤销。"),
    buildEndpoint("desktop-delete", "POST", "/api/desktop/delete", "单项/批量软删除 dry-run、强确认执行和 token 校验。"),
    buildEndpoint("desktop-delete-undo", "POST", "/api/desktop/delete/undo", "软删除撤销。"),
    buildEndpoint("portal-open", "POST", "/api/portal/open", "门户打开/定位 dry-run、强确认执行和 token 校验。"),
    buildEndpoint("portal-diagnose", "POST", "/api/portal/open/diagnose", "系统打开环境诊断。"),
    buildEndpoint("portal-observe", "POST", "/api/portal/open/observe", "原生进程级响应观测。"),
    buildEndpoint("native-shell-contract", "GET", "/api/native/shell-contract", "原生宿主覆盖层、热键、常驻和托盘契约探测。"),
    buildEndpoint("native-host-smoke", "GET", "/api/native/host-smoke", "原生宿主启动、桥接和资源 smoke test。"),
    buildEndpoint("resource-budget", "GET", "/api/native/resource-budget", "开发期资源基线采集。")
  ];
  const capabilityIds = new Set(endpoints.map((endpoint) => endpoint.id));
  const capabilities = {
    desktopScan: capabilityIds.has("desktop-scan"),
    folderPortal: capabilityIds.has("folder-portal"),
    arrangeDryRun: capabilityIds.has("arrange-execute"),
    arrangeExecute: capabilityIds.has("arrange-execute"),
    arrangeUndo: capabilityIds.has("arrange-undo"),
    arrangeReconcile: capabilityIds.has("arrange-reconcile"),
    desktopRename: capabilityIds.has("desktop-rename"),
    desktopDelete: capabilityIds.has("desktop-delete"),
    portalOpen: capabilityIds.has("portal-open"),
    portalDiagnostics: capabilityIds.has("portal-diagnose") && capabilityIds.has("portal-observe"),
    nativeShellContract: capabilityIds.has("native-shell-contract"),
    nativeHostSmoke: capabilityIds.has("native-host-smoke"),
    resourceBudget: capabilityIds.has("resource-budget"),
    strongConfirmation: true,
    protectedRoots: true,
    tokenPreflight: true
  };
  const bindings = parseNativeHostBindings(getNativeBridgeBindingInput(options), { source: "options" });
  const missingNative = NATIVE_BINDING_IDS.filter((id) => !bindings[id]?.present);
  const summary = {
    endpointCount: endpoints.length,
    filesystemBridgeReady:
      capabilities.desktopScan &&
      capabilities.folderPortal &&
      capabilities.arrangeDryRun &&
      capabilities.arrangeExecute &&
      capabilities.arrangeUndo &&
      capabilities.desktopRename &&
      capabilities.desktopDelete,
    safetyPromptsReady: capabilities.strongConfirmation && capabilities.protectedRoots && capabilities.tokenPreflight,
    diagnosticsReady: capabilities.portalDiagnostics && capabilities.arrangeReconcile,
    shellContractReady: capabilities.nativeShellContract,
    hostSmokeReady: capabilities.nativeHostSmoke,
    resourceBudgetReady: capabilities.resourceBudget,
    nativeShellReady: missingNative.length === 0,
    missingNativeCount: missingNative.length
  };

  return {
    mode: "native-bridge-status",
    source: "dev-server",
    checkedAt: options.checkedAt || new Date().toISOString(),
    host: {
      port: Number(options.port) || 4173,
      root: String(options.root || ""),
      processId: Number(options.pid) || process.pid
    },
    capabilities,
    summary,
    endpoints,
    missingNative,
    nextStep: summary.nativeShellReady
      ? "Native host bindings are available; run overlay, hotkey, startup, tray, and packaging acceptance next."
      : summary.filesystemBridgeReady
      ? "真实桌面桥接已具备迁入原生宿主的开发期基线，下一步补桌面覆盖层和 OS 级热键。"
      : "先补齐扫描、整理执行、撤销和诊断端点，再迁入原生宿主。"
  };
}

function getNativeBridgeBindingInput(options) {
  if (Object.hasOwn(options, "bindings")) return options.bindings;
  if (Object.hasOwn(options, "hostCapabilities")) return options.hostCapabilities;
  return getNativeHostBindingsFromEnvironment();
}

function buildEndpoint(id, method, path, detail) {
  return { id, method, path, status: "available", detail };
}
