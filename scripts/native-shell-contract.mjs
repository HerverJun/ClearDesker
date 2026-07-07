import { getNativeHostBindingsFromEnvironment, parseNativeHostBindings } from "./native-host-bindings.mjs";

const CONTRACT_VERSION = "2026-07-07";

const REQUIRED_NATIVE_BINDINGS = [
  {
    id: "desktop-overlay",
    label: "Desktop overlay",
    phase: "host",
    target: "native-window",
    requiredApis: ["overlay.create", "overlay.setDesktopLevel", "overlay.syncDisplays", "overlay.restoreLayout"],
    acceptance: [
      "boxes render on the real desktop layer",
      "multi-display bounds are synchronized before restore",
      "hide and peek survive focus changes",
      "layout restores after host restart"
    ]
  },
  {
    id: "global-hotkeys",
    label: "Global hotkeys",
    phase: "control",
    target: "os-hotkey-registry",
    requiredApis: ["hotkeys.register", "hotkeys.unregister", "hotkeys.detectConflict", "hotkeys.dispatchVisibility"],
    acceptance: [
      "hide, peek, and restore work while the app is unfocused",
      "conflicting shortcuts are reported before activation",
      "failed registration falls back to in-app shortcuts",
      "shortcuts are disabled during protected file confirmations"
    ]
  },
  {
    id: "startup-resident",
    label: "Startup resident",
    phase: "lifecycle",
    target: "startup-task",
    requiredApis: ["startup.enable", "startup.disable", "startup.getState", "startup.restoreSession"],
    acceptance: [
      "user can opt in and opt out",
      "last layout and visibility state restore after sign-in",
      "crash recovery rebuilds the desktop overlay safely",
      "startup state is included in diagnostics"
    ]
  },
  {
    id: "tray-lifecycle",
    label: "Tray lifecycle",
    phase: "lifecycle",
    target: "system-tray",
    requiredApis: ["tray.create", "tray.updateMenu", "tray.pauseAutomation", "tray.exit"],
    acceptance: [
      "tray menu can show, hide, peek, and restore boxes",
      "pause blocks automation until resumed",
      "diagnostics and resource budget are reachable from the tray",
      "exit tears down hotkeys and overlay windows"
    ]
  }
];

export function buildNativeShellContract(options = {}) {
  const providedBindings = parseNativeHostBindings(getNativeShellContractBindingInput(options), { source: "options" });
  const bindings = REQUIRED_NATIVE_BINDINGS.map((requirement) => {
    const provided = providedBindings[requirement.id];
    const present = Boolean(provided?.present);
    const status = present ? "available" : "missing";

    return {
      ...requirement,
      status,
      present,
      requiredApiCount: requirement.requiredApis.length,
      acceptanceCount: requirement.acceptance.length,
      detail: present
        ? `${requirement.label} host binding is available.`
        : `${requirement.label} host binding is not exposed by the current dev server.`
    };
  });
  const missingNative = bindings.filter((binding) => !binding.present).map((binding) => binding.id);
  const acceptanceCount = bindings.reduce((total, binding) => total + binding.acceptanceCount, 0);
  const summary = {
    requiredCount: bindings.length,
    availableCount: bindings.length - missingNative.length,
    missingCount: missingNative.length,
    acceptanceCount,
    contractReady: true,
    hostBindingReady: missingNative.length === 0,
    nativeShellReady: missingNative.length === 0
  };

  return {
    mode: "native-shell-contract",
    source: options.source || "dev-server",
    checkedAt: options.checkedAt || new Date().toISOString(),
    contractVersion: CONTRACT_VERSION,
    host: {
      port: Math.max(0, Math.round(Number(options.port) || 4173)),
      root: String(options.root || ""),
      processId: Math.max(0, Math.round(Number(options.pid) || process.pid)),
      runtime: String(options.runtime || "browser-dev-server")
    },
    summary,
    bindings,
    missingNative,
    blockers: bindings
      .filter((binding) => !binding.present)
      .map((binding) => ({
        id: binding.id,
        label: binding.label,
        phase: binding.phase,
        target: binding.target,
        requiredApis: [...binding.requiredApis],
        acceptance: [...binding.acceptance]
      })),
    nextStep: summary.nativeShellReady
      ? "Native shell bindings are available; run overlay, hotkey, startup, and tray acceptance."
      : "Implement the native host bindings for desktop overlay, global hotkeys, startup resident mode, and tray lifecycle."
  };
}

function getNativeShellContractBindingInput(options) {
  if (Object.hasOwn(options, "bindings")) return options.bindings;
  if (Object.hasOwn(options, "hostCapabilities")) return options.hostCapabilities;
  return getNativeHostBindingsFromEnvironment();
}
