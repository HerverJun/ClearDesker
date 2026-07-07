import test from "node:test";
import assert from "node:assert/strict";
import {
  acceptClassificationRuleSuggestionsAndSaveArrangePlan,
  acceptClassificationRuleSuggestions,
  buildDefaultState,
  addPortalOpenObservationHistoryEntry,
  buildPortalOpenObservationExport,
  buildArrangePlan,
  buildContextMenuModel,
  buildPortalBreadcrumbs,
  buildBatchRenamePreview,
  buildRenamePreview,
  classifyItem,
  buildItemDragModel,
  clearArrangePlan,
  clearStaleIgnoredClassificationRuleSuggestions,
  clampBox,
  clearPortalSelection,
  clearWorkspaceSnapshotBoxMappingRules,
  clearWorkspaceSnapshotDiagnostics,
  addCustomRule,
  createWorkspaceSnapshot,
  deleteWorkspaceSnapshotBoxMappingRule,
  deleteCustomRule,
  deleteWorkspaceSnapshot,
  exportCustomRules,
  exportNativeHostLaunchPlan,
  exportWorkspaceSnapshotBenchmarkReport,
  exportWorkspaceStartupRestoreProfile,
  exportWorkspaceScreenProfileDiagnostics,
  exportWorkspaceSnapshotConvergenceReview,
  exportWorkspaceSnapshotDiagnostics,
  exportWorkspaceSnapshotBoxMappingRuleAudit,
  exportWorkspaceSnapshotBoxMappingRules,
  exportWorkspaceSnapshotRehearsalReport,
  exportWorkspaceSnapshotRestoreStrategyComparison,
  exportWorkspaceSnapshotVersionComparisonBatch,
  exportWorkspaceSnapshotVersionComparison,
  exportWorkspaceSnapshot,
  getBoxSnap,
  getClassificationRuleAudit,
  getClassificationRulePreviews,
  getClassificationRuleSuggestionAcceptancePreview,
  getClassificationRuleSuggestions,
  getIgnoredClassificationRuleSuggestions,
  getClassificationRules,
  getDesktopHealth,
  getExtension,
  getPortalQuickAccess,
  getPortalOpenObservationAlerts,
  getPortalOpenObservationCommandStats,
  getPortalOpenObservationTrend,
  getPortalSort,
  getWorkspaceDisplayBounds,
  getNativeHostLaunchPlan,
  getWorkspaceSnapshotBenchmarkReport,
  getWorkspaceAutomationState,
  getWorkspaceLifecycleProfile,
  getWorkspaceStartupRestoreProfile,
  getWorkspaceDisplayMigrationPreview,
  getWorkspaceDisplayProfile,
  getWorkspaceGridSize,
  getWorkspaceHotkeyProfile,
  getWorkspaceScreenProfileAnalysis,
  getWorkspaceVisibility,
  getWorkspaceSnapshotDiagnosticView,
  getWorkspaceSnapshotBoxMappingRuleAudit,
  getWorkspaceSnapshotBoxRestorePreview,
  getWorkspaceSnapshotConvergenceReview,
  getWorkspaceSnapshotImportPreview,
  getWorkspaceSnapshotMissingItemAudit,
  getWorkspaceSnapshotRehearsalReport,
  getWorkspaceSnapshotVersionComparisonBatch,
  getWorkspaceSnapshotVersionComparison,
  getWorkspaceSnapshotRestoreStrategyComparison,
  getWorkspaceSnapshotRestorePreview,
  getWorkspaceSnapshotDiff,
  getWorkspaceUndoHint,
  hydrateState,
  isPortalFavorite,
  importCustomRules,
  importDesktopSnapshot,
  importPortalSnapshot,
  importWorkspaceSnapshotBoxMappingRules,
  importWorkspaceSnapshot,
  ignoreClassificationRuleSuggestion,
  matchWorkspaceHotkeyEvent,
  movePortalFavorite,
  moveCustomRule,
  moveItemsToBox,
  moveSelectionByBoxStep,
  organizeInbox,
  pushWorkspaceUndo,
  refreshBoxFromDesktopSnapshot,
  removePortalQuickAccessEntry,
  repairArrangePreflightBlockers,
  repairClassificationRuleIssue,
  repairClassificationRuleIssues,
  repairWorkspaceSnapshotBoxMappingRuleIssues,
  restoreIgnoredClassificationRuleSuggestion,
  restoreIgnoredClassificationRuleSuggestions,
  restoreWorkspaceUndo,
  restoreWorkspaceSnapshotBox,
  restoreWorkspaceSnapshot,
  saveArrangePlan,
  selectItemsInRect,
  selectVisiblePortalItems,
  setPortalSort,
  setRuleSuggestionWeightMode,
  setWorkspaceAutomationPaused,
  setWorkspaceDisplayProfile,
  setWorkspaceBoxAppearance,
  setWorkspaceGridSize,
  setNativeHostSmokeReport,
  setNativeBridgeStatus,
  setNativeShellContract,
  setNativeResourceBaseline,
  setWorkspaceHotkeyBinding,
  setWorkspaceScreenProfile,
  setWorkspaceTheme,
  setWorkspaceVisibility,
  snapBoxToGrid,
  toggleBoxDensity,
  toggleClassificationRuleSuggestionPin,
  togglePortalFavorite,
  togglePortalItemSelection,
  toggleBoxViewMode,
  updateCustomRuleTarget,
  updateBox
} from "../src/domain.js";

test("classifies common desktop files by extension", () => {
  assert.equal(getExtension("report.final.PDF"), "pdf");
  assert.equal(classifyItem({ name: "screenshot.png", kind: "file" }), "visuals");
  assert.equal(classifyItem({ name: "setup.msi", kind: "file" }), "packages");
  assert.equal(classifyItem({ name: "demo.mov", kind: "file" }), "media");
  assert.equal(classifyItem({ name: "Chrome.url", kind: "shortcut" }), "shortcuts");
  assert.equal(classifyItem({ name: "Projects", kind: "folder" }), "portal");
});

test("builds portal breadcrumbs for path jumps", () => {
  assert.deepEqual(buildPortalBreadcrumbs("C:/Users/Example/Desktop/Projects"), [
    { label: "C:", path: "C:/" },
    { label: "Users", path: "C:/Users" },
    { label: "Example", path: "C:/Users/Example" },
    { label: "Desktop", path: "C:/Users/Example/Desktop" },
    { label: "Projects", path: "C:/Users/Example/Desktop/Projects" }
  ]);
  assert.deepEqual(buildPortalBreadcrumbs("/home/example/Desktop"), [
    { label: "/", path: "/" },
    { label: "home", path: "/home" },
    { label: "example", path: "/home/example" },
    { label: "Desktop", path: "/home/example/Desktop" }
  ]);
  assert.deepEqual(buildPortalBreadcrumbs("Projects/Assets"), [
    { label: "Projects", path: "Projects" },
    { label: "Assets", path: "Projects/Assets" }
  ]);
});

test("tracks portal history and favorites for quick path access", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const desktop = importPortalSnapshot(state, {
    path: "C:/Users/Example/Desktop",
    items: []
  });
  const projects = importPortalSnapshot(desktop, {
    path: "C:\\Users\\Example\\Desktop\\Projects",
    items: []
  });
  const repeated = importPortalSnapshot(projects, {
    path: "C:/Users/Example/Desktop",
    items: []
  });

  assert.deepEqual(
    repeated.portalHistory.slice(0, 2).map((entry) => entry.path.replaceAll("\\", "/")),
    ["C:/Users/Example/Desktop", "C:/Users/Example/Desktop/Projects"]
  );

  const favorited = togglePortalFavorite(repeated, "C:/Users/Example/Desktop/Projects");
  assert.equal(isPortalFavorite(favorited, "C:\\Users\\Example\\Desktop\\Projects"), true);

  const quickAccess = getPortalQuickAccess(favorited);
  assert.equal(quickAccess.favorites[0].label, "Projects");
  assert.equal(
    quickAccess.history.some((entry) => entry.path.replaceAll("\\", "/") === "C:/Users/Example/Desktop/Projects"),
    false
  );

  const unfavorited = togglePortalFavorite(favorited, "C:/Users/Example/Desktop/Projects");
  assert.equal(isPortalFavorite(unfavorited, "C:/Users/Example/Desktop/Projects"), false);
});

test("manages portal quick access favorites and history", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const withHistory = {
    ...state,
    portalHistory: [
      { label: "Desktop", path: "C:/Users/Example/Desktop" },
      { label: "Projects", path: "C:/Users/Example/Desktop/Projects" },
      { label: "Assets", path: "C:/Users/Example/Desktop/Assets" }
    ]
  };
  const withFavorites = togglePortalFavorite(
    togglePortalFavorite(withHistory, "C:/Users/Example/Desktop/Projects"),
    "C:/Users/Example/Desktop/Assets"
  );
  const movedDown = movePortalFavorite(withFavorites, "C:/Users/Example/Desktop/Assets", "down");
  const removedFavorite = removePortalQuickAccessEntry(movedDown, "C:/Users/Example/Desktop/Projects", "favorites");
  const removedHistory = removePortalQuickAccessEntry(removedFavorite, "C:/Users/Example/Desktop", "history");
  const unchanged = movePortalFavorite(removedHistory, "C:/Users/Example/Desktop/Assets", "up");
  const quickAccess = getPortalQuickAccess(removedHistory);

  assert.deepEqual(
    withFavorites.portalFavorites.map((entry) => entry.label),
    ["Assets", "Projects"]
  );
  assert.deepEqual(
    movedDown.portalFavorites.map((entry) => entry.label),
    ["Projects", "Assets"]
  );
  assert.equal(isPortalFavorite(removedFavorite, "C:/Users/Example/Desktop/Projects"), false);
  assert.equal(removedHistory.portalHistory.some((entry) => entry.label === "Desktop"), false);
  assert.deepEqual(quickAccess.favorites.map((entry) => entry.label), ["Assets"]);
  assert.equal(unchanged, removedHistory);
});

test("sorts folder portal items without touching desktop items", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const imported = importPortalSnapshot(state, {
    path: "C:/Users/Example/Desktop/Projects",
    items: [
      {
        id: "portal-zeta",
        name: "zeta.txt",
        kind: "file",
        size: "2 KB",
        sizeBytes: 2048,
        modifiedAt: "2026-07-05T08:00:00.000Z",
        path: "C:/Users/Example/Desktop/Projects/zeta.txt"
      },
      {
        id: "portal-assets",
        name: "assets",
        kind: "folder",
        size: "文件夹",
        sizeBytes: 0,
        modifiedAt: "2026-07-04T08:00:00.000Z",
        path: "C:/Users/Example/Desktop/Projects/assets"
      },
      {
        id: "portal-beta",
        name: "beta.txt",
        kind: "file",
        size: "10 KB",
        sizeBytes: 10240,
        modifiedAt: "2026-07-06T08:00:00.000Z",
        path: "C:/Users/Example/Desktop/Projects/beta.txt"
      }
    ]
  });

  assert.deepEqual(imported.portalItems.map((item) => item.name), ["zeta.txt", "assets", "beta.txt"]);

  const byName = setPortalSort(imported, "name", "asc");
  const byKind = setPortalSort(imported, "kind", "asc");
  const bySize = setPortalSort(imported, "size", "desc");
  const byModified = setPortalSort(imported, "modified", "desc");
  const refreshed = importPortalSnapshot(bySize, {
    path: "C:/Users/Example/Desktop/Projects",
    items: [
      { id: "small", name: "small.log", kind: "file", sizeBytes: 128, path: "C:/Users/Example/Desktop/Projects/small.log" },
      { id: "large", name: "large.log", kind: "file", sizeBytes: 4096, path: "C:/Users/Example/Desktop/Projects/large.log" }
    ]
  });
  const invalidHydrated = hydrateState({ portalSort: { key: "unknown", direction: "sideways" } });

  assert.deepEqual(byName.portalItems.map((item) => item.name), ["assets", "beta.txt", "zeta.txt"]);
  assert.deepEqual(byKind.portalItems.map((item) => item.name), ["assets", "beta.txt", "zeta.txt"]);
  assert.deepEqual(bySize.portalItems.map((item) => item.name), ["beta.txt", "zeta.txt", "assets"]);
  assert.deepEqual(byModified.portalItems.map((item) => item.name), ["beta.txt", "zeta.txt", "assets"]);
  assert.deepEqual(refreshed.portalItems.map((item) => item.name), ["large.log", "small.log"]);
  assert.deepEqual(getPortalSort(refreshed), { key: "size", direction: "desc" });
  assert.deepEqual(getPortalSort(invalidHydrated), { key: "natural", direction: "asc" });
  assert.deepEqual(bySize.items, state.items);
});

test("tracks portal open observation history trends and alerts", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const automaticObservation = {
    source: "",
    status: "auto-detected",
    executedAt: "2026-07-06T08:00:00.000Z",
    observedAt: "2026-07-06T08:00:01.000Z",
    responseMs: 1000,
    count: 1,
    commands: [{ command: "explorer.exe", args: ["/select", "C:/Root/README.md"] }],
    samples: ["README.md"],
    summary: {
      total: 1,
      detected: 1,
      notDetected: 0,
      unsupported: 0,
      falsePositiveRisk: 1,
      detectedRatio: 1,
      threshold: { minDetectedRatio: 0.5 }
    },
    strategy: {
      minDetectedRatio: 0.5
    }
  };
  const correctedObservation = {
    ...automaticObservation,
    status: "no-response",
    observedAt: "2026-07-06T08:00:05.000Z",
    responseMs: 5000,
    previousStatus: "auto-detected",
    correction: {
      type: "false-positive",
      fromStatus: "auto-detected",
      correctedAt: "2026-07-06T08:00:05.000Z"
    }
  };
  const next = addPortalOpenObservationHistoryEntry(state, automaticObservation);
  const corrected = addPortalOpenObservationHistoryEntry(next, correctedObservation);
  const trend = getPortalOpenObservationTrend(corrected.portalOpenObservationHistory);
  const alerts = getPortalOpenObservationAlerts(corrected.portalOpenObservationHistory, {
    falsePositiveCorrections: 1
  });
  const commandStats = getPortalOpenObservationCommandStats(corrected.portalOpenObservationHistory);
  const exported = buildPortalOpenObservationExport(
    corrected.portalOpenObservationHistory,
    {
      falsePositiveCorrections: 1
    },
    {
      exportedAt: "2026-07-06T08:10:00.000Z"
    }
  );
  const hydrated = hydrateState({
    ...corrected,
    portalOpenObservationHistory: [
      ...corrected.portalOpenObservationHistory,
      { status: "observed", executedAt: "2026-07-06T08:05:00.000Z", count: 1 }
    ]
  });

  assert.equal(next.portalOpenObservationHistory.length, 1);
  assert.equal(corrected.portalOpenObservationHistory.length, 1);
  assert.equal(corrected.portalOpenObservationHistory[0].status, "no-response");
  assert.equal(corrected.portalOpenObservationHistory[0].automaticStatus, "auto-detected");
  assert.equal(corrected.portalOpenObservationHistory[0].correctionType, "false-positive");
  assert.equal(trend.total, 1);
  assert.equal(trend.noResponse, 1);
  assert.equal(trend.falsePositiveCorrections, 1);
  assert.equal(trend.averageDetectedRatio, 1);
  assert.ok(alerts.some((alert) => alert.title.includes("误报")));
  assert.equal(commandStats.length, 1);
  assert.equal(commandStats[0].command, "explorer.exe");
  assert.equal(commandStats[0].total, 1);
  assert.equal(commandStats[0].noResponse, 1);
  assert.equal(commandStats[0].falsePositiveCorrections, 1);
  assert.equal(commandStats[0].responseRate, 0);
  assert.equal(commandStats[0].suggestedMinDetectedRatio, 1);
  assert.equal(commandStats[0].diagnosticRecommended, true);
  assert.match(commandStats[0].thresholdAdvice, /100%/);
  assert.equal(exported.type, "cleardesker.portalOpenObservation");
  assert.equal(exported.count, 1);
  assert.equal(exported.commands[0].command, "explorer.exe");
  assert.equal(exported.commands[0].suggestedMinDetectedRatio, 1);
  assert.equal(exported.commands[0].diagnosticRecommended, true);
  assert.equal(exported.alerts.length, 1);
  assert.equal(hydrated.portalOpenObservationHistory.length, 2);
});

test("selects portal items for batch path actions", () => {
  const state = {
    ...buildDefaultState(new Date("2026-07-06T00:00:00.000Z")),
    portalItems: [
      { id: "portal-file", name: "Roadmap.md", kind: "file", size: "12 KB", modified: "今天", path: "C:/Users/Example/Desktop/Projects/Roadmap.md" },
      { id: "portal-folder", name: "Assets", kind: "folder", size: "文件夹", modified: "昨天", path: "C:/Users/Example/Desktop/Projects/Assets" },
      { id: "portal-missing", name: "Draft", kind: "file", size: "", modified: "", path: "" }
    ],
    selectedPortalItemIds: ["stale"]
  };

  const selectedOne = togglePortalItemSelection(state, "portal-file", true);
  const selectedAll = selectVisiblePortalItems(selectedOne);
  const cleared = clearPortalSelection(selectedAll);
  const unchanged = togglePortalItemSelection(cleared, "missing-id", true);
  const refreshed = importPortalSnapshot(selectedAll, {
    path: "C:/Users/Example/Desktop/Projects",
    items: [
      { id: "portal-next", name: "Next.md", kind: "file", size: "1 KB", modified: "今天", path: "C:/Users/Example/Desktop/Projects/Next.md" }
    ]
  });
  const hydrated = hydrateState({
    portalItems: state.portalItems,
    selectedPortalItemIds: ["portal-file", "stale"]
  });

  assert.deepEqual(selectedOne.selectedPortalItemIds, ["portal-file"]);
  assert.deepEqual(selectedAll.selectedPortalItemIds, ["portal-file", "portal-folder"]);
  assert.deepEqual(cleared.selectedPortalItemIds, []);
  assert.equal(unchanged, cleared);
  assert.deepEqual(refreshed.selectedPortalItemIds, []);
  assert.deepEqual(hydrated.selectedPortalItemIds, ["portal-file"]);
});

test("hydrates desktop delete execution state", () => {
  const hydrated = hydrateState({
    lastDesktopDeletePreview: { mode: "delete-preview-only" },
    lastDesktopDeleteResult: { mode: "execute" },
    lastDesktopDeleteUndoResult: { mode: "undo" },
    lastDesktopDeleteReconcileResult: { mode: "reconcile" }
  });

  assert.equal(buildDefaultState().lastDesktopDeleteResult, null);
  assert.equal(buildDefaultState().lastDesktopDeleteUndoResult, null);
  assert.equal(buildDefaultState().lastDesktopDeleteReconcileResult, null);
  assert.equal(hydrated.lastDesktopDeletePreview.mode, "delete-preview-only");
  assert.equal(hydrated.lastDesktopDeleteResult.mode, "execute");
  assert.equal(hydrated.lastDesktopDeleteUndoResult.mode, "undo");
  assert.equal(hydrated.lastDesktopDeleteReconcileResult.mode, "reconcile");
});

test("persists and restores workspace themes", () => {
  const initial = buildDefaultState();
  const themed = setWorkspaceTheme(initial, "graphite");
  const glass = setWorkspaceBoxAppearance(themed, "glass");
  const repeatedAppearance = setWorkspaceBoxAppearance(glass, "glass");
  const repeated = setWorkspaceTheme(themed, "graphite");
  const invalidHydrated = hydrateState({ theme: "unknown", boxAppearance: "fog" });
  const undoable = pushWorkspaceUndo(glass, initial, "切换主题");
  const restored = restoreWorkspaceUndo(undoable);

  assert.equal(initial.theme, "classic");
  assert.equal(initial.boxAppearance, "solid");
  assert.equal(themed.theme, "graphite");
  assert.equal(glass.boxAppearance, "glass");
  assert.equal(repeated, themed);
  assert.equal(repeatedAppearance, glass);
  assert.equal(invalidHydrated.theme, "classic");
  assert.equal(invalidHydrated.boxAppearance, "solid");
  assert.equal(undoable.workspaceUndoStack[0].workspace.theme, "classic");
  assert.equal(undoable.workspaceUndoStack[0].workspace.boxAppearance, "solid");
  assert.equal(restored.theme, "classic");
  assert.equal(restored.boxAppearance, "solid");
});

test("applies custom classification rules before defaults", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-invoice",
    pattern: ".todo invoice 发票",
    boxId: "docs"
  });
  const rules = getClassificationRules(state);

  assert.equal(classifyItem({ name: "invoice.png", kind: "file" }, rules), "docs");
  assert.equal(classifyItem({ name: "待办.todo", kind: "file" }, rules), "docs");
  assert.equal(classifyItem({ name: "发票资料", kind: "folder" }, rules), "docs");
  assert.equal(state.customRules[0].extensions.includes("todo"), true);
  assert.equal(state.customRules[0].keywords.includes("invoice"), true);
});

test("organizes only inbox items by default", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const organized = organizeInbox(state);
  const inboxNames = organized.items.filter((item) => item.boxId === "inbox").map((item) => item.name);

  assert.ok(!inboxNames.includes("桌面截图_待归档.png"));
  assert.ok(organized.items.some((item) => item.name === "桌面截图_待归档.png" && item.boxId === "visuals"));
  assert.ok(organized.items.some((item) => item.name === "下一阶段计划.pdf" && item.boxId === "docs"));
});

test("pauses workspace automation and exposes tray lifecycle baseline", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const paused = setWorkspaceAutomationPaused(state, true, {
    reason: "test",
    updatedAt: "2026-07-06T08:00:00.000Z"
  });
  const organizedWhilePaused = organizeInbox(paused);
  const lifecycle = getWorkspaceLifecycleProfile(paused);
  const startupRestore = getWorkspaceStartupRestoreProfile(paused, {
    generatedAt: "2026-07-06T08:01:00.000Z"
  });
  const exportedStartupRestorePayload = JSON.parse(
    exportWorkspaceStartupRestoreProfile(paused, {
      exportedAt: "2026-07-06T08:02:00.000Z",
      generatedAt: "2026-07-06T08:01:00.000Z"
    })
  );
  const nativeHostLaunchPlan = getNativeHostLaunchPlan(paused, {
    generatedAt: "2026-07-06T08:03:00.000Z"
  });
  const exportedNativeHostLaunchPlanPayload = JSON.parse(
    exportNativeHostLaunchPlan(paused, {
      exportedAt: "2026-07-06T08:04:00.000Z",
      generatedAt: "2026-07-06T08:03:00.000Z"
    })
  );
  const resumed = setWorkspaceAutomationPaused(paused, false, {
    updatedAt: "2026-07-06T08:05:00.000Z"
  });
  const hydrated = hydrateState({ workspaceAutomation: paused.workspaceAutomation });

  assert.equal(getWorkspaceAutomationState(state).paused, false);
  assert.equal(getWorkspaceAutomationState(paused).paused, true);
  assert.equal(paused.auditTrail[0].message, "已暂停桌面自动整理");
  assert.equal(organizedWhilePaused, paused);
  assert.equal(lifecycle.mode, "workspace-lifecycle-profile");
  assert.equal(lifecycle.automation.paused, true);
  assert.equal(lifecycle.summary.blocksAutomation, true);
  assert.equal(lifecycle.summary.sessionRestoreReady, true);
  assert.equal(lifecycle.summary.trayActionCount, 6);
  assert.equal(lifecycle.trayMenu.browserReadyCount, 5);
  assert.ok(lifecycle.trayMenu.actions.some((action) => action.id === "toggle-automation-pause" && action.browserReady));
  assert.equal(startupRestore.mode, "workspace-startup-restore-profile");
  assert.equal(startupRestore.generatedAt, "2026-07-06T08:01:00.000Z");
  assert.equal(startupRestore.summary.total, 8);
  assert.equal(startupRestore.summary.browserReady, true);
  assert.equal(startupRestore.summary.nativeReady, false);
  assert.equal(startupRestore.restorePlan.length, 7);
  assert.ok(startupRestore.checks.some((check) => check.id === "automation-state" && check.value === "已暂停"));
  assert.ok(startupRestore.checks.some((check) => check.id === "native-startup-binding" && check.status === "missing"));
  assert.equal(exportedStartupRestorePayload.type, "cleardesker.workspaceStartupRestoreProfile");
  assert.equal(exportedStartupRestorePayload.profile.summary.total, 8);
  assert.equal(nativeHostLaunchPlan.mode, "native-host-launch-plan");
  assert.equal(nativeHostLaunchPlan.generatedAt, "2026-07-06T08:03:00.000Z");
  assert.equal(nativeHostLaunchPlan.summary.total, 9);
  assert.equal(nativeHostLaunchPlan.summary.browserBaselineReady, true);
  assert.equal(nativeHostLaunchPlan.summary.hostBindingReady, false);
  assert.equal(nativeHostLaunchPlan.runtimeTargets.length, 2);
  assert.ok(nativeHostLaunchPlan.phases.some((phase) => phase.id === "startup-restore" && phase.outputs.includes("restore-visibility-and-automation")));
  assert.ok(nativeHostLaunchPlan.acceptanceQueue.some((entry) => entry.id === "desktop-overlay"));
  assert.equal(exportedNativeHostLaunchPlanPayload.type, "cleardesker.nativeHostLaunchPlan");
  assert.equal(exportedNativeHostLaunchPlanPayload.plan.summary.total, 9);
  assert.equal(getWorkspaceAutomationState(resumed).paused, false);
  assert.equal(resumed.auditTrail[0].message, "已恢复桌面自动整理");
  assert.equal(hydrated.workspaceAutomation.paused, true);
});

test("organizes with custom rules and can delete them", () => {
  const state = addCustomRule(
    {
      ...buildDefaultState(),
      items: [
        { id: "item-a", name: "invoice.png", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" },
        { id: "item-b", name: "notes.todo", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" }
      ]
    },
    {
      id: "rule-custom-docs",
      pattern: "invoice .todo",
      boxId: "docs"
    }
  );
  const organized = organizeInbox(state, { includeAll: true });
  const deleted = deleteCustomRule(organized, "rule-custom-docs");

  assert.equal(organized.items.find((item) => item.id === "item-a").boxId, "docs");
  assert.equal(organized.items.find((item) => item.id === "item-b").boxId, "docs");
  assert.equal(deleted.customRules.length, 0);
});

test("matches custom classification rules by source path", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-downloads",
    pattern: "path:Downloads",
    boxId: "packages"
  });
  const rules = getClassificationRules(state);

  assert.deepEqual(state.customRules[0].pathKeywords, ["downloads"]);
  assert.equal(
    classifyItem({ name: "temporary.item", kind: "file", path: "C:/Users/Example/Desktop/Downloads/temporary.item" }, rules),
    "packages"
  );
  assert.equal(classifyItem({ name: "temporary.item", kind: "file", path: "C:/Users/Example/Desktop/Misc/temporary.item" }, rules), "inbox");
});

test("matches custom classification rules by filename wildcards", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-wildcard-pdf",
    pattern: "*.invoice.pdf",
    boxId: "docs"
  });
  const strictState = addCustomRule(buildDefaultState(), {
    id: "rule-invoice-folder",
    pattern: "all:name:*发票*.bin path:Invoices",
    boxId: "docs"
  });
  const rules = getClassificationRules(state);
  const strictRules = getClassificationRules(strictState);
  const previews = getClassificationRulePreviews({
    ...strictState,
    items: [
      {
        id: "item-invoice",
        name: "7月发票.bin",
        kind: "file",
        path: "C:/Users/Example/Desktop/Invoices/7月发票.bin",
        boxId: "inbox"
      }
    ]
  });

  assert.deepEqual(state.customRules[0].wildcards, ["*.invoice.pdf"]);
  assert.equal(classifyItem({ name: "client.invoice.pdf", kind: "file" }, rules), "docs");
  assert.equal(classifyItem({ name: "client.invoice.bin", kind: "file" }, rules), "inbox");
  assert.equal(
    classifyItem({ name: "7月发票.bin", kind: "file", path: "C:/Users/Example/Desktop/Invoices/7月发票.bin" }, strictRules),
    "docs"
  );
  assert.equal(
    classifyItem({ name: "7月发票.bin", kind: "file", path: "C:/Users/Example/Desktop/Misc/7月发票.bin" }, strictRules),
    "inbox"
  );
  assert.deepEqual(previews[0].sampleExplanations[0].reasons, ["通配符 *发票*.bin", "路径包含 invoices"]);
});

test("matches custom classification rules by modified time", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-recent",
    pattern: "modified:today",
    boxId: "docs"
  });
  const olderState = addCustomRule(buildDefaultState(), {
    id: "rule-old",
    pattern: "older:30d",
    boxId: "packages"
  });
  const recentRules = getClassificationRules(state);
  const olderRules = getClassificationRules(olderState);
  const now = new Date();
  const oldDate = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000);

  assert.equal(state.customRules[0].timeConditions[0].operator, "today");
  assert.equal(
    classifyItem({ name: "untitled.bin", kind: "file", modifiedAt: now.toISOString() }, recentRules),
    "docs"
  );
  assert.equal(
    classifyItem({ name: "untitled.bin", kind: "file", modifiedAt: oldDate.toISOString() }, recentRules),
    "inbox"
  );
  assert.equal(
    classifyItem({ name: "archive.unknown", kind: "file", modifiedAt: oldDate.toISOString() }, olderRules),
    "packages"
  );
});

test("matches custom classification rules with combined conditions", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-recent-reports",
    pattern: "all:.review path:Reports newer:7d",
    boxId: "docs"
  });
  const anyState = addCustomRule(buildDefaultState(), {
    id: "rule-any-reports",
    pattern: ".review path:Reports",
    boxId: "docs"
  });
  const rules = getClassificationRules(state);
  const anyRules = getClassificationRules(anyState);
  const now = new Date();
  const oldDate = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
  const previews = getClassificationRulePreviews({
    ...state,
    items: [
      {
        id: "item-report",
        name: "summary.review",
        kind: "file",
        path: "C:/Users/Example/Desktop/Reports/summary.review",
        modifiedAt: now.toISOString(),
        boxId: "inbox"
      }
    ]
  });

  assert.equal(state.customRules[0].matchMode, "all");
  assert.equal(anyState.customRules[0].matchMode, "any");
  assert.equal(
    classifyItem({ name: "summary.review", kind: "file", path: "C:/Users/Example/Desktop/Reports/summary.review", modifiedAt: now.toISOString() }, rules),
    "docs"
  );
  assert.equal(
    classifyItem({ name: "summary.review", kind: "file", path: "C:/Users/Example/Desktop/Reports/summary.review", modifiedAt: oldDate.toISOString() }, rules),
    "inbox"
  );
  assert.equal(
    classifyItem({ name: "summary.review", kind: "file", path: "C:/Users/Example/Desktop/Drafts/summary.review", modifiedAt: now.toISOString() }, rules),
    "inbox"
  );
  assert.equal(
    classifyItem({ name: "summary.bin", kind: "file", path: "C:/Users/Example/Desktop/Reports/summary.bin", modifiedAt: now.toISOString() }, rules),
    "inbox"
  );
  assert.equal(
    classifyItem({ name: "summary.bin", kind: "file", path: "C:/Users/Example/Desktop/Reports/summary.bin" }, anyRules),
    "docs"
  );
  assert.deepEqual(previews[0].sampleExplanations[0].reasons, [
    "扩展名 .review",
    "路径包含 reports",
    "时间满足 newer:7d"
  ]);
});

test("moves custom rules to change classification priority", () => {
  const withDocs = addCustomRule(buildDefaultState(), {
    id: "rule-docs-invoice",
    pattern: "invoice",
    boxId: "docs"
  });
  const withVisuals = addCustomRule(withDocs, {
    id: "rule-visuals-invoice",
    pattern: "invoice",
    boxId: "visuals"
  });
  const promoted = moveCustomRule(withVisuals, "rule-docs-invoice", "up");
  const unchanged = moveCustomRule(promoted, "rule-docs-invoice", "up");

  assert.equal(classifyItem({ name: "invoice.unknown", kind: "file" }, getClassificationRules(withVisuals)), "visuals");
  assert.equal(promoted.customRules[0].id, "rule-docs-invoice");
  assert.equal(classifyItem({ name: "invoice.unknown", kind: "file" }, getClassificationRules(promoted)), "docs");
  assert.equal(unchanged, promoted);
});

test("updates a custom classification rule target", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-invoice",
    pattern: "invoice",
    boxId: "docs"
  });
  const changed = updateCustomRuleTarget(state, "rule-invoice", "visuals");
  const unchangedSame = updateCustomRuleTarget(changed, "rule-invoice", "visuals");
  const unchangedMissingRule = updateCustomRuleTarget(changed, "missing-rule", "docs");
  const unchangedMissingTarget = updateCustomRuleTarget(changed, "rule-invoice", "missing-box");
  const unchangedInboxTarget = updateCustomRuleTarget(changed, "rule-invoice", "inbox");

  assert.equal(state.customRules[0].boxId, "docs");
  assert.equal(changed.customRules[0].boxId, "visuals");
  assert.equal(classifyItem({ name: "invoice.unknown", kind: "file" }, getClassificationRules(state)), "docs");
  assert.equal(classifyItem({ name: "invoice.unknown", kind: "file" }, getClassificationRules(changed)), "visuals");
  assert.equal(unchangedSame, changed);
  assert.equal(unchangedMissingRule, changed);
  assert.equal(unchangedMissingTarget, changed);
  assert.equal(unchangedInboxTarget, changed);
  assert.match(changed.auditTrail[0].message, /调整规则目标/);
});

test("builds rule match previews with priority shadowing", () => {
  const withDocs = addCustomRule(buildDefaultState(), {
    id: "rule-docs-invoice",
    pattern: "invoice",
    boxId: "docs"
  });
  const state = addCustomRule(
    {
      ...withDocs,
      items: [
        { id: "item-a", name: "invoice.png", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" },
        { id: "item-b", name: "invoice.txt", kind: "file", size: "1 KB", modified: "今天", boxId: "docs" },
        { id: "item-c", name: "setup.msi", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" }
      ]
    },
    {
      id: "rule-visuals-invoice",
      pattern: "invoice",
      boxId: "visuals"
    }
  );
  const previews = getClassificationRulePreviews(state, { sampleLimit: 1 });
  const packagePreview = previews.find((preview) => preview.boxId === "packages");

  assert.equal(previews[0].ruleId, "rule-visuals-invoice");
  assert.equal(previews[0].matches, 2);
  assert.equal(previews[0].inboxMatches, 1);
  assert.deepEqual(previews[0].samples, ["invoice.png"]);
  assert.deepEqual(previews[0].sampleExplanations[0].reasons, ["名称包含「invoice」"]);
  assert.equal(previews[1].ruleId, "rule-docs-invoice");
  assert.equal(previews[1].matches, 0);
  assert.equal(previews[1].shadowed, 2);
  assert.equal(previews[1].shadowedBy[0].ruleId, "rule-visuals-invoice");
  assert.equal(previews[1].shadowedBy[0].count, 2);
  assert.equal(packagePreview.matches, 1);
  assert.equal(packagePreview.inboxMatches, 1);
  assert.deepEqual(packagePreview.sampleExplanations[0].reasons, ["扩展名 .msi"]);
});

test("audits custom classification rules for conflicts and stale conditions", () => {
  const base = {
    ...buildDefaultState(),
    items: [
      { id: "item-a", name: "invoice.png", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" },
      { id: "item-b", name: "notes.txt", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" }
    ]
  };
  const withDocs = addCustomRule(base, {
    id: "rule-docs-invoice",
    pattern: "invoice",
    boxId: "docs"
  });
  const withVisuals = addCustomRule(withDocs, {
    id: "rule-visuals-invoice",
    pattern: "invoice",
    boxId: "visuals"
  });
  const state = addCustomRule(withVisuals, {
    id: "rule-strict-report",
    pattern: "all:.review path:Reports newer:7d",
    boxId: "docs"
  });

  const audit = getClassificationRuleAudit(state, { generatedAt: "2026-07-06T09:00:00.000Z" });
  const codes = audit.issues.map((issue) => issue.code);
  const conflictIssue = audit.issues.find((issue) => issue.code === "RULE_CONDITION_CONFLICT");
  const repairedConflict = repairClassificationRuleIssue(state, {
    ruleId: conflictIssue.ruleId,
    code: conflictIssue.code
  });

  assert.equal(audit.mode, "rule-audit");
  assert.equal(audit.generatedAt, "2026-07-06T09:00:00.000Z");
  assert.equal(audit.summary.custom, 3);
  assert.equal(audit.summary.defaults, 5);
  assert.ok(audit.summary.warnings >= 2);
  assert.ok(codes.includes("RULE_CONDITION_CONFLICT"));
  assert.ok(codes.includes("RULE_FULLY_SHADOWED"));
  assert.ok(codes.includes("RULE_ALL_NO_MATCHES"));
  assert.equal(conflictIssue.ruleId, "rule-docs-invoice");
  assert.equal(conflictIssue.repair.label, "删除低优先级冲突规则");
  assert.equal(conflictIssue.repair.auto, false);
  assert.equal(repairedConflict.customRules.some((rule) => rule.id === "rule-docs-invoice"), false);
  assert.match(audit.message, /规则校验发现/);
});

test("repairs an individual duplicate classification rule issue", () => {
  const first = addCustomRule(buildDefaultState(), {
    id: "rule-docs-invoice",
    pattern: "invoice",
    boxId: "docs"
  });
  const duplicate = addCustomRule(first, {
    id: "rule-docs-invoice-copy",
    pattern: "invoice",
    boxId: "docs"
  });
  const audit = getClassificationRuleAudit(duplicate);
  const duplicateIssue = audit.issues.find((issue) => issue.code === "RULE_DUPLICATE_CONDITIONS");
  const repaired = repairClassificationRuleIssue(duplicate, {
    ruleId: duplicateIssue.ruleId,
    code: duplicateIssue.code
  });

  assert.equal(duplicateIssue.repair.action, "delete-rule");
  assert.equal(duplicateIssue.repair.auto, true);
  assert.deepEqual(repaired.customRules.map((rule) => rule.id), ["rule-docs-invoice-copy"]);
  assert.match(repaired.auditTrail[0].message, /修复规则问题/);
});

test("bulk repairs only safe classification rule issues", () => {
  const base = addCustomRule(buildDefaultState(), {
    id: "rule-docs-invoice",
    pattern: "invoice",
    boxId: "docs"
  });
  const duplicate = addCustomRule(base, {
    id: "rule-docs-invoice-copy",
    pattern: "invoice",
    boxId: "docs"
  });
  const state = {
    ...duplicate,
    customRules: [
      ...duplicate.customRules,
      { id: "rule-empty", label: "空规则", boxId: "docs", extensions: [], keywords: [] },
      { id: "rule-missing", label: "丢失目标", boxId: "missing-box", keywords: ["orphan"] }
    ]
  };

  const audit = getClassificationRuleAudit(state);
  const repaired = repairClassificationRuleIssues(state);

  assert.equal(audit.summary.safeRepairs, 3);
  assert.deepEqual(repaired.customRules.map((rule) => rule.id), ["rule-docs-invoice-copy"]);
  assert.match(repaired.auditTrail[0].message, /批量修复规则问题/);
});

test("exports and imports custom classification rules", () => {
  const state = addCustomRule(buildDefaultState(), {
    id: "rule-reports",
    pattern: "all:*.report path:Reports newer:7d",
    boxId: "docs"
  });
  const exported = exportCustomRules(state, { exportedAt: "2026-07-06T09:00:00.000Z" });
  const parsed = JSON.parse(exported);
  const imported = importCustomRules(
    {
      ...buildDefaultState(),
      customRules: []
    },
    exported,
    { idPrefix: "imported" }
  );
  const duplicateImport = importCustomRules(imported, { rules: [imported.customRules[0]] }, { idPrefix: "imported" });
  const invalidImport = importCustomRules(imported, "{not json}");

  assert.equal(parsed.type, "cleardesker.customRules");
  assert.equal(parsed.rules[0].id, "rule-reports");
  assert.equal(parsed.rules[0].matchMode, "all");
  assert.equal(imported.customRules.length, 1);
  assert.equal(imported.customRules[0].id, "imported-rule-reports");
  assert.equal(imported.customRules[0].matchMode, "all");
  assert.deepEqual(imported.customRules[0].wildcards, ["*.report"]);
  assert.deepEqual(imported.customRules[0].pathKeywords, ["reports"]);
  assert.deepEqual(imported.customRules[0].timeConditions.map((condition) => condition.operator), ["newer"]);
  assert.deepEqual(imported.customRules[0].timeConditions.map((condition) => condition.days), [7]);
  assert.equal(duplicateImport.customRules.length, 2);
  assert.notEqual(duplicateImport.customRules[0].id, duplicateImport.customRules[1].id);
  assert.equal(invalidImport, imported);
});

test("moves selected items into a target box and clears selection", () => {
  const state = {
    ...buildDefaultState(),
    selectedIds: ["item-brief", "item-budget"]
  };
  const moved = moveItemsToBox(state, state.selectedIds, "docs");

  assert.equal(moved.items.find((item) => item.id === "item-brief").boxId, "docs");
  assert.equal(moved.items.find((item) => item.id === "item-budget").boxId, "docs");
  assert.deepEqual(moved.selectedIds, []);
});

test("moves selected items through boxes by keyboard step", () => {
  const state = {
    ...buildDefaultState(),
    selectedIds: ["item-brief", "item-budget"]
  };
  const movedNext = moveSelectionByBoxStep(state, "next");
  const movedPrevious = moveSelectionByBoxStep(state, "previous");
  const noSelection = { ...state, selectedIds: [] };
  const unchanged = moveSelectionByBoxStep(noSelection, "next");

  assert.equal(movedNext.items.find((item) => item.id === "item-brief").boxId, "docs");
  assert.equal(movedNext.items.find((item) => item.id === "item-budget").boxId, "docs");
  assert.deepEqual(movedNext.selectedIds, []);
  assert.equal(movedPrevious.items.find((item) => item.id === "item-brief").boxId, "portal");
  assert.equal(unchanged, noSelection);
});

test("selects items inside a marquee rectangle", () => {
  const state = {
    ...buildDefaultState(),
    selectedIds: ["item-budget"]
  };
  const itemRects = [
    { id: "item-brief", left: 10, top: 10, right: 90, bottom: 48 },
    { id: "item-screen", left: 96, top: 52, right: 180, bottom: 95 },
    { id: "item-budget", left: 140, top: 120, right: 210, bottom: 160 }
  ];
  const selected = selectItemsInRect(state, itemRects, { left: 0, top: 0, right: 100, bottom: 70 });
  const additive = selectItemsInRect(state, itemRects, { left: 100, top: 70, right: 0, bottom: 0 }, { additive: true });

  assert.deepEqual(selected.selectedIds, ["item-brief", "item-screen"]);
  assert.deepEqual(additive.selectedIds, ["item-budget", "item-brief", "item-screen"]);
});

test("stores and restores workspace undo checkpoints", () => {
  const initial = {
    ...buildDefaultState(new Date("2026-07-06T00:00:00.000Z")),
    selectedIds: ["item-brief"],
    lastArrangePlan: { stale: true },
    lastExecutionPreview: { stale: true },
    lastReconcileResult: { stale: true }
  };
  const moved = moveItemsToBox(initial, ["item-brief"], "docs");
  const undoable = pushWorkspaceUndo(moved, initial, "移动项目", {
    id: "undo-move",
    createdAt: "2026-07-06T09:00:00.000Z"
  });
  const unchanged = pushWorkspaceUndo(initial, initial, "无变化");
  const restored = restoreWorkspaceUndo(undoable);
  const hint = getWorkspaceUndoHint(undoable);

  assert.equal(undoable.workspaceUndoStack.length, 1);
  assert.equal(undoable.workspaceUndoStack[0].label, "移动项目");
  assert.deepEqual(hint, {
    id: "undo-move",
    label: "移动项目",
    createdAt: "2026-07-06T09:00:00.000Z",
    actionLabel: "撤销",
    message: "可撤销：移动项目"
  });
  assert.equal(unchanged.workspaceUndoStack.length, 0);
  assert.equal(moved.items.find((item) => item.id === "item-brief").boxId, "docs");
  assert.equal(restored.items.find((item) => item.id === "item-brief").boxId, "inbox");
  assert.deepEqual(restored.selectedIds, ["item-brief"]);
  assert.equal(restored.workspaceUndoStack.length, 0);
  assert.equal(getWorkspaceUndoHint(restored), null);
  assert.equal(restored.lastArrangePlan, null);
  assert.equal(restored.lastExecutionPreview, null);
  assert.equal(restored.lastReconcileResult, null);
});

test("toggles quick hide and peek workspace visibility with undo persistence", () => {
  const initial = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const hidden = setWorkspaceVisibility(initial, "hidden");
  const peek = setWorkspaceVisibility(hidden, "peek");
  const invalidHydrated = hydrateState({ ...initial, workspaceVisibility: "ghost" });
  const restored = restoreWorkspaceUndo(pushWorkspaceUndo(peek, hidden, "临时窥视桌面", {
    id: "undo-peek",
    createdAt: "2026-07-06T09:05:00.000Z"
  }));

  assert.equal(getWorkspaceVisibility(initial), "normal");
  assert.equal(getWorkspaceVisibility(hidden), "hidden");
  assert.equal(getWorkspaceVisibility(peek), "peek");
  assert.equal(getWorkspaceVisibility(invalidHydrated), "normal");
  assert.equal(getWorkspaceVisibility(restored), "hidden");
  assert.ok(peek.auditTrail[0].message.includes("临时窥视"));
});

test("builds workspace hotkey profile and blocks conflicting shortcuts", () => {
  const initial = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const profile = getWorkspaceHotkeyProfile(initial);
  const hideAction = matchWorkspaceHotkeyEvent(initial, {
    key: "h",
    ctrlKey: true,
    altKey: true,
    shiftKey: false,
    metaKey: false
  });
  const peekAction = matchWorkspaceHotkeyEvent(initial, {
    key: "P",
    ctrlKey: true,
    altKey: true,
    shiftKey: false,
    metaKey: false
  });
  const restored = matchWorkspaceHotkeyEvent(initial, {
    key: "r",
    ctrlKey: true,
    altKey: true,
    shiftKey: false,
    metaKey: false
  });
  const noUndoHijack = matchWorkspaceHotkeyEvent(initial, {
    key: "z",
    ctrlKey: true,
    altKey: false,
    shiftKey: false,
    metaKey: false
  });
  const customized = setWorkspaceHotkeyBinding(initial, "hide-workspace", { keys: "Ctrl+Z" });
  const customizedProfile = getWorkspaceHotkeyProfile(customized);
  const blockedConflict = matchWorkspaceHotkeyEvent(customized, {
    key: "z",
    ctrlKey: true,
    altKey: false,
    shiftKey: false,
    metaKey: false
  });
  const hydrated = hydrateState({ workspaceHotkeys: customized.workspaceHotkeys });

  assert.equal(profile.mode, "workspace-hotkey-profile");
  assert.equal(profile.status, "ready");
  assert.equal(profile.summary.total, 3);
  assert.equal(profile.summary.enabled, 3);
  assert.equal(profile.summary.active, 3);
  assert.equal(profile.summary.conflicts, 0);
  assert.equal(profile.nativeBinding.hostBindingReady, false);
  assert.equal(hideAction.visibility, "hidden");
  assert.equal(peekAction.visibility, "peek");
  assert.equal(restored.visibility, "normal");
  assert.equal(noUndoHijack, null);
  assert.equal(customized.workspaceHotkeys.find((binding) => binding.actionId === "hide-workspace").keys, "Ctrl+Z");
  assert.equal(customizedProfile.status, "warning");
  assert.ok(customizedProfile.conflicts.some((conflict) => conflict.type === "reserved"));
  assert.equal(blockedConflict, null);
  assert.equal(hydrated.workspaceHotkeys.find((binding) => binding.actionId === "hide-workspace").keys, "Ctrl+Z");
});

test("builds item context menus that move selected groups", () => {
  const state = {
    ...buildDefaultState(),
    selectedIds: ["item-brief", "item-budget"]
  };
  const menu = buildContextMenuModel(state, { type: "item", itemId: "item-brief" });
  const inboxMove = menu.items.find((item) => item.id === "move-to-box" && item.boxId === "inbox");
  const docsMove = menu.items.find((item) => item.id === "move-to-box" && item.boxId === "docs");

  assert.equal(menu.type, "item");
  assert.deepEqual(menu.moveIds, ["item-brief", "item-budget"]);
  assert.deepEqual(
    menu.items.filter((item) => item.group).map((item) => item.label),
    ["选择", "真实桌面", "移动到盒子"]
  );
  assert.equal(inboxMove.disabled, true);
  assert.equal(docsMove.disabled, false);
  assert.match(docsMove.label, /移动所选 2 项/);
  assert.equal(docsMove.tone, "move");
});

test("builds desktop item context menu open actions only for scanned paths", () => {
  const defaultMenu = buildContextMenuModel(buildDefaultState(), { type: "item", itemId: "item-brief" });
  const scannedState = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    items: [
      {
        id: "desktop-1",
        name: "notes.docx",
        kind: "file",
        size: "18 KB",
        modified: "今天",
        path: "C:/Users/Example/Desktop/notes.docx"
      },
      {
        id: "desktop-folder",
        name: "Projects",
        kind: "folder",
        size: "",
        modified: "今天",
        path: "C:/Users/Example/Desktop/Projects"
      }
    ]
  });
  const scannedMenu = buildContextMenuModel(scannedState, { type: "item", itemId: "desktop-1" });
  const folderMenu = buildContextMenuModel(scannedState, { type: "item", itemId: "desktop-folder" });
  const favoritedFolderMenu = buildContextMenuModel(
    togglePortalFavorite(scannedState, "C:/Users/Example/Desktop/Projects"),
    { type: "item", itemId: "desktop-folder" }
  );

  assert.equal(defaultMenu.items.find((item) => item.id === "open-desktop-item").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "reveal-desktop-item").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "copy-desktop-path").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "copy-desktop-name").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "copy-desktop-list").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "show-desktop-properties").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "rename-desktop-item").disabled, true);
  assert.equal(defaultMenu.items.find((item) => item.id === "preview-delete-desktop-item").disabled, true);
  assert.equal(scannedMenu.items.find((item) => item.id === "open-desktop-item").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "reveal-desktop-item").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "copy-desktop-path").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "copy-desktop-name").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "copy-desktop-list").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "show-desktop-properties").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "rename-desktop-item").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "preview-delete-desktop-item").disabled, false);
  assert.equal(scannedMenu.items.find((item) => item.id === "copy-desktop-path").tone, "system");
  assert.equal(scannedMenu.items.find((item) => item.id === "copy-desktop-name").tone, "system");
  assert.equal(scannedMenu.items.find((item) => item.id === "copy-desktop-list").tone, "system");
  assert.equal(scannedMenu.items.find((item) => item.id === "show-desktop-properties").tone, "system");
  assert.equal(scannedMenu.items.find((item) => item.id === "rename-desktop-item").tone, "primary");
  assert.equal(scannedMenu.items.find((item) => item.id === "preview-delete-desktop-item").tone, "danger");
  assert.equal(scannedMenu.items.some((item) => item.id === "open-desktop-folder-portal"), false);
  assert.equal(scannedMenu.items.some((item) => item.id === "toggle-desktop-folder-favorite"), false);
  assert.equal(folderMenu.items.find((item) => item.id === "open-desktop-folder-portal").label, "在门户中查看文件夹");
  assert.equal(folderMenu.items.find((item) => item.id === "open-desktop-folder-portal").disabled, false);
  assert.equal(folderMenu.items.find((item) => item.id === "open-desktop-folder-portal").tone, "primary");
  assert.equal(folderMenu.items.find((item) => item.id === "toggle-desktop-folder-favorite").label, "收藏到门户常用");
  assert.equal(folderMenu.items.find((item) => item.id === "toggle-desktop-folder-favorite").disabled, false);
  assert.equal(folderMenu.items.find((item) => item.id === "toggle-desktop-folder-favorite").tone, "system");
  assert.equal(favoritedFolderMenu.items.find((item) => item.id === "toggle-desktop-folder-favorite").label, "取消门户常用");
});

test("builds batch desktop delete menu only for selected real desktop paths", () => {
  const scannedState = {
    ...importDesktopSnapshot(buildDefaultState(), {
      path: "C:/Users/Example/Desktop",
      items: [
        {
          id: "desktop-1",
          name: "notes.docx",
          kind: "file",
          size: "18 KB",
          modified: "今天",
          path: "C:/Users/Example/Desktop/notes.docx"
        },
        {
          id: "desktop-2",
          name: "report.pdf",
          kind: "file",
          size: "22 KB",
          modified: "今天",
          path: "C:/Users/Example/Desktop/report.pdf"
        },
        {
          id: "desktop-folder",
          name: "Projects",
          kind: "folder",
          size: "",
          modified: "今天",
          path: "C:/Users/Example/Desktop/Projects"
        }
      ]
    }),
    selectedIds: ["desktop-1", "desktop-2"]
  };
  const batchMenu = buildContextMenuModel(scannedState, { type: "item", itemId: "desktop-1" });
  const batchOpen = batchMenu.items.find((item) => item.id === "open-desktop-item");
  const batchReveal = batchMenu.items.find((item) => item.id === "reveal-desktop-item");
  const batchCopy = batchMenu.items.find((item) => item.id === "copy-desktop-path");
  const batchCopyName = batchMenu.items.find((item) => item.id === "copy-desktop-name");
  const batchCopyList = batchMenu.items.find((item) => item.id === "copy-desktop-list");
  const batchProperties = batchMenu.items.find((item) => item.id === "show-desktop-properties");
  const batchRename = batchMenu.items.find((item) => item.id === "rename-desktop-item");
  const batchDelete = batchMenu.items.find((item) => item.id === "preview-delete-desktop-item");
  const mixedMenu = buildContextMenuModel(
    {
      ...scannedState,
      items: [...scannedState.items, { id: "virtual-1", name: "virtual.txt", kind: "file", size: "1 KB", modified: "今天", boxId: "inbox" }],
      selectedIds: ["desktop-1", "virtual-1"]
    },
    { type: "item", itemId: "desktop-1" }
  );
  const mixedOpen = mixedMenu.items.find((item) => item.id === "open-desktop-item");
  const mixedReveal = mixedMenu.items.find((item) => item.id === "reveal-desktop-item");
  const mixedCopy = mixedMenu.items.find((item) => item.id === "copy-desktop-path");
  const mixedCopyName = mixedMenu.items.find((item) => item.id === "copy-desktop-name");
  const mixedCopyList = mixedMenu.items.find((item) => item.id === "copy-desktop-list");
  const mixedProperties = mixedMenu.items.find((item) => item.id === "show-desktop-properties");
  const mixedRename = mixedMenu.items.find((item) => item.id === "rename-desktop-item");
  const mixedDelete = mixedMenu.items.find((item) => item.id === "preview-delete-desktop-item");

  assert.equal(batchOpen.label, "打开所选 2 项预检");
  assert.equal(batchOpen.disabled, false);
  assert.equal(batchReveal.label, "定位所选 2 项位置");
  assert.equal(batchReveal.disabled, false);
  assert.equal(batchCopy.label, "复制所选 2 项路径");
  assert.equal(batchCopy.disabled, false);
  assert.equal(batchCopyName.label, "复制所选 2 项名称");
  assert.equal(batchCopyName.disabled, false);
  assert.equal(batchCopyList.label, "复制所选 2 项清单");
  assert.equal(batchCopyList.disabled, false);
  assert.equal(batchProperties.label, "查看所选 2 项属性");
  assert.equal(batchProperties.disabled, false);
  assert.equal(batchRename.label, "批量重命名 2 项预案");
  assert.equal(batchRename.disabled, false);
  assert.equal(batchDelete.label, "删除所选 2 项预案");
  assert.equal(batchDelete.disabled, false);
  assert.equal(mixedOpen.label, "打开项目");
  assert.equal(mixedOpen.disabled, true);
  assert.equal(mixedReveal.label, "打开所在位置");
  assert.equal(mixedReveal.disabled, true);
  assert.equal(mixedCopy.label, "复制路径");
  assert.equal(mixedCopy.disabled, true);
  assert.equal(mixedCopyName.label, "复制名称");
  assert.equal(mixedCopyName.disabled, true);
  assert.equal(mixedCopyList.label, "复制清单");
  assert.equal(mixedCopyList.disabled, true);
  assert.equal(mixedProperties.label, "查看属性");
  assert.equal(mixedProperties.disabled, true);
  assert.equal(mixedRename.label, "重命名预案");
  assert.equal(mixedRename.disabled, true);
  assert.equal(mixedDelete.label, "删除预案");
  assert.equal(mixedDelete.disabled, true);

  const selectedFolderMenu = buildContextMenuModel(
    {
      ...scannedState,
      selectedIds: ["desktop-folder", "desktop-1"]
    },
    { type: "item", itemId: "desktop-folder" }
  );
  assert.equal(selectedFolderMenu.items.find((item) => item.id === "open-desktop-folder-portal").disabled, true);
  assert.equal(selectedFolderMenu.items.find((item) => item.id === "toggle-desktop-folder-favorite").disabled, true);
});

test("builds safe desktop rename previews without filesystem writes", () => {
  const state = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    items: [
      {
        id: "desktop-1",
        name: "notes.docx",
        kind: "file",
        size: "18 KB",
        modified: "今天",
        path: "C:/Users/Example/Desktop/notes.docx"
      },
      {
        id: "desktop-2",
        name: "budget.xlsx",
        kind: "file",
        size: "22 KB",
        modified: "今天",
        path: "C:/Users/Example/Desktop/budget.xlsx"
      }
    ]
  });

  const ready = buildRenamePreview(state, "desktop-1", "notes-final.docx", {
    generatedAt: "2026-07-06T00:00:00.000Z"
  });
  const draft = buildRenamePreview(state, "desktop-1", "notes.docx", { draft: true });
  const sameName = buildRenamePreview(state, "desktop-1", "notes.docx");
  const conflict = buildRenamePreview(state, "desktop-1", "budget.xlsx");
  const invalid = buildRenamePreview(state, "desktop-1", "bad/name.docx");
  const empty = buildRenamePreview(state, "desktop-1", "   ");
  const missingPath = buildRenamePreview(
    {
      ...state,
      items: [{ ...state.items.find((item) => item.id === "desktop-1"), path: "" }]
    },
    "desktop-1",
    "notes-final.docx"
  );

  assert.equal(ready.mode, "rename-preview-only");
  assert.equal(ready.summary.ready, 1);
  assert.equal(ready.summary.blocked, 0);
  assert.equal(ready.action.status, "ready");
  assert.equal(ready.action.fromPath, "C:/Users/Example/Desktop/notes.docx");
  assert.equal(ready.action.toPath, "C:/Users/Example/Desktop/notes-final.docx");
  assert.equal(draft.action.status, "draft");
  assert.equal(sameName.action.status, "blocked");
  assert.equal(conflict.action.reason, "同目录已存在同名项目");
  assert.equal(invalid.action.status, "blocked");
  assert.equal(empty.action.reason, "新名称不能为空");
  assert.equal(missingPath.action.reason, "缺少真实桌面路径");
});

test("builds batch desktop rename previews with numbering and extension preservation", () => {
  const state = {
    ...importDesktopSnapshot(buildDefaultState(), {
      path: "C:/Users/Example/Desktop",
      items: [
        {
          id: "desktop-1",
          name: "notes.docx",
          kind: "file",
          size: "18 KB",
          modified: "今天",
          path: "C:/Users/Example/Desktop/notes.docx"
        },
        {
          id: "desktop-2",
          name: "report.pdf",
          kind: "file",
          size: "22 KB",
          modified: "今天",
          path: "C:/Users/Example/Desktop/report.pdf"
        },
        {
          id: "desktop-3",
          name: "Projects",
          kind: "folder",
          size: "文件夹",
          modified: "今天",
          path: "C:/Users/Example/Desktop/Projects"
        }
      ]
    }),
    selectedIds: ["desktop-1", "desktop-2", "desktop-3"]
  };

  const draft = buildBatchRenamePreview(state, state.selectedIds, { draft: true });
  const ready = buildBatchRenamePreview(state, state.selectedIds, { prefix: "Archive", startIndex: 7 });
  const emptyPrefix = buildBatchRenamePreview(state, state.selectedIds, { prefix: "   " });
  const duplicateExisting = buildBatchRenamePreview(state, ["desktop-1"], {
    prefix: "Archive",
    startIndex: 7,
    existingPaths: ["C:/Users/Example/Desktop/Archive-07.docx"]
  });

  assert.equal(draft.mode, "rename-batch-preview-only");
  assert.equal(draft.summary.draft, 3);
  assert.equal(ready.summary.ready, 3);
  assert.equal(ready.summary.blocked, 0);
  assert.equal(ready.actions[0].proposedName, "Archive-07.docx");
  assert.equal(ready.actions[1].proposedName, "Archive-08.pdf");
  assert.equal(ready.actions[2].proposedName, "Archive-09");
  assert.equal(ready.actions[0].toPath, "C:/Users/Example/Desktop/Archive-07.docx");
  assert.equal(emptyPrefix.summary.blocked, 3);
  assert.equal(emptyPrefix.actions[0].reason, "批量前缀不能为空");
  assert.equal(duplicateExisting.actions[0].reason, "同目录已存在同名项目");
});

test("builds drag feedback models for single and selected item groups", () => {
  const state = {
    ...buildDefaultState(),
    selectedIds: ["item-brief", "item-budget"]
  };
  const single = buildItemDragModel(state, "item-screen");
  const group = buildItemDragModel(state, "item-brief");

  assert.deepEqual(single.ids, ["item-screen"]);
  assert.equal(single.count, 1);
  assert.equal(single.title, "桌面截图_待归档.png");
  assert.equal(single.subtitle, "收件箱");
  assert.deepEqual(group.ids, ["item-brief", "item-budget"]);
  assert.equal(group.count, 2);
  assert.equal(group.title, "移动 2 项");
  assert.equal(group.subtitle, "收件箱");
});

test("builds box context menus with disabled no-op moves", () => {
  const state = {
    ...buildDefaultState(),
    selectedIds: ["item-doc"]
  };
  const docsMenu = buildContextMenuModel(state, { type: "box", boxId: "docs" });
  const inboxMenu = buildContextMenuModel({ ...state, selectedIds: [] }, { type: "box", boxId: "inbox" });

  assert.equal(docsMenu.items.find((item) => item.id === "move-selected-here").disabled, true);
  assert.equal(inboxMenu.items.find((item) => item.id === "move-selected-here").disabled, true);
  assert.deepEqual(
    docsMenu.items.filter((item) => item.group).map((item) => item.label),
    ["同步", "选择与移动", "盒子状态"]
  );
  assert.equal(docsMenu.items.find((item) => item.id === "select-box-items").disabled, false);
  assert.ok(docsMenu.items.some((item) => item.id === "refresh-current-box"));
  assert.ok(docsMenu.items.some((item) => item.id === "refresh-desktop-box"));
  assert.equal(docsMenu.items.find((item) => item.id === "clear-context-selection").disabled, false);
  assert.equal(inboxMenu.items.find((item) => item.id === "clear-context-selection").disabled, true);
});

test("builds portal context menus for quick mapped folder actions", () => {
  const state = {
    ...buildDefaultState(),
    portalItems: [
      { id: "portal-file", name: "README.md", kind: "file", path: "C:/Root/README.md" },
      { id: "portal-folder", name: "docs", kind: "folder", path: "C:/Root/docs" }
    ]
  };
  const fileMenu = buildContextMenuModel(state, { type: "portal-item", itemId: "portal-file" });
  const folderMenu = buildContextMenuModel(state, { type: "portal-item", itemId: "portal-folder" });
  const portalBoxMenu = buildContextMenuModel(state, { type: "box", boxId: "portal" });
  const docsBoxMenu = buildContextMenuModel(state, { type: "box", boxId: "docs" });

  assert.equal(fileMenu.type, "portal-item");
  assert.deepEqual(
    fileMenu.items.filter((item) => item.group).map((item) => item.label),
    ["文件夹门户", "同步"]
  );
  assert.ok(fileMenu.items.some((item) => item.id === "open-portal-item" && item.disabled === false));
  assert.ok(fileMenu.items.some((item) => item.id === "reveal-portal-item" && item.disabled === false));
  assert.ok(!fileMenu.items.some((item) => item.id === "enter-portal-folder"));
  assert.ok(folderMenu.items.some((item) => item.id === "enter-portal-folder" && item.disabled === false));
  assert.ok(!folderMenu.items.some((item) => item.id === "open-portal-item"));
  assert.deepEqual(
    portalBoxMenu.items.filter((item) => item.group).map((item) => item.label),
    ["同步", "选择与移动", "盒子状态"]
  );
  assert.ok(portalBoxMenu.items.some((item) => item.id === "refresh-portal-box"));
  assert.ok(!portalBoxMenu.items.some((item) => item.id === "refresh-current-box"));
  assert.ok(!portalBoxMenu.items.some((item) => item.id === "refresh-desktop-box"));
  assert.equal(portalBoxMenu.items.find((item) => item.id === "clear-context-selection").disabled, true);
  assert.ok(!docsBoxMenu.items.some((item) => item.id === "refresh-portal-box"));
});

test("clamps box layout to desktop bounds", () => {
  const box = clampBox({ id: "x", x: 9999, y: -50, width: 100, height: 80 }, { width: 500, height: 360 });

  assert.equal(box.width, 240);
  assert.equal(box.height, 160);
  assert.equal(box.x, 260);
  assert.equal(box.y, 0);
});

test("snaps boxes to stage edges and neighboring boxes", () => {
  const boxes = [
    { id: "a", x: 24, y: 24, width: 300, height: 180 },
    { id: "b", x: 400, y: 120, width: 240, height: 160 }
  ];
  const edgeSnap = getBoxSnap({ id: "a", x: 7, y: 10, width: 300, height: 180 }, boxes, { width: 900, height: 600 });
  const neighborSnap = getBoxSnap({ id: "a", x: 389, y: 121, width: 300, height: 180 }, boxes, { width: 900, height: 600 });

  assert.equal(edgeSnap.x, 0);
  assert.equal(edgeSnap.y, 0);
  assert.deepEqual(edgeSnap.guides.map((guide) => guide.axis).sort(), ["x", "y"]);
  assert.equal(neighborSnap.x, 400);
  assert.equal(neighborSnap.y, 120);
  assert.equal(neighborSnap.snapped, true);
});

test("snaps boxes to configurable workspace grid", () => {
  const state = buildDefaultState();
  const fine = setWorkspaceGridSize(state, 16);
  const hydrated = hydrateState({ gridSize: 40 });
  const invalidHydrated = hydrateState({ gridSize: 17 });
  const boxes = [{ id: "a", x: 320, y: 260, width: 300, height: 180 }];
  const gridSnap = getBoxSnap({ id: "a", x: 35, y: 49, width: 300, height: 180 }, boxes, { width: 900, height: 600 }, { gridSize: 16, threshold: 4 });
  const resized = updateBox(
    fine,
    "docs",
    { x: 53, y: 77, width: 377, height: 233 },
    { width: 900, height: 700 },
    { snapToGrid: true, gridSize: 16 }
  );
  const directSnap = snapBoxToGrid({ id: "x", x: 53, y: 77, width: 377, height: 233 }, { width: 900, height: 700 }, 16);
  const docs = resized.boxes.find((box) => box.id === "docs");

  assert.equal(getWorkspaceGridSize(state), 24);
  assert.equal(fine.gridSize, 16);
  assert.equal(hydrated.gridSize, 40);
  assert.equal(invalidHydrated.gridSize, 24);
  assert.equal(gridSnap.x, 32);
  assert.equal(gridSnap.y, 48);
  assert.equal(gridSnap.snapped, true);
  assert.equal(docs.x, 48);
  assert.equal(docs.y, 80);
  assert.equal(docs.width, 384);
  assert.equal(docs.height, 240);
  assert.equal(directSnap.width, 384);
  assert.equal(directSnap.height, 240);
});

test("switches workspace display profiles and clamps boxes to active displays", () => {
  const state = buildDefaultState();
  const horizontal = setWorkspaceDisplayProfile(state, "dual-horizontal");
  const vertical = setWorkspaceDisplayProfile(horizontal, "dual-vertical");
  const invalidHydrated = hydrateState({ displayProfile: "wall" });
  const wideHydrated = hydrateState({
    displayProfile: "dual-horizontal",
    boxes: [{ id: "docs", x: 2500, y: 40, width: 350, height: 240 }]
  });
  const migrationPreview = getWorkspaceDisplayMigrationPreview(wideHydrated, "single");
  const single = setWorkspaceDisplayProfile(wideHydrated, "single");
  const docsWide = wideHydrated.boxes.find((box) => box.id === "docs");
  const docsSingle = single.boxes.find((box) => box.id === "docs");

  assert.equal(getWorkspaceDisplayProfile(state), "single");
  assert.equal(horizontal.displayProfile, "dual-horizontal");
  assert.deepEqual(getWorkspaceDisplayBounds(horizontal), { width: 2880, height: 860 });
  assert.equal(vertical.displayProfile, "dual-vertical");
  assert.deepEqual(getWorkspaceDisplayBounds(vertical), { width: 1440, height: 1720 });
  assert.equal(invalidHydrated.displayProfile, "single");
  assert.equal(docsWide.x, 2500);
  assert.equal(migrationPreview.severity, "warning");
  assert.equal(migrationPreview.currentLabel, "双屏横向");
  assert.equal(migrationPreview.targetLabel, "单屏");
  assert.equal(migrationPreview.migratedCount, 1);
  assert.equal(migrationPreview.migratedBoxes[0].id, "docs");
  assert.deepEqual(migrationPreview.migratedBoxes[0].from, { x: 2500, y: 40, width: 350, height: 240 });
  assert.deepEqual(migrationPreview.migratedBoxes[0].to, { x: 1090, y: 40, width: 350, height: 240 });
  assert.equal(single.displayProfile, "single");
  assert.equal(docsSingle.x, 1090);
  assert.equal(single.lastDisplayMigration.migratedCount, 1);
  assert.match(single.lastDisplayMigration.message, /迁移 1 个盒子/);
});

test("analyzes real screen profiles against workspace display layouts", () => {
  const singleProfile = {
    capturedAt: "2026-07-06T09:00:00.000Z",
    source: "browser-screen",
    viewport: { width: 1280, height: 720 },
    screen: {
      width: 1920,
      height: 1080,
      availWidth: 1920,
      availHeight: 1040,
      devicePixelRatio: 1,
      orientationType: "landscape-primary"
    }
  };
  const single = setWorkspaceScreenProfile(buildDefaultState(), singleProfile);
  const dualOnSingleScreen = setWorkspaceDisplayProfile(single, "dual-horizontal");
  const dualOnSingleAnalysis = getWorkspaceScreenProfileAnalysis(dualOnSingleScreen, single.screenProfile);
  const dualProfile = {
    capturedAt: "2026-07-06T09:05:00.000Z",
    source: "window-management",
    viewport: { width: 1600, height: 900 },
    screens: [
      { left: 0, top: 0, width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, isPrimary: true },
      { left: 1920, top: 0, width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, isCurrent: true }
    ]
  };
  const dual = setWorkspaceScreenProfile(dualOnSingleScreen, dualProfile);
  const hydrated = hydrateState({ screenProfile: dualProfile, displayProfile: "dual-horizontal" });
  const permissionPrompt = setWorkspaceScreenProfile(buildDefaultState(), {
    ...singleProfile,
    nativeSupport: true,
    permissionStatus: "prompt"
  });
  const permissionDenied = setWorkspaceScreenProfile(buildDefaultState(), {
    ...singleProfile,
    nativeSupport: true,
    permissionStatus: "denied"
  });
  const permissionError = setWorkspaceScreenProfile(buildDefaultState(), {
    ...singleProfile,
    nativeSupport: true,
    permissionStatus: "error",
    permissionError: "NotAllowedError"
  });
  const unsupported = setWorkspaceScreenProfile(buildDefaultState(), {
    ...singleProfile,
    nativeSupport: false,
    permissionStatus: "unsupported"
  });
  const promptDiagnosticCodes = permissionPrompt.screenProfileAnalysis.diagnostics.map((entry) => entry.code);
  const deniedDiagnosticCodes = permissionDenied.screenProfileAnalysis.diagnostics.map((entry) => entry.code);
  const errorDiagnosticCodes = permissionError.screenProfileAnalysis.diagnostics.map((entry) => entry.code);
  const unsupportedDiagnosticCodes = unsupported.screenProfileAnalysis.diagnostics.map((entry) => entry.code);
  const exportedDiagnostics = exportWorkspaceScreenProfileDiagnostics(permissionDenied, {
    exportedAt: "2026-07-06T09:10:00.000Z"
  });
  const exportedDiagnosticsPayload = JSON.parse(exportedDiagnostics);

  assert.equal(single.screenProfileAnalysis.mode, "workspace-screen-profile");
  assert.equal(single.screenProfileAnalysis.recommendedProfile, "single");
  assert.equal(single.screenProfileAnalysis.severity, "info");
  assert.equal(dualOnSingleAnalysis.recommendedProfile, "single");
  assert.equal(dualOnSingleAnalysis.severity, "warning");
  assert.equal(dualOnSingleAnalysis.clipped, true);
  assert.equal(dual.screenProfile.displayCount, 2);
  assert.equal(dual.screenProfile.virtualBounds.width, 3840);
  assert.equal(dual.screenProfileAnalysis.recommendedProfile, "dual-horizontal");
  assert.equal(dual.screenProfileAnalysis.severity, "info");
  assert.equal(hydrated.screenProfileAnalysis.recommendedProfile, "dual-horizontal");
  assert.equal(permissionPrompt.screenProfile.nativeSupport, true);
  assert.equal(permissionPrompt.screenProfileAnalysis.permissionStatus, "prompt");
  assert.equal(permissionPrompt.screenProfileAnalysis.canRequestNativeProfile, true);
  assert.equal(permissionPrompt.screenProfileAnalysis.severity, "info");
  assert.ok(promptDiagnosticCodes.includes("SCREEN_NATIVE_PERMISSION_PROMPT"));
  assert.equal(permissionDenied.screenProfileAnalysis.permissionStatus, "denied");
  assert.equal(permissionDenied.screenProfileAnalysis.canRequestNativeProfile, false);
  assert.equal(permissionDenied.screenProfileAnalysis.severity, "warning");
  assert.ok(deniedDiagnosticCodes.includes("SCREEN_NATIVE_PERMISSION_DENIED"));
  assert.equal(permissionError.screenProfileAnalysis.permissionError, "NotAllowedError");
  assert.equal(permissionError.screenProfileAnalysis.severity, "warning");
  assert.ok(errorDiagnosticCodes.includes("SCREEN_NATIVE_CAPTURE_ERROR"));
  assert.ok(unsupportedDiagnosticCodes.includes("SCREEN_NATIVE_UNSUPPORTED"));
  assert.equal(exportedDiagnosticsPayload.type, "cleardesker.workspaceScreenProfileDiagnostics");
  assert.equal(exportedDiagnosticsPayload.version, 1);
  assert.equal(exportedDiagnosticsPayload.exportedAt, "2026-07-06T09:10:00.000Z");
  assert.equal(exportedDiagnosticsPayload.status, "warning");
  assert.equal(exportedDiagnosticsPayload.summary.permissionStatus, "denied");
  assert.equal(exportedDiagnosticsPayload.summary.warningCount, 1);
  assert.equal(exportedDiagnosticsPayload.screenProfile.permissionStatus, "denied");
  assert.ok(exportedDiagnosticsPayload.diagnostics.some((entry) => entry.code === "SCREEN_NATIVE_PERMISSION_DENIED"));
});

test("reports desktop health after auto arrange", () => {
  const arranged = organizeInbox(buildDefaultState());
  const health = getDesktopHealth(arranged);

  assert.equal(health.totalItems, 10);
  assert.equal(health.inboxCount, 1);
  assert.equal(health.arrangedRatio, 90);
});

test("updates a box while keeping stable minimum dimensions", () => {
  const state = buildDefaultState();
  const next = updateBox(state, "docs", { width: 10, height: 10, x: -100, y: 900 }, { width: 800, height: 600 });
  const docs = next.boxes.find((box) => box.id === "docs");

  assert.equal(docs.width, 240);
  assert.equal(docs.height, 160);
  assert.equal(docs.x, 0);
  assert.equal(docs.y, 440);
});

test("toggles normal box list and multi-column views", () => {
  const state = buildDefaultState();
  const columns = toggleBoxViewMode(state, "docs");
  const list = toggleBoxViewMode(columns, "docs");
  const compact = toggleBoxDensity(state, "docs");
  const columnsCompact = toggleBoxDensity(columns, "docs");
  const comfortable = toggleBoxDensity(compact, "docs");
  const portalDensityAttempt = toggleBoxDensity(compact, "portal");
  const portalAttempt = toggleBoxViewMode(columns, "portal");
  const docsMenu = buildContextMenuModel(columnsCompact, { type: "box", boxId: "docs" });
  const portalMenu = buildContextMenuModel(columns, { type: "box", boxId: "portal" });

  assert.equal(state.boxes.find((box) => box.id === "docs").viewMode, "list");
  assert.equal(state.boxes.find((box) => box.id === "docs").density, "comfortable");
  assert.equal(columns.boxes.find((box) => box.id === "docs").viewMode, "columns");
  assert.equal(list.boxes.find((box) => box.id === "docs").viewMode, "list");
  assert.equal(compact.boxes.find((box) => box.id === "docs").density, "compact");
  assert.equal(comfortable.boxes.find((box) => box.id === "docs").density, "comfortable");
  assert.equal(portalAttempt, columns);
  assert.equal(portalDensityAttempt, compact);
  assert.equal(docsMenu.items.find((item) => item.id === "toggle-box-view").label, "切换为单列列表");
  assert.equal(docsMenu.items.find((item) => item.id === "toggle-box-density").label, "切换为舒适密度");
  assert.ok(!portalMenu.items.some((item) => item.id === "toggle-box-view"));
  assert.ok(!portalMenu.items.some((item) => item.id === "toggle-box-density"));
});

test("saves, restores, and deletes workspace snapshots", () => {
  const initial = setWorkspaceBoxAppearance(
    setWorkspaceDisplayProfile(
      setWorkspaceGridSize(buildDefaultState(new Date("2026-07-06T00:00:00.000Z")), 32),
      "dual-horizontal"
    ),
    "glass"
  );
  const snapshotted = createWorkspaceSnapshot(initial, {
    id: "snapshot-layout",
    name: "Baseline",
    createdAt: "2026-07-06T08:00:00.000Z"
  });
  const moved = moveItemsToBox(
    updateBox(
      setWorkspaceBoxAppearance(
        setWorkspaceDisplayProfile(setWorkspaceGridSize(toggleBoxDensity(toggleBoxViewMode(snapshotted, "docs"), "docs"), 16), "single"),
        "translucent"
      ),
      "docs",
      { x: 120, y: 180, width: 420 }
    ),
    ["item-brief"],
    "docs"
  );
  const dirty = {
    ...moved,
    selectedIds: ["item-brief"],
    lastArrangePlan: { stale: true },
    lastExecutionPreview: { stale: true }
  };
  const versioned = createWorkspaceSnapshot(dirty, {
    id: "snapshot-dirty",
    name: "Dirty version",
    createdAt: "2026-07-06T08:30:00.000Z"
  });
  const versionComparison = getWorkspaceSnapshotVersionComparison(versioned, "snapshot-dirty", {
    generatedAt: "2026-07-06T08:40:00.000Z"
  });
  const explicitVersionComparison = getWorkspaceSnapshotVersionComparison(versioned, "snapshot-dirty", {
    compareSnapshotId: "snapshot-layout",
    generatedAt: "2026-07-06T08:41:00.000Z"
  });
  const exportedVersionComparison = exportWorkspaceSnapshotVersionComparison(versioned, "snapshot-dirty", {
    compareSnapshotId: "snapshot-layout",
    exportedAt: "2026-07-06T08:42:00.000Z",
    generatedAt: "2026-07-06T08:41:30.000Z"
  });
  const exportedVersionComparisonPayload = JSON.parse(exportedVersionComparison);
  const versionedAgain = createWorkspaceSnapshot(versioned, {
    id: "snapshot-dirty-copy",
    name: "Dirty copy",
    createdAt: "2026-07-06T08:50:00.000Z"
  });
  const versionComparisonBatch = getWorkspaceSnapshotVersionComparisonBatch(versionedAgain, {
    generatedAt: "2026-07-06T08:55:00.000Z"
  });
  const changedVersionComparisonBatch = getWorkspaceSnapshotVersionComparisonBatch(versionedAgain, {
    filter: "changed",
    generatedAt: "2026-07-06T08:56:00.000Z"
  });
  const cleanVersionComparisonBatch = getWorkspaceSnapshotVersionComparisonBatch(versionedAgain, {
    filter: "clean",
    generatedAt: "2026-07-06T08:57:00.000Z"
  });
  const boxesVersionComparisonBatch = getWorkspaceSnapshotVersionComparisonBatch(versionedAgain, {
    filter: "boxes",
    generatedAt: "2026-07-06T08:58:00.000Z"
  });
  const exportedVersionComparisonBatch = exportWorkspaceSnapshotVersionComparisonBatch(versionedAgain, {
    filter: "boxes",
    exportedAt: "2026-07-06T08:59:00.000Z",
    generatedAt: "2026-07-06T08:58:30.000Z"
  });
  const exportedVersionComparisonBatchPayload = JSON.parse(exportedVersionComparisonBatch);
  const dirtyDiff = getWorkspaceSnapshotDiff(dirty, "snapshot-layout");
  const restorePreview = getWorkspaceSnapshotRestorePreview(dirty, "snapshot-layout");
  const rehearsalReport = getWorkspaceSnapshotRehearsalReport(dirty, "snapshot-layout", {
    generatedAt: "2026-07-06T09:30:00.000Z"
  });
  const restoreStrategyComparison = getWorkspaceSnapshotRestoreStrategyComparison(dirty, "snapshot-layout");
  const exportedRestoreStrategyComparison = exportWorkspaceSnapshotRestoreStrategyComparison(dirty, "snapshot-layout", {
    exportedAt: "2026-07-06T09:31:00.000Z"
  });
  const exportedRestoreStrategyComparisonPayload = JSON.parse(exportedRestoreStrategyComparison);
  const missingItemState = {
    ...dirty,
    items: dirty.items.filter((item) => item.id !== "item-brief")
  };
  const missingItemPreview = getWorkspaceSnapshotRestorePreview(
    missingItemState,
    "snapshot-layout"
  );
  const missingItemAudit = getWorkspaceSnapshotMissingItemAudit(missingItemState, "snapshot-layout");
  const highRiskRestoreStrategyComparison = getWorkspaceSnapshotRestoreStrategyComparison(missingItemState, "snapshot-layout");
  const highRiskRehearsalReport = getWorkspaceSnapshotRehearsalReport(missingItemState, "snapshot-layout", {
    generatedAt: "2026-07-06T09:35:00.000Z"
  });
  const dirtyBoxScope = moveItemsToBox(dirty, ["item-doc"], "inbox");
  const boxRestorePreview = getWorkspaceSnapshotBoxRestorePreview(dirtyBoxScope, "snapshot-layout", "docs");
  const boxRestored = restoreWorkspaceSnapshotBox(dirtyBoxScope, "snapshot-layout", "docs", {
    restoredAt: "2026-07-06T09:45:00.000Z"
  });
  const noopBoxRestore = restoreWorkspaceSnapshotBox(boxRestored, "snapshot-layout", "docs");
  const boxRestoredDiagnosticView = getWorkspaceSnapshotDiagnosticView(boxRestored, { filter: "restore" });
  const nameRecoveredAudit = getWorkspaceSnapshotMissingItemAudit(
    {
      ...missingItemState,
      lastDesktopScan: { path: "C:/Users/Example/Desktop", scannedAt: "2026-07-06T10:20:00.000Z", total: 10, returned: 10 },
      items: [
        ...missingItemState.items,
        {
          ...dirty.items.find((item) => item.id === "item-brief"),
          id: "desktop-recovered-brief",
          source: "desktop",
          path: "C:/Users/Example/Desktop/todo.todo"
        }
      ]
    },
    "snapshot-layout"
  );
  const blockedHighRiskRestore = restoreWorkspaceSnapshot(missingItemState, "snapshot-layout");
  const confirmedHighRiskRestore = restoreWorkspaceSnapshot(missingItemState, "snapshot-layout", { confirmHighRisk: true });
  const restored = restoreWorkspaceSnapshot(dirty, "snapshot-layout");
  const restoredDiff = getWorkspaceSnapshotDiff(restored, "snapshot-layout");
  const cleanRestorePreview = getWorkspaceSnapshotRestorePreview(restored, "snapshot-layout");
  const cleanRestoreStrategyComparison = getWorkspaceSnapshotRestoreStrategyComparison(restored, "snapshot-layout");
  const convergenceReviewState = pushWorkspaceUndo(
    {
      ...restored,
      workspaceSnapshotDiagnostics: [...restored.workspaceSnapshotDiagnostics, ...boxRestored.workspaceSnapshotDiagnostics]
    },
    dirty,
    "收敛前状态",
    { id: "undo-convergence", createdAt: "2026-07-06T10:03:00.000Z" }
  );
  const convergenceReview = getWorkspaceSnapshotConvergenceReview(convergenceReviewState, {
    generatedAt: "2026-07-06T10:04:00.000Z"
  });
  const boxConvergenceReview = getWorkspaceSnapshotConvergenceReview(convergenceReviewState, {
    filter: "box",
    generatedAt: "2026-07-06T10:04:10.000Z"
  });
  const exportedConvergenceReview = exportWorkspaceSnapshotConvergenceReview(convergenceReviewState, {
    filter: "box",
    exportedAt: "2026-07-06T10:04:30.000Z",
    generatedAt: "2026-07-06T10:04:00.000Z"
  });
  const exportedConvergenceReviewPayload = JSON.parse(exportedConvergenceReview);
  const benchmarkReport = getWorkspaceSnapshotBenchmarkReport(convergenceReviewState, {
    generatedAt: "2026-07-06T10:06:00.000Z"
  });
  const bridgeStatusState = setNativeBridgeStatus(convergenceReviewState, {
    mode: "native-bridge-status",
    source: "dev-server",
    checkedAt: "2026-07-06T10:05:20.000Z",
    host: {
      port: 4178,
      root: "C:/Users/Example/ClearDesker",
      processId: 1234
    },
    capabilities: {
      desktopScan: true,
      folderPortal: true,
      arrangeDryRun: true,
      arrangeExecute: true,
      arrangeUndo: true,
      arrangeReconcile: true,
      desktopRename: true,
      desktopDelete: true,
      portalOpen: true,
      portalDiagnostics: true,
      resourceBudget: true,
      nativeHostSmoke: true,
      strongConfirmation: true,
      protectedRoots: true,
      tokenPreflight: true
    },
    summary: {
      endpointCount: 16,
      filesystemBridgeReady: true,
      safetyPromptsReady: true,
      diagnosticsReady: true,
      shellContractReady: true,
      hostSmokeReady: true,
      resourceBudgetReady: true,
      nativeShellReady: false,
      missingNativeCount: 4
    },
    endpoints: [
      { id: "desktop-scan", method: "GET", path: "/api/desktop", status: "available" },
      { id: "native-shell-contract", method: "GET", path: "/api/native/shell-contract", status: "available" },
      { id: "native-host-smoke", method: "GET", path: "/api/native/host-smoke", status: "available" }
    ],
    missingNative: ["desktop-overlay", "global-hotkeys", "startup-resident", "tray-lifecycle"],
    nextStep: "真实桌面桥接已具备迁入原生宿主的开发期基线。"
  });
  const bridgeStatusBenchmarkReport = getWorkspaceSnapshotBenchmarkReport(bridgeStatusState, {
    generatedAt: "2026-07-06T10:06:05.000Z"
  });
  const exportedBridgeStatusBenchmarkReportPayload = JSON.parse(
    exportWorkspaceSnapshotBenchmarkReport(bridgeStatusState, {
      exportedAt: "2026-07-06T10:06:35.000Z",
      generatedAt: "2026-07-06T10:06:05.000Z"
    })
  );
  const shellContractState = setNativeShellContract(convergenceReviewState, {
    mode: "native-shell-contract",
    source: "dev-server",
    checkedAt: "2026-07-06T10:05:40.000Z",
    contractVersion: "2026-07-07",
    host: {
      port: 4178,
      root: "C:/Users/Example/ClearDesker",
      processId: 1234,
      runtime: "browser-dev-server"
    },
    summary: {
      requiredCount: 4,
      availableCount: 0,
      missingCount: 4,
      acceptanceCount: 16,
      contractReady: true,
      hostBindingReady: false,
      nativeShellReady: false
    },
    bindings: [
      {
        id: "desktop-overlay",
        label: "Desktop overlay",
        phase: "host",
        target: "native-window",
        status: "missing",
        present: false,
        requiredApis: ["overlay.create", "overlay.setDesktopLevel", "overlay.syncDisplays", "overlay.restoreLayout"],
        acceptance: ["boxes render on the real desktop layer", "layout restores after host restart"],
        requiredApiCount: 4,
        acceptanceCount: 2,
        detail: "Desktop overlay host binding is not exposed by the current dev server."
      },
      {
        id: "global-hotkeys",
        label: "Global hotkeys",
        phase: "control",
        target: "os-hotkey-registry",
        status: "missing",
        present: false,
        requiredApis: ["hotkeys.register", "hotkeys.detectConflict"],
        acceptance: ["hide, peek, and restore work while the app is unfocused"],
        requiredApiCount: 2,
        acceptanceCount: 1,
        detail: "Global hotkeys host binding is not exposed by the current dev server."
      },
      {
        id: "startup-resident",
        label: "Startup resident",
        phase: "lifecycle",
        target: "startup-task",
        status: "missing",
        present: false,
        requiredApis: ["startup.enable", "startup.restoreSession"],
        acceptance: ["last layout and visibility state restore after sign-in"],
        requiredApiCount: 2,
        acceptanceCount: 1,
        detail: "Startup resident host binding is not exposed by the current dev server."
      },
      {
        id: "tray-lifecycle",
        label: "Tray lifecycle",
        phase: "lifecycle",
        target: "system-tray",
        status: "missing",
        present: false,
        requiredApis: ["tray.create", "tray.exit"],
        acceptance: ["exit tears down hotkeys and overlay windows"],
        requiredApiCount: 2,
        acceptanceCount: 1,
        detail: "Tray lifecycle host binding is not exposed by the current dev server."
      }
    ],
    missingNative: ["desktop-overlay", "global-hotkeys", "startup-resident", "tray-lifecycle"],
    blockers: [{ id: "desktop-overlay", label: "Desktop overlay", phase: "host", target: "native-window" }],
    nextStep: "Implement the native host bindings for desktop overlay, global hotkeys, startup resident mode, and tray lifecycle."
  });
  const shellContractBenchmarkReport = getWorkspaceSnapshotBenchmarkReport(shellContractState, {
    generatedAt: "2026-07-06T10:06:15.000Z"
  });
  const exportedShellContractBenchmarkReportPayload = JSON.parse(
    exportWorkspaceSnapshotBenchmarkReport(shellContractState, {
      exportedAt: "2026-07-06T10:06:45.000Z",
      generatedAt: "2026-07-06T10:06:15.000Z"
    })
  );
  const resourceBaselineState = setNativeResourceBaseline(convergenceReviewState, {
    mode: "native-resource-budget",
    source: "dev-server",
    collectedAt: "2026-07-06T10:05:30.000Z",
    platform: "win32",
    arch: "x64",
    release: "10.0.0",
    nodeVersion: "v22.0.0",
    metrics: {
      rssMb: 88.4,
      heapTotalMb: 31.2,
      heapUsedMb: 18.6,
      externalMb: 2.1,
      arrayBuffersMb: 0.4,
      totalSystemMemoryMb: 32768,
      uptimeSec: 42,
      cpuUserMs: 1200,
      cpuSystemMs: 200
    },
    summary: {
      rssBudgetMb: 256,
      heapUsedBudgetMb: 128,
      memoryHeadroomMb: 167.6,
      heapHeadroomMb: 109.4,
      withinBudget: true
    },
    nextStep: "开发期资源基线已在预算内。"
  });
  const resourceBaselineBenchmarkReport = getWorkspaceSnapshotBenchmarkReport(resourceBaselineState, {
    generatedAt: "2026-07-06T10:06:10.000Z"
  });
  const exportedResourceBaselineBenchmarkReportPayload = JSON.parse(
    exportWorkspaceSnapshotBenchmarkReport(resourceBaselineState, {
      exportedAt: "2026-07-06T10:06:40.000Z",
      generatedAt: "2026-07-06T10:06:10.000Z"
    })
  );
  const hostSmokeState = setNativeHostSmokeReport(convergenceReviewState, {
    mode: "native-host-smoke-report",
    source: "dev-server",
    checkedAt: "2026-07-06T10:05:50.000Z",
    contractVersion: "2026-07-07",
    status: "planned",
    host: {
      port: 4178,
      root: "C:/Users/Example/ClearDesker",
      processId: 1234,
      runtime: "browser-dev-server"
    },
    summary: {
      total: 8,
      pass: 4,
      warning: 0,
      fail: 0,
      missing: 4,
      workbenchReady: true,
      hostBindingReady: false,
      filesystemBridgeReady: true,
      resourceWithinBudget: true,
      launchSmokeReady: false
    },
    checks: [
      {
        id: "workbench-entry",
        label: "Workbench entry",
        target: "index.html",
        value: "available",
        status: "pass",
        detail: "Static workbench entry is available.",
        phase: "bootstrap",
        evidence: ["index.html"]
      },
      {
        id: "desktop-overlay",
        label: "Desktop overlay",
        target: "native-window",
        value: "missing",
        status: "missing",
        detail: "Desktop overlay binding is still missing.",
        phase: "host",
        evidence: ["overlay.create"]
      },
      {
        id: "filesystem-bridge",
        label: "Filesystem bridge",
        target: "desktop endpoints",
        value: "16 endpoints",
        status: "pass",
        detail: "Filesystem bridge is ready.",
        phase: "integration",
        evidence: ["GET /api/desktop"]
      },
      {
        id: "resource-budget",
        label: "Resource budget",
        target: "resident process",
        value: "88.4MB RSS · 18.6MB heap",
        status: "pass",
        detail: "Resource budget is inside baseline.",
        phase: "validation",
        evidence: ["diagnostics.resourceBudget"]
      }
    ],
    blockers: [{ id: "desktop-overlay", label: "Desktop overlay", phase: "host", detail: "Desktop overlay binding is still missing." }],
    bridgeStatus: bridgeStatusState.nativeBridgeStatus,
    shellContract: shellContractState.nativeShellContract,
    resourceBudget: resourceBaselineState.nativeResourceBaseline,
    nextStep: "Implement the missing desktop overlay, global hotkey, startup resident, and tray lifecycle bindings."
  });
  const hostSmokeBenchmarkReport = getWorkspaceSnapshotBenchmarkReport(hostSmokeState, {
    generatedAt: "2026-07-06T10:06:15.000Z"
  });
  const exportedHostSmokeBenchmarkReportPayload = JSON.parse(
    exportWorkspaceSnapshotBenchmarkReport(hostSmokeState, {
      exportedAt: "2026-07-06T10:06:45.000Z",
      generatedAt: "2026-07-06T10:06:15.000Z"
    })
  );
  const hydratedResourceBaselineState = hydrateState({
    nativeResourceBaseline: resourceBaselineState.nativeResourceBaseline
  });
  const hydratedBridgeStatusState = hydrateState({
    nativeBridgeStatus: bridgeStatusState.nativeBridgeStatus
  });
  const hydratedShellContractState = hydrateState({
    nativeShellContract: shellContractState.nativeShellContract
  });
  const hydratedHostSmokeState = hydrateState({
    nativeHostSmokeReport: hostSmokeState.nativeHostSmokeReport
  });
  const exportedBenchmarkReport = exportWorkspaceSnapshotBenchmarkReport(convergenceReviewState, {
    exportedAt: "2026-07-06T10:06:30.000Z",
    generatedAt: "2026-07-06T10:06:00.000Z"
  });
  const exportedBenchmarkReportPayload = JSON.parse(exportedBenchmarkReport);
  const exported = exportWorkspaceSnapshot(restored, "snapshot-layout", {
    exportedAt: "2026-07-06T10:00:00.000Z"
  });
  const exportedRehearsal = exportWorkspaceSnapshotRehearsalReport(dirty, "snapshot-layout", {
    exportedAt: "2026-07-06T10:02:00.000Z",
    generatedAt: "2026-07-06T10:01:00.000Z"
  });
  const exportedRehearsalPayload = JSON.parse(exportedRehearsal);
  const imported = importWorkspaceSnapshot(
    { ...buildDefaultState(), workspaceSnapshots: [] },
    exported,
    { id: "snapshot-imported", createdAt: "2026-07-06T10:05:00.000Z" }
  );
  const invalidImport = importWorkspaceSnapshot(imported, "{not json}");
  const deleted = deleteWorkspaceSnapshot(restored, "snapshot-layout");
  const exportedPayload = JSON.parse(exported);
  const exportedDiagnostics = exportWorkspaceSnapshotDiagnostics(restored, {
    exportedAt: "2026-07-06T10:10:00.000Z"
  });
  const exportedDiagnosticsPayload = JSON.parse(exportedDiagnostics);
  const clearedDiagnostics = clearWorkspaceSnapshotDiagnostics(restored);
  const restoredDiagnosticView = getWorkspaceSnapshotDiagnosticView(restored);
  const restoredWarningView = getWorkspaceSnapshotDiagnosticView(restored, { filter: "warning" });
  const importedDiagnosticView = getWorkspaceSnapshotDiagnosticView(imported, { filter: "import" });

  assert.equal(snapshotted.workspaceSnapshots.length, 1);
  assert.equal(snapshotted.workspaceSnapshots[0].name, "Baseline");
  assert.equal(snapshotted.workspaceSnapshots[0].boxAppearance, "glass");
  assert.equal(snapshotted.workspaceSnapshots[0].gridSize, 32);
  assert.equal(snapshotted.workspaceSnapshots[0].displayProfile, "dual-horizontal");
  assert.equal(snapshotted.workspaceSnapshots[0].summary.items, initial.items.length);
  assert.equal(versioned.workspaceSnapshots.length, 2);
  assert.equal(versionComparison.valid, true);
  assert.equal(versionComparison.status, "changed");
  assert.equal(versionComparison.snapshotId, "snapshot-dirty");
  assert.equal(versionComparison.compareSnapshotId, "snapshot-layout");
  assert.equal(versionComparison.summary.changedWorkspaceSettings, 3);
  assert.equal(versionComparison.summary.changedBoxes, 1);
  assert.equal(versionComparison.summary.movedItems, 1);
  assert.equal(versionComparison.summary.addedBoxes, 0);
  assert.equal(versionComparison.summary.removedBoxes, 0);
  assert.equal(versionComparison.summary.addedItems, 0);
  assert.equal(versionComparison.summary.removedItems, 0);
  assert.equal(versionComparison.summary.totalChanges, 5);
  assert.ok(versionComparison.details.workspaceSettings.some((entry) => entry.field === "boxAppearance"));
  assert.ok(versionComparison.details.boxes[0].changes.some((change) => change.field === "viewMode"));
  assert.equal(versionComparison.details.movedItems[0].id, "item-brief");
  assert.ok(versionComparison.focusTargets.some((target) => target.label === "定位新版" && target.snapshotId === "snapshot-dirty"));
  assert.ok(versionComparison.focusTargets.some((target) => target.label === "定位旧版" && target.snapshotId === "snapshot-layout"));
  assert.ok(versionComparison.focusTargets.some((target) => target.target === "screen-profile"));
  assert.ok(versionComparison.recommendations.some((entry) => entry.includes("按盒恢复")));
  assert.ok(versionComparison.convergenceActions.some((action) => action.label === "收敛新版" && action.snapshotId === "snapshot-dirty"));
  assert.ok(versionComparison.convergenceActions.some((action) => action.label === "收敛旧版" && action.snapshotId === "snapshot-layout"));
  assert.equal(explicitVersionComparison.compareSnapshotId, "snapshot-layout");
  assert.equal(exportedVersionComparisonPayload.type, "cleardesker.workspaceSnapshotVersionComparison");
  assert.equal(exportedVersionComparisonPayload.exportedAt, "2026-07-06T08:42:00.000Z");
  assert.equal(exportedVersionComparisonPayload.comparison.generatedAt, "2026-07-06T08:41:30.000Z");
  assert.equal(exportedVersionComparisonPayload.comparison.summary.totalChanges, 5);
  assert.equal(versionedAgain.workspaceSnapshots.length, 3);
  assert.equal(versionComparisonBatch.valid, true);
  assert.equal(versionComparisonBatch.summary.totalPairs, 2);
  assert.equal(versionComparisonBatch.summary.changedPairs, 1);
  assert.equal(versionComparisonBatch.summary.cleanPairs, 1);
  assert.equal(versionComparisonBatch.summary.totalChanges, 5);
  assert.equal(versionComparisonBatch.filters.find((filter) => filter.id === "changed").count, 1);
  assert.equal(versionComparisonBatch.filters.find((filter) => filter.id === "clean").count, 1);
  assert.equal(versionComparisonBatch.filters.find((filter) => filter.id === "boxes").count, 1);
  assert.equal(changedVersionComparisonBatch.filter, "changed");
  assert.equal(changedVersionComparisonBatch.comparisons.length, 1);
  assert.equal(changedVersionComparisonBatch.comparisons[0].snapshotId, "snapshot-dirty");
  assert.ok(changedVersionComparisonBatch.comparisons[0].focusTargets.some((target) => target.label === "定位新版"));
  assert.ok(changedVersionComparisonBatch.comparisons[0].recommendations.length);
  assert.equal(cleanVersionComparisonBatch.filter, "clean");
  assert.equal(cleanVersionComparisonBatch.comparisons.length, 1);
  assert.equal(cleanVersionComparisonBatch.comparisons[0].snapshotId, "snapshot-dirty-copy");
  assert.ok(cleanVersionComparisonBatch.comparisons[0].recommendations.some((entry) => entry.includes("基线")));
  assert.equal(boxesVersionComparisonBatch.filter, "boxes");
  assert.equal(boxesVersionComparisonBatch.comparisons.length, 1);
  assert.equal(exportedVersionComparisonBatchPayload.type, "cleardesker.workspaceSnapshotVersionComparisonBatch");
  assert.equal(exportedVersionComparisonBatchPayload.exportedAt, "2026-07-06T08:59:00.000Z");
  assert.equal(exportedVersionComparisonBatchPayload.report.generatedAt, "2026-07-06T08:58:30.000Z");
  assert.equal(exportedVersionComparisonBatchPayload.report.filter, "boxes");
  assert.equal(exportedVersionComparisonBatchPayload.report.comparisons.length, 1);
  assert.equal(dirtyDiff.changedWorkspaceSettings, 1);
  assert.equal(dirtyDiff.changedBoxes, 1);
  assert.equal(dirtyDiff.movedItems, 1);
  assert.equal(restorePreview.valid, true);
  assert.equal(restorePreview.risk.level, "medium");
  assert.equal(restorePreview.summary.changedBoxes, 1);
  assert.equal(restorePreview.summary.movedItems, 1);
  assert.ok(restorePreview.focusTargets.some((target) => target.target === "snapshot-row"));
  assert.ok(restorePreview.focusTargets.some((target) => target.target === "screen-profile"));
  assert.ok(restorePreview.repairSuggestions.some((suggestion) => suggestion.id === "review-restore-diff"));
  assert.equal(rehearsalReport.valid, true);
  assert.equal(rehearsalReport.dryRun, true);
  assert.equal(rehearsalReport.requiresConfirmation, false);
  assert.equal(rehearsalReport.wouldRestore, true);
  assert.equal(rehearsalReport.summary.estimatedActions, 5);
  assert.ok(rehearsalReport.planSteps.some((step) => step.id === "restore-workspace-settings"));
  assert.ok(rehearsalReport.planSteps.some((step) => step.id === "restore-box-layout"));
  assert.equal(restoreStrategyComparison.valid, true);
  assert.equal(restoreStrategyComparison.recommendedStrategyId, "restore-full");
  assert.equal(restoreStrategyComparison.summary.estimatedFullActions, 5);
  assert.ok(restoreStrategyComparison.strategies.some((strategy) => strategy.id === "keep-current"));
  assert.ok(restoreStrategyComparison.strategies.some((strategy) => strategy.id === "restore-boxes"));
  assert.ok(restoreStrategyComparison.strategies.find((strategy) => strategy.id === "restore-full").recommended);
  assert.equal(exportedRestoreStrategyComparisonPayload.type, "cleardesker.workspaceSnapshotRestoreStrategyComparison");
  assert.equal(exportedRestoreStrategyComparisonPayload.exportedAt, "2026-07-06T09:31:00.000Z");
  assert.equal(exportedRestoreStrategyComparisonPayload.report.recommendedStrategyId, "restore-full");
  assert.equal(missingItemPreview.risk.level, "high");
  assert.equal(missingItemPreview.status, "warning");
  assert.equal(missingItemPreview.missingItemAudit.status, "needs-scan");
  assert.ok(missingItemPreview.repairSuggestions.some((suggestion) => suggestion.target === "desktop-scan"));
  assert.ok(missingItemPreview.repairSuggestions.some((suggestion) => suggestion.action === "refresh-desktop"));
  assert.equal(missingItemAudit.status, "needs-scan");
  assert.equal(highRiskRestoreStrategyComparison.recommendedStrategyId, "review-first");
  assert.ok(highRiskRestoreStrategyComparison.strategies.find((strategy) => strategy.id === "restore-full").requiresConfirmation);
  assert.equal(highRiskRehearsalReport.status, "warning");
  assert.equal(highRiskRehearsalReport.requiresConfirmation, true);
  assert.equal(highRiskRehearsalReport.wouldRestore, false);
  assert.ok(highRiskRehearsalReport.blockers.some((blocker) => blocker.code === "SNAPSHOT_REHEARSAL_HIGH_RISK_CONFIRMATION"));
  assert.ok(highRiskRehearsalReport.blockers.some((blocker) => blocker.code === "SNAPSHOT_REHEARSAL_MISSING_ITEMS_NEED_SCAN"));
  assert.ok(highRiskRehearsalReport.planSteps.some((step) => step.id === "confirm-high-risk"));
  assert.equal(boxRestorePreview.valid, true);
  assert.equal(boxRestorePreview.boxId, "docs");
  assert.equal(boxRestorePreview.summary.changedBoxes, 1);
  assert.equal(boxRestorePreview.summary.incomingItems, 1);
  assert.equal(boxRestorePreview.summary.outgoingItems, 1);
  assert.equal(boxRestorePreview.summary.movedItems, 2);
  assert.equal(boxRestored.gridSize, dirtyBoxScope.gridSize);
  assert.equal(boxRestored.displayProfile, dirtyBoxScope.displayProfile);
  assert.equal(boxRestored.boxAppearance, dirtyBoxScope.boxAppearance);
  assert.equal(boxRestored.boxes.find((box) => box.id === "docs").x, initial.boxes.find((box) => box.id === "docs").x);
  assert.equal(boxRestored.items.find((item) => item.id === "item-doc").boxId, "docs");
  assert.equal(boxRestored.items.find((item) => item.id === "item-brief").boxId, "inbox");
  assert.deepEqual(boxRestored.selectedIds, []);
  assert.equal(noopBoxRestore, boxRestored);
  assert.equal(boxRestoredDiagnosticView.records[0].details.scope, "box");
  assert.equal(boxRestoredDiagnosticView.records[0].details.boxId, "docs");
  assert.equal(boxRestoredDiagnosticView.records[0].replay.action, "restore-snapshot-box");
  assert.equal(boxRestoredDiagnosticView.records[0].replay.boxId, "docs");
  assert.equal(nameRecoveredAudit.status, "matched-by-name");
  assert.equal(nameRecoveredAudit.summary.matchedByName, 1);
  assert.equal(blockedHighRiskRestore, missingItemState);
  assert.notEqual(confirmedHighRiskRestore, missingItemState);
  assert.equal(confirmedHighRiskRestore.workspaceSnapshotDiagnostics[0].status, "warning");
  assert.match(dirtyDiff.summary, /恢复将调整/);
  assert.deepEqual(
    dirtyDiff.details.workspaceSettings.map((entry) => entry.label),
    ["盒子外观", "网格间距", "显示布局"]
  );
  assert.equal(dirtyDiff.details.boxes[0].title, "工作文档");
  assert.ok(dirtyDiff.details.boxes[0].changes.some((change) => change.field === "viewMode" && change.snapshot === "单列"));
  assert.equal(dirtyDiff.details.movedItems[0].name, "临时待办.todo");
  assert.equal(dirtyDiff.details.movedItems[0].fromBoxTitle, "工作文档");
  assert.equal(dirtyDiff.details.movedItems[0].toBoxTitle, "收件箱");
  assert.equal(moved.boxes.find((box) => box.id === "docs").viewMode, "columns");
  assert.equal(moved.boxes.find((box) => box.id === "docs").density, "compact");
  assert.equal(moved.gridSize, 16);
  assert.equal(moved.boxAppearance, "translucent");
  assert.equal(moved.displayProfile, "single");
  assert.equal(moved.items.find((item) => item.id === "item-brief").boxId, "docs");
  assert.equal(restored.items.find((item) => item.id === "item-brief").boxId, "inbox");
  assert.equal(restored.boxes.find((box) => box.id === "docs").x, initial.boxes.find((box) => box.id === "docs").x);
  assert.equal(restored.boxes.find((box) => box.id === "docs").viewMode, "list");
  assert.equal(restored.boxes.find((box) => box.id === "docs").density, "comfortable");
  assert.equal(restored.gridSize, 32);
  assert.equal(restored.boxAppearance, "glass");
  assert.equal(restored.displayProfile, "dual-horizontal");
  assert.deepEqual(restored.selectedIds, []);
  assert.equal(restored.lastArrangePlan, null);
  assert.equal(restored.lastExecutionPreview, null);
  assert.equal(restored.workspaceSnapshotDiagnostics.length, 1);
  assert.equal(restored.workspaceSnapshotDiagnostics[0].kind, "restore");
  assert.equal(restored.workspaceSnapshotDiagnostics[0].snapshotId, "snapshot-layout");
  assert.equal(restored.workspaceSnapshotDiagnostics[0].summary.changedBoxes, 1);
  assert.ok(restored.workspaceSnapshotDiagnostics[0].recommendations.length);
  assert.equal(restoredDiagnosticView.summary.total, 1);
  assert.equal(restoredDiagnosticView.summary.restores, 1);
  assert.equal(restoredDiagnosticView.summary.replayable, 1);
  assert.ok(restoredDiagnosticView.records[0].focusTargets.some((target) => target.target === "snapshot-row"));
  assert.ok(restoredDiagnosticView.repairSuggestions.some((suggestion) => suggestion.target === "snapshot-row"));
  assert.equal(restoredDiagnosticView.records[0].replay.action, "restore-snapshot");
  assert.equal(restoredWarningView.records.length, 0);
  assert.equal(cleanRestorePreview.risk.level, "none");
  assert.equal(cleanRestoreStrategyComparison.recommendedStrategyId, "keep-current");
  assert.equal(cleanRestoreStrategyComparison.summary.estimatedFullActions, 0);
  assert.equal(convergenceReview.generatedAt, "2026-07-06T10:04:00.000Z");
  assert.equal(convergenceReview.summary.total, 2);
  assert.equal(convergenceReview.summary.fullRestores, 1);
  assert.equal(convergenceReview.summary.boxRestores, 1);
  assert.equal(convergenceReview.summary.affectedSnapshots, 1);
  assert.equal(convergenceReview.filters.find((filter) => filter.id === "workspace").count, 1);
  assert.equal(convergenceReview.filters.find((filter) => filter.id === "box").count, 1);
  assert.equal(convergenceReview.trends[0].snapshotId, "snapshot-layout");
  assert.equal(convergenceReview.trends[0].count, 2);
  assert.ok(convergenceReview.rollbackPaths.some((path) => path.id === "workspace-undo" && path.recommended));
  assert.ok(convergenceReview.rollbackPaths.some((path) => path.id === "restore-converged-snapshot"));
  assert.ok(convergenceReview.records.some((record) => record.scope === "workspace"));
  assert.ok(convergenceReview.records.some((record) => record.scope === "box" && record.boxId === "docs"));
  assert.ok(convergenceReview.recommendations.length);
  assert.equal(boxConvergenceReview.filter, "box");
  assert.equal(boxConvergenceReview.summary.total, 1);
  assert.equal(boxConvergenceReview.summary.boxRestores, 1);
  assert.equal(boxConvergenceReview.records[0].boxId, "docs");
  assert.equal(exportedConvergenceReviewPayload.type, "cleardesker.workspaceSnapshotConvergenceReview");
  assert.equal(exportedConvergenceReviewPayload.exportedAt, "2026-07-06T10:04:30.000Z");
  assert.equal(exportedConvergenceReviewPayload.review.filter, "box");
  assert.equal(exportedConvergenceReviewPayload.review.summary.total, 1);
  assert.equal(benchmarkReport.mode, "workspace-snapshot-benchmark-report");
  assert.equal(benchmarkReport.baselineVersion, "2026-07-07");
  assert.equal(benchmarkReport.summary.total, 10);
  assert.equal(benchmarkReport.summary.ready, 5);
  assert.equal(benchmarkReport.summary.ahead, 4);
  assert.equal(benchmarkReport.summary.partial, 0);
  assert.equal(benchmarkReport.summary.gap, 1);
  assert.equal(benchmarkReport.summary.coverageScore, 90);
  assert.equal(benchmarkReport.sources.length, 6);
  assert.equal(benchmarkReport.summary.openSourceReferences, 3);
  assert.equal(benchmarkReport.summary.commercialReferences, 3);
  assert.equal(benchmarkReport.stability.summary.convergenceRecords, 2);
  assert.ok(benchmarkReport.stability.score <= 100);
  assert.ok(benchmarkReport.stability.signals.some((signal) => signal.id === "rollback-paths"));
  assert.equal(benchmarkReport.stability.thresholdSummary.total, 8);
  assert.ok(benchmarkReport.stability.thresholdSummary.pass >= 3);
  assert.ok(
    benchmarkReport.stability.thresholdSummary.fail +
      benchmarkReport.stability.thresholdSummary.warning +
      benchmarkReport.stability.thresholdSummary.missing >=
      1
  );
  assert.ok(benchmarkReport.stability.thresholds.some((threshold) => threshold.id === "score"));
  assert.ok(benchmarkReport.stability.thresholds.some((threshold) => threshold.id === "screen-profile-coverage"));
  assert.equal(benchmarkReport.stability.longTerm.metrics.length, 7);
  assert.ok(["blocked", "collecting", "watch", "ready"].includes(benchmarkReport.stability.longTerm.status));
  assert.equal(benchmarkReport.stability.longTerm.summary.baselineCandidate, false);
  assert.ok(benchmarkReport.stability.longTerm.metrics.some((metric) => metric.id === "validation-window"));
  assert.equal(benchmarkReport.nativeReadiness.mode, "native-shell-readiness");
  assert.equal(benchmarkReport.nativeReadiness.summary.total, 10);
  assert.equal(benchmarkReport.hotkeyProfile.summary.enabled, 3);
  assert.equal(benchmarkReport.hotkeyProfile.summary.conflicts, 0);
  assert.equal(benchmarkReport.lifecycleProfile.summary.trayActionCount, 6);
  assert.equal(benchmarkReport.lifecycleProfile.summary.sessionRestoreReady, true);
  assert.equal(benchmarkReport.startupRestoreProfile.summary.total, 8);
  assert.equal(benchmarkReport.startupRestoreProfile.summary.browserReady, true);
  assert.equal(benchmarkReport.nativeHostLaunchPlan.summary.total, 9);
  assert.equal(benchmarkReport.nativeHostLaunchPlan.summary.browserBaselineReady, true);
  assert.equal(benchmarkReport.nativeHostLaunchPlan.summary.launchReady, false);
  assert.equal(benchmarkReport.nativeReadiness.status, "blocked");
  assert.ok(benchmarkReport.nativeReadiness.summary.fail >= 2);
  assert.ok(benchmarkReport.nativeReadiness.checks.some((check) => check.id === "desktop-overlay" && check.status === "fail"));
  assert.ok(benchmarkReport.nativeReadiness.checks.some((check) => check.id === "global-hotkeys" && check.status === "fail"));
  assert.ok(benchmarkReport.nativeReadiness.blockers.some((blocker) => blocker.id === "desktop-overlay"));
  assert.ok(benchmarkReport.nativeReadiness.checks.some((check) => check.id === "filesystem-bridge" && check.status === "warning"));
  assert.ok(
    benchmarkReport.nativeReadiness.checks.some(
      (check) => check.id === "startup-resident" && String(check.value).includes("启动预检")
    )
  );
  assert.equal(bridgeStatusState.nativeBridgeStatus.summary.endpointCount, 16);
  assert.equal(bridgeStatusState.nativeBridgeStatus.summary.shellContractReady, true);
  assert.equal(bridgeStatusState.nativeBridgeStatus.summary.hostSmokeReady, true);
  assert.equal(bridgeStatusState.auditTrail[0].message, "已检测开发期真实桌面桥接");
  assert.equal(hydratedBridgeStatusState.nativeBridgeStatus.summary.filesystemBridgeReady, true);
  assert.ok(
    bridgeStatusBenchmarkReport.nativeReadiness.checks.some(
      (check) => check.id === "filesystem-bridge" && check.status === "pass" && String(check.value).includes("16")
    )
  );
  assert.ok(
    bridgeStatusBenchmarkReport.nativeReadiness.checks.some(
      (check) => check.id === "permission-prompts" && check.status === "pass" && String(check.value).includes("强确认")
    )
  );
  assert.equal(exportedBridgeStatusBenchmarkReportPayload.report.nativeBridgeStatus.summary.endpointCount, 16);
  assert.equal(exportedBridgeStatusBenchmarkReportPayload.report.nativeBridgeStatus.summary.filesystemBridgeReady, true);
  assert.equal(shellContractState.nativeShellContract.summary.requiredCount, 4);
  assert.equal(shellContractState.nativeShellContract.summary.hostBindingReady, false);
  assert.equal(shellContractState.auditTrail[0].message, "已固化原生宿主契约");
  assert.equal(hydratedShellContractState.nativeShellContract.bindings.length, 4);
  assert.ok(
    shellContractBenchmarkReport.nativeReadiness.checks.some(
      (check) => check.id === "desktop-overlay" && check.status === "fail" && String(check.value).includes("契约已固化")
    )
  );
  assert.ok(shellContractBenchmarkReport.nativeReadiness.nextStep.includes("宿主契约"));
  assert.equal(exportedShellContractBenchmarkReportPayload.report.nativeShellContract.summary.requiredCount, 4);
  assert.equal(exportedShellContractBenchmarkReportPayload.report.nativeShellContract.summary.missingCount, 4);
  assert.ok(benchmarkReport.nativeReadiness.checks.some((check) => check.id === "resource-budget" && check.status === "missing"));
  assert.equal(resourceBaselineState.nativeResourceBaseline.metrics.rssMb, 88.4);
  assert.equal(resourceBaselineState.auditTrail[0].message, "已采集开发期资源基线");
  assert.equal(hydratedResourceBaselineState.nativeResourceBaseline.metrics.heapUsedMb, 18.6);
  assert.ok(
    resourceBaselineBenchmarkReport.nativeReadiness.checks.some(
      (check) => check.id === "resource-budget" && check.status === "pass" && String(check.value).includes("88.4MB")
    )
  );
  assert.equal(exportedResourceBaselineBenchmarkReportPayload.report.nativeResourceBaseline.metrics.rssMb, 88.4);
  assert.equal(exportedResourceBaselineBenchmarkReportPayload.report.nativeResourceBaseline.summary.withinBudget, true);
  assert.equal(hostSmokeState.nativeHostSmokeReport.summary.total, 8);
  assert.equal(hostSmokeState.nativeHostSmokeReport.summary.launchSmokeReady, false);
  assert.equal(hostSmokeState.nativeBridgeStatus.summary.endpointCount, 16);
  assert.equal(hostSmokeState.nativeShellContract.summary.requiredCount, 4);
  assert.equal(hostSmokeState.nativeResourceBaseline.metrics.rssMb, 88.4);
  assert.equal(hostSmokeState.auditTrail[0].message, "原生宿主自检仍有缺口");
  assert.equal(hydratedHostSmokeState.nativeHostSmokeReport.summary.missing, 4);
  assert.ok(
    hostSmokeBenchmarkReport.nativeReadiness.checks.some(
      (check) => check.id === "native-host-smoke" && check.status === "warning" && String(check.value).includes("4/8")
    )
  );
  assert.equal(hostSmokeBenchmarkReport.nativeHostLaunchPlan.summary.total, 9);
  assert.ok(hostSmokeBenchmarkReport.nativeHostLaunchPlan.phases.some((phase) => phase.id === "host-smoke" && phase.status === "warning"));
  assert.equal(exportedHostSmokeBenchmarkReportPayload.report.nativeHostSmokeReport.summary.pass, 4);
  assert.equal(exportedHostSmokeBenchmarkReportPayload.report.nativeHostLaunchPlan.summary.warning >= 1, true);
  assert.ok(benchmarkReport.capabilities.some((capability) => capability.id === "snapshot-stability" && capability.status === "ahead"));
  assert.ok(benchmarkReport.capabilities.some((capability) => capability.id === "quick-hide-peek" && capability.status === "ready"));
  assert.ok(benchmarkReport.capabilities.some((capability) => capability.id === "native-shell" && capability.status === "gap"));
  assert.ok(benchmarkReport.focus.some((entry) => entry.id === "native-shell"));
  assert.ok(benchmarkReport.focus.some((entry) => entry.id === "long-term-stability"));
  assert.ok(benchmarkReport.focus.some((entry) => entry.id === "native-readiness"));
  assert.equal(exportedBenchmarkReportPayload.type, "cleardesker.workspaceSnapshotBenchmarkReport");
  assert.equal(exportedBenchmarkReportPayload.exportedAt, "2026-07-06T10:06:30.000Z");
  assert.equal(exportedBenchmarkReportPayload.report.generatedAt, "2026-07-06T10:06:00.000Z");
  assert.equal(exportedBenchmarkReportPayload.report.summary.coverageScore, 90);
  assert.equal(exportedBenchmarkReportPayload.report.stability.thresholdSummary.total, 8);
  assert.ok(exportedBenchmarkReportPayload.report.stability.thresholds.some((threshold) => threshold.status !== "pass"));
  assert.equal(exportedBenchmarkReportPayload.report.stability.longTerm.metrics.length, 7);
  assert.ok(exportedBenchmarkReportPayload.report.stability.longTerm.metrics.some((metric) => metric.status !== "pass"));
  assert.equal(exportedBenchmarkReportPayload.report.nativeReadiness.summary.total, 10);
  assert.equal(exportedBenchmarkReportPayload.report.hotkeyProfile.summary.active, 3);
  assert.equal(exportedBenchmarkReportPayload.report.lifecycleProfile.trayMenu.browserReadyCount, 5);
  assert.equal(exportedBenchmarkReportPayload.report.startupRestoreProfile.summary.browserReady, true);
  assert.equal(exportedBenchmarkReportPayload.report.nativeHostLaunchPlan.summary.hostBindingReady, false);
  assert.ok(exportedBenchmarkReportPayload.report.nativeReadiness.checks.some((check) => check.id === "global-hotkeys"));
  assert.equal(restoredDiff.summary, "与当前工作区一致");
  assert.deepEqual(restoredDiff.details.workspaceSettings, []);
  assert.deepEqual(restoredDiff.details.boxes, []);
  assert.deepEqual(restoredDiff.details.movedItems, []);
  assert.deepEqual(restoredDiff.details.missingItems, []);
  assert.equal(exportedPayload.type, "cleardesker.workspaceSnapshot");
  assert.equal(exportedRehearsalPayload.type, "cleardesker.workspaceSnapshotRehearsalReport");
  assert.equal(exportedRehearsalPayload.exportedAt, "2026-07-06T10:02:00.000Z");
  assert.equal(exportedRehearsalPayload.report.generatedAt, "2026-07-06T10:01:00.000Z");
  assert.equal(exportedRehearsalPayload.report.dryRun, true);
  assert.equal(exportedPayload.snapshot.name, "Baseline");
  assert.equal(exportedPayload.snapshot.boxAppearance, "glass");
  assert.equal(exportedPayload.snapshot.gridSize, 32);
  assert.equal(exportedPayload.snapshot.displayProfile, "dual-horizontal");
  assert.equal(exportedPayload.snapshot.boxes.find((box) => box.id === "docs").viewMode, "list");
  assert.equal(exportedPayload.snapshot.boxes.find((box) => box.id === "docs").density, "comfortable");
  assert.equal(imported.workspaceSnapshots.length, 1);
  assert.equal(imported.workspaceSnapshots[0].id, "snapshot-imported");
  assert.equal(imported.workspaceSnapshots[0].name, "Baseline");
  assert.equal(imported.workspaceSnapshots[0].boxAppearance, "glass");
  assert.equal(imported.workspaceSnapshots[0].gridSize, 32);
  assert.equal(imported.workspaceSnapshots[0].displayProfile, "dual-horizontal");
  assert.equal(imported.workspaceSnapshotDiagnostics.length, 1);
  assert.equal(imported.workspaceSnapshotDiagnostics[0].kind, "import");
  assert.equal(imported.workspaceSnapshotDiagnostics[0].summary.boxes, initial.boxes.length);
  assert.equal(importedDiagnosticView.records.length, 1);
  assert.equal(importedDiagnosticView.summary.imports, 1);
  assert.equal(invalidImport, imported);
  assert.equal(deleted.workspaceSnapshots.length, 0);
  assert.equal(exportedDiagnosticsPayload.type, "cleardesker.workspaceSnapshotDiagnostics");
  assert.equal(exportedDiagnosticsPayload.exportedAt, "2026-07-06T10:10:00.000Z");
  assert.equal(exportedDiagnosticsPayload.count, 1);
  assert.equal(exportedDiagnosticsPayload.records[0].kind, "restore");
  assert.equal(clearedDiagnostics.workspaceSnapshotDiagnostics.length, 0);
});

test("previews and resolves cross-device workspace snapshot import conflicts", () => {
  const existing = createWorkspaceSnapshot(buildDefaultState(new Date("2026-07-06T00:00:00.000Z")), {
    id: "snapshot-layout",
    name: "Baseline",
    createdAt: "2026-07-06T08:00:00.000Z"
  });
  const docsSnapshotBox = existing.workspaceSnapshots[0].boxes.find((box) => box.id === "docs");
  const payload = {
    type: "cleardesker.workspaceSnapshot",
    version: 1,
    exportedAt: "2026-07-06T10:00:00.000Z",
    snapshot: {
      ...existing.workspaceSnapshots[0],
      displayProfile: "dual-horizontal",
      screenProfile: {
        capturedAt: "2026-07-06T09:30:00.000Z",
        source: "window-management",
        viewport: { width: 1600, height: 900 },
        screens: [
          { left: 0, top: 0, width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, isPrimary: true },
          { left: 1920, top: 0, width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, isCurrent: true }
        ]
      },
      boxes: [
        ...existing.workspaceSnapshots[0].boxes.filter((box) => box.id !== "docs"),
        { ...docsSnapshotBox, id: "remote-docs", title: docsSnapshotBox.title, x: 640, y: 96, width: 420, height: 260 },
        { id: "remote-box", title: "Remote Media", x: 20, y: 20, width: 280, height: 180 }
      ],
      items: [
        ...existing.workspaceSnapshots[0].items.map((item) => (item.id === "item-brief" ? { ...item, boxId: "remote-docs" } : item)),
        { id: "remote-item", name: "Other Device.pdf", boxId: "remote-box" }
      ]
    }
  };
  const preview = getWorkspaceSnapshotImportPreview(existing, payload, { createdAt: "2026-07-06T10:05:00.000Z" });
  const imported = importWorkspaceSnapshot(existing, payload, { createdAt: "2026-07-06T10:05:00.000Z" });
  const manualPreview = getWorkspaceSnapshotImportPreview(existing, payload, {
    createdAt: "2026-07-06T10:06:00.000Z",
    boxMappings: { "remote-box": "media" }
  });
  const conflictPreview = getWorkspaceSnapshotImportPreview(existing, payload, {
    createdAt: "2026-07-06T10:07:00.000Z",
    boxMappings: { "remote-docs": "media", "remote-box": "media" }
  });
  const manualImported = importWorkspaceSnapshot(existing, payload, {
    createdAt: "2026-07-06T10:06:00.000Z",
    boxMappings: { "remote-box": "media" }
  });
  const ruleReusePayload = {
    ...payload,
    snapshot: {
      ...payload.snapshot,
      boxes: payload.snapshot.boxes.map((box) =>
        box.id === "remote-box" ? { ...box, id: "remote-box-next", title: "Remote Media", x: 44, y: 52 } : box
      ),
      items: payload.snapshot.items.map((item) =>
        item.id === "remote-item" ? { ...item, id: "remote-item-2", boxId: "remote-box-next" } : item
      )
    }
  };
  const rulePreview = getWorkspaceSnapshotImportPreview(manualImported, ruleReusePayload, {
    createdAt: "2026-07-06T10:08:00.000Z"
  });
  const ruleImported = importWorkspaceSnapshot(manualImported, ruleReusePayload, {
    createdAt: "2026-07-06T10:08:00.000Z"
  });
  const importedSnapshot = imported.workspaceSnapshots[0];
  const blockedImportedRestore = restoreWorkspaceSnapshot(imported, importedSnapshot.id);
  const restoredImported = restoreWorkspaceSnapshot(imported, importedSnapshot.id, { confirmHighRisk: true });
  const codes = preview.issues.map((issue) => issue.code);
  const manualSnapshot = manualImported.workspaceSnapshots[0];
  const ruleSnapshot = ruleImported.workspaceSnapshots[0];
  const warningDiagnosticView = getWorkspaceSnapshotDiagnosticView(imported, { filter: "warning" });
  const hydratedRules = hydrateState({
    workspaceSnapshotBoxMappingRules: [
      { sourceTitle: "Remote Media", targetBoxId: "media" },
      { sourceTitle: "Missing", targetBoxId: "missing-box" }
    ]
  });

  assert.equal(preview.valid, true);
  assert.equal(preview.status, "warning");
  assert.equal(preview.resolved.id, "snapshot-layout-1");
  assert.equal(preview.resolved.name, "Baseline（导入 2）");
  assert.equal(preview.summary.unknownBoxes, 1);
  assert.equal(preview.summary.boxMappings, 1);
  assert.equal(preview.boxMappings[0].fromBoxId, "remote-docs");
  assert.equal(preview.boxMappings[0].toBoxId, "docs");
  assert.equal(preview.summary.missingItems, 1);
  assert.ok(codes.includes("SNAPSHOT_ID_CONFLICT"));
  assert.ok(codes.includes("SNAPSHOT_NAME_CONFLICT"));
  assert.ok(codes.includes("SNAPSHOT_UNKNOWN_BOXES"));
  assert.ok(codes.includes("SNAPSHOT_BOX_MAPPINGS"));
  assert.ok(codes.includes("SNAPSHOT_MISSING_ITEMS"));
  assert.ok(codes.includes("SNAPSHOT_DISPLAY_PROFILE_DIFF"));
  assert.ok(codes.includes("SNAPSHOT_SCREEN_PROFILE_DIFF"));
  assert.equal(importedSnapshot.id, "snapshot-layout-1");
  assert.equal(importedSnapshot.name, "Baseline（导入 2）");
  assert.equal(importedSnapshot.createdAt, "2026-07-06T10:05:00.000Z");
  assert.equal(importedSnapshot.screenProfile.displayCount, 2);
  assert.equal(imported.workspaceSnapshotDiagnostics[0].kind, "import");
  assert.equal(imported.workspaceSnapshotDiagnostics[0].status, "warning");
  assert.ok(imported.workspaceSnapshotDiagnostics[0].issues.some((issue) => issue.code === "SNAPSHOT_UNKNOWN_BOXES"));
  assert.ok(imported.workspaceSnapshotDiagnostics[0].recommendations.length);
  assert.equal(warningDiagnosticView.records.length, 1);
  assert.equal(warningDiagnosticView.issueGroups[0].code, "SNAPSHOT_ID_CONFLICT");
  assert.ok(warningDiagnosticView.issueGroups.some((group) => group.code === "SNAPSHOT_UNKNOWN_BOXES"));
  assert.ok(warningDiagnosticView.records[0].focusTargets.some((target) => target.target === "snapshot-transfer"));
  assert.ok(warningDiagnosticView.records[0].focusTargets.some((target) => target.target === "screen-profile"));
  assert.ok(warningDiagnosticView.repairSuggestions.some((suggestion) => suggestion.id === "review-snapshot-box-mappings"));
  assert.ok(warningDiagnosticView.repairSuggestions.some((suggestion) => suggestion.id === "refresh-desktop-for-missing-items"));
  assert.equal(warningDiagnosticView.records[0].replay.snapshotId, importedSnapshot.id);
  assert.ok(!importedSnapshot.boxes.some((box) => box.id === "remote-docs"));
  assert.equal(importedSnapshot.boxes.find((box) => box.id === "docs").x, 640);
  assert.equal(importedSnapshot.items.find((item) => item.id === "item-brief").boxId, "docs");
  assert.equal(blockedImportedRestore, imported);
  assert.equal(restoredImported.boxes.find((box) => box.id === "docs").x, 640);
  assert.equal(restoredImported.items.find((item) => item.id === "item-brief").boxId, "docs");
  assert.equal(manualPreview.summary.unknownBoxes, 0);
  assert.equal(manualPreview.summary.boxMappings, 2);
  assert.ok(manualPreview.boxMappings.some((mapping) => mapping.fromBoxId === "remote-box" && mapping.toBoxId === "media" && mapping.reason === "manual"));
  assert.equal(manualImported.workspaceSnapshotBoxMappingRules.length, 1);
  assert.equal(manualImported.workspaceSnapshotBoxMappingRules[0].sourceTitle, "Remote Media");
  assert.equal(manualImported.workspaceSnapshotBoxMappingRules[0].targetBoxId, "media");
  assert.equal(hydratedRules.workspaceSnapshotBoxMappingRules.length, 1);
  assert.equal(hydratedRules.workspaceSnapshotBoxMappingRules[0].targetBoxId, "media");
  assert.equal(rulePreview.summary.boxMappingRules, 1);
  assert.ok(rulePreview.issues.some((issue) => issue.code === "SNAPSHOT_BOX_MAPPING_RULES"));
  assert.ok(rulePreview.boxMappings.some((mapping) => mapping.fromBoxId === "remote-box-next" && mapping.toBoxId === "media" && mapping.reason === "rule"));
  assert.equal(ruleSnapshot.items.find((item) => item.id === "remote-item-2").boxId, "media");
  assert.equal(ruleSnapshot.boxes.find((box) => box.id === "media").x, 44);
  assert.equal(ruleImported.workspaceSnapshotBoxMappingRules[0].useCount, 2);
  assert.equal(conflictPreview.summary.boxMappingConflicts, 1);
  assert.ok(conflictPreview.issues.some((issue) => issue.code === "SNAPSHOT_BOX_MAPPING_CONFLICTS"));
  assert.equal(conflictPreview.boxMappingConflicts[0].type, "duplicate-target");
  assert.deepEqual(conflictPreview.boxMappingConflicts[0].sourceBoxIds, ["remote-box"]);
  assert.equal(manualSnapshot.items.find((item) => item.id === "remote-item").boxId, "media");
  assert.equal(manualSnapshot.boxes.find((box) => box.id === "media").x, 20);
  assert.equal(imported.workspaceSnapshots.length, 2);
});

test("exports, imports, and manages workspace snapshot box mapping rules", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const mediaTitle = state.boxes.find((box) => box.id === "media").title;
  const docsTitle = state.boxes.find((box) => box.id === "docs").title;
  const seeded = hydrateState({
    workspaceSnapshotBoxMappingRules: [
      {
        id: "rule-remote-docs",
        sourceTitle: "Remote Docs",
        targetBoxId: "docs",
        useCount: 3,
        lastUsedAt: "2026-07-06T10:00:00.000Z"
      }
    ]
  });
  const exported = exportWorkspaceSnapshotBoxMappingRules(seeded, { exportedAt: "2026-07-06T11:00:00.000Z" });
  const exportedPayload = JSON.parse(exported);
  const importedByTitle = importWorkspaceSnapshotBoxMappingRules(
    state,
    {
      rules: [{ sourceTitle: "Remote Media", targetBoxId: "missing-media", targetTitle: mediaTitle, useCount: 2 }]
    },
    { importedAt: "2026-07-06T11:05:00.000Z" }
  );
  const overwritten = importWorkspaceSnapshotBoxMappingRules(
    importedByTitle,
    {
      type: "cleardesker.workspaceSnapshotBoxMappingRules",
      rules: [{ sourceTitle: "Remote Media", targetBoxId: "docs", targetTitle: docsTitle, useCount: 7 }]
    },
    { importedAt: "2026-07-06T11:06:00.000Z" }
  );
  const importedSecond = importWorkspaceSnapshotBoxMappingRules(
    overwritten,
    { rule: { sourceTitle: "Remote Inbox", targetBoxId: "inbox", targetTitle: "Inbox" } },
    { importedAt: "2026-07-06T11:07:00.000Z" }
  );
  const invalidImport = importWorkspaceSnapshotBoxMappingRules(state, "{not json}");
  const deleteTarget = importedSecond.workspaceSnapshotBoxMappingRules.find((rule) => rule.sourceTitle === "Remote Media");
  const deleted = deleteWorkspaceSnapshotBoxMappingRule(importedSecond, deleteTarget.id);
  const cleared = clearWorkspaceSnapshotBoxMappingRules(importedSecond);

  assert.equal(exportedPayload.type, "cleardesker.workspaceSnapshotBoxMappingRules");
  assert.equal(exportedPayload.exportedAt, "2026-07-06T11:00:00.000Z");
  assert.equal(exportedPayload.rules.length, 1);
  assert.equal(exportedPayload.rules[0].targetBoxId, "docs");
  assert.equal(importedByTitle.workspaceSnapshotBoxMappingRules.length, 1);
  assert.equal(importedByTitle.workspaceSnapshotBoxMappingRules[0].targetBoxId, "media");
  assert.equal(overwritten.workspaceSnapshotBoxMappingRules.length, 1);
  assert.equal(overwritten.workspaceSnapshotBoxMappingRules[0].targetBoxId, "docs");
  assert.equal(overwritten.workspaceSnapshotBoxMappingRules[0].useCount, 7);
  assert.equal(importedSecond.workspaceSnapshotBoxMappingRules.length, 2);
  assert.equal(invalidImport, state);
  assert.equal(deleted.workspaceSnapshotBoxMappingRules.length, 1);
  assert.ok(!deleted.workspaceSnapshotBoxMappingRules.some((rule) => rule.sourceTitle === "Remote Media"));
  assert.equal(cleared.workspaceSnapshotBoxMappingRules.length, 0);
});

test("preflights workspace snapshot box mapping rule conflicts", () => {
  const docsTitle = buildDefaultState().boxes.find((box) => box.id === "docs").title;
  const mediaTitle = buildDefaultState().boxes.find((box) => box.id === "media").title;
  const seeded = hydrateState({
    workspaceSnapshotBoxMappingRules: [
      { id: "rule-remote-docs", sourceTitle: "Remote Docs", targetBoxId: "docs", targetTitle: docsTitle },
      { id: "rule-remote-archives", sourceTitle: "Remote Archives", targetBoxId: "docs", targetTitle: docsTitle }
    ]
  });
  const currentAudit = getWorkspaceSnapshotBoxMappingRuleAudit(seeded, "", { generatedAt: "2026-07-06T11:30:00.000Z" });
  const repaired = repairWorkspaceSnapshotBoxMappingRuleIssues(seeded, { targetBoxId: "docs" });
  const importPayload = {
    type: "cleardesker.workspaceSnapshotBoxMappingRules",
    rules: [
      { sourceTitle: "Remote Docs", targetBoxId: "media", targetTitle: mediaTitle },
      { sourceTitle: "Remote Media", targetBoxId: "missing", targetTitle: "Missing" },
      { sourceTitle: "Remote Inbox", targetBoxId: "docs", targetTitle: docsTitle },
      { sourceTitle: "Remote Inbox", targetBoxId: "inbox", targetTitle: "Inbox" }
    ]
  };
  const importAudit = getWorkspaceSnapshotBoxMappingRuleAudit(seeded, JSON.stringify(importPayload), {
    generatedAt: "2026-07-06T11:35:00.000Z"
  });
  const exportedAudit = exportWorkspaceSnapshotBoxMappingRuleAudit(seeded, JSON.stringify(importPayload), {
    exportedAt: "2026-07-06T11:40:00.000Z"
  });
  const exportedAuditPayload = JSON.parse(exportedAudit);
  const codes = importAudit.issues.map((issue) => issue.code);

  assert.equal(currentAudit.mode, "workspace-snapshot-box-mapping-rule-audit");
  assert.equal(currentAudit.generatedAt, "2026-07-06T11:30:00.000Z");
  assert.equal(currentAudit.summary.current, 2);
  assert.equal(currentAudit.summary.incoming, 0);
  assert.equal(currentAudit.summary.warnings, 1);
  assert.equal(currentAudit.issues[0].code, "SNAPSHOT_MAPPING_RULE_TARGET_CONFLICT");
  assert.equal(currentAudit.issues[0].repair.action, "dedupe-target");
  assert.equal(repaired.workspaceSnapshotBoxMappingRules.length, 1);
  assert.equal(repaired.workspaceSnapshotBoxMappingRules[0].sourceTitle, "Remote Docs");
  assert.equal(importAudit.status, "warning");
  assert.equal(importAudit.summary.incoming, 4);
  assert.equal(importAudit.summary.accepted, 3);
  assert.equal(importAudit.summary.skipped, 1);
  assert.ok(codes.includes("SNAPSHOT_MAPPING_RULE_IMPORT_OVERWRITE"));
  assert.ok(codes.includes("SNAPSHOT_MAPPING_RULE_IMPORT_INVALID_TARGET"));
  assert.ok(codes.includes("SNAPSHOT_MAPPING_RULE_IMPORT_DUPLICATE_SOURCE"));
  assert.ok(codes.includes("SNAPSHOT_MAPPING_RULE_TARGET_CONFLICT"));
  assert.equal(exportedAuditPayload.type, "cleardesker.workspaceSnapshotBoxMappingRuleAudit");
  assert.equal(exportedAuditPayload.version, 1);
  assert.equal(exportedAuditPayload.exportedAt, "2026-07-06T11:40:00.000Z");
  assert.equal(exportedAuditPayload.audit.generatedAt, "2026-07-06T11:40:00.000Z");
  assert.equal(exportedAuditPayload.audit.summary.incoming, 4);
  assert.ok(exportedAuditPayload.audit.issues.some((issue) => issue.code === "SNAPSHOT_MAPPING_RULE_IMPORT_INVALID_TARGET"));
});

test("imports a real desktop snapshot into classified boxes", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const next = importDesktopSnapshot(state, {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 4,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-2", name: "setup.exe", kind: "file", size: "42 MB", modified: "昨天", path: "C:/Users/Example/Desktop/setup.exe" },
      { id: "desktop-3", name: "Chrome.url", kind: "shortcut", size: "1 KB", modified: "昨天", path: "C:/Users/Example/Desktop/Chrome.url" },
      { id: "desktop-4", name: "Projects", kind: "folder", size: "文件夹", modified: "周一", path: "C:/Users/Example/Desktop/Projects" }
    ]
  });

  assert.equal(next.items.length, 4);
  assert.equal(next.items.find((item) => item.name === "notes.docx").boxId, "docs");
  assert.equal(next.items.find((item) => item.name === "setup.exe").boxId, "packages");
  assert.equal(next.items.find((item) => item.name === "Chrome.url").boxId, "shortcuts");
  assert.equal(next.items.find((item) => item.name === "Projects").boxId, "portal");
  assert.equal(next.portalPath, "C:/Users/Example/Desktop");
  assert.equal(next.portalItems.length, 1);
  assert.equal(next.lastDesktopScan.returned, 4);
  assert.equal(next.filter, "");
});

test("suggests classification rule drafts from real desktop scans", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    items: [
      { id: "desktop-invoice", name: "客户发票.png", kind: "file", size: "1 MB", modified: "今天", path: "C:/Users/Example/Desktop/客户发票.png" },
      { id: "desktop-log-a", name: "service.log", kind: "file", size: "10 KB", modified: "今天", path: "C:/Users/Example/Desktop/service.log" },
      { id: "desktop-log-b", name: "trace.log", kind: "file", size: "8 KB", modified: "今天", path: "C:/Users/Example/Desktop/trace.log" },
      { id: "desktop-note", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" }
    ]
  });
  const suggestions = getClassificationRuleSuggestions(imported, { limit: 5 });
  const invoiceSuggestion = suggestions.find((entry) => entry.id === "scan-invoice-docs");
  const extensionSuggestion = suggestions.find((entry) => entry.id === "scan-doc-extensions");
  const withInvoiceRule = addCustomRule(imported, {
    id: "rule-invoice-docs",
    pattern: "发票",
    boxId: "docs"
  });
  const dedupedSuggestions = getClassificationRuleSuggestions(withInvoiceRule, { limit: 5 });
  const pinned = toggleClassificationRuleSuggestionPin(imported, "scan-invoice-docs");
  const pinnedSuggestions = getClassificationRuleSuggestions(pinned, { limit: 5 });
  const unpinned = toggleClassificationRuleSuggestionPin(pinned, "scan-invoice-docs");
  const strict = setRuleSuggestionWeightMode(imported, "strict");
  const strictSuggestions = getClassificationRuleSuggestions(strict, { limit: 5 });
  const ignored = ignoreClassificationRuleSuggestion(imported, "scan-doc-extensions");
  const ignoredSuggestions = getClassificationRuleSuggestions(ignored, { limit: 5 });
  const ignoredDetails = getIgnoredClassificationRuleSuggestions(ignored, { limit: 5 });
  const restoredOne = restoreIgnoredClassificationRuleSuggestion(ignored, "scan-doc-extensions");
  const restored = restoreIgnoredClassificationRuleSuggestions(ignored);
  const restoredSuggestions = getClassificationRuleSuggestions(restored, { limit: 5 });
  const staleIgnored = {
    ...imported,
    ignoredRuleSuggestionIds: ["scan-missing-suggestion", "scan-doc-extensions"]
  };
  const staleDetails = getIgnoredClassificationRuleSuggestions(staleIgnored, { limit: 5 });
  const cleanedStale = clearStaleIgnoredClassificationRuleSuggestions(staleIgnored);
  const acceptancePreview = getClassificationRuleSuggestionAcceptancePreview(pinned, {
    limit: 2,
    generatedAt: "2026-07-06T08:01:00.000Z"
  });
  const nearlyFullRules = Array.from({ length: 23 }, (_, index) => ({
    id: `existing-rule-${index}`,
    label: `现有规则 ${index}`,
    boxId: "docs",
    matchMode: "any",
    keywords: [`keep-${index}`]
  }));
  const nearlyFull = { ...pinned, customRules: nearlyFullRules };
  const limitedPreview = getClassificationRuleSuggestionAcceptancePreview(nearlyFull, { limit: 2 });
  const limitedAccepted = acceptClassificationRuleSuggestions(nearlyFull, { limit: 2 });
  const accepted = acceptClassificationRuleSuggestions(pinned, { limit: 2 });
  const acceptedAndPlanned = acceptClassificationRuleSuggestionsAndSaveArrangePlan(pinned, {
    limit: 2,
    generatedAt: "2026-07-06T08:02:00.000Z"
  });
  const acceptedAndConflictPlanned = acceptClassificationRuleSuggestionsAndSaveArrangePlan(pinned, {
    limit: 2,
    generatedAt: "2026-07-06T08:02:00.000Z",
    existingPaths: ["C:/Users/Example/Desktop/ClearDesker整理/文档/service.log"]
  });
  const acceptedSuggestions = getClassificationRuleSuggestions(accepted, { limit: 5 });
  const hydrated = hydrateState({
    ...imported,
    ignoredRuleSuggestionIds: ["scan-doc-extensions", "scan-doc-extensions", ""],
    pinnedRuleSuggestionIds: ["scan-invoice-docs", "scan-invoice-docs", null],
    ruleSuggestionWeightMode: "strict"
  });

  assert.equal(invoiceSuggestion.boxId, "docs");
  assert.equal(invoiceSuggestion.fields.keyword, "发票");
  assert.equal(invoiceSuggestion.sourceDetail, "命中关键词：发票");
  assert.equal(invoiceSuggestion.wouldMove, 1);
  assert.equal(invoiceSuggestion.score, 4);
  assert.deepEqual(invoiceSuggestion.sampleNames, ["客户发票.png"]);
  assert.equal(invoiceSuggestion.matchedItems.length, 1);
  assert.deepEqual(
    {
      name: invoiceSuggestion.matchedItems[0].name,
      currentBoxId: invoiceSuggestion.matchedItems[0].currentBoxId,
      targetBoxId: invoiceSuggestion.matchedItems[0].targetBoxId,
      wouldMove: invoiceSuggestion.matchedItems[0].wouldMove,
      reasons: invoiceSuggestion.matchedItems[0].reasons
    },
    {
      name: "客户发票.png",
      currentBoxId: "visuals",
      targetBoxId: "docs",
      wouldMove: true,
      reasons: ["名称包含「发票」"]
    }
  );
  assert.equal(extensionSuggestion.boxId, "docs");
  assert.equal(extensionSuggestion.fields.extension, ".log");
  assert.equal(extensionSuggestion.sourceDetail, "发现扩展：.log");
  assert.equal(extensionSuggestion.matches, 2);
  assert.equal(extensionSuggestion.wouldMove, 2);
  assert.equal(extensionSuggestion.score, 7);
  assert.deepEqual(extensionSuggestion.matchedItems.map((item) => item.name), ["service.log", "trace.log"]);
  assert.deepEqual(extensionSuggestion.matchedItems.map((item) => item.currentBoxId), ["inbox", "inbox"]);
  assert.deepEqual(extensionSuggestion.matchedItems.map((item) => item.reasons), [["扩展名 .log"], ["扩展名 .log"]]);
  assert.equal(extensionSuggestion.detail, "命中 2 项，2 项可调整到「工作文档」");
  assert.equal(dedupedSuggestions.some((entry) => entry.id === "scan-invoice-docs"), false);
  assert.deepEqual(pinned.pinnedRuleSuggestionIds, ["scan-invoice-docs"]);
  assert.equal(pinnedSuggestions[0].id, "scan-invoice-docs");
  assert.equal(pinnedSuggestions[0].pinned, true);
  assert.deepEqual(unpinned.pinnedRuleSuggestionIds, []);
  assert.deepEqual(strictSuggestions.map((entry) => entry.id), ["scan-doc-extensions"]);
  assert.equal(strict.ruleSuggestionWeightMode, "strict");
  assert.equal(ignoredSuggestions.some((entry) => entry.id === "scan-doc-extensions"), false);
  assert.deepEqual(ignored.ignoredRuleSuggestionIds, ["scan-doc-extensions"]);
  assert.equal(ignoredDetails[0].id, "scan-doc-extensions");
  assert.equal(ignoredDetails[0].stale, false);
  assert.equal(ignoredDetails[0].ignored, true);
  assert.deepEqual(restoredOne.ignoredRuleSuggestionIds, []);
  assert.deepEqual(restored.ignoredRuleSuggestionIds, []);
  assert.equal(restoredSuggestions.some((entry) => entry.id === "scan-doc-extensions"), true);
  assert.equal(staleDetails[0].id, "scan-missing-suggestion");
  assert.equal(staleDetails[0].stale, true);
  assert.equal(staleDetails[1].stale, false);
  assert.deepEqual(cleanedStale.ignoredRuleSuggestionIds, ["scan-doc-extensions"]);
  assert.equal(acceptancePreview.acceptedCount, 2);
  assert.equal(acceptancePreview.totalWouldMove, 3);
  assert.equal(acceptancePreview.message, "将新增 2 条规则，预计调整 3 项");
  assert.deepEqual(acceptancePreview.rules.map((rule) => rule.id), ["rule-scan-invoice-docs", "rule-scan-doc-extensions"]);
  assert.equal(acceptancePreview.suggestions[1].matchedItems.length, 2);
  assert.equal(acceptancePreview.impact.movedCount, 3);
  assert.deepEqual(acceptancePreview.impact.movedItems.map((item) => item.name), ["客户发票.png", "service.log", "trace.log"]);
  assert.deepEqual(
    acceptancePreview.impact.boxChanges.map((entry) => [entry.boxId, entry.before, entry.after, entry.delta]),
    [
      ["inbox", 2, 0, -2],
      ["docs", 1, 4, 3],
      ["visuals", 1, 0, -1]
    ]
  );
  assert.equal(acceptancePreview.arrangePreview.mode, "rule-suggestion-arrange-preview");
  assert.equal(acceptancePreview.arrangePreview.targetRoot, "C:/Users/Example/Desktop/ClearDesker整理");
  assert.equal(acceptancePreview.arrangePreview.summary.ready, 4);
  assert.equal(acceptancePreview.arrangePreview.summary.conflicts, 0);
  assert.equal(acceptancePreview.arrangePreview.summary.skipped, 0);
  assert.equal(acceptancePreview.arrangePreview.linkedSummary.ready, 3);
  assert.deepEqual(acceptancePreview.arrangePreview.linkedActions.map((action) => action.name), ["客户发票.png", "service.log", "trace.log"]);
  assert.ok(acceptancePreview.arrangePreview.linkedActions[0].toPath.endsWith("/文档/客户发票.png"));
  const conflictedPreview = getClassificationRuleSuggestionAcceptancePreview(pinned, {
    limit: 2,
    existingPaths: ["C:/Users/Example/Desktop/ClearDesker整理/文档/service.log"]
  });
  assert.equal(conflictedPreview.arrangePreview.summary.conflicts, 1);
  assert.equal(conflictedPreview.arrangePreview.linkedSummary.conflicts, 1);
  assert.equal(conflictedPreview.arrangePreview.conflictActions[0].name, "service.log");
  assert.equal(limitedPreview.acceptedCount, 1);
  assert.equal(limitedPreview.overflowCount, 1);
  assert.equal(limitedAccepted.customRules.length, 24);
  assert.equal(limitedAccepted.customRules.some((rule) => rule.id === "existing-rule-22"), true);
  assert.equal(limitedAccepted.customRules[0].id, "rule-scan-invoice-docs");
  assert.equal(accepted.customRules.length, 2);
  assert.deepEqual(accepted.customRules.map((rule) => rule.id), ["rule-scan-invoice-docs", "rule-scan-doc-extensions"]);
  assert.deepEqual(accepted.customRules.map((rule) => rule.label), ["发票文档", "补充文档扩展"]);
  assert.equal(accepted.customRules[0].keywords.includes("发票"), true);
  assert.equal(accepted.customRules[1].extensions.includes("log"), true);
  assert.deepEqual(accepted.pinnedRuleSuggestionIds, []);
  assert.deepEqual(acceptedAndPlanned.customRules.map((rule) => rule.id), ["rule-scan-invoice-docs", "rule-scan-doc-extensions"]);
  assert.equal(acceptedAndPlanned.items.find((item) => item.name === "客户发票.png").boxId, "docs");
  assert.equal(acceptedAndPlanned.items.find((item) => item.name === "service.log").boxId, "docs");
  assert.equal(acceptedAndPlanned.lastArrangePlan.mode, "preview-only");
  assert.equal(acceptedAndPlanned.lastArrangePlan.summary.ready, 4);
  assert.equal(acceptedAndPlanned.lastArrangePlan.summary.conflicts, 0);
  assert.equal(acceptedAndPlanned.lastArrangePlan.actions.find((action) => action.name === "service.log").toPath, "C:/Users/Example/Desktop/ClearDesker整理/文档/service.log");
  assert.equal(acceptedAndConflictPlanned.lastArrangePlan.summary.conflicts, 1);
  assert.equal(acceptedAndConflictPlanned.lastArrangePlan.actions.find((action) => action.name === "service.log").status, "conflict");
  assert.equal(acceptedSuggestions.length, 0);
  assert.deepEqual(hydrated.ignoredRuleSuggestionIds, ["scan-doc-extensions"]);
  assert.deepEqual(hydrated.pinnedRuleSuggestionIds, ["scan-invoice-docs"]);
  assert.equal(hydrated.ruleSuggestionWeightMode, "strict");
});

test("refreshes only one desktop box from a real desktop snapshot", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-old", name: "old.pdf", kind: "file", size: "9 KB", modified: "昨天", path: "C:/Users/Example/Desktop/old.pdf" },
      { id: "desktop-2", name: "photo.png", kind: "file", size: "2 MB", modified: "昨天", path: "C:/Users/Example/Desktop/photo.png" }
    ]
  });
  const state = {
    ...imported,
    selectedIds: ["desktop-old", "virtual-doc"],
    lastArrangePlan: { stale: true },
    lastRenamePreview: { stale: true },
    items: [
      ...imported.items,
      { id: "virtual-doc", name: "manual-note.txt", kind: "file", size: "", modified: "", boxId: "docs" }
    ]
  };
  const next = refreshBoxFromDesktopSnapshot(state, "docs", {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T09:00:00.000Z",
    total: 3,
    returned: 3,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "20 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-3", name: "report.pdf", kind: "file", size: "28 KB", modified: "今天", path: "C:/Users/Example/Desktop/report.pdf" },
      { id: "desktop-2", name: "photo.png", kind: "file", size: "3 MB", modified: "今天", path: "C:/Users/Example/Desktop/photo.png" },
      { id: "desktop-4", name: "setup.exe", kind: "file", size: "42 MB", modified: "今天", path: "C:/Users/Example/Desktop/setup.exe" }
    ]
  });

  const docsNames = next.items.filter((item) => item.boxId === "docs").map((item) => item.name).sort();
  const visualPhoto = next.items.find((item) => item.id === "desktop-2");
  const refreshedNote = next.items.find((item) => item.id === "desktop-1");

  assert.deepEqual(docsNames, ["manual-note.txt", "notes.docx", "report.pdf"]);
  assert.equal(refreshedNote.size, "20 KB");
  assert.equal(visualPhoto.boxId, "visuals");
  assert.equal(visualPhoto.size, "2 MB");
  assert.equal(next.items.some((item) => item.name === "setup.exe"), false);
  assert.deepEqual(next.selectedIds, ["virtual-doc"]);
  assert.equal(next.lastArrangePlan, null);
  assert.equal(next.lastRenamePreview, null);
  assert.equal(next.lastDesktopScan.scopedBoxId, "docs");
  assert.equal(next.lastDesktopScan.scopedReturned, 2);
  assert.equal(next.lastDesktopScan.scopedDiff.added, 1);
  assert.equal(next.lastDesktopScan.scopedDiff.removed, 1);
  assert.equal(next.lastDesktopScan.scopedDiff.updated, 1);
  assert.deepEqual(next.lastDesktopScan.scopedDiff.addedNames, ["report.pdf"]);
  assert.deepEqual(next.lastDesktopScan.scopedDiff.removedNames, ["old.pdf"]);
  assert.deepEqual(next.lastDesktopScan.scopedDiff.updatedNames, ["notes.docx"]);
});

test("imports a folder snapshot into the portal without moving desktop items", () => {
  const state = buildDefaultState(new Date("2026-07-06T00:00:00.000Z"));
  const next = importPortalSnapshot(state, {
    source: "folder-portal",
    path: "C:/Users/Example/Desktop/Projects",
    parentPath: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:30:00.000Z",
    total: 3,
    returned: 2,
    truncated: true,
    items: [
      { id: "folder-1", name: "Roadmap.md", kind: "file", size: "12 KB", modified: "今天", path: "C:/Users/Example/Desktop/Projects/Roadmap.md" },
      { id: "folder-2", name: "Assets", kind: "folder", size: "文件夹", modified: "昨天", path: "C:/Users/Example/Desktop/Projects/Assets" }
    ]
  });
  const invalid = importPortalSnapshot(next, { path: "C:/Invalid" });

  assert.deepEqual(next.items, state.items);
  assert.equal(next.portalPath, "C:/Users/Example/Desktop/Projects");
  assert.equal(next.portalItems.length, 2);
  assert.equal(next.portalItems[1].kind, "folder");
  assert.equal(next.lastPortalScan.returned, 2);
  assert.equal(next.lastPortalScan.total, 3);
  assert.equal(next.lastPortalScan.parentPath, "C:/Users/Example/Desktop");
  assert.equal(next.lastPortalScan.truncated, true);
  assert.equal(invalid, next);
});

test("imports desktop snapshots with custom classification rules", () => {
  const state = addCustomRule(buildDefaultState(new Date("2026-07-06T00:00:00.000Z")), {
    id: "rule-receipts",
    pattern: "receipt .todo",
    boxId: "docs"
  });
  const next = importDesktopSnapshot(state, {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 2,
    truncated: false,
    items: [
      { id: "desktop-1", name: "receipt.png", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/receipt.png" },
      { id: "desktop-2", name: "later.todo", kind: "file", size: "1 KB", modified: "今天", path: "C:/Users/Example/Desktop/later.todo" }
    ]
  });

  assert.equal(next.items.find((item) => item.name === "receipt.png").boxId, "docs");
  assert.equal(next.items.find((item) => item.name === "later.todo").boxId, "docs");
  assert.equal(next.customRules.length, 1);
});

test("builds a preview-only arrange plan with undo actions", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 3,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-2", name: "unknown.todo", kind: "file", size: "1 KB", modified: "今天", path: "C:/Users/Example/Desktop/unknown.todo" },
      { id: "desktop-3", name: "Chrome.url", kind: "shortcut", size: "1 KB", modified: "昨天", path: "C:/Users/Example/Desktop/Chrome.url" }
    ]
  });
  const plan = buildArrangePlan(imported, { generatedAt: "2026-07-06T09:00:00.000Z" });

  assert.equal(plan.mode, "preview-only");
  assert.equal(plan.targetRoot, "C:/Users/Example/Desktop/ClearDesker整理");
  assert.equal(plan.summary.ready, 2);
  assert.equal(plan.summary.skipped, 1);
  assert.equal(plan.undoManifest.length, 2);
  assert.ok(plan.actions.some((action) => action.name === "unknown.todo" && action.status === "skipped"));
  assert.ok(plan.actions.some((action) => action.name === "notes.docx" && action.toPath.endsWith("/文档/notes.docx")));
});

test("marks arrange plan conflicts before any filesystem writes", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 2,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-2", name: "setup.exe", kind: "file", size: "42 MB", modified: "昨天", path: "C:/Users/Example/Desktop/setup.exe" }
    ]
  });
  const plan = buildArrangePlan(imported, {
    existingPaths: ["C:/Users/Example/Desktop/ClearDesker整理/文档/notes.docx"]
  });

  assert.equal(plan.summary.ready, 1);
  assert.equal(plan.summary.conflicts, 1);
  assert.equal(plan.actions.find((action) => action.name === "notes.docx").status, "conflict");
  assert.equal(plan.undoManifest.length, 1);
});

test("renames arrange targets when the conflict strategy requests it", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 1,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" }
    ]
  });
  const plan = buildArrangePlan(imported, {
    conflictStrategy: "rename",
    existingPaths: ["C:/Users/Example/Desktop/ClearDesker整理/文档/notes.docx"]
  });
  const action = plan.actions[0];

  assert.equal(plan.summary.ready, 1);
  assert.equal(plan.summary.conflicts, 0);
  assert.equal(plan.summary.renamed, 1);
  assert.equal(action.status, "ready");
  assert.equal(action.originalToPath, "C:/Users/Example/Desktop/ClearDesker整理/文档/notes.docx");
  assert.equal(action.toPath, "C:/Users/Example/Desktop/ClearDesker整理/文档/notes (1).docx");
});

test("plans backup paths when the conflict strategy allows overwrite with backup", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 1,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" }
    ]
  });
  const plan = buildArrangePlan(imported, {
    conflictStrategy: "backup",
    generatedAt: "2026-07-06T09:00:00.000Z",
    existingPaths: ["C:/Users/Example/Desktop/ClearDesker整理/文档/notes.docx"]
  });
  const action = plan.actions[0];

  assert.equal(plan.summary.ready, 1);
  assert.equal(plan.summary.conflicts, 0);
  assert.equal(plan.summary.backups, 1);
  assert.equal(action.backupPath, "C:/Users/Example/Desktop/ClearDesker整理/.cleardesker-backups/20260706T090000/文档/notes.docx");
  assert.equal(plan.undoManifest[0].backupPath, action.backupPath);
});

test("repairs preflight target conflicts by rebuilding an auto-rename arrange plan", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 1,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" }
    ]
  });
  const planned = saveArrangePlan(imported, { generatedAt: "2026-07-06T09:00:00.000Z" });
  const targetPath = "C:/Users/Example/Desktop/ClearDesker整理/文档/notes.docx";
  const repaired = repairArrangePreflightBlockers(
    {
      ...planned,
      lastExecutionPreview: {
        summary: {
          blocked: 1,
          targetConflicts: 1,
          backupConflicts: 0
        },
        checks: [
          {
            actionId: "move-desktop-1",
            itemId: "desktop-1",
            name: "notes.docx",
            status: "blocked",
            reason: "TARGET_EXISTS",
            toPath: targetPath,
            originalTargetPath: targetPath
          }
        ]
      }
    },
    { mode: "rename-conflicts", generatedAt: "2026-07-06T10:00:00.000Z" }
  );
  const action = repaired.lastArrangePlan.actions[0];

  assert.equal(repaired.conflictStrategy, "rename");
  assert.equal(repaired.lastExecutionPreview, null);
  assert.equal(repaired.lastArrangePlan.summary.ready, 1);
  assert.equal(repaired.lastArrangePlan.summary.renamed, 1);
  assert.equal(action.status, "ready");
  assert.equal(action.originalToPath, targetPath);
  assert.equal(action.toPath, "C:/Users/Example/Desktop/ClearDesker整理/文档/notes (1).docx");
  assert.equal(repaired.auditTrail[0].message, "修复预检同名阻断：改用自动重命名并重建预案");
});

test("repairs one preflight target conflict without changing the global conflict strategy", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 2,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-2", name: "report.docx", kind: "file", size: "20 KB", modified: "今天", path: "C:/Users/Example/Desktop/report.docx" }
    ]
  });
  const planned = saveArrangePlan(imported, { generatedAt: "2026-07-06T09:00:00.000Z" });
  const notesTarget = "C:/Users/Example/Desktop/ClearDesker整理/文档/notes.docx";
  const reportTarget = "C:/Users/Example/Desktop/ClearDesker整理/文档/report.docx";
  const repaired = repairArrangePreflightBlockers(
    {
      ...planned,
      lastExecutionPreview: {
        summary: {
          blocked: 2,
          targetConflicts: 2,
          backupConflicts: 0
        },
        checks: [
          {
            actionId: "move-desktop-1",
            itemId: "desktop-1",
            name: "notes.docx",
            status: "blocked",
            reason: "TARGET_EXISTS",
            toPath: notesTarget,
            originalTargetPath: notesTarget
          },
          {
            actionId: "move-desktop-2",
            itemId: "desktop-2",
            name: "report.docx",
            status: "blocked",
            reason: "TARGET_EXISTS",
            toPath: reportTarget,
            originalTargetPath: reportTarget
          }
        ]
      }
    },
    { mode: "rename-conflicts", actionId: "move-desktop-1" }
  );
  const renamed = repaired.lastArrangePlan.actions.find((action) => action.id === "move-desktop-1");
  const untouched = repaired.lastArrangePlan.actions.find((action) => action.id === "move-desktop-2");

  assert.equal(repaired.conflictStrategy, "skip");
  assert.equal(renamed.conflictStrategy, "rename");
  assert.equal(renamed.originalToPath, notesTarget);
  assert.equal(renamed.toPath, "C:/Users/Example/Desktop/ClearDesker整理/文档/notes (1).docx");
  assert.equal(untouched.conflictStrategy, "skip");
  assert.equal(untouched.toPath, reportTarget);
  assert.equal(repaired.lastArrangePlan.summary.renamed, 1);
  assert.equal(repaired.auditTrail[0].message, "修复预检同名阻断 1 项：自动重命名并重建预案");
});

test("repairs preflight blockers by excluding blocked arrange actions", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 2,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" },
      { id: "desktop-2", name: "setup.exe", kind: "file", size: "42 MB", modified: "昨天", path: "C:/Users/Example/Desktop/setup.exe" }
    ]
  });
  const planned = saveArrangePlan(imported, { generatedAt: "2026-07-06T09:00:00.000Z" });
  const repaired = repairArrangePreflightBlockers({
    ...planned,
    lastExecutionPreview: {
      summary: {
        blocked: 2,
        targetConflicts: 0,
        backupConflicts: 0
      },
      checks: [
        {
          actionId: "move-desktop-1",
          itemId: "desktop-1",
          name: "notes.docx",
          status: "blocked",
          reason: "PROTECTED_PATH"
        },
        {
          actionId: "move-desktop-2",
          itemId: "desktop-2",
          name: "setup.exe",
          status: "blocked",
          reason: "SOURCE_MISSING"
        }
      ]
    },
    lastExecutionResult: { mode: "execute" },
    lastUndoResult: { mode: "undo" },
    lastReconcileResult: { mode: "reconcile" }
  }, { actionId: "move-desktop-1" });
  const skipped = repaired.lastArrangePlan.actions.find((action) => action.id === "move-desktop-1");
  const ready = repaired.lastArrangePlan.actions.find((action) => action.id === "move-desktop-2");

  assert.equal(skipped.status, "skipped");
  assert.equal(skipped.reason, "预检阻断：受保护路径");
  assert.equal(ready.status, "ready");
  assert.equal(repaired.lastArrangePlan.summary.ready, 1);
  assert.equal(repaired.lastArrangePlan.summary.skipped, 1);
  assert.equal(repaired.lastArrangePlan.undoManifest.length, 1);
  assert.equal(repaired.lastExecutionPreview, null);
  assert.equal(repaired.lastExecutionResult, null);
  assert.equal(repaired.lastUndoResult, null);
  assert.equal(repaired.lastReconcileResult, null);
  assert.equal(repaired.auditTrail[0].message, "排除预检阻断项 1 项并重建整理预案");
});

test("saves and clears arrange plans without changing item placement", () => {
  const imported = importDesktopSnapshot(buildDefaultState(), {
    path: "C:/Users/Example/Desktop",
    scannedAt: "2026-07-06T08:00:00.000Z",
    total: 1,
    truncated: false,
    items: [
      { id: "desktop-1", name: "notes.docx", kind: "file", size: "18 KB", modified: "今天", path: "C:/Users/Example/Desktop/notes.docx" }
    ]
  });
  const planned = saveArrangePlan(imported, { generatedAt: "2026-07-06T09:00:00.000Z" });
  const cleared = clearArrangePlan(planned);

  assert.equal(planned.items[0].boxId, imported.items[0].boxId);
  assert.equal(planned.lastArrangePlan.summary.ready, 1);
  assert.equal(cleared.lastArrangePlan, null);
});
