import {
  CONFLICT_STRATEGIES,
  DEFAULT_RULES,
  DESKTOP_BOUNDS,
  RULE_SUGGESTION_WEIGHT_MODES,
  STORAGE_KEY,
  WORKSPACE_BOX_APPEARANCES,
  WORKSPACE_DISPLAY_PROFILES,
  WORKSPACE_GRID_SIZES,
  WORKSPACE_THEMES,
  WORKSPACE_VISIBILITY_MODES,
  acceptClassificationRuleSuggestionsAndSaveArrangePlan,
  acceptClassificationRuleSuggestions,
  addCustomRule,
  addPortalOpenObservationHistoryEntry,
  addVirtualItem,
  buildDefaultState,
  buildItemDragModel,
  buildPortalBreadcrumbs,
  buildPortalOpenObservationExport,
  buildBatchRenamePreview,
  buildRenamePreview,
  clearArrangePlan,
  clearStaleIgnoredClassificationRuleSuggestions,
  clearPortalSelection,
  clearSelection,
  clearWorkspaceSnapshotDiagnostics,
  clearWorkspaceSnapshotBoxMappingRules,
  buildContextMenuModel,
  createWorkspaceSnapshot,
  deleteWorkspaceSnapshotBoxMappingRule,
  deleteWorkspaceSnapshot,
  deleteCustomRule,
  exportCustomRules,
  exportNativeHostLaunchPlan,
  exportWorkspaceScreenProfileDiagnostics,
  exportWorkspaceSnapshotBenchmarkReport,
  exportWorkspaceSnapshotConvergenceReview,
  exportWorkspaceSnapshotDiagnostics,
  exportWorkspaceSnapshotBoxMappingRuleAudit,
  exportWorkspaceSnapshotBoxMappingRules,
  exportWorkspaceStartupRestoreProfile,
  exportWorkspaceSnapshotRehearsalReport,
  exportWorkspaceSnapshotRestoreStrategyComparison,
  exportWorkspaceSnapshotVersionComparisonBatch,
  exportWorkspaceSnapshotVersionComparison,
  exportWorkspaceSnapshot,
  getBoxSnap,
  getWorkspaceBoxAppearance,
  getClassificationRuleAudit,
  getClassificationRuleSuggestionAcceptancePreview,
  getClassificationRuleSuggestions,
  getIgnoredClassificationRuleSuggestions,
  getCounts,
  getDesktopHealth,
  getClassificationRulePreviews,
  getItemsForBox,
  getPortalOpenObservationAlerts,
  getPortalOpenObservationCommandStats,
  getPortalOpenObservationTrend,
  getPortalQuickAccess,
  getPortalSort,
  getWorkspaceSnapshotBenchmarkReport,
  getWorkspaceSnapshotDiagnosticView,
  getWorkspaceSnapshotBoxRestorePreview,
  getWorkspaceSnapshotConvergenceReview,
  getWorkspaceSnapshotVersionComparisonBatch,
  getWorkspaceSnapshotImportPreview,
  getWorkspaceSnapshotBoxMappingRuleAudit,
  getWorkspaceSnapshotRestorePreview,
  getWorkspaceSnapshotRestoreStrategyComparison,
  getWorkspaceDisplayBounds,
  getWorkspaceDisplayMigrationPreview,
  getWorkspaceDisplayProfile,
  getWorkspaceGridSize,
  getWorkspaceAutomationState,
  getWorkspaceVisibility,
  getWorkspaceSnapshotDiff,
  getWorkspaceUndoHint,
  getRuleSuggestionWeightMode,
  getRuleSuggestionWeightModeLabel,
  getRuleSuggestionWeightModeNote,
  hydrateState,
  importCustomRules,
  importDesktopSnapshot,
  importPortalSnapshot,
  importWorkspaceSnapshotBoxMappingRules,
  importWorkspaceSnapshot,
  ignoreClassificationRuleSuggestion,
  isPortalFavorite,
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
  selectVisibleItems,
  setConflictStrategy,
  setFilter,
  setPortalSort,
  setRuleSuggestionWeightMode,
  setWorkspaceBoxAppearance,
  setWorkspaceDisplayProfile,
  setWorkspaceGridSize,
  setWorkspaceAutomationPaused,
  setNativeHostSmokeReport,
  setNativeBridgeStatus,
  setNativeShellContract,
  setNativeResourceBaseline,
  setWorkspaceVisibility,
  setWorkspaceScreenProfile,
  setWorkspaceTheme,
  snapBoxToGrid,
  toggleBoxDensity,
  toggleBoxFlag,
  toggleBoxViewMode,
  toggleClassificationRuleSuggestionPin,
  togglePortalItemSelection,
  togglePortalFavorite,
  toggleSelection,
  updateCustomRuleTarget,
  updateBox
} from "./domain.js";

const desktop = document.querySelector("#desktop");
const statStrip = document.querySelector("#statStrip");
const toast = document.querySelector("#toast");
const searchInput = document.querySelector("#searchInput");
const organizeBtn = document.querySelector("#organizeBtn");
const scanDesktopBtn = document.querySelector("#scanDesktopBtn");
const automationPauseBtn = document.querySelector("#automationPauseBtn");
const arrangeAllBtn = document.querySelector("#arrangeAllBtn");
const saveBtn = document.querySelector("#saveBtn");
const themeBtn = document.querySelector("#themeBtn");
const boxAppearanceBtn = document.querySelector("#boxAppearanceBtn");
const gridBtn = document.querySelector("#gridBtn");
const displayBtn = document.querySelector("#displayBtn");
const workspaceVisibilityBtn = document.querySelector("#workspaceVisibilityBtn");
const undoWorkspaceBtn = document.querySelector("#undoWorkspaceBtn");
const resetBtn = document.querySelector("#resetBtn");
const ruleList = document.querySelector("#ruleList");
const customRuleForm = document.querySelector("#customRuleForm");
const customRuleExtension = document.querySelector("#customRuleExtension");
const customRuleKeyword = document.querySelector("#customRuleKeyword");
const customRuleWildcard = document.querySelector("#customRuleWildcard");
const customRulePath = document.querySelector("#customRulePath");
const customRuleTime = document.querySelector("#customRuleTime");
const customRulePattern = document.querySelector("#customRulePattern");
const customRuleTarget = document.querySelector("#customRuleTarget");
const customRuleMatchMode = document.querySelector("#customRuleMatchMode");
const customRuleTemplate = document.querySelector("#customRuleTemplate");
const applyRuleTemplateBtn = document.querySelector("#applyRuleTemplateBtn");
const ruleTransferInput = document.querySelector("#ruleTransferInput");
const exportRulesBtn = document.querySelector("#exportRulesBtn");
const importRulesBtn = document.querySelector("#importRulesBtn");
const clearRuleTransferBtn = document.querySelector("#clearRuleTransferBtn");
const selectionPanel = document.querySelector("#selectionPanel");
const clearSelectionBtn = document.querySelector("#clearSelectionBtn");
const workspaceSnapshotsPanel = document.querySelector("#workspaceSnapshotsPanel");
const saveSnapshotBtn = document.querySelector("#saveSnapshotBtn");
const snapshotNameInput = document.querySelector("#snapshotNameInput");
const snapshotTransferInput = document.querySelector("#snapshotTransferInput");
const snapshotImportPreview = document.querySelector("#snapshotImportPreview");
const importSnapshotBtn = document.querySelector("#importSnapshotBtn");
const clearSnapshotTransferBtn = document.querySelector("#clearSnapshotTransferBtn");
const snapshotRuleTransferInput = document.querySelector("#snapshotRuleTransferInput");
const exportSnapshotMappingRulesBtn = document.querySelector("#exportSnapshotMappingRulesBtn");
const exportSnapshotMappingRuleAuditBtn = document.querySelector("#exportSnapshotMappingRuleAuditBtn");
const importSnapshotMappingRulesBtn = document.querySelector("#importSnapshotMappingRulesBtn");
const clearSnapshotMappingRuleTransferBtn = document.querySelector("#clearSnapshotMappingRuleTransferBtn");
const clearSnapshotMappingRulesBtn = document.querySelector("#clearSnapshotMappingRulesBtn");
const snapshotMappingRulesPanel = document.querySelector("#snapshotMappingRulesPanel");
const arrangePlanPanel = document.querySelector("#arrangePlanPanel");
const buildPlanBtn = document.querySelector("#buildPlanBtn");
const preflightPlanBtn = document.querySelector("#preflightPlanBtn");
const clearPlanBtn = document.querySelector("#clearPlanBtn");
const auditTrail = document.querySelector("#auditTrail");
const addItemForm = document.querySelector("#addItemForm");
const addItemBtn = document.querySelector("#addItemBtn");
const newItemName = document.querySelector("#newItemName");
const EXECUTE_CONFIRMATION = "EXECUTE_CLEAR_DESKER_MOVE";
const UNDO_CONFIRMATION = "UNDO_CLEAR_DESKER_MOVE";
const PORTAL_OPEN_CONFIRMATION = "OPEN_CLEAR_DESKER_PORTAL";
const RENAME_CONFIRMATION = "RENAME_CLEAR_DESKER_ITEM";
const RENAME_UNDO_CONFIRMATION = "UNDO_CLEAR_DESKER_RENAME";
const DELETE_CONFIRMATION = "DELETE_CLEAR_DESKER_ITEM";
const DELETE_UNDO_CONFIRMATION = "UNDO_CLEAR_DESKER_DELETE";
const PORTAL_OPEN_MODE_LABELS = {
  open: "打开",
  reveal: "位置"
};
const PORTAL_SORT_KEY_LABELS = {
  natural: "原顺序",
  name: "名称",
  kind: "类型",
  modified: "修改时间",
  size: "大小"
};
const PORTAL_SORT_DIRECTION_LABELS = {
  asc: "升序",
  desc: "降序"
};
const PORTAL_OPEN_HISTORY_LIMIT = 8;
const PORTAL_OPEN_HISTORY_KIND_LABELS = {
  "preflight": "预检",
  "retry-preflight": "重试预检",
  "execute": "执行",
  "execute-error": "执行失败"
};
const PORTAL_OPEN_OBSERVATION_LABELS = {
  pending: "待确认",
  observed: "已看到窗口",
  "no-response": "未响应",
  "auto-detected": "自动探测到",
  "partial-detected": "部分探测到",
  "not-detected": "未探测到",
  unsupported: "不支持自动探测"
};
const CONFLICT_STRATEGY_LABELS = {
  skip: "跳过同名",
  rename: "自动重命名",
  backup: "备份覆盖"
};
const CONFLICT_STRATEGY_NOTES = {
  skip: "发现目标同名时保持阻断，适合首次整理前确认。",
  rename: "发现同名目标时追加序号，保留已有文件。",
  backup: "执行前把已有目标移入备份目录，再写入新文件。"
};
const RULE_TEMPLATES = [
  {
    id: "invoice-docs",
    label: "发票文档",
    target: "docs",
    matchMode: "any",
    fields: {
      wildcard: "*发票*.pdf",
      advanced: "name:*发票*.xlsx"
    }
  },
  {
    id: "download-packages",
    label: "下载包",
    target: "packages",
    matchMode: "all",
    fields: {
      path: "Downloads",
      advanced: ".exe .msi .zip .rar .7z"
    }
  },
  {
    id: "today-screenshots",
    label: "今日截图",
    target: "visuals",
    matchMode: "all",
    fields: {
      keyword: "截图",
      time: "modified:today"
    }
  },
  {
    id: "recent-videos",
    label: "近 7 天视频",
    target: "media",
    matchMode: "all",
    fields: {
      time: "newer:7d",
      advanced: ".mp4 .mov .mkv"
    }
  },
  {
    id: "design-assets",
    label: "设计素材",
    target: "visuals",
    matchMode: "all",
    fields: {
      path: "Assets",
      advanced: ".fig .sketch .psd"
    }
  },
  {
    id: "shortcut-links",
    label: "快捷入口",
    target: "shortcuts",
    matchMode: "any",
    fields: {
      advanced: ".url .lnk .appref-ms"
    }
  }
];

let state = loadState();
let dragBox = null;
let resizeBox = null;
let marqueeSelection = null;
let itemPointerDrag = null;
let itemDrag = null;
let contextMenu = null;
let suppressClick = false;
let activeRuleTemplateLabel = "";
let ruleSuggestionAcceptancePreview = null;
let arrangePlanFocusActionId = "";
let screenProfileTimer = null;
let snapshotImportBoxMappings = {};
let snapshotDiagnosticFilter = "all";
let snapshotVersionCompareFilter = "all";
let snapshotConvergenceFilter = "all";
let pendingHighRiskSnapshotId = "";

render();
scheduleWorkspaceScreenProfileCapture();

window.addEventListener("resize", () => scheduleWorkspaceScreenProfileCapture(400));
window.screen?.orientation?.addEventListener?.("change", () => scheduleWorkspaceScreenProfileCapture(100));

organizeBtn.addEventListener("click", () => {
  if (getWorkspaceAutomationState(state).paused) {
    flash("自动整理已暂停，请先恢复后再归类");
    return;
  }
  commit(organizeInbox(state), true, { undoLabel: "自动归类" });
});

arrangeAllBtn.addEventListener("click", () => {
  if (getWorkspaceAutomationState(state).paused) {
    flash("自动整理已暂停，请先恢复后再重新归类");
    return;
  }
  commit(organizeInbox(state, { includeAll: true }), true, { undoLabel: "重新归类全部" });
});

automationPauseBtn.addEventListener("click", () => {
  const automation = getWorkspaceAutomationState(state);
  commit(
    setWorkspaceAutomationPaused(state, !automation.paused, {
      reason: automation.paused ? "" : "manual-toolbar",
      updatedAt: new Date().toISOString()
    }),
    true,
    { undoLabel: automation.paused ? "恢复自动整理" : "暂停自动整理" }
  );
});

customRuleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const next = addCustomRule(state, {
    label: activeRuleTemplateLabel,
    pattern: getCustomRulePatternTokens(),
    boxId: customRuleTarget.value,
    matchMode: customRuleMatchMode.value
  });

  if (next !== state) {
    clearCustomRuleInputs();
    commit(next, true);
  } else {
    flash("请填写扩展名、关键词、通配符、来源路径、修改时间或高级条件");
  }
});

applyRuleTemplateBtn.addEventListener("click", () => {
  const template = RULE_TEMPLATES.find((entry) => entry.id === customRuleTemplate.value);
  if (!template) {
    customRuleTemplate.focus();
    flash("请选择规则模板");
    return;
  }

  applyCustomRuleTemplate(template);
  flash(`已套用模板：${template.label}`);
});

ruleList.addEventListener("click", async (event) => {
  const weightModeButton = event.target.closest("[data-rule-suggestion-weight]");
  if (weightModeButton) {
    const next = setRuleSuggestionWeightMode(state, weightModeButton.dataset.ruleSuggestionWeight);
    ruleSuggestionAcceptancePreview = null;
    if (next === state) {
      render();
    } else {
      commit(next, true);
    }
    return;
  }

  const previewSuggestionsButton = event.target.closest("[data-rule-suggestion-preview]");
  if (previewSuggestionsButton) {
    ruleSuggestionAcceptancePreview = getClassificationRuleSuggestionAcceptancePreview(state, { limit: 3 });
    render();
    flash(ruleSuggestionAcceptancePreview.message);
    return;
  }

  const cancelSuggestionPreviewButton = event.target.closest("[data-rule-suggestion-cancel]");
  if (cancelSuggestionPreviewButton) {
    ruleSuggestionAcceptancePreview = null;
    render();
    flash("已取消批量采纳预览");
    return;
  }

  const acceptAndPlanSuggestionsButton = event.target.closest("[data-rule-suggestion-accept-plan]");
  if (acceptAndPlanSuggestionsButton) {
    const preview = ruleSuggestionAcceptancePreview || getClassificationRuleSuggestionAcceptancePreview(state, { limit: 3 });
    const next = acceptClassificationRuleSuggestionsAndSaveArrangePlan(state, {
      limit: preview.limit,
      weightMode: preview.weightMode,
      conflictStrategy: state.conflictStrategy
    });
    if (next === state) {
      flash("当前没有可采纳的扫描建议");
      ruleSuggestionAcceptancePreview = preview;
      render();
    } else {
      commit(next, true, { undoLabel: "采纳扫描建议并生成整理预案" });
      flash("已采纳扫描建议并生成整理预案");
    }
    return;
  }

  const acceptAndPreflightSuggestionsButton = event.target.closest("[data-rule-suggestion-accept-preflight]");
  if (acceptAndPreflightSuggestionsButton) {
    const preview = ruleSuggestionAcceptancePreview || getClassificationRuleSuggestionAcceptancePreview(state, { limit: 3 });
    const next = acceptClassificationRuleSuggestionsAndSaveArrangePlan(state, {
      limit: preview.limit,
      weightMode: preview.weightMode,
      conflictStrategy: state.conflictStrategy
    });
    if (next === state) {
      flash("当前没有可采纳的扫描建议");
      ruleSuggestionAcceptancePreview = preview;
      render();
    } else {
      commit(next, true, { undoLabel: "采纳扫描建议并预检整理预案" });
      await runArrangePreflight(state, { pendingMessage: "正在执行采纳后的模拟预检..." });
    }
    return;
  }

  const acceptSuggestionsButton = event.target.closest("[data-rule-suggestion-accept-all]");
  if (acceptSuggestionsButton) {
    const preview = ruleSuggestionAcceptancePreview || getClassificationRuleSuggestionAcceptancePreview(state, { limit: 3 });
    const next = acceptClassificationRuleSuggestions(state, {
      limit: preview.limit,
      weightMode: preview.weightMode
    });
    if (next === state) {
      flash("当前没有可采纳的扫描建议");
      ruleSuggestionAcceptancePreview = preview;
      render();
    } else {
      commit(next, true);
      flash("已批量采纳扫描建议");
    }
    return;
  }

  const restoreSuggestionsButton = event.target.closest("[data-rule-suggestion-restore]");
  if (restoreSuggestionsButton) {
    const next = restoreIgnoredClassificationRuleSuggestions(state);
    if (next === state) {
      flash("当前没有已忽略的扫描建议");
    } else {
      commit(next, true);
      flash("已恢复忽略的扫描建议");
    }
    return;
  }

  const restoreOneSuggestionButton = event.target.closest("[data-rule-suggestion-restore-one]");
  if (restoreOneSuggestionButton) {
    const next = restoreIgnoredClassificationRuleSuggestion(state, restoreOneSuggestionButton.dataset.ruleSuggestionRestoreOne);
    if (next === state) {
      flash("该忽略项已失效");
      render();
    } else {
      commit(next, true);
      flash("已恢复扫描建议");
    }
    return;
  }

  const clearStaleSuggestionsButton = event.target.closest("[data-rule-suggestion-clear-stale]");
  if (clearStaleSuggestionsButton) {
    const next = clearStaleIgnoredClassificationRuleSuggestions(state);
    if (next === state) {
      flash("当前没有失效的忽略项");
    } else {
      commit(next, true);
      flash("已清理失效忽略项");
    }
    return;
  }

  const pinSuggestionButton = event.target.closest("[data-rule-suggestion-pin]");
  if (pinSuggestionButton) {
    const next = toggleClassificationRuleSuggestionPin(state, pinSuggestionButton.dataset.ruleSuggestionPin);
    if (next === state) {
      flash("该扫描建议已失效");
      render();
    } else {
      commit(next, true);
    }
    return;
  }

  const ignoreSuggestionButton = event.target.closest("[data-rule-suggestion-ignore]");
  if (ignoreSuggestionButton) {
    const next = ignoreClassificationRuleSuggestion(state, ignoreSuggestionButton.dataset.ruleSuggestionIgnore);
    if (next === state) {
      flash("该扫描建议已失效");
      render();
    } else {
      commit(next, true);
      flash("已忽略扫描建议");
    }
    return;
  }

  const suggestionButton = event.target.closest("[data-rule-suggestion]");
  if (suggestionButton) {
    const suggestion = getClassificationRuleSuggestions(state, { limit: 8 }).find((entry) => entry.id === suggestionButton.dataset.ruleSuggestion);
    if (!suggestion) {
      flash("该扫描建议已失效");
      render();
      return;
    }

    applyCustomRuleDraft(suggestion);
    flash(`已套用扫描建议：${suggestion.label}`);
    return;
  }

  const repairAllButton = event.target.closest("[data-rule-repair-all]");
  if (repairAllButton) {
    const next = repairClassificationRuleIssues(state);
    if (next === state) {
      flash("当前没有可安全自动修复的规则问题");
    } else {
      commit(next, true);
      flash("已清理可安全自动修复的规则问题");
    }
    return;
  }

  const repairButton = event.target.closest("[data-rule-repair-code]");
  if (repairButton) {
    const next = repairClassificationRuleIssue(state, {
      ruleId: repairButton.dataset.ruleRepairId,
      code: repairButton.dataset.ruleRepairCode
    });
    if (next === state) {
      flash("该规则问题需要手动处理");
    } else {
      commit(next, true);
      flash("已修复规则问题");
    }
    return;
  }

  const moveButton = event.target.closest("[data-rule-move]");
  if (moveButton) {
    commit(moveCustomRule(state, moveButton.dataset.ruleId, moveButton.dataset.ruleMove), true);
    return;
  }

  const deleteButton = event.target.closest("[data-rule-delete]");
  if (!deleteButton) return;
  commit(deleteCustomRule(state, deleteButton.dataset.ruleDelete), true);
});

ruleList.addEventListener("change", (event) => {
  const targetSelect = event.target.closest("[data-rule-target]");
  if (!targetSelect) return;

  const next = updateCustomRuleTarget(state, targetSelect.dataset.ruleId, targetSelect.value);
  if (next !== state) {
    commit(next, true);
    flash("已调整规则目标");
  }
});

exportRulesBtn.addEventListener("click", () => {
  ruleTransferInput.value = exportCustomRules(state);
  ruleTransferInput.focus();
  flash("已导出规则 JSON");
});

importRulesBtn.addEventListener("click", () => {
  const next = importCustomRules(state, ruleTransferInput.value);
  if (next === state) {
    flash("导入失败：请粘贴有效的规则 JSON");
    return;
  }
  ruleTransferInput.value = "";
  commit(next, true);
});

clearRuleTransferBtn.addEventListener("click", () => {
  ruleTransferInput.value = "";
});

scanDesktopBtn.addEventListener("click", async () => {
  scanDesktopBtn.disabled = true;
  flash("正在只读扫描桌面...");

  try {
    await refreshDesktopFromServer({
      clearExecutionState: true,
      undoLabel: "扫描桌面"
    });
  } catch (error) {
    flash(`扫描失败：${error instanceof Error ? error.message : "无法读取桌面"}`);
  } finally {
    scanDesktopBtn.disabled = false;
  }
});

async function fetchDesktopSnapshot() {
  const response = await fetch("/api/desktop?limit=250", {
    headers: { accept: "application/json" }
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Desktop scan failed");
  }
  return payload;
}

async function fetchFolderSnapshot(path) {
  const params = new URLSearchParams({
    path,
    limit: "120"
  });
  const response = await fetch(`/api/folder?${params.toString()}`, {
    headers: { accept: "application/json" }
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Folder scan failed");
  }
  return payload;
}

function buildDesktopPropertiesRequest(item) {
  return {
    path: item?.path || "",
    name: item?.name || "",
    basePath: state.lastDesktopScan?.path || ""
  };
}

function buildDesktopFileActionRequest(item) {
  return {
    path: item?.path || "",
    name: item?.name || "",
    basePath: state.lastDesktopScan?.path || ""
  };
}

function getDesktopPathTargetItems(itemIds) {
  const ids = Array.isArray(itemIds) ? itemIds : [itemIds];
  return ids.map((id) => state.items.find((entry) => entry.id === id)).filter(Boolean);
}

async function showDesktopProperties(itemIds) {
  const items = getDesktopPathTargetItems(itemIds);
  if (!items.length || items.some((item) => !item?.path) || !state.lastDesktopScan?.path) {
    flash("缺少真实桌面路径，无法查看属性");
    render();
    return;
  }

  const requests = items.map((item) => buildDesktopPropertiesRequest(item));
  const isBatch = requests.length > 1;
  flash(isBatch ? `正在读取 ${requests.length} 项桌面属性...` : "正在读取桌面项目属性...");
  try {
    const response = await fetch("/api/desktop/properties", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify(isBatch ? { requests } : { request: requests[0] })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop properties failed");
    }
    const blocked = Number(payload.summary?.blocked) || 0;
    const available = Number(payload.summary?.available) || 0;
    state = {
      ...state,
      lastDesktopPathCopyResult: null,
      lastDesktopDeletePreview: null,
      lastDesktopDeleteResult: null,
      lastDesktopDeleteUndoResult: null,
      lastDesktopDeleteReconcileResult: null,
      lastDesktopProperties: payload,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message:
            blocked > 0
              ? isBatch
                ? `批量属性读取阻断：${blocked} 项`
                : `属性读取阻断：${payload.action.reason}`
              : isBatch
                ? `批量属性读取完成：${available} 项`
                : `属性读取完成：${payload.action.name}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`属性读取失败：${error instanceof Error ? error.message : "无法读取属性"}`);
    render();
  }
}

function getDesktopDeleteTargetItems(itemIds) {
  return getDesktopPathTargetItems(itemIds);
}

async function previewDesktopOpen(itemIds, mode = "reveal") {
  const items = getDesktopPathTargetItems(itemIds);
  const verb = mode === "open" ? "打开" : "定位";
  if (!items.length || items.some((item) => !item?.path) || !state.lastDesktopScan?.path) {
    flash(`缺少真实桌面路径，无法${verb}`);
    render();
    return;
  }

  if (items.length === 1) {
    const item = items[0];
    await previewPortalOpen(item.path, mode, item.name, state.lastDesktopScan?.path);
    return;
  }

  const requests = items.map((item) => buildPortalOpenRequest(item.path, mode, item.name, state.lastDesktopScan?.path));
  await previewPortalOpenRequests(requests, {
    label: `真实桌面${verb}`,
    historyTitle: `真实桌面批量${verb}预检：${requests.length} 项`
  });
}

async function previewDesktopDelete(itemIds) {
  const items = getDesktopDeleteTargetItems(itemIds);
  if (!items.length || items.some((item) => !item?.path) || !state.lastDesktopScan?.path) {
    flash("缺少真实桌面路径，无法生成删除预案");
    render();
    return;
  }

  const requests = items.map((item) => buildDesktopFileActionRequest(item));
  const isBatch = requests.length > 1;
  flash(isBatch ? `正在生成 ${requests.length} 项删除预案...` : "正在生成删除预案...");
  try {
    const response = await fetch("/api/desktop/delete", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify(isBatch ? { requests } : { request: requests[0] })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop delete preflight failed");
    }
    const blocked = Number(payload.summary?.blocked) || 0;
    const ready = Number(payload.summary?.ready) || 0;
    state = {
      ...state,
      lastDesktopDeletePreview: payload,
      lastDesktopDeleteResult: null,
      lastDesktopDeleteUndoResult: null,
      lastDesktopDeleteReconcileResult: null,
      lastDesktopPathCopyResult: null,
      lastDesktopProperties: null,
      lastRenamePreview: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message:
            blocked > 0
              ? isBatch
                ? `批量删除预案阻断：${blocked} 项`
                : `删除预案阻断：${payload.action.reason}`
              : isBatch
                ? `批量删除预案已生成：${ready} 项`
                : `删除预案已生成：${payload.action.name}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`删除预案失败：${error instanceof Error ? error.message : "无法生成删除预案"}`);
    render();
  }
}

async function executeDesktopDeletePreview() {
  const preview = state.lastDesktopDeletePreview;
  const confirmation = document.querySelector("#deleteConfirmationInput")?.value || "";
  const isBatch = Array.isArray(preview?.actions);
  if (!preview) {
    flash("请先生成删除预案");
    return;
  }
  if (
    preview.summary?.blocked > 0 ||
    (isBatch ? preview.summary?.ready !== preview.summary?.total : preview.action?.status !== "ready")
  ) {
    flash("删除预案未通过，不能移动到暂存区");
    return;
  }
  if (confirmation !== DELETE_CONFIRMATION) {
    flash("删除确认短语不匹配");
    return;
  }

  const button = document.querySelector("#executeDeleteBtn");
  if (button) button.disabled = true;
  flash("正在移动到 ClearDesker 暂存区...");

  try {
    const response = await fetch("/api/desktop/delete", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: false,
        ...(isBatch ? { requests: preview.actions } : { request: preview.action }),
        confirmation,
        deleteToken: preview.deleteToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop delete failed");
    }
    state = {
      ...state,
      lastDesktopDeletePreview: null,
      lastDesktopDeleteResult: payload,
      lastDesktopDeleteUndoResult: null,
      lastDesktopDeleteReconcileResult: null,
      lastDesktopPathCopyResult: null,
      lastDesktopProperties: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `已移动到暂存区：${getDesktopDeleteResultLabel(payload)}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    flash("已移动到暂存区，正在只读重扫桌面...");
    try {
      await refreshDesktopFromServer({
        workflowPatch: {
          lastDesktopDeletePreview: null,
          lastDesktopDeleteResult: payload,
          lastDesktopDeleteUndoResult: null,
          lastDesktopDeleteReconcileResult: null,
          lastDesktopPathCopyResult: null,
          lastDesktopProperties: null
        },
        auditMessage: (scan) => `已移动到暂存区：${getDesktopDeleteResultLabel(payload)}；已重扫桌面 ${scan.items.length} 项`
      });
    } catch (scanError) {
      persist();
      render();
      flash(`已移动到暂存区；自动重扫失败：${scanError instanceof Error ? scanError.message : "无法读取桌面"}`);
    }
  } catch (error) {
    flash(`移动到暂存区失败：${error instanceof Error ? error.message : "无法执行软删除"}`);
    render();
  }
}

async function undoDesktopDeleteResult() {
  const result = state.lastDesktopDeleteResult;
  const confirmation = document.querySelector("#deleteUndoConfirmationInput")?.value || "";
  if (!result) {
    flash("没有可撤销的暂存记录");
    return;
  }
  if (confirmation !== DELETE_UNDO_CONFIRMATION) {
    flash("删除撤销确认短语不匹配");
    return;
  }

  const button = document.querySelector("#undoDeleteBtn");
  if (button) button.disabled = true;
  flash("正在从 ClearDesker 暂存区恢复...");

  try {
    const response = await fetch("/api/desktop/delete/undo", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: result,
        confirmation,
        undoToken: result.undoToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop delete undo failed");
    }
    state = {
      ...state,
      lastDesktopDeletePreview: null,
      lastDesktopDeleteResult: null,
      lastDesktopDeleteUndoResult: payload,
      lastDesktopDeleteReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `暂存恢复完成：${getDesktopDeleteUndoLabel(payload)}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    flash("暂存恢复完成，正在只读重扫桌面...");
    try {
      await refreshDesktopFromServer({
        workflowPatch: {
          lastDesktopDeletePreview: null,
          lastDesktopDeleteResult: null,
          lastDesktopDeleteUndoResult: payload,
          lastDesktopDeleteReconcileResult: null
        },
        auditMessage: (scan) => `暂存恢复完成：${getDesktopDeleteUndoLabel(payload)}；已重扫桌面 ${scan.items.length} 项`
      });
    } catch (scanError) {
      persist();
      render();
      flash(`暂存恢复完成；自动重扫失败：${scanError instanceof Error ? scanError.message : "无法读取桌面"}`);
    }
  } catch (error) {
    flash(`暂存恢复失败：${error instanceof Error ? error.message : "无法撤销软删除"}`);
    render();
  }
}

async function reconcileDesktopDeleteResult() {
  if (!state.lastDesktopDeleteResult) {
    flash("没有可核对的暂存记录");
    return;
  }

  const button = document.querySelector("#reconcileDeleteBtn");
  if (button) button.disabled = true;
  flash("正在核对暂存结果...");

  try {
    const response = await fetch("/api/desktop/delete/reconcile", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: state.lastDesktopDeleteResult,
        expected: "executed"
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop delete reconcile failed");
    }
    state = {
      ...state,
      lastDesktopDeleteReconcileResult: payload,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `暂存核对：${payload.summary.verified} 项已确认，${payload.summary.pending + payload.summary.duplicate + payload.summary.missing} 项异常`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`暂存核对失败：${error instanceof Error ? error.message : "无法核对暂存结果"}`);
    render();
  }
}

function getDesktopDeleteResultLabel(result = {}) {
  const count = Number(result.summary?.movedToTrash) || result.changes?.length || (result.action ? 1 : 0);
  if (count > 1) return `${count} 项`;
  return result.action?.name || result.changes?.[0]?.name || "桌面项目";
}

function getDesktopDeleteUndoLabel(result = {}) {
  const count = Number(result.summary?.restored) || result.changes?.length || (result.action ? 1 : 0);
  if (count > 1) return `${count} 项`;
  return result.action?.name || result.changes?.[0]?.name || "桌面项目";
}

async function copyDesktopPath(itemIds) {
  const items = getDesktopDeleteTargetItems(itemIds);
  if (!items.length || items.some((item) => !item?.path) || !state.lastDesktopScan?.path) {
    flash("缺少真实桌面路径，无法复制路径");
    render();
    return;
  }

  const paths = items.map((item) => item.path);
  const text = paths.join("\n");
  const isBatch = paths.length > 1;
  const result = {
    name: isBatch ? `${paths.length} 项桌面路径` : items[0].name,
    path: text,
    paths,
    count: paths.length,
    copiedAt: new Date().toISOString(),
    copied: false,
    error: ""
  };

  try {
    await writeTextToClipboard(text);
    result.copied = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "浏览器阻止写入剪贴板";
  }

  state = {
    ...state,
    lastDesktopPathCopyResult: result,
    lastDesktopProperties: null,
    lastDesktopDeletePreview: null,
    lastDesktopDeleteResult: null,
    lastDesktopDeleteUndoResult: null,
    lastDesktopDeleteReconcileResult: null,
    auditTrail: [
        {
          at: new Date().toISOString(),
          message: result.copied
            ? isBatch
              ? `已复制 ${paths.length} 项路径`
              : `已复制路径：${items[0].name}`
            : isBatch
              ? `路径复制受限：${paths.length} 项`
              : `路径复制受限：${items[0].name}`
        },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(result.copied ? (isBatch ? `${paths.length} 项路径已复制到剪贴板` : "路径已复制到剪贴板") : "浏览器阻止自动复制，可在面板中手动复制");
}

async function copyDesktopName(itemIds) {
  const items = getDesktopDeleteTargetItems(itemIds);
  if (!items.length || items.some((item) => !item?.path || !item?.name) || !state.lastDesktopScan?.path) {
    flash("缺少真实桌面项目，无法复制名称");
    render();
    return;
  }

  const names = items.map((item) => item.name);
  const text = names.join("\n");
  const isBatch = names.length > 1;
  const result = {
    kind: "names",
    name: isBatch ? `${names.length} 项桌面名称` : items[0].name,
    path: text,
    paths: names,
    values: names,
    count: names.length,
    copiedAt: new Date().toISOString(),
    copied: false,
    error: ""
  };

  try {
    await writeTextToClipboard(text);
    result.copied = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "浏览器阻止写入剪贴板";
  }

  state = {
    ...state,
    lastDesktopPathCopyResult: result,
    lastDesktopProperties: null,
    lastDesktopDeletePreview: null,
    lastDesktopDeleteResult: null,
    lastDesktopDeleteUndoResult: null,
    lastDesktopDeleteReconcileResult: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: result.copied
          ? isBatch
            ? `已复制 ${names.length} 项名称`
            : `已复制名称：${items[0].name}`
          : isBatch
            ? `名称复制受限：${names.length} 项`
            : `名称复制受限：${items[0].name}`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(result.copied ? (isBatch ? `${names.length} 项名称已复制到剪贴板` : "名称已复制到剪贴板") : "浏览器阻止自动复制，可在面板中手动复制");
}

async function copyDesktopList(itemIds) {
  const items = getDesktopDeleteTargetItems(itemIds);
  if (!items.length || items.some((item) => !item?.path || !item?.name) || !state.lastDesktopScan?.path) {
    flash("缺少真实桌面项目，无法复制清单");
    render();
    return;
  }

  const rows = [
    ["名称", "类型", "大小", "修改时间", "路径"],
    ...items.map((item) => [
      item.name || "",
      getDesktopListKindLabel(item.kind),
      item.size || "",
      item.modified || "",
      item.path || ""
    ])
  ];
  const lines = rows.map((row) => row.map(escapeTsvCell).join("\t"));
  const text = lines.join("\n");
  const isBatch = items.length > 1;
  const result = {
    kind: "list",
    name: isBatch ? `${items.length} 项桌面清单` : `${items[0].name} 清单`,
    path: text,
    paths: lines,
    values: lines,
    count: items.length,
    copiedAt: new Date().toISOString(),
    copied: false,
    error: ""
  };

  try {
    await writeTextToClipboard(text);
    result.copied = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "浏览器阻止写入剪贴板";
  }

  state = {
    ...state,
    lastDesktopPathCopyResult: result,
    lastDesktopProperties: null,
    lastDesktopDeletePreview: null,
    lastDesktopDeleteResult: null,
    lastDesktopDeleteUndoResult: null,
    lastDesktopDeleteReconcileResult: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: result.copied
          ? isBatch
            ? `已复制 ${items.length} 项清单`
            : `已复制清单：${items[0].name}`
          : isBatch
            ? `清单复制受限：${items.length} 项`
            : `清单复制受限：${items[0].name}`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(result.copied ? (isBatch ? `${items.length} 项清单已复制到剪贴板` : "清单已复制到剪贴板") : "浏览器阻止自动复制，可在面板中手动复制");
}

function escapeTsvCell(value) {
  return String(value ?? "").replace(/\r?\n/g, " ").replace(/\t/g, " ");
}

function getDesktopListKindLabel(kind) {
  if (kind === "folder") return "文件夹";
  if (kind === "shortcut") return "快捷方式";
  return "文件";
}

async function copyArrangePreflightBlockerPaths(actionId, pathKind = "all", options = {}) {
  const checks = getArrangePreflightBlockerChecks({
    actionId,
    reason: options.reason
  });
  const entries = getArrangePreflightPathEntriesForChecks(checks, pathKind);
  if (!checks.length || !entries.length) {
    flash("当前阻断项没有可复制的路径");
    render();
    return;
  }

  const text = entries.map((entry) => `${entry.label}: ${entry.path}`).join("\n");
  const label = getArrangePreflightBlockerSelectionLabel(checks, options.reason, actionId);
  const result = {
    name: `${label}路径`,
    path: text,
    paths: entries.map((entry) => entry.path),
    count: entries.length,
    copiedAt: new Date().toISOString(),
    copied: false,
    error: ""
  };

  try {
    await writeTextToClipboard(text);
    result.copied = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "浏览器阻止写入剪贴板";
  }

  state = {
    ...state,
    lastDesktopPathCopyResult: result,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: result.copied ? `已复制预检阻断路径：${label}` : `预检阻断路径复制受限：${label}`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(result.copied ? "预检阻断路径已复制到剪贴板" : "浏览器阻止自动复制，可在面板中手动复制");
}

async function previewArrangePreflightBlockerPath(actionId, pathKind = "source", options = {}) {
  const checks = getArrangePreflightBlockerChecks({
    actionId,
    reason: options.reason
  });
  const entries = getArrangePreflightPathEntriesForChecks(checks, pathKind);
  if (!checks.length || !entries.length) {
    flash("当前阻断项没有可定位的路径");
    render();
    return;
  }

  if (entries.length === 1) {
    const entry = entries[0];
    await previewPortalOpen(entry.path, "reveal", `${entry.check.name || "预检阻断"} · ${entry.label}`, entry.basePath, {
      source: "arrange-preflight"
    });
    return;
  }

  const requests = entries.map((entry) =>
    buildPortalOpenRequest(entry.path, "reveal", `${entry.check.name || "预检阻断"} · ${entry.label}`, entry.basePath)
  );
  await previewPortalOpenRequests(requests, {
    label: getArrangePreflightBlockerSelectionLabel(checks, options.reason, actionId),
    source: "arrange-preflight"
  });
}

function getArrangePreflightBlockerChecks(options = {}) {
  const checks = state.lastExecutionPreview?.checks || [];
  const actionId = options.actionId || "";
  const reason = options.reason || "";
  return checks.filter((check) => {
    if (!check || check.status === "ok") return false;
    if (actionId && check.actionId !== actionId) return false;
    if (reason && check.reason !== reason) return false;
    return true;
  });
}

function getArrangePreflightPathEntriesForChecks(checks = [], pathKind = "all") {
  const entries = checks.flatMap((check) => getArrangePreflightPathEntries(check, pathKind).map((entry) => ({ ...entry, check })));
  const seen = new Set();
  return entries.filter((entry) => {
    const key = `${entry.key}:${entry.path.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getArrangePreflightBlockerSelectionLabel(checks = [], reason = "", actionId = "") {
  if (reason) return `${getExecutionBlockerReason(reason)} ${checks.length} 项`;
  if (actionId && checks.length === 1) return checks[0].name || "预检阻断";
  return `预检阻断 ${checks.length} 项`;
}

function getArrangePreflightPathEntries(check, pathKind = "all") {
  if (!check) return [];
  const plan = state.lastArrangePlan || {};
  const wanted = pathKind || "all";
  const entries = [];
  if ((wanted === "all" || wanted === "source") && check.fromPath) {
    entries.push({ key: "source", label: "源路径", path: check.fromPath, basePath: plan.desktopRoot || check.fromPath });
  }
  if ((wanted === "all" || wanted === "target") && check.toPath) {
    entries.push({ key: "target", label: "目标路径", path: check.toPath, basePath: plan.targetRoot || check.toPath });
  }
  if ((wanted === "all" || wanted === "backup") && check.backupPath) {
    entries.push({ key: "backup", label: "备份路径", path: check.backupPath, basePath: plan.targetRoot || check.backupPath });
  }

  const seen = new Set();
  return entries.filter((entry) => {
    const key = entry.path.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getPortalPathTargetItems(itemIds) {
  const requestedIds = new Set(Array.isArray(itemIds) ? itemIds : [itemIds].filter(Boolean));
  return state.portalItems.filter((item) => item.path && (!requestedIds.size || requestedIds.has(item.id)));
}

async function copyPortalPaths(itemIds, options = {}) {
  const items = getPortalPathTargetItems(itemIds);
  if (!items.length) {
    flash(options.all ? "当前门户没有可复制路径" : "请选择要复制路径的门户项目");
    render();
    return;
  }

  const paths = items.map((item) => item.path);
  const text = paths.join("\n");
  const isBatch = paths.length > 1;
  const result = {
    name: options.all ? `当前门户 ${paths.length} 项路径` : isBatch ? `${paths.length} 项门户路径` : items[0].name,
    path: text,
    paths,
    count: paths.length,
    copiedAt: new Date().toISOString(),
    copied: false,
    error: ""
  };

  try {
    await writeTextToClipboard(text);
    result.copied = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "浏览器阻止写入剪贴板";
  }

  state = {
    ...state,
    lastPortalPathCopyResult: result,
    lastPortalOpenPreview: null,
    lastPortalOpenResult: null,
    lastPortalOpenObservationResult: null,
    lastPortalOpenObservationExport: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: result.copied
          ? options.all
            ? `已复制当前门户 ${paths.length} 项路径`
            : isBatch
              ? `已复制 ${paths.length} 项门户路径`
              : `已复制门户路径：${items[0].name}`
          : options.all
            ? `门户路径复制受限：当前门户 ${paths.length} 项`
            : isBatch
              ? `门户路径复制受限：${paths.length} 项`
              : `门户路径复制受限：${items[0].name}`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(result.copied ? (isBatch ? `${paths.length} 项门户路径已复制到剪贴板` : "门户路径已复制到剪贴板") : "浏览器阻止自动复制，可在门户面板中手动复制");
}

async function writeTextToClipboard(text) {
  let clipboardError = null;
  if (navigator.clipboard?.writeText) {
    try {
      await withTimeout(navigator.clipboard.writeText(text), 1200);
      return;
    } catch (error) {
      clipboardError = error;
    }
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.left = "-9999px";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) {
    throw clipboardError instanceof Error ? clipboardError : new Error("Clipboard API is unavailable");
  }
}

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      window.setTimeout(() => reject(new Error("Clipboard write timed out")), timeoutMs);
    })
  ]);
}

async function refreshDesktopFromServer(options = {}) {
  const payload = await fetchDesktopSnapshot();
  const next = importDesktopSnapshot(state, payload);

  if (options.clearExecutionState) {
    next.lastExecutionPreview = null;
    next.lastExecutionResult = null;
    next.lastUndoResult = null;
    next.lastReconcileResult = null;
    next.lastDesktopProperties = null;
    next.lastDesktopPathCopyResult = null;
    next.lastDesktopDeletePreview = null;
    next.lastDesktopDeleteResult = null;
    next.lastDesktopDeleteUndoResult = null;
    next.lastDesktopDeleteReconcileResult = null;
    next.lastRenamePreview = null;
    next.lastRenameResult = null;
    next.lastRenameUndoResult = null;
    next.lastRenameReconcileResult = null;
  }

  if (options.workflowPatch) {
    Object.assign(next, options.workflowPatch);
  }

  if (options.auditMessage) {
    next.auditTrail = [
      {
        at: new Date().toISOString(),
        message: options.auditMessage(payload)
      },
      ...next.auditTrail
    ].slice(0, 8);
  }

  commit(next, true, options.undoLabel ? { undoLabel: options.undoLabel } : undefined);
  return payload;
}

async function refreshDesktopBoxFromServer(boxId, options = {}) {
  const payload = await fetchDesktopSnapshot();
  const next = refreshBoxFromDesktopSnapshot(state, boxId, payload);

  if (options.clearExecutionState) {
    next.lastExecutionPreview = null;
    next.lastExecutionResult = null;
    next.lastUndoResult = null;
    next.lastReconcileResult = null;
    next.lastDesktopProperties = null;
    next.lastDesktopPathCopyResult = null;
    next.lastDesktopDeletePreview = null;
    next.lastDesktopDeleteResult = null;
    next.lastDesktopDeleteUndoResult = null;
    next.lastDesktopDeleteReconcileResult = null;
    next.lastRenamePreview = null;
    next.lastRenameResult = null;
    next.lastRenameUndoResult = null;
    next.lastRenameReconcileResult = null;
  }

  commit(next, true, options.undoLabel ? { undoLabel: options.undoLabel } : undefined);
  return payload;
}

async function refreshPortalFromServer(path) {
  const targetPath = String(path || state.portalPath || "").trim();
  if (!targetPath) {
    flash("请输入文件夹路径");
    return;
  }

  const form = document.querySelector("[data-portal-form]");
  const button = form?.querySelector("button[type='submit']");
  if (button) button.disabled = true;
  flash("正在只读刷新文件夹门户...");

  try {
    const payload = await fetchFolderSnapshot(targetPath);
    commit(importPortalSnapshot(state, payload), true, { undoLabel: "刷新文件夹门户" });
    flash(`文件夹门户已刷新：${payload.returned} 项`);
  } catch (error) {
    flash(`门户刷新失败：${error instanceof Error ? error.message : "无法读取文件夹"}`);
  } finally {
    if (button) button.disabled = false;
  }
}

function buildPortalOpenRequest(path, mode, name, basePath = state.portalPath) {
  return {
    path,
    mode: mode === "reveal" ? "reveal" : "open",
    name: name || "",
    basePath
  };
}

function buildPortalOpenRequests(items, mode = "reveal") {
  return (items || []).map((item) => buildPortalOpenRequest(item.path, mode, item.name));
}

function getPortalOpenBatchVerb(actions = []) {
  const modes = new Set(
    (actions || [])
      .map((action) => (action?.mode === "reveal" ? "reveal" : action?.mode === "open" ? "open" : ""))
      .filter(Boolean)
  );
  if (modes.size === 1) return modes.has("open") ? "打开" : "定位";
  if (modes.size > 1) return "打开/定位";
  return "定位";
}

function getPortalOpenBatchConfirmLabel(actions = []) {
  const verb = getPortalOpenBatchVerb(actions);
  return verb === "打开/定位" ? "确认执行" : `确认${verb}`;
}

function buildPortalOpenErrorResult(preview, errorPayload = {}) {
  const preflight = errorPayload.preflight || null;
  const partialResult = errorPayload.result || null;
  const action = preflight?.action || preview?.action || partialResult?.actions?.[0] || {};
  const actions = preflight?.actions || preview?.actions || partialResult?.actions || [];
  const isBatch = Boolean(preview?.batch || preflight?.batch || partialResult?.batch || actions.length);
  const message =
    errorPayload.error === "PORTAL_OPEN_LAUNCH_FAILED" || errorPayload.error === "PORTAL_OPEN_BATCH_LAUNCH_FAILED"
      ? "系统打开动作失败"
      : isBatch
        ? "门户批量打开失败"
        : "门户打开失败";
  return {
    mode: "error",
    batch: isBatch,
    failedAt: new Date().toISOString(),
    summary: {
      opened: Number(partialResult?.summary?.opened) || 0,
      failed: Number(partialResult?.summary?.failed) || (isBatch ? actions.length || 1 : 1)
    },
    action,
    actions,
    launches: partialResult?.launches || [],
    failures: partialResult?.failures || [],
    source: preview?.source || "",
    error: errorPayload.error || "PORTAL_OPEN_FAILED",
    message,
    detail: errorPayload.detail || errorPayload.message || "无法打开门户项目。",
    nextStep: errorPayload.nextStep || action.nextStep || "重新预检后再执行打开动作。",
    preflight
  };
}

function getPortalOpenAuditMessage(payload) {
  if (!payload) return "门户打开动作完成";
  if (payload.message) return payload.message;
  if (payload.batch) return `门户批量打开动作完成：${payload.summary?.opened || 0} 项`;
  return `门户项目已交给系统打开：${payload.action?.name || "门户项目"}`;
}

function addPortalOpenHistoryEntry(nextState, record, options = {}) {
  const entry = buildPortalOpenHistoryEntry(record, options);
  return {
    ...nextState,
    portalOpenHistory: [entry, ...(nextState.portalOpenHistory || [])].slice(0, PORTAL_OPEN_HISTORY_LIMIT)
  };
}

function buildPortalOpenHistoryEntry(record = {}, options = {}) {
  const summary = record.summary || {};
  const actions = record.actions || (record.action ? [record.action] : []);
  const failed = Number(summary.failed) || (record.mode === "error" ? getPortalOpenFailureGroups(record).reduce((total, group) => total + group.count, 0) : 0);
  const total =
    Number(summary.total) ||
    Number(summary.opened) + failed ||
    Number(summary.executable) + Number(summary.blocked) ||
    actions.length ||
    (record.action ? 1 : 0);
  const kind = options.kind || getPortalOpenHistoryKind(record);
  const status = options.status || getPortalOpenHistoryStatus(record);
  const source = options.source ?? record.source ?? "";

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    at: options.at || record.executedAt || record.failedAt || record.generatedAt || new Date().toISOString(),
    source,
    kind,
    status,
    title: options.title || getPortalOpenHistoryTitle(record, { kind, total }),
    detail: options.detail || record.detail || "",
    summary: {
      total,
      opened: Number(summary.opened) || 0,
      failed,
      executable: Number(summary.executable) || 0,
      blocked: Number(summary.blocked) || 0
    },
    failureGroups: getPortalOpenFailureGroups(record).map((group) => ({
      key: group.key,
      label: group.label,
      count: group.count,
      samples: group.samples
    })),
    samples: actions.map((action) => action.name || action.path).filter(Boolean).slice(0, 3)
  };
}

function getPortalOpenHistoryKind(record = {}) {
  if (record.mode === "error") return "execute-error";
  if (record.mode === "execute" || record.mode === "execute-batch") return "execute";
  return "preflight";
}

function getPortalOpenHistoryStatus(record = {}) {
  if (record.mode === "error" || Number(record.summary?.failed) > 0) return "failed";
  if (Number(record.summary?.blocked) > 0) return "blocked";
  return "ok";
}

function getPortalOpenHistoryTitle(record = {}, options = {}) {
  const kindLabel = PORTAL_OPEN_HISTORY_KIND_LABELS[options.kind] || "记录";
  if (record.message) return record.message;
  if (record.batch || Array.isArray(record.actions)) {
    return `门户批量${getPortalOpenBatchVerb(record.actions)}${kindLabel}：${options.total || record.actions?.length || 0} 项`;
  }
  return `门户${kindLabel}：${record.action?.name || record.action?.path || "项目"}`;
}

function getPortalOpenFailureKey(failure = {}) {
  return String(failure.error || failure.action?.reason || failure.action?.status || "UNKNOWN_PORTAL_OPEN_FAILURE");
}

function getPortalOpenFailureGroups(record = {}) {
  const failures = Array.isArray(record.failures) ? record.failures : [];
  const groups = new Map();
  for (const failure of failures) {
    const key = getPortalOpenFailureKey(failure);
    const current = groups.get(key) || {
      key,
      label: key,
      count: 0,
      samples: [],
      failures: []
    };
    current.count += 1;
    current.failures.push(failure);
    const sample = failure.action?.name || failure.action?.path;
    if (sample && current.samples.length < 3) current.samples.push(sample);
    groups.set(key, current);
  }

  return [...groups.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

function buildPortalOpenObservation(result = {}, options = {}) {
  const executedAt = result.executedAt || result.failedAt || new Date().toISOString();
  const observedAt = options.observedAt || "";
  const status = options.status || "pending";
  const actions = result.actions || (result.action ? [result.action] : []);
  const launches = result.launches || (result.launch ? [{ action: result.action, launch: result.launch }] : []);
  const responseMs = observedAt ? Math.max(0, new Date(observedAt).getTime() - new Date(executedAt).getTime()) : null;
  return {
    source: result.source || "",
    status,
    executedAt,
    observedAt,
    responseMs,
    count: Number(result.summary?.opened) || launches.length || actions.length || 1,
    commands: getPortalOpenLaunchCommands(result),
    samples: actions.map((action) => action.name || action.path).filter(Boolean).slice(0, 3),
    message:
      status === "observed"
        ? "已确认系统窗口有响应"
        : status === "no-response"
          ? "未观察到系统窗口响应"
          : "等待确认系统窗口响应",
    detail:
      status === "pending"
        ? "系统打开请求已发出，但 Web 页面不能直接读取原生窗口状态；请根据屏幕反馈标记结果。"
        : options.detail || "",
    nextStep:
      status === "no-response"
        ? "运行系统打开诊断，检查默认应用、资源管理器或命令可用性。"
        : "如窗口没有出现，可标记未响应并继续诊断。"
  };
}

async function observePortalOpenResult(record) {
  if (!hasPortalOpenLaunches(record)) return;

  try {
    const response = await fetch("/api/portal/open/observe", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({ record })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Portal open observation failed");
    }
    const observation = {
      ...payload,
      source: record.source || payload.source || ""
    };
    state = addPortalOpenObservationHistoryEntry({
      ...state,
      lastPortalOpenObservationResult: observation,
      lastPortalOpenObservationExport: null,
      auditTrail: [
        {
          at: payload.observedAt || new Date().toISOString(),
          message: `窗口响应自动观测：${PORTAL_OPEN_OBSERVATION_LABELS[payload.status] || payload.status}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    }, observation);
    persist();
    render();
  } catch (error) {
    state = {
      ...state,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `窗口响应自动观测失败：${error instanceof Error ? error.message : "无法完成自动观测"}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
  }
}

function getPortalOpenLaunchCommands(result = {}) {
  const launches = result.launches || (result.launch ? [{ launch: result.launch }] : []);
  const commands = [];
  const seen = new Set();
  for (const entry of launches) {
    const launch = entry.launch || entry;
    const command = launch.command || "";
    if (!command) continue;
    const key = `${command}\u0000${(launch.args || []).join("\u0000")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    commands.push({
      command,
      args: Array.isArray(launch.args) ? launch.args : []
    });
  }
  return commands.slice(0, 4);
}

function markPortalOpenObservation(status) {
  const result = state.lastPortalOpenResult;
  if (!result || !hasPortalOpenLaunches(result)) {
    flash("没有可观测的系统打开记录");
    return;
  }

  const observedAt = new Date().toISOString();
  const previousObservation = state.lastPortalOpenObservationResult;
  const isFalsePositiveCorrection =
    status === "no-response" && ["auto-detected", "partial-detected"].includes(previousObservation?.status);
  const observation = buildPortalOpenObservation(result, {
    status,
    observedAt,
    detail: status === "observed" ? "用户已确认看到了系统窗口或默认应用响应。" : "用户未看到系统窗口或默认应用响应。"
  });
  const nextObservation = {
    ...observation,
    previousStatus: previousObservation?.status || "",
    summary: previousObservation?.summary || null,
    checks: previousObservation?.checks || [],
    strategy: previousObservation?.strategy || null,
    correction: isFalsePositiveCorrection
      ? {
          type: "false-positive",
          fromStatus: previousObservation.status,
          correctedAt: observedAt
        }
      : null
  };
  const nextStats = getNextPortalOpenObservationStats(
    state.portalOpenObservationStats,
    status,
    isFalsePositiveCorrection
  );
  state = addPortalOpenObservationHistoryEntry({
    ...state,
    lastPortalOpenObservationResult: nextObservation,
    portalOpenObservationStats: nextStats,
    lastPortalOpenObservationExport: null,
    auditTrail: [
      {
        at: observedAt,
        message:
          status === "observed"
            ? `窗口响应观测：已看到窗口（${formatDurationMs(observation.responseMs)}）`
            : `窗口响应观测：未响应（${formatDurationMs(observation.responseMs)}）`
      },
      ...state.auditTrail
    ].slice(0, 8)
  }, nextObservation);
  persist();
  render();
  flash(state.auditTrail[0].message);
}

function getNextPortalOpenObservationStats(stats = {}, status, isFalsePositiveCorrection = false) {
  return {
    observed: Math.max(0, Math.trunc(Number(stats.observed) || 0)) + (status === "observed" ? 1 : 0),
    noResponse: Math.max(0, Math.trunc(Number(stats.noResponse) || 0)) + (status === "no-response" ? 1 : 0),
    falsePositiveCorrections:
      Math.max(0, Math.trunc(Number(stats.falsePositiveCorrections) || 0)) + (isFalsePositiveCorrection ? 1 : 0)
  };
}

function hasPortalOpenLaunches(result = {}) {
  return Boolean(result.launch || result.launches?.length || Number(result.summary?.opened) > 0);
}

function formatDurationMs(value) {
  const ms = Number(value);
  if (!Number.isFinite(ms) || ms < 0) return "-";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)}s`;
}

function portalOpenHistoryMatchesScope(entry = {}, options = {}) {
  const source = entry.source || "";
  if (options.source && source !== options.source) return false;
  if (options.excludeSource && source === options.excludeSource) return false;
  return true;
}

function getPortalOpenHistoryEntries(options = {}) {
  return (state.portalOpenHistory || []).filter((entry) => portalOpenHistoryMatchesScope(entry, options));
}

function getPortalOpenObservationHistoryEntries(options = {}) {
  return (state.portalOpenObservationHistory || []).filter((entry) => portalOpenHistoryMatchesScope(entry, options));
}

function getPortalOpenHistoryActionScope(action) {
  return {
    source: action?.dataset.portalOpenHistorySource || "",
    excludeSource: action?.dataset.portalOpenHistoryExcludeSource || ""
  };
}

function getPortalOpenObservationActionScope(action) {
  return {
    source: action?.dataset.portalOpenObservationSource || "",
    excludeSource: action?.dataset.portalOpenObservationExcludeSource || ""
  };
}

function getPortalOpenObservationStatsForEntries(entries = []) {
  return {
    observed: entries.filter((entry) => entry.status === "observed").length,
    noResponse: entries.filter((entry) => entry.status === "no-response").length,
    falsePositiveCorrections: entries.filter((entry) => entry.correctionType === "false-positive").length
  };
}

function buildPortalOpenHistoryExport(options = {}) {
  const entries = getPortalOpenHistoryEntries(options);
  return JSON.stringify(
    {
      type: "cleardesker.portalOpenHistory",
      version: 1,
      exportedAt: new Date().toISOString(),
      source: options.source || "",
      excludeSource: options.excludeSource || "",
      count: entries.length,
      entries
    },
    null,
    2
  );
}

async function exportPortalOpenHistory(options = {}) {
  const entries = getPortalOpenHistoryEntries(options);
  if (!entries.length) {
    flash("没有可导出的定位记录");
    return;
  }

  const payload = buildPortalOpenHistoryExport(options);
  const exportedAt = new Date().toISOString();
  let copied = false;
  let error = "";
  try {
    await writeTextToClipboard(payload);
    copied = true;
  } catch (copyError) {
    copied = false;
    error = copyError instanceof Error ? copyError.message : "无法写入剪贴板";
  }
  state = {
    ...state,
    lastPortalOpenHistoryExport: {
      exportedAt,
      source: options.source || "",
      excludeSource: options.excludeSource || "",
      count: entries.length,
      payload,
      copied,
      error
    },
    auditTrail: [
      {
        at: exportedAt,
        message: copied ? `已导出 ${entries.length} 条定位记录到剪贴板` : `已生成 ${entries.length} 条定位记录导出文本`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

function clearPortalOpenHistory(options = {}) {
  const entries = getPortalOpenHistoryEntries(options);
  if (!entries.length) {
    flash("没有可清理的定位记录");
    return;
  }

  const nextHistory = (state.portalOpenHistory || []).filter((entry) => !portalOpenHistoryMatchesScope(entry, options));
  state = {
    ...state,
    portalOpenHistory: nextHistory,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: `已清理 ${entries.length} 条定位记录`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

function buildPortalOpenObservationExportPayload(options = {}) {
  const entries = getPortalOpenObservationHistoryEntries(options);
  const payload = buildPortalOpenObservationExport(entries, getPortalOpenObservationStatsForEntries(entries), {
    source: options.source || "",
    excludeSource: options.excludeSource || ""
  });
  return JSON.stringify(payload, null, 2);
}

async function exportPortalOpenObservation(options = {}) {
  const entries = getPortalOpenObservationHistoryEntries(options);
  if (!entries.length) {
    flash("没有可导出的窗口响应观测");
    return;
  }

  const payload = buildPortalOpenObservationExportPayload(options);
  const exportedAt = new Date().toISOString();
  let copied = false;
  let error = "";
  try {
    await writeTextToClipboard(payload);
    copied = true;
  } catch (copyError) {
    copied = false;
    error = copyError instanceof Error ? copyError.message : "无法写入剪贴板";
  }
  state = {
    ...state,
    lastPortalOpenObservationExport: {
      exportedAt,
      source: options.source || "",
      excludeSource: options.excludeSource || "",
      count: entries.length,
      payload,
      copied,
      error
    },
    auditTrail: [
      {
        at: exportedAt,
        message: copied ? `已导出 ${entries.length} 条窗口响应观测到剪贴板` : `已生成 ${entries.length} 条窗口响应观测导出文本`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

function clearPortalOpenObservation(options = {}) {
  const entries = getPortalOpenObservationHistoryEntries(options);
  if (!entries.length) {
    flash("没有可重置的窗口响应观测");
    return;
  }

  const nextHistory = (state.portalOpenObservationHistory || []).filter(
    (entry) => !portalOpenHistoryMatchesScope(entry, options)
  );
  const currentObservation = state.lastPortalOpenObservationResult;
  const shouldClearCurrent = currentObservation ? portalOpenHistoryMatchesScope(currentObservation, options) : false;
  state = {
    ...state,
    portalOpenObservationHistory: nextHistory,
    portalOpenObservationStats: getPortalOpenObservationStatsForEntries(nextHistory),
    lastPortalOpenObservationResult: shouldClearCurrent ? null : currentObservation,
    lastPortalOpenObservationExport: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: `已重置 ${entries.length} 条窗口响应观测`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

async function previewPortalOpen(path, mode, name, basePath, options = {}) {
  const request = buildPortalOpenRequest(path, mode, name, basePath);
  if (!request.path) {
    flash("缺少可打开的路径");
    return;
  }

  flash("正在预检门户打开动作...");

  try {
    const response = await fetch("/api/portal/open", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: true,
        request
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Portal open preflight failed");
    }
    const previewRecord = {
      ...payload,
      source: options.source || ""
    };
    state = addPortalOpenHistoryEntry({
      ...state,
      lastPortalOpenPreview: previewRecord,
      lastPortalOpenResult: null,
      lastPortalOpenReconcileResult: null,
      lastPortalOpenDiagnosticResult: null,
      lastPortalOpenObservationResult: null,
      lastPortalOpenObservationExport: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message:
            payload.summary.blocked > 0
              ? `门户打开预检阻断：${payload.action.message || payload.action.reason}`
              : `门户打开预检通过：${PORTAL_OPEN_MODE_LABELS[payload.action.mode] || "打开"} ${payload.action.name}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    }, previewRecord, { kind: options.historyKind || "preflight" });
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`门户打开预检失败：${error instanceof Error ? error.message : "无法完成预检"}`);
    render();
  }
}

async function previewPortalOpenBatch(itemIds, mode = "reveal") {
  const items = getPortalPathTargetItems(itemIds);
  if (!items.length) {
    flash("请选择要批量定位的门户项目");
    render();
    return;
  }

  const requests = buildPortalOpenRequests(items, mode);
  await previewPortalOpenRequests(requests, { label: "门户位置" });
}

async function previewPortalOpenRequests(requests, options = {}) {
  if (!Array.isArray(requests) || !requests.length) {
    flash("没有可预检的门户项目");
    render();
    return;
  }

  const label = options.label || "门户位置";
  const batchVerb = options.batchVerb || getPortalOpenBatchVerb(requests);
  flash(`正在预检 ${requests.length} 项${label}...`);

  try {
    const response = await fetch("/api/portal/open", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: true,
        requests
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Portal open batch preflight failed");
    }
    const fallbackMessage = `门户批量${batchVerb}预检：${payload.summary.executable} 项可执行，${payload.summary.blocked} 项阻断`;
    const auditMessage = options.message || (batchVerb === "定位" ? payload.message : "") || fallbackMessage;
    const previewRecord = {
      ...payload,
      source: options.source || ""
    };
    state = addPortalOpenHistoryEntry({
      ...state,
      lastPortalOpenPreview: previewRecord,
      lastPortalOpenResult: null,
      lastPortalPathCopyResult: null,
      lastPortalOpenReconcileResult: null,
      lastPortalOpenDiagnosticResult: null,
      lastPortalOpenObservationResult: null,
      lastPortalOpenObservationExport: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: auditMessage
        },
        ...state.auditTrail
      ].slice(0, 8)
    }, previewRecord, {
      kind: options.historyKind || "preflight",
      title: options.historyTitle || auditMessage
    });
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`${label}批量预检失败：${error instanceof Error ? error.message : "无法完成批量预检"}`);
    render();
  }
}

async function retryPortalOpenFailures(options = {}) {
  const result = state.lastPortalOpenResult || {};
  const failureGroups = getPortalOpenFailureGroups(result);
  const targetGroup = options.failureKey ? failureGroups.find((group) => group.key === options.failureKey) : null;
  const failures = (result.failures || []).filter((failure) => !options.failureKey || getPortalOpenFailureKey(failure) === options.failureKey);
  const requests = failures
    .map((failure) => failure.action)
    .filter(Boolean)
    .map((action) => buildPortalOpenRequest(action.path, action.mode, action.name, action.basePath));
  if (!requests.length) {
    flash("没有可重试的批量定位失败项");
    render();
    return;
  }

  const label = targetGroup ? `失败项 ${targetGroup.label}` : "失败项";
  await previewPortalOpenRequests(requests, {
    label,
    source: result.source || "",
    historyKind: "retry-preflight",
    historyTitle: targetGroup ? `重试预检：${targetGroup.label} ${requests.length} 项` : `重试预检失败项：${requests.length} 项`
  });
}

async function reconcilePortalOpenResult() {
  if (!state.lastPortalOpenResult) {
    flash("没有可核对的门户定位记录");
    return;
  }

  const button = document.querySelector("#reconcilePortalOpenBtn");
  if (button) button.disabled = true;
  flash("正在核对门户定位路径...");

  try {
    const response = await fetch("/api/portal/open/reconcile", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: state.lastPortalOpenResult
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Portal open reconcile failed");
    }
    state = {
      ...state,
      lastPortalOpenReconcileResult: {
        ...payload,
        source: state.lastPortalOpenResult?.source || ""
      },
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: payload.message || `门户定位核对：${payload.summary.verified} 项已确认`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`门户定位核对失败：${error instanceof Error ? error.message : "无法核对门户定位结果"}`);
    render();
  }
}

async function diagnosePortalOpenResult() {
  if (!state.lastPortalOpenResult) {
    flash("没有可诊断的门户定位记录");
    return;
  }

  const button = document.querySelector("#diagnosePortalOpenBtn");
  if (button) button.disabled = true;
  flash("正在诊断系统打开环境...");

  try {
    const response = await fetch("/api/portal/open/diagnose", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: state.lastPortalOpenResult
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Portal open diagnosis failed");
    }
    state = {
      ...state,
      lastPortalOpenDiagnosticResult: {
        ...payload,
        source: state.lastPortalOpenResult?.source || ""
      },
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: payload.message || `系统打开诊断：${payload.summary.ready} 项可处理`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`系统打开诊断失败：${error instanceof Error ? error.message : "无法诊断系统打开环境"}`);
    render();
  }
}

async function executePortalOpenPreview() {
  const confirmation = document.querySelector("#portalOpenConfirmationInput")?.value || "";
  const preview = state.lastPortalOpenPreview;
  const isBatch = Array.isArray(preview?.actions);
  if (!preview) {
    flash("请先预检门户打开动作");
    return;
  }
  if (preview.summary.blocked > 0) {
    flash("预检存在阻断项，不能打开");
    return;
  }
  if (confirmation !== PORTAL_OPEN_CONFIRMATION) {
    flash("门户打开确认短语不匹配");
    return;
  }

  const button = document.querySelector("#portalOpenExecuteBtn");
  if (button) button.disabled = true;
  flash("正在打开门户项目...");

  try {
    const response = await fetch("/api/portal/open", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: false,
        ...(isBatch
          ? {
              requests: preview.actions.map((action) => ({
                path: action.path,
                basePath: action.basePath,
                mode: action.mode,
                name: action.name
              }))
            }
          : {
              request: {
                path: preview.action.path,
                basePath: preview.action.basePath,
                mode: preview.action.mode,
                name: preview.action.name
              }
            }),
        confirmation,
        portalOpenToken: preview.portalOpenToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      const failedResult = buildPortalOpenErrorResult(preview, payload);
      const failedRecord = {
        ...failedResult,
        source: preview.source || ""
      };
      state = addPortalOpenHistoryEntry({
        ...state,
        lastPortalOpenPreview: null,
        lastPortalOpenResult: failedRecord,
        lastPortalOpenReconcileResult: null,
        lastPortalOpenDiagnosticResult: null,
        lastPortalOpenObservationResult: hasPortalOpenLaunches(failedRecord) ? buildPortalOpenObservation(failedRecord) : null,
        auditTrail: [
          {
            at: new Date().toISOString(),
            message: `${failedResult.message}：${failedResult.detail}`
          },
          ...state.auditTrail
        ].slice(0, 8)
      }, failedRecord, { kind: "execute-error" });
      persist();
      render();
      flash(state.auditTrail[0].message);
      if (hasPortalOpenLaunches(failedRecord)) {
        await observePortalOpenResult(failedRecord);
      }
      return;
    }
    const batchVerb = isBatch ? getPortalOpenBatchVerb(preview.actions) : "";
    const openedCount = Number(payload.summary?.opened) || preview.actions?.length || 0;
    const resultRecord = {
      ...payload,
      source: preview.source || "",
      ...(isBatch && batchVerb !== "定位" ? { message: `已向系统发送批量${batchVerb}请求：${openedCount} 项` } : {})
    };
    state = addPortalOpenHistoryEntry({
      ...state,
      lastPortalOpenPreview: null,
      lastPortalOpenResult: resultRecord,
      lastPortalOpenReconcileResult: null,
      lastPortalOpenDiagnosticResult: null,
      lastPortalOpenObservationResult: buildPortalOpenObservation(resultRecord),
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: getPortalOpenAuditMessage(payload)
        },
        ...state.auditTrail
      ].slice(0, 8)
    }, resultRecord, { kind: "execute" });
    persist();
    render();
    flash(state.auditTrail[0].message);
    await observePortalOpenResult(resultRecord);
  } catch (error) {
    const failedResult = buildPortalOpenErrorResult(preview, {
      message: error instanceof Error ? error.message : "无法打开门户项目"
    });
    const failedRecord = {
      ...failedResult,
      source: preview.source || ""
    };
    state = addPortalOpenHistoryEntry({
      ...state,
      lastPortalOpenPreview: null,
      lastPortalOpenResult: failedRecord,
      lastPortalOpenReconcileResult: null,
      lastPortalOpenDiagnosticResult: null,
      lastPortalOpenObservationResult: null,
      lastPortalOpenObservationExport: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `${failedResult.message}：${failedResult.detail}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    }, failedRecord, { kind: "execute-error" });
    persist();
    render();
    flash(state.auditTrail[0].message);
  }
}

function openRenamePreview(itemId) {
  const preview = buildRenamePreview(state, itemId, undefined, { draft: true });
  state = {
    ...state,
    lastDesktopProperties: null,
    lastDesktopPathCopyResult: null,
    lastDesktopDeletePreview: null,
    lastDesktopDeleteResult: null,
    lastDesktopDeleteUndoResult: null,
    lastDesktopDeleteReconcileResult: null,
    lastRenamePreview: preview,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: preview.action.status === "blocked" ? `重命名预案阻断：${preview.action.reason}` : `重命名预案：${preview.action.name}`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  document.querySelector("#renamePreviewNameInput")?.focus();
  flash(state.auditTrail[0].message);
}

function openBatchRenamePreview(itemIds) {
  const ids = Array.isArray(itemIds) ? itemIds : [itemIds];
  const preview = buildBatchRenamePreview(state, ids, { draft: true });
  const blocked = Number(preview.summary?.blocked) || 0;
  state = {
    ...state,
    lastDesktopProperties: null,
    lastDesktopPathCopyResult: null,
    lastDesktopDeletePreview: null,
    lastDesktopDeleteResult: null,
    lastDesktopDeleteUndoResult: null,
    lastDesktopDeleteReconcileResult: null,
    lastRenamePreview: preview,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: blocked > 0 ? `批量重命名预案阻断：${blocked} 项` : `批量重命名预案：${ids.length} 项`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  document.querySelector("#batchRenamePrefixInput")?.focus();
  flash(state.auditTrail[0].message);
}

async function updateRenamePreviewFromPanel() {
  const preview = state.lastRenamePreview;
  if (!preview) {
    flash("请先从项目右键菜单打开重命名预案");
    return;
  }
  if (Array.isArray(preview.actions)) {
    await updateBatchRenamePreviewFromPanel(preview);
    return;
  }

  const proposedName = document.querySelector("#renamePreviewNameInput")?.value || "";
  let nextPreview = buildRenamePreview(state, preview.action.itemId, proposedName);
  try {
    if (nextPreview.action.status === "ready") {
      nextPreview = await preflightRenameOnServer(nextPreview);
    }
  } catch (error) {
    flash(`重命名预检失败：${error instanceof Error ? error.message : "无法完成服务端预检"}`);
    render();
    return;
  }
  state = {
    ...state,
    lastRenamePreview: nextPreview,
    lastRenameResult: null,
    lastRenameUndoResult: null,
    lastRenameReconcileResult: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message:
          nextPreview.action.status === "ready"
            ? `重命名预检通过：${nextPreview.action.name} -> ${nextPreview.action.proposedName}`
            : `重命名预检阻断：${nextPreview.action.reason}`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

async function updateBatchRenamePreviewFromPanel(preview) {
  const prefix = document.querySelector("#batchRenamePrefixInput")?.value || "";
  const startIndex = document.querySelector("#batchRenameStartInput")?.value || "1";
  const itemIds = (preview.actions || []).map((action) => action.itemId).filter(Boolean);
  let nextPreview = buildBatchRenamePreview(state, itemIds, { prefix, startIndex });
  try {
    if (nextPreview.summary?.blocked === 0 && nextPreview.actions?.length) {
      nextPreview = await preflightBatchRenameOnServer(nextPreview);
    }
  } catch (error) {
    flash(`批量重命名预检失败：${error instanceof Error ? error.message : "无法完成服务端预检"}`);
    render();
    return;
  }

  const blocked = Number(nextPreview.summary?.blocked) || 0;
  const ready = Number(nextPreview.summary?.ready) || 0;
  state = {
    ...state,
    lastRenamePreview: nextPreview,
    lastRenameResult: null,
    lastRenameUndoResult: null,
    lastRenameReconcileResult: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: blocked > 0 ? `批量重命名预检阻断：${blocked} 项` : `批量重命名预检通过：${ready} 项`
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

async function preflightRenameOnServer(preview) {
  const response = await fetch("/api/desktop/rename", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json"
    },
    body: JSON.stringify({
      dryRun: true,
      request: buildRenameServerRequest(preview)
    })
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Desktop rename preflight failed");
  }
  return normalizeServerRenamePreview(payload);
}

async function preflightBatchRenameOnServer(preview) {
  const response = await fetch("/api/desktop/rename", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json"
    },
    body: JSON.stringify({
      dryRun: true,
      requests: buildBatchRenameServerRequests(preview)
    })
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Desktop batch rename preflight failed");
  }
  return normalizeServerBatchRenamePreview(payload, preview);
}

async function executeRenamePreview() {
  const preview = state.lastRenamePreview;
  const confirmation = document.querySelector("#renameConfirmationInput")?.value || "";
  const isBatch = Array.isArray(preview?.actions);
  if (!preview) {
    flash("请先预检重命名动作");
    return;
  }
  if (
    preview.summary?.blocked > 0 ||
    (isBatch ? Number(preview.summary?.ready) !== Number(preview.summary?.total || preview.actions?.length || 0) : preview.action?.status !== "ready")
  ) {
    flash("重命名预检未通过，不能执行");
    return;
  }
  if (confirmation !== RENAME_CONFIRMATION) {
    flash("重命名确认短语不匹配");
    return;
  }

  const button = document.querySelector("#executeRenameBtn");
  if (button) button.disabled = true;
  flash(isBatch ? "正在执行真实批量重命名..." : "正在执行真实重命名...");

  try {
    const response = await fetch("/api/desktop/rename", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: false,
        ...(isBatch ? { requests: buildBatchRenameServerRequests(preview) } : { request: buildRenameServerRequest(preview) }),
        confirmation,
        renameToken: preview.renameToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      recordRenameExecutionFailure(preview, payload, isBatch ? "真实批量重命名执行失败" : "真实重命名执行失败");
      return;
    }
    state = {
      ...state,
      lastRenamePreview: null,
      lastRenameResult: payload,
      lastRenameUndoResult: null,
      lastRenameReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: isBatch ? `真实批量重命名完成：${payload.summary?.renamed || payload.actions?.length || 0} 项` : `真实重命名完成：${payload.action.name} -> ${payload.action.proposedName}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    flash(isBatch ? "真实批量重命名完成，正在只读重扫桌面..." : "真实重命名完成，正在只读重扫桌面...");
    try {
      await refreshDesktopFromServer({
        workflowPatch: {
          lastRenamePreview: null,
          lastRenameResult: payload,
          lastRenameUndoResult: null,
          lastRenameReconcileResult: null
        },
        auditMessage: (scan) =>
          isBatch
            ? `真实批量重命名完成：${payload.summary?.renamed || payload.actions?.length || 0} 项；已重扫桌面 ${scan.items.length} 项`
            : `真实重命名完成：${payload.action.name} -> ${payload.action.proposedName}；已重扫桌面 ${scan.items.length} 项`
      });
    } catch (scanError) {
      persist();
      render();
      flash(`${isBatch ? "真实批量重命名完成" : "真实重命名完成"}；自动重扫失败：${scanError instanceof Error ? scanError.message : "无法读取桌面"}`);
    }
  } catch (error) {
    recordRenameExecutionFailure(
      preview,
      {
        error: "DESKTOP_RENAME_FAILED",
        message: error instanceof Error ? error.message : "无法执行真实重命名"
      },
      isBatch ? "真实批量重命名执行失败" : "真实重命名执行失败"
    );
  }
}

function recordRenameExecutionFailure(preview, payload = {}, fallbackMessage = "") {
  const failedResult = buildRenameExecutionFailureResult(preview, payload, fallbackMessage);
  const actions = Array.isArray(failedResult.actions) ? failedResult.actions : failedResult.action ? [failedResult.action] : [];
  const isBatch = failedResult.batch || actions.length > 1;
  const failed = Number(failedResult.summary?.failed) || actions.length || 1;
  const auditMessage = isBatch
    ? `真实批量重命名失败：${failed} 项需核对`
    : `真实重命名失败：${failedResult.action?.name || "桌面项目"}`;

  state = {
    ...state,
    lastRenamePreview: null,
    lastRenameResult: failedResult,
    lastRenameUndoResult: null,
    lastRenameReconcileResult: null,
    auditTrail: [
      {
        at: new Date().toISOString(),
        message: auditMessage
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(`重命名失败：${failedResult.message}`);
}

function buildRenameExecutionFailureResult(preview, payload = {}, fallbackMessage = "") {
  const preflight = payload.preflight || payload.result?.preflight || null;
  const previewActions = Array.isArray(preview?.actions) ? preview.actions : [];
  const preflightActions = Array.isArray(preflight?.actions) ? preflight.actions : [];
  const payloadActions = Array.isArray(payload.actions) ? payload.actions : [];
  const actions = (preflightActions.length ? preflightActions : payloadActions.length ? payloadActions : previewActions).map((action) => normalizeRenameFailureAction(action));
  const action = normalizeRenameFailureAction(preflight?.action || payload.action || preview?.action || actions[0] || {});
  const rollbackErrors = Array.isArray(payload.rollbackErrors) ? payload.rollbackErrors : [];
  const isBatch = payload.batch === true || preflight?.batch === true || Array.isArray(preview?.actions) || actions.length > 1;
  const failed = Number(payload.summary?.failed) || Number(payload.result?.summary?.failed) || (isBatch ? actions.length || 1 : 1);
  const renamed = Number(payload.summary?.renamed) || Number(payload.result?.summary?.renamed) || 0;
  const cause = typeof payload.cause === "string" && payload.cause ? payload.cause : "";
  const rollbackAttempted = payload.error === "RENAME_BATCH_EXECUTE_FAILED" || rollbackErrors.length > 0;

  return {
    mode: "execute-error",
    batch: isBatch,
    failedAt: new Date().toISOString(),
    error: payload.error || "DESKTOP_RENAME_FAILED",
    message: payload.message || fallbackMessage || "真实重命名执行失败",
    detail: payload.detail || cause || "已保留预检路径，可核对源/目标路径确认当前桌面状态。",
    recovery: rollbackAttempted
      ? rollbackErrors.length
        ? `服务端已尝试回滚已完成项目，但 ${rollbackErrors.length} 项回滚异常。`
        : "服务端已尝试回滚已完成项目；请用核对确认源/目标路径状态。"
      : "未收到完成确认；请用核对确认源/目标路径状态。",
    summary: {
      renamed,
      failed,
      rollbackErrors: rollbackErrors.length
    },
    ...(isBatch ? { actions } : { action }),
    strategy: preview?.strategy || preflight?.strategy || {},
    rollbackErrors,
    preflight
  };
}

function normalizeRenameFailureAction(action = {}) {
  const status = action.status === "ok" ? "ready" : action.status || "ready";
  return {
    ...action,
    status,
    reason: status === "blocked" ? getRenameBlockerLabel(action.reason) : action.reason || ""
  };
}

async function undoRenameResult() {
  const result = state.lastRenameResult;
  const confirmation = document.querySelector("#renameUndoConfirmationInput")?.value || "";
  const isBatch = Array.isArray(result?.undoManifest);
  if (!result) {
    flash("没有可撤销的重命名记录");
    return;
  }
  if (confirmation !== RENAME_UNDO_CONFIRMATION) {
    flash("重命名撤销确认短语不匹配");
    return;
  }

  const button = document.querySelector("#undoRenameBtn");
  if (button) button.disabled = true;
  flash(isBatch ? "正在撤销真实批量重命名..." : "正在撤销真实重命名...");

  try {
    const response = await fetch("/api/desktop/rename/undo", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: result,
        confirmation,
        undoToken: result.undoToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop rename undo failed");
    }
    state = {
      ...state,
      lastRenameResult: null,
      lastRenameUndoResult: payload,
      lastRenameReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: isBatch ? `批量重命名撤销完成：${payload.summary?.restored || payload.actions?.length || 0} 项` : `重命名撤销完成：${payload.action.name} -> ${payload.action.proposedName}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    flash(isBatch ? "批量重命名撤销完成，正在只读重扫桌面..." : "重命名撤销完成，正在只读重扫桌面...");
    try {
      await refreshDesktopFromServer({
        workflowPatch: {
          lastRenamePreview: null,
          lastRenameResult: null,
          lastRenameUndoResult: payload,
          lastRenameReconcileResult: null
        },
        auditMessage: (scan) =>
          isBatch
            ? `批量重命名撤销完成：${payload.summary?.restored || payload.actions?.length || 0} 项；已重扫桌面 ${scan.items.length} 项`
            : `重命名撤销完成：${payload.action.name} -> ${payload.action.proposedName}；已重扫桌面 ${scan.items.length} 项`
      });
    } catch (scanError) {
      persist();
      render();
      flash(`${isBatch ? "批量重命名撤销完成" : "重命名撤销完成"}；自动重扫失败：${scanError instanceof Error ? scanError.message : "无法读取桌面"}`);
    }
  } catch (error) {
    flash(`重命名撤销失败：${error instanceof Error ? error.message : "无法撤销真实重命名"}`);
    render();
  }
}

async function reconcileRenameResult() {
  if (!state.lastRenameResult) {
    flash("没有可核对的重命名记录");
    return;
  }

  const button = document.querySelector("#reconcileRenameBtn");
  if (button) button.disabled = true;
  flash("正在核对重命名结果...");

  try {
    const response = await fetch("/api/desktop/rename/reconcile", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: state.lastRenameResult,
        expected: "executed"
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Desktop rename reconcile failed");
    }
    state = {
      ...state,
      lastRenameReconcileResult: payload,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `重命名核对：${payload.summary.verified} 项已确认，${payload.summary.pending + payload.summary.duplicate + payload.summary.missing} 项异常`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`重命名核对失败：${error instanceof Error ? error.message : "无法核对重命名结果"}`);
    render();
  }
}

async function retryRenameFailurePreflight() {
  const result = state.lastRenameResult;
  if (!result || result.mode !== "execute-error") {
    flash("没有可重新预检的重命名失败记录");
    return;
  }

  const actions = getRenameRetryCandidateActions(result, state.lastRenameReconcileResult);
  if (!actions.length) {
    flash("核对结果显示没有需要重新预检的重命名项");
    return;
  }

  const retryPreview = buildRenameRetryPreview(result, actions);
  const button = document.querySelector("#retryRenameFailureBtn");
  if (button) button.disabled = true;
  flash(actions.length > 1 || retryPreview.batch ? "正在重新预检批量重命名失败项..." : "正在重新预检重命名失败项...");

  try {
    const nextPreview = retryPreview.batch ? await preflightBatchRenameOnServer(retryPreview) : await preflightRenameOnServer(retryPreview);
    const ready = retryPreview.batch ? Number(nextPreview.summary?.ready) || 0 : nextPreview.action?.status === "ready" ? 1 : 0;
    const blocked = retryPreview.batch ? Number(nextPreview.summary?.blocked) || 0 : nextPreview.action?.status === "blocked" ? 1 : 0;
    state = {
      ...state,
      lastRenamePreview: nextPreview,
      lastRenameResult: null,
      lastRenameUndoResult: null,
      lastRenameReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message:
            actions.length > 1 || retryPreview.batch
              ? `已重新预检批量重命名失败项：${ready} 项可重命名，${blocked} 项阻断`
              : ready > 0
                ? `已重新预检重命名失败项：${nextPreview.action?.name || "桌面项目"}`
                : `重命名失败项仍阻断：${nextPreview.action?.reason || "请检查路径"}`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`重新预检失败：${error instanceof Error ? error.message : "无法重新预检重命名失败项"}`);
    render();
  }
}

function buildRenameRetryPreview(result = {}, actions = []) {
  const desktopRoot = result.preflight?.desktopRoot || actions[0]?.desktopRoot || result.action?.desktopRoot || state.lastDesktopScan?.path || "";
  const shouldKeepBatch = result.batch || Array.isArray(result.actions) || actions.length > 1;
  if (shouldKeepBatch) {
    return {
      mode: "rename-batch-preview-only",
      batch: true,
      desktopRoot,
      strategy: result.strategy || result.preflight?.strategy || {},
      summary: {
        total: actions.length,
        ready: 0,
        blocked: 0,
        draft: actions.length
      },
      actions: actions.map((action, index) => ({
        ...action,
        batchIndex: index,
        status: "draft",
        reason: ""
      }))
    };
  }

  const action = actions[0] || result.action || {};
  return {
    mode: "rename-preview-only",
    desktopRoot,
    summary: {
      executable: 0,
      blocked: 0
    },
    action: {
      ...action,
      status: "draft",
      reason: ""
    }
  };
}

function getRenameRetryCandidateActions(result = {}, reconcile = null) {
  const actions = Array.isArray(result.actions) ? result.actions : result.action ? [result.action] : [];
  if (!actions.length) return [];
  const checks = Array.isArray(reconcile?.checks) ? reconcile.checks : [];
  if (!checks.length) return actions;

  const unresolvedKeys = new Set(
    checks
      .filter((check) => check.status !== "verified")
      .map((check) => renamePathPairKey(check))
  );
  return actions.filter((action) => unresolvedKeys.has(renamePathPairKey(action)));
}

function renamePathPairKey(action = {}) {
  return `${String(action.fromPath || "").toLowerCase()}\n${String(action.toPath || "").toLowerCase()}`;
}

function buildRenameServerRequest(preview) {
  const action = preview.action || {};
  return {
    itemId: action.itemId || "",
    name: action.name || "",
    proposedName: action.proposedName || "",
    fromPath: action.fromPath || "",
    toPath: action.toPath || "",
    desktopRoot: action.desktopRoot || preview.desktopRoot || state.lastDesktopScan?.path || ""
  };
}

function buildBatchRenameServerRequests(preview) {
  return (preview.actions || []).map((action) => ({
    itemId: action.itemId || "",
    name: action.name || "",
    proposedName: action.proposedName || "",
    fromPath: action.fromPath || "",
    toPath: action.toPath || "",
    desktopRoot: action.desktopRoot || preview.desktopRoot || state.lastDesktopScan?.path || ""
  }));
}

function normalizeServerRenamePreview(payload) {
  const blocked = payload.summary?.blocked > 0 || payload.action?.status !== "ok";
  return {
    ...payload,
    action: {
      ...payload.action,
      status: blocked ? "blocked" : "ready",
      reason: blocked ? getRenameBlockerLabel(payload.action?.reason) : ""
    }
  };
}

function normalizeServerBatchRenamePreview(payload, preview = {}) {
  const actions = (payload.actions || []).map((action) => {
    const blocked = action.status !== "ok";
    return {
      ...action,
      status: blocked ? "blocked" : "ready",
      reason: blocked ? getRenameBlockerLabel(action.reason) : ""
    };
  });
  const blocked = actions.filter((action) => action.status === "blocked").length;
  return {
    ...preview,
    ...payload,
    mode: "rename-batch-preview-only",
    batch: true,
    strategy: preview.strategy || {},
    summary: {
      total: Number(payload.summary?.total) || actions.length,
      ready: actions.length - blocked,
      blocked,
      draft: 0
    },
    actions
  };
}

function getRenameBlockerLabel(reason) {
  const labels = {
    PATH_REQUIRED: "缺少真实桌面路径",
    UNSAFE_PATH: "重命名必须留在当前桌面目录内",
    PROTECTED_PATH: "路径受保护，不能执行",
    SAME_NAME: "新名称与当前名称相同",
    SOURCE_MISSING: "源项目不存在",
    TARGET_EXISTS: "同目录已存在同名项目",
    DUPLICATE_SOURCE: "预案内源项目重复",
    DUPLICATE_TARGET: "预案内目标重名"
  };
  return labels[reason] || reason || "服务端预检阻断";
}

function clearRenamePreview() {
  if (!state.lastRenamePreview) return;
  state = {
    ...state,
    lastRenamePreview: null
  };
  persist();
  render();
  flash("已关闭重命名预案");
}

saveBtn.addEventListener("click", () => {
  persist();
  flash("布局已保存");
});

themeBtn.addEventListener("click", () => {
  commit(setWorkspaceTheme(state, nextWorkspaceTheme(state.theme)), true, { undoLabel: "切换主题" });
});

boxAppearanceBtn.addEventListener("click", () => {
  commit(setWorkspaceBoxAppearance(state, nextWorkspaceBoxAppearance(state.boxAppearance)), true, { undoLabel: "切换盒子外观" });
});

gridBtn.addEventListener("click", () => {
  commit(setWorkspaceGridSize(state, nextWorkspaceGridSize(state.gridSize)), true, { undoLabel: "切换网格间距" });
});

displayBtn.addEventListener("click", () => {
  const nextProfile = nextWorkspaceDisplayProfile(state.displayProfile);
  const preview = getWorkspaceDisplayMigrationPreview(state, nextProfile);
  commit(setWorkspaceDisplayProfile(state, nextProfile), true, { undoLabel: "切换显示布局" });
  if (preview.migratedCount) {
    flash(`${preview.message} · 可点顶部撤销按钮恢复`);
  }
});

workspaceVisibilityBtn.addEventListener("click", () => {
  const current = getWorkspaceVisibility(state);
  const nextVisibility = current === "normal" ? "hidden" : "normal";
  commit(setWorkspaceVisibility(state, nextVisibility), true, {
    undoLabel: nextVisibility === "hidden" ? "快速隐藏桌面盒子" : "恢复桌面盒子"
  });
});

document.addEventListener("click", async (event) => {
  const action = event.target.closest("[data-screen-profile-action]");
  if (!action) return;
  await handleScreenProfileAction(action.dataset.screenProfileAction);
});

async function handleScreenProfileAction(actionId) {
  if (actionId === "capture-native") {
    await requestNativeWorkspaceScreenProfile();
  } else if (actionId === "export-diagnostics") {
    await exportScreenProfileDiagnostics();
  }
}

resetBtn.addEventListener("click", () => {
  commit(buildDefaultState(), true, { undoLabel: "重置工作区" });
  flash("工作区已重置");
});

undoWorkspaceBtn.addEventListener("click", () => {
  const next = restoreWorkspaceUndo(state);
  if (next === state) {
    flash("没有可撤销的工作区操作");
    return;
  }
  commit(next, true);
});

searchInput.addEventListener("input", (event) => {
  state = setFilter(state, event.target.value);
  persist();
  render();
});

clearSelectionBtn.addEventListener("click", () => {
  state = clearSelection(state);
  render();
});

saveSnapshotBtn.addEventListener("click", () => {
  const next = createWorkspaceSnapshot(state, { name: snapshotNameInput.value });
  if (next !== state) {
    snapshotNameInput.value = "";
    commit(next, true);
  }
});

importSnapshotBtn.addEventListener("click", () => {
  const preview = getWorkspaceSnapshotImportPreview(state, snapshotTransferInput.value, { boxMappings: snapshotImportBoxMappings });
  if (!preview.valid) {
    renderSnapshotImportPreview(preview);
    flash("导入失败：请粘贴有效的快照 JSON");
    return;
  }

  const next = importWorkspaceSnapshot(state, snapshotTransferInput.value, { boxMappings: snapshotImportBoxMappings });
  if (next === state) {
    renderSnapshotImportPreview(preview);
    flash("导入失败：请粘贴有效的快照 JSON");
    return;
  }
  snapshotTransferInput.value = "";
  snapshotImportBoxMappings = {};
  commit(next, true);
});

snapshotTransferInput.addEventListener("input", () => {
  snapshotImportBoxMappings = {};
  renderSnapshotImportPreview();
});

clearSnapshotTransferBtn.addEventListener("click", () => {
  snapshotTransferInput.value = "";
  snapshotImportBoxMappings = {};
  renderSnapshotImportPreview();
});

exportSnapshotMappingRulesBtn.addEventListener("click", () => {
  snapshotRuleTransferInput.value = exportWorkspaceSnapshotBoxMappingRules(state);
  snapshotRuleTransferInput.focus();
  flash("已导出跨设备映射规则 JSON");
});

exportSnapshotMappingRuleAuditBtn.addEventListener("click", () => {
  snapshotRuleTransferInput.value = exportWorkspaceSnapshotBoxMappingRuleAudit(state, snapshotRuleTransferInput.value);
  snapshotRuleTransferInput.focus();
  flash("已导出跨设备映射规则预检报告 JSON");
});

importSnapshotMappingRulesBtn.addEventListener("click", () => {
  const next = importWorkspaceSnapshotBoxMappingRules(state, snapshotRuleTransferInput.value);
  if (next === state) {
    flash("导入失败：请粘贴有效的跨设备映射规则 JSON");
    return;
  }
  commit(next, true);
});

snapshotRuleTransferInput.addEventListener("input", () => {
  renderSnapshotMappingRules();
});

clearSnapshotMappingRuleTransferBtn.addEventListener("click", () => {
  snapshotRuleTransferInput.value = "";
  renderSnapshotMappingRules();
});

clearSnapshotMappingRulesBtn.addEventListener("click", () => {
  const next = clearWorkspaceSnapshotBoxMappingRules(state);
  if (next === state) {
    flash("没有可清空的跨设备映射规则");
    return;
  }
  commit(next, true);
});

snapshotMappingRulesPanel.addEventListener("click", (event) => {
  const repairAction = event.target.closest("[data-snapshot-mapping-rule-repair]");
  if (repairAction) {
    const next = repairWorkspaceSnapshotBoxMappingRuleIssues(state, {
      targetBoxId: repairAction.dataset.snapshotMappingRuleRepair
    });
    if (next === state) {
      flash("当前没有可清理的映射规则冲突");
    } else {
      commit(next, true);
    }
    return;
  }

  const action = event.target.closest("[data-snapshot-mapping-rule-delete]");
  if (!action) return;

  const next = deleteWorkspaceSnapshotBoxMappingRule(state, action.dataset.snapshotMappingRuleDelete);
  if (next !== state) commit(next, true);
});

snapshotImportPreview.addEventListener("change", (event) => {
  const select = event.target.closest("[data-snapshot-box-map]");
  if (!select) return;
  const fromBoxId = select.dataset.snapshotBoxMap;
  if (!fromBoxId) return;
  if (select.value) {
    snapshotImportBoxMappings = { ...snapshotImportBoxMappings, [fromBoxId]: select.value };
  } else {
    const nextMappings = { ...snapshotImportBoxMappings };
    delete nextMappings[fromBoxId];
    snapshotImportBoxMappings = nextMappings;
  }
  renderSnapshotImportPreview();
});

snapshotImportPreview.addEventListener("click", (event) => {
  const action = event.target.closest("[data-snapshot-mapping-action]");
  if (!action) return;
  if (action.dataset.snapshotMappingAction !== "clear-conflicts") return;

  const preview = getWorkspaceSnapshotImportPreview(state, snapshotTransferInput.value, { boxMappings: snapshotImportBoxMappings });
  const conflictedBoxIds = new Set((preview.boxMappingConflicts || []).flatMap((conflict) => conflict.sourceBoxIds || []));
  if (!conflictedBoxIds.size) return;

  snapshotImportBoxMappings = Object.fromEntries(
    Object.entries(snapshotImportBoxMappings).filter(([fromBoxId]) => !conflictedBoxIds.has(fromBoxId))
  );
  renderSnapshotImportPreview();
});

workspaceSnapshotsPanel.addEventListener("click", async (event) => {
  const diagnosticAction = event.target.closest("[data-snapshot-diagnostic-action]");
  if (diagnosticAction) {
    if (diagnosticAction.dataset.snapshotDiagnosticAction === "export") {
      snapshotTransferInput.value = exportWorkspaceSnapshotDiagnostics(state);
      snapshotImportBoxMappings = {};
      snapshotTransferInput.focus();
      renderSnapshotImportPreview();
      flash("已导出快照诊断 JSON");
      return;
    }
    if (diagnosticAction.dataset.snapshotDiagnosticAction === "clear") {
      const next = clearWorkspaceSnapshotDiagnostics(state);
      if (next === state) {
        flash("没有可清理的快照诊断记录");
      } else {
        commit(next, true);
      }
      return;
    }
  }

  const diagnosticFilter = event.target.closest("[data-snapshot-diagnostic-filter]");
  if (diagnosticFilter) {
    snapshotDiagnosticFilter = diagnosticFilter.dataset.snapshotDiagnosticFilter || "all";
    renderWorkspaceSnapshots();
    return;
  }

  const versionCompareAction = event.target.closest("[data-snapshot-version-action]");
  if (versionCompareAction) {
    if (versionCompareAction.dataset.snapshotVersionAction === "export-batch") {
      snapshotTransferInput.value = exportWorkspaceSnapshotVersionComparisonBatch(state, { filter: snapshotVersionCompareFilter });
      snapshotImportBoxMappings = {};
      snapshotTransferInput.focus();
      snapshotImportPreview.innerHTML = "";
      flash("已导出批量快照版本对比 JSON");
      return;
    }
  }

  const versionCompareFilter = event.target.closest("[data-snapshot-version-filter]");
  if (versionCompareFilter) {
    snapshotVersionCompareFilter = versionCompareFilter.dataset.snapshotVersionFilter || "all";
    renderWorkspaceSnapshots();
    return;
  }

  const convergenceAction = event.target.closest("[data-snapshot-convergence-action]");
  if (convergenceAction) {
    if (convergenceAction.dataset.snapshotConvergenceAction === "export-review") {
      snapshotTransferInput.value = exportWorkspaceSnapshotConvergenceReview(state, { filter: snapshotConvergenceFilter });
      snapshotImportBoxMappings = {};
      snapshotTransferInput.focus();
      snapshotImportPreview.innerHTML = "";
      flash("已导出快照收敛复盘 JSON");
      return;
    }
  }

  const benchmarkAction = event.target.closest("[data-snapshot-benchmark-action]");
  if (benchmarkAction) {
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "capture-shell-contract") {
      await captureNativeShellContract();
      return;
    }
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "capture-bridge-status") {
      await captureNativeBridgeStatus();
      return;
    }
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "capture-resource-budget") {
      await captureNativeResourceBudget();
      return;
    }
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "capture-host-smoke") {
      await captureNativeHostSmokeReport();
      return;
    }
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "export-startup-restore") {
      snapshotTransferInput.value = exportWorkspaceStartupRestoreProfile(state);
      snapshotImportBoxMappings = {};
      snapshotTransferInput.focus();
      snapshotImportPreview.innerHTML = "";
      flash("已导出启动恢复预检 JSON");
      return;
    }
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "export-native-host-plan") {
      snapshotTransferInput.value = exportNativeHostLaunchPlan(state);
      snapshotImportBoxMappings = {};
      snapshotTransferInput.focus();
      snapshotImportPreview.innerHTML = "";
      flash("已导出原生宿主启动计划 JSON");
      return;
    }
    if (benchmarkAction.dataset.snapshotBenchmarkAction === "export-report") {
      snapshotTransferInput.value = exportWorkspaceSnapshotBenchmarkReport(state);
      snapshotImportBoxMappings = {};
      snapshotTransferInput.focus();
      snapshotImportPreview.innerHTML = "";
      flash("已导出快照对标基线 JSON");
      return;
    }
  }

  const convergenceFilter = event.target.closest("[data-snapshot-convergence-filter]");
  if (convergenceFilter) {
    snapshotConvergenceFilter = convergenceFilter.dataset.snapshotConvergenceFilter || "all";
    renderWorkspaceSnapshots();
    return;
  }

  const diagnosticExecute = event.target.closest("[data-snapshot-diagnostic-execute]");
  if (diagnosticExecute) {
    await executeWorkspaceSnapshotDiagnosticSuggestion(
      diagnosticExecute.dataset.snapshotDiagnosticExecute,
      diagnosticExecute.dataset.snapshotDiagnosticFocus,
      diagnosticExecute.dataset.snapshotId || ""
    );
    return;
  }

  const diagnosticFocus = event.target.closest("[data-snapshot-diagnostic-focus]");
  if (diagnosticFocus) {
    focusWorkspaceSnapshotDiagnosticTarget(
      diagnosticFocus.dataset.snapshotDiagnosticFocus,
      diagnosticFocus.dataset.snapshotId || diagnosticFocus.dataset.snapshotDiagnosticSnapshotId || ""
    );
    return;
  }

  const diagnosticReplay = event.target.closest("[data-snapshot-diagnostic-replay]");
  if (diagnosticReplay) {
    const snapshotId = diagnosticReplay.dataset.snapshotDiagnosticReplay;
    const boxId = diagnosticReplay.dataset.snapshotDiagnosticBoxId || "";
    if (diagnosticReplay.dataset.snapshotDiagnosticReplayAction === "restore-snapshot-box" && boxId) {
      requestWorkspaceSnapshotBoxRestore(snapshotId, boxId, { undoLabel: "按诊断记录恢复盒子快照" });
      return;
    }
    requestWorkspaceSnapshotRestore(snapshotId, { undoLabel: "按诊断记录恢复快照" });
    return;
  }

  const action = event.target.closest("[data-snapshot-action]");
  if (!action) return;

  const snapshotId = action.dataset.snapshotId;
  if (action.dataset.snapshotAction === "export") {
    snapshotTransferInput.value = exportWorkspaceSnapshot(state, snapshotId);
    snapshotImportBoxMappings = {};
    snapshotTransferInput.focus();
    renderSnapshotImportPreview();
    flash("已导出快照 JSON");
    return;
  }

  if (action.dataset.snapshotAction === "rehearsal") {
    snapshotTransferInput.value = exportWorkspaceSnapshotRehearsalReport(state, snapshotId);
    snapshotImportBoxMappings = {};
    snapshotTransferInput.focus();
    snapshotImportPreview.innerHTML = "";
    flash("已导出恢复演练报告 JSON");
    return;
  }

  if (action.dataset.snapshotAction === "compare-version") {
    snapshotTransferInput.value = exportWorkspaceSnapshotVersionComparison(state, snapshotId, {
      compareSnapshotId: action.dataset.compareSnapshotId || ""
    });
    snapshotImportBoxMappings = {};
    snapshotTransferInput.focus();
    snapshotImportPreview.innerHTML = "";
    flash("已导出快照版本对比 JSON");
    return;
  }

  if (action.dataset.snapshotAction === "export-strategy") {
    snapshotTransferInput.value = exportWorkspaceSnapshotRestoreStrategyComparison(state, snapshotId);
    snapshotImportBoxMappings = {};
    snapshotTransferInput.focus();
    snapshotImportPreview.innerHTML = "";
    flash("已导出恢复方案对比 JSON");
    return;
  }

  if (action.dataset.snapshotAction === "converge-version") {
    requestWorkspaceSnapshotRestore(snapshotId, {
      undoLabel: action.dataset.snapshotConvergenceLabel || "收敛快照版本"
    });
    return;
  }

  if (action.dataset.snapshotAction === "restore") {
    requestWorkspaceSnapshotRestore(snapshotId, { undoLabel: "恢复布局快照" });
    return;
  }

  if (action.dataset.snapshotAction === "restore-box") {
    requestWorkspaceSnapshotBoxRestore(snapshotId, action.dataset.snapshotBoxId || "", { undoLabel: "按盒恢复布局快照" });
    return;
  }

  if (action.dataset.snapshotAction === "confirm-restore") {
    requestWorkspaceSnapshotRestore(snapshotId, { undoLabel: "确认高风险恢复布局快照", confirmHighRisk: true });
    return;
  }

  if (action.dataset.snapshotAction === "delete") {
    commit(deleteWorkspaceSnapshot(state, snapshotId), true);
  }
});

buildPlanBtn.addEventListener("click", () => {
  const next = saveArrangePlan(state, { conflictStrategy: state.conflictStrategy });
  next.lastExecutionPreview = null;
  next.lastExecutionResult = null;
  next.lastUndoResult = null;
  next.lastReconcileResult = null;
  commit(next, true);
});

clearPlanBtn.addEventListener("click", () => {
  const next = clearArrangePlan(state);
  next.lastExecutionPreview = null;
  next.lastExecutionResult = null;
  next.lastUndoResult = null;
  next.lastReconcileResult = null;
  commit(next, true);
});

arrangePlanPanel.addEventListener("input", (event) => {
  if (event.target.id === "executeConfirmationInput") {
    const executeButton = document.querySelector("#executePlanBtn");
    if (executeButton) {
      executeButton.disabled = event.target.value !== EXECUTE_CONFIRMATION;
    }
  }
  if (event.target.id === "undoConfirmationInput") {
    const undoButton = document.querySelector("#undoPlanBtn");
    if (undoButton) {
      undoButton.disabled = event.target.value !== UNDO_CONFIRMATION;
    }
  }
  if (event.target.id === "renameConfirmationInput") {
    const renameButton = document.querySelector("#executeRenameBtn");
    if (renameButton) {
      renameButton.disabled = event.target.value !== RENAME_CONFIRMATION;
    }
  }
  if (event.target.id === "renameUndoConfirmationInput") {
    const undoRenameButton = document.querySelector("#undoRenameBtn");
    if (undoRenameButton) {
      undoRenameButton.disabled = event.target.value !== RENAME_UNDO_CONFIRMATION;
    }
  }
  if (event.target.id === "deleteConfirmationInput") {
    const deleteButton = document.querySelector("#executeDeleteBtn");
    if (deleteButton) {
      deleteButton.disabled = event.target.value !== DELETE_CONFIRMATION;
    }
  }
  if (event.target.id === "deleteUndoConfirmationInput") {
    const undoDeleteButton = document.querySelector("#undoDeleteBtn");
    if (undoDeleteButton) {
      undoDeleteButton.disabled = event.target.value !== DELETE_UNDO_CONFIRMATION;
    }
  }
  if (event.target.id === "portalOpenConfirmationInput") {
    const portalOpenButton = arrangePlanPanel.querySelector("#portalOpenExecuteBtn");
    if (portalOpenButton) {
      portalOpenButton.disabled = event.target.value !== PORTAL_OPEN_CONFIRMATION;
    }
  }
});

arrangePlanPanel.addEventListener("change", (event) => {
  if (event.target.id !== "conflictStrategySelect") return;

  const next = setConflictStrategy(state, event.target.value);
  next.lastExecutionPreview = null;
  next.lastExecutionResult = null;
  next.lastUndoResult = null;
  next.lastReconcileResult = null;
  commit(next, true);
});

arrangePlanPanel.addEventListener("click", async (event) => {
  if (event.target.closest("#renamePreviewBtn")) {
    await updateRenamePreviewFromPanel();
    return;
  }
  if (event.target.closest("#clearRenamePreviewBtn")) {
    clearRenamePreview();
    return;
  }
  if (event.target.closest("#executeRenameBtn")) {
    await executeRenamePreview();
    return;
  }
  if (event.target.closest("#undoRenameBtn")) {
    await undoRenameResult();
    return;
  }
  if (event.target.closest("#executeDeleteBtn")) {
    await executeDesktopDeletePreview();
    return;
  }
  if (event.target.closest("#undoDeleteBtn")) {
    await undoDesktopDeleteResult();
    return;
  }
  if (event.target.closest("#reconcileDeleteBtn")) {
    await reconcileDesktopDeleteResult();
    return;
  }
  if (event.target.closest("#reconcileRenameBtn")) {
    await reconcileRenameResult();
    return;
  }
  if (event.target.closest("#retryRenameFailureBtn")) {
    await retryRenameFailurePreflight();
    return;
  }
  const preflightCopyButton = event.target.closest("[data-arrange-preflight-copy]");
  if (preflightCopyButton) {
    await copyArrangePreflightBlockerPaths(
      preflightCopyButton.dataset.arrangeActionId,
      preflightCopyButton.dataset.arrangePreflightCopy || "all",
      {
        reason: preflightCopyButton.dataset.arrangeReason
      }
    );
    return;
  }
  const preflightRevealButton = event.target.closest("[data-arrange-preflight-reveal]");
  if (preflightRevealButton) {
    await previewArrangePreflightBlockerPath(
      preflightRevealButton.dataset.arrangeActionId,
      preflightRevealButton.dataset.arrangePreflightReveal || "source",
      {
        reason: preflightRevealButton.dataset.arrangeReason
      }
    );
    return;
  }
  const preflightFocusButton = event.target.closest("[data-arrange-preflight-focus]");
  if (preflightFocusButton) {
    arrangePlanFocusActionId = preflightFocusButton.dataset.arrangePreflightFocus || "";
    render();
    const focusedAction = [...arrangePlanPanel.querySelectorAll("[data-plan-action-id]")].find(
      (entry) => entry.dataset.planActionId === arrangePlanFocusActionId
    );
    focusedAction?.scrollIntoView({ block: "nearest" });
    flash("已定位到对应整理动作");
    return;
  }
  const preflightRepairButton = event.target.closest("[data-arrange-preflight-repair]");
  if (preflightRepairButton) {
    const next = repairArrangePreflightBlockers(state, {
      mode: preflightRepairButton.dataset.arrangePreflightRepair,
      actionId: preflightRepairButton.dataset.arrangeActionId,
      reason: preflightRepairButton.dataset.arrangeReason
    });
    if (next === state) {
      flash("当前没有可自动修复的预检阻断项");
    } else {
      commit(next, true, { undoLabel: "修复整理预检阻断项" });
      await runArrangePreflight(state, { pendingMessage: "正在重新预检修复后的整理预案..." });
    }
    return;
  }
  if (event.target.closest("#portalOpenExecuteBtn")) {
    await executePortalOpenPreview();
    return;
  }
  const portalOpenAction = event.target.closest("[data-action]");
  if (portalOpenAction?.dataset.action === "retry-portal-open-failures") {
    await retryPortalOpenFailures({ failureKey: portalOpenAction.dataset.portalOpenFailureKey || "" });
    return;
  }
  if (portalOpenAction?.dataset.action === "reconcile-portal-open") {
    await reconcilePortalOpenResult();
    return;
  }
  if (portalOpenAction?.dataset.action === "diagnose-portal-open") {
    await diagnosePortalOpenResult();
    return;
  }
  if (portalOpenAction?.dataset.action === "mark-portal-open-observation") {
    markPortalOpenObservation(portalOpenAction.dataset.portalOpenObservation || "pending");
    return;
  }
  if (portalOpenAction?.dataset.action === "export-portal-open-history") {
    await exportPortalOpenHistory(getPortalOpenHistoryActionScope(portalOpenAction));
    return;
  }
  if (portalOpenAction?.dataset.action === "clear-portal-open-history") {
    clearPortalOpenHistory(getPortalOpenHistoryActionScope(portalOpenAction));
    return;
  }
  if (portalOpenAction?.dataset.action === "export-portal-open-observation") {
    await exportPortalOpenObservation(getPortalOpenObservationActionScope(portalOpenAction));
    return;
  }
  if (portalOpenAction?.dataset.action === "clear-portal-open-observation") {
    clearPortalOpenObservation(getPortalOpenObservationActionScope(portalOpenAction));
    return;
  }
  if (event.target.closest("#executePlanBtn")) {
    await executeConfirmedPlan();
  }
  if (event.target.closest("#undoPlanBtn")) {
    await undoConfirmedExecution();
  }
  if (event.target.closest("#reconcilePlanBtn")) {
    await reconcileExecutionResult();
  }
});

preflightPlanBtn.addEventListener("click", async () => {
  await runArrangePreflight();
});

async function runArrangePreflight(baseState = state, options = {}) {
  if (!baseState.lastArrangePlan) {
    flash("请先生成整理预案");
    return;
  }

  preflightPlanBtn.disabled = true;
  flash(options.pendingMessage || "正在执行模拟预检...");

  try {
    const response = await fetch("/api/arrange/execute", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: true,
        plan: baseState.lastArrangePlan
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Arrange preflight failed");
    }
    state = {
      ...baseState,
      lastExecutionPreview: payload,
      lastExecutionResult: null,
      lastUndoResult: null,
      lastReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `模拟预检：${payload.summary.executable} 项可执行，${payload.summary.blocked} 项阻断`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`预检失败：${error instanceof Error ? error.message : "无法完成模拟预检"}`);
  } finally {
    preflightPlanBtn.disabled = !state.lastArrangePlan;
  }
}

async function executeConfirmedPlan() {
  const confirmation = document.querySelector("#executeConfirmationInput")?.value || "";
  if (!state.lastArrangePlan || !state.lastExecutionPreview) {
    flash("请先完成模拟预检");
    return;
  }
  if (state.lastExecutionPreview.summary.blocked > 0) {
    flash("预检存在阻断项，不能执行真实移动");
    return;
  }
  if (confirmation !== EXECUTE_CONFIRMATION) {
    flash("确认短语不匹配");
    return;
  }

  const button = document.querySelector("#executePlanBtn");
  if (button) button.disabled = true;
  flash("正在执行真实移动...");

  try {
    const response = await fetch("/api/arrange/execute", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        dryRun: false,
        plan: state.lastArrangePlan,
        confirmation,
        planToken: state.lastExecutionPreview.planToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Execution failed");
    }
    const executionState = {
      ...state,
      lastExecutionPreview: null,
      lastExecutionResult: payload,
      lastUndoResult: null,
      lastReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `真实移动完成：${payload.summary.moved} 项`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    state = executionState;
    flash("真实移动完成，正在重新扫描桌面...");

    try {
      await refreshDesktopFromServer({
        workflowPatch: {
          lastExecutionPreview: null,
          lastExecutionResult: payload,
          lastUndoResult: null,
          lastReconcileResult: null
        },
        auditMessage: (scan) => `真实移动完成：${payload.summary.moved} 项；已重扫桌面 ${scan.items.length} 项`
      });
    } catch (scanError) {
      commit(executionState, true);
      flash(`真实移动完成：${payload.summary.moved} 项；自动重扫失败：${scanError instanceof Error ? scanError.message : "无法读取桌面"}`);
    }
  } catch (error) {
    flash(`执行失败：${error instanceof Error ? error.message : "无法执行真实移动"}`);
    render();
  }
}

async function undoConfirmedExecution() {
  const confirmation = document.querySelector("#undoConfirmationInput")?.value || "";
  if (!state.lastExecutionResult) {
    flash("没有可撤销的执行记录");
    return;
  }
  if (confirmation !== UNDO_CONFIRMATION) {
    flash("撤销确认短语不匹配");
    return;
  }

  const button = document.querySelector("#undoPlanBtn");
  if (button) button.disabled = true;
  flash("正在撤销真实移动...");

  try {
    const response = await fetch("/api/arrange/undo", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: state.lastExecutionResult,
        confirmation,
        undoToken: state.lastExecutionResult.undoToken
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Undo failed");
    }
    const undoState = {
      ...state,
      lastUndoResult: payload,
      lastExecutionResult: null,
      lastExecutionPreview: null,
      lastReconcileResult: null,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `撤销完成：${payload.summary.restored} 项`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    state = undoState;
    flash("撤销完成，正在重新扫描桌面...");

    try {
      await refreshDesktopFromServer({
        workflowPatch: {
          lastExecutionPreview: null,
          lastExecutionResult: null,
          lastUndoResult: payload,
          lastReconcileResult: null
        },
        auditMessage: (scan) => `撤销完成：${payload.summary.restored} 项；已重扫桌面 ${scan.items.length} 项`
      });
    } catch (scanError) {
      commit(undoState, true);
      flash(`撤销完成：${payload.summary.restored} 项；自动重扫失败：${scanError instanceof Error ? scanError.message : "无法读取桌面"}`);
    }
  } catch (error) {
    flash(`撤销失败：${error instanceof Error ? error.message : "无法撤销真实移动"}`);
    render();
  }
}

async function reconcileExecutionResult() {
  if (!state.lastExecutionResult) {
    flash("没有可核对的执行记录");
    return;
  }

  const button = document.querySelector("#reconcilePlanBtn");
  if (button) button.disabled = true;
  flash("正在核对执行结果...");

  try {
    const response = await fetch("/api/arrange/reconcile", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        record: state.lastExecutionResult,
        expected: "executed"
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Reconcile failed");
    }
    state = {
      ...state,
      lastReconcileResult: payload,
      auditTrail: [
        {
          at: new Date().toISOString(),
          message: `执行核对：${payload.summary.verified} 项已确认，${payload.summary.pending + payload.summary.duplicate + payload.summary.missing} 项异常`
        },
        ...state.auditTrail
      ].slice(0, 8)
    };
    persist();
    render();
    flash(state.auditTrail[0].message);
  } catch (error) {
    flash(`核对失败：${error instanceof Error ? error.message : "无法核对执行结果"}`);
    render();
  }
}

addItemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitNewItem();
});

addItemBtn.addEventListener("click", (event) => {
  event.preventDefault();
  submitNewItem();
});

newItemName.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  submitNewItem();
});

function submitNewItem() {
  const next = addVirtualItem(state, newItemName.value);
  if (next !== state) {
    newItemName.value = "";
    commit(next, true, { undoLabel: "新增项目" });
  }
}

desktop.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-portal-form]");
  if (!form) return;
  event.preventDefault();
  await refreshPortalFromServer(form.elements.portalPath.value);
});

desktop.addEventListener("input", (event) => {
  if (event.target.id !== "portalOpenConfirmationInput") return;
  const button = document.querySelector("#portalOpenExecuteBtn");
  if (button) {
    button.disabled = event.target.value !== PORTAL_OPEN_CONFIRMATION;
  }
});

desktop.addEventListener("change", (event) => {
  const sortControl = event.target.closest("[data-portal-sort-control]");
  if (!sortControl) return;

  const form = sortControl.closest("[data-portal-form]");
  const next = setPortalSort(state, form?.elements.portalSortKey?.value, form?.elements.portalSortDirection?.value);
  if (next !== state) {
    commit(next, true, { undoLabel: "切换文件夹门户排序" });
  }
});

desktop.addEventListener("dragover", (event) => {
  const box = event.target.closest(".desk-box");
  if (!itemDrag) return;

  updateItemDragFeedback(event, box);
  if (box) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }
});

desktop.addEventListener("dragleave", (event) => {
  const box = event.target.closest(".desk-box");
  if (box && !box.contains(event.relatedTarget)) {
    box.classList.remove("drag-over");
    box.removeAttribute("data-drag-label");
  }
});

desktop.addEventListener("drop", (event) => {
  const box = event.target.closest(".desk-box");
  if (!box) {
    clearItemDragFeedback();
    return;
  }
  event.preventDefault();

  const ids = event.dataTransfer.getData("text/plain").split(",").filter(Boolean);
  clearItemDragFeedback();
  commit(moveItemsToBox(state, ids, box.dataset.boxId), true, { undoLabel: "拖动项目到盒子", undoHint: true });
});

desktop.addEventListener("contextmenu", (event) => {
  const portalItem = event.target.closest(".portal-item");
  const item = event.target.closest(".desk-item");
  const box = event.target.closest(".desk-box");
  if (!portalItem && !item && !box) return;

  event.preventDefault();
  if (portalItem) {
    if (!(state.selectedPortalItemIds || []).includes(portalItem.dataset.portalItemId)) {
      state = { ...state, selectedPortalItemIds: [portalItem.dataset.portalItemId] };
    }
    openContextMenu({ type: "portal-item", itemId: portalItem.dataset.portalItemId }, event);
    return;
  }

  if (item && !state.selectedIds.includes(item.dataset.itemId)) {
    state = { ...state, selectedIds: [item.dataset.itemId] };
  }

  openContextMenu(item ? { type: "item", itemId: item.dataset.itemId } : { type: "box", boxId: box.dataset.boxId }, event);
});

desktop.addEventListener("click", async (event) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }

  const menuAction = event.target.closest("[data-menu-action]");
  if (menuAction) {
    await handleContextMenuAction(menuAction);
    return;
  }

  if (contextMenu) {
    closeContextMenu();
  }

  const action = event.target.closest("[data-action]");
  if (action) {
    await handleAction(action, event);
    return;
  }

  const portalOpenExecute = event.target.closest("#portalOpenExecuteBtn");
  if (portalOpenExecute) {
    await executePortalOpenPreview();
    return;
  }

  const portalOpenTarget = event.target.closest("[data-portal-open-path]");
  if (portalOpenTarget) {
    await previewPortalOpen(
      portalOpenTarget.dataset.portalOpenPath,
      portalOpenTarget.dataset.portalOpenMode,
      portalOpenTarget.dataset.portalOpenName
    );
    return;
  }

  const portalQuickAction = event.target.closest("[data-portal-action]");
  if (portalQuickAction) {
    event.stopPropagation();
    handlePortalQuickAction(portalQuickAction);
    return;
  }

  const portalTarget = event.target.closest("[data-portal-path]");
  if (portalTarget) {
    refreshPortalFromServer(portalTarget.dataset.portalPath);
    return;
  }

  const item = event.target.closest(".desk-item");
  if (item) {
    state = toggleSelection(state, item.dataset.itemId);
    render();
    return;
  }

  if (!event.target.closest(".desk-box")) {
    state = clearPortalSelection(clearSelection(state));
    render();
  }
});

desktop.addEventListener("dragstart", (event) => {
  const item = event.target.closest(".desk-item");
  if (!item) return;

  if (!state.selectedIds.includes(item.dataset.itemId)) {
    state = { ...state, selectedIds: [item.dataset.itemId] };
    render();
  }

  const model = buildItemDragModel(state, item.dataset.itemId);
  if (!model) return;
  const point = toDesktopPoint(event);
  itemDrag = {
    ...model,
    targetBoxId: null,
    x: point.x,
    y: point.y
  };
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", itemDrag.ids.join(","));
  renderItemDragFeedback();
});

desktop.addEventListener("dragend", () => {
  clearItemDragFeedback();
});

desktop.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;

  const itemElement = event.target.closest(".desk-item");
  const interactive = event.target.closest("button, input, select, textarea, .desk-item, .portal-item, .context-menu");
  const titlebar = event.target.closest(".box-titlebar");
  const resizeHandle = event.target.closest(".resize-handle");
  const boxElement = event.target.closest(".desk-box");

  if (itemElement && !event.target.closest("button, input, select, textarea")) {
    startItemPointerDrag(event, itemElement);
    return;
  }

  if (!interactive && !titlebar && !resizeHandle) {
    startMarqueeSelection(event);
    return;
  }

  if (!boxElement || interactive) return;

  const box = state.boxes.find((entry) => entry.id === boxElement.dataset.boxId);
  if (!box) return;

  if (resizeHandle) {
    clearAlignmentGuides();
    resizeBox = {
      id: box.id,
      element: boxElement,
      startX: event.clientX,
      startY: event.clientY,
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      snapped: { width: box.width, height: box.height }
    };
    boxElement.setPointerCapture(event.pointerId);
    return;
  }

  if (titlebar) {
    dragBox = {
      id: box.id,
      element: boxElement,
      startX: event.clientX,
      startY: event.clientY,
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      snapped: { x: box.x, y: box.y, guides: [] }
    };
    boxElement.setPointerCapture(event.pointerId);
  }
});

desktop.addEventListener("pointermove", (event) => {
  if (itemPointerDrag) {
    updateItemPointerDrag(event);
    return;
  }

  if (marqueeSelection) {
    updateMarqueeSelection(event);
    return;
  }

  if (dragBox) {
    const x = dragBox.x + event.clientX - dragBox.startX;
    const y = dragBox.y + event.clientY - dragBox.startY;
    const snapped = getBoxSnap(
      {
        id: dragBox.id,
        x,
        y,
        width: dragBox.width,
        height: dragBox.height
      },
      state.boxes,
      getBounds(),
      { gridSize: state.gridSize }
    );
    dragBox.snapped = snapped;
    dragBox.element.style.left = `${snapped.x}px`;
    dragBox.element.style.top = `${snapped.y}px`;
    renderAlignmentGuides(snapped.guides);
    return;
  }

  if (resizeBox) {
    const width = resizeBox.width + event.clientX - resizeBox.startX;
    const height = resizeBox.height + event.clientY - resizeBox.startY;
    const snapped = snapBoxToGrid(
      {
        id: resizeBox.id,
        x: resizeBox.x,
        y: resizeBox.y,
        width,
        height
      },
      getBounds(),
      state.gridSize
    );
    resizeBox.snapped = snapped;
    resizeBox.element.style.width = `${snapped.width}px`;
    resizeBox.element.style.height = `${snapped.height}px`;
  }
});

desktop.addEventListener("pointerup", (event) => {
  if (itemPointerDrag) {
    finishItemPointerDrag(event);
    return;
  }

  if (marqueeSelection) {
    finishMarqueeSelection(event);
    return;
  }

  if (dragBox) {
    const x = dragBox.x + event.clientX - dragBox.startX;
    const y = dragBox.y + event.clientY - dragBox.startY;
    const snapped =
      dragBox.snapped ||
      getBoxSnap({ id: dragBox.id, x, y, width: dragBox.width, height: dragBox.height }, state.boxes, getBounds(), {
        gridSize: state.gridSize
      });
    clearAlignmentGuides();
    commit(
      updateBox(state, dragBox.id, { x: snapped.x, y: snapped.y }, getBounds(), { snapToGrid: "position", gridSize: state.gridSize }),
      true,
      { undoLabel: "移动盒子" }
    );
    dragBox = null;
  }

  if (resizeBox) {
    const width = resizeBox.width + event.clientX - resizeBox.startX;
    const height = resizeBox.height + event.clientY - resizeBox.startY;
    const snapped =
      resizeBox.snapped ||
      snapBoxToGrid(
        {
          id: resizeBox.id,
          x: resizeBox.x,
          y: resizeBox.y,
          width,
          height
        },
        getBounds(),
        state.gridSize
      );
    commit(
      updateBox(
        state,
        resizeBox.id,
        { width: snapped.width, height: snapped.height },
        getBounds(),
        { snapToGrid: "size", gridSize: state.gridSize }
      ),
      true,
      { undoLabel: "调整盒子大小" }
    );
    resizeBox = null;
  }
});

desktop.addEventListener("pointercancel", () => {
  cancelItemPointerDrag();
  dragBox = null;
  resizeBox = null;
  cancelMarqueeSelection();
  clearAlignmentGuides();
});

desktop.addEventListener("scroll", () => {
  if (contextMenu) closeContextMenu();
  cancelItemPointerDrag();
  cancelMarqueeSelection();
  clearAlignmentGuides();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (contextMenu) {
      closeContextMenu();
      return;
    }
    if (getWorkspaceVisibility(state) !== "normal") {
      commit(setWorkspaceVisibility(state, "normal"), true, { undoLabel: "恢复桌面盒子" });
      return;
    }
    state = clearPortalSelection(clearSelection(state));
    render();
  }

  if (isTypingTarget(event.target)) return;

  const workspaceHotkey = matchWorkspaceHotkeyEvent(state, event);
  if (workspaceHotkey) {
    event.preventDefault();
    const next = setWorkspaceVisibility(state, workspaceHotkey.visibility);
    if (next === state) {
      flash(`${workspaceHotkey.label}已是当前状态`);
    } else {
      commit(next, true, { undoLabel: `热键${workspaceHotkey.label}` });
    }
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
    event.preventDefault();
    const next = restoreWorkspaceUndo(state);
    if (next === state) {
      flash("没有可撤销的工作区操作");
      return;
    }
    commit(next, true);
    return;
  }

  if (event.altKey && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key) && state.selectedIds.length) {
    event.preventDefault();
    const direction = event.key === "ArrowLeft" || event.key === "ArrowUp" ? "previous" : "next";
    commit(moveSelectionByBoxStep(state, direction), true, { undoLabel: "键盘移动所选项目", undoHint: true });
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
    const activeBox = document.activeElement?.closest?.(".desk-box")?.dataset.boxId;
    event.preventDefault();
    state = selectVisibleItems(state, activeBox);
    render();
  }
});

document.addEventListener("click", (event) => {
  if (contextMenu && !event.target.closest(".context-menu")) {
    closeContextMenu();
  }
});

window.addEventListener("resize", () => {
  if (contextMenu) closeContextMenu();
  cancelItemPointerDrag();
  cancelMarqueeSelection();
});

async function handleAction(action, event) {
  const boxId = action.closest(".desk-box")?.dataset.boxId;
  const itemId = action.closest(".desk-item")?.dataset.itemId;
  const portalItemId = action.closest(".portal-item")?.dataset.portalItemId;

  if (action.dataset.action === "hide-workspace") {
    commit(setWorkspaceVisibility(state, "hidden"), true, { undoLabel: "快速隐藏桌面盒子" });
    return;
  }

  if (action.dataset.action === "peek-workspace") {
    commit(setWorkspaceVisibility(state, "peek"), true, { undoLabel: "临时窥视桌面盒子" });
    return;
  }

  if (action.dataset.action === "show-workspace") {
    commit(setWorkspaceVisibility(state, "normal"), true, { undoLabel: "恢复桌面盒子" });
    return;
  }

  if (action.dataset.action === "collapse") {
    commit(toggleBoxFlag(state, boxId, "collapsed"), true, { undoLabel: "折叠或展开盒子" });
    return;
  }

  if (action.dataset.action === "pin") {
    commit(toggleBoxFlag(state, boxId, "pinned"), true, { undoLabel: "固定或取消固定盒子" });
    return;
  }

  if (action.dataset.action === "toggle-view") {
    commit(toggleBoxViewMode(state, boxId), true, { undoLabel: "切换盒子视图" });
    return;
  }

  if (action.dataset.action === "toggle-density") {
    commit(toggleBoxDensity(state, boxId), true, { undoLabel: "切换盒子密度" });
    return;
  }

  if (action.dataset.action === "select-box") {
    state = selectVisibleItems(state, boxId);
    render();
    return;
  }

  if (action.dataset.action === "toggle-portal-favorite") {
    commit(togglePortalFavorite(state), true);
    return;
  }

  if (action.dataset.action === "select-portal-visible") {
    state = selectVisiblePortalItems(state);
    render();
    return;
  }

  if (action.dataset.action === "clear-portal-selection") {
    state = clearPortalSelection(state);
    render();
    return;
  }

  if (action.dataset.action === "copy-portal-selected") {
    await copyPortalPaths(state.selectedPortalItemIds || []);
    return;
  }

  if (action.dataset.action === "preview-portal-selected-reveal") {
    await previewPortalOpenBatch(state.selectedPortalItemIds || [], "reveal");
    return;
  }

  if (action.dataset.action === "retry-portal-open-failures") {
    await retryPortalOpenFailures({ failureKey: action.dataset.portalOpenFailureKey || "" });
    return;
  }

  if (action.dataset.action === "reconcile-portal-open") {
    await reconcilePortalOpenResult();
    return;
  }

  if (action.dataset.action === "diagnose-portal-open") {
    await diagnosePortalOpenResult();
    return;
  }

  if (action.dataset.action === "mark-portal-open-observation") {
    markPortalOpenObservation(action.dataset.portalOpenObservation || "pending");
    return;
  }

  if (action.dataset.action === "export-portal-open-history") {
    await exportPortalOpenHistory(getPortalOpenHistoryActionScope(action));
    return;
  }

  if (action.dataset.action === "clear-portal-open-history") {
    clearPortalOpenHistory(getPortalOpenHistoryActionScope(action));
    return;
  }

  if (action.dataset.action === "export-portal-open-observation") {
    await exportPortalOpenObservation(getPortalOpenObservationActionScope(action));
    return;
  }

  if (action.dataset.action === "clear-portal-open-observation") {
    clearPortalOpenObservation(getPortalOpenObservationActionScope(action));
    return;
  }

  if (action.dataset.action === "copy-portal-all") {
    await copyPortalPaths(state.portalItems.map((item) => item.id), { all: true });
    return;
  }

  if (action.dataset.action === "toggle-portal-item") {
    event.stopPropagation();
    state = togglePortalItemSelection(state, portalItemId, action.checked);
    render();
    return;
  }

  if (action.dataset.action === "toggle-item") {
    event.stopPropagation();
    state = toggleSelection(state, itemId, action.checked);
    render();
  }
}

function handlePortalQuickAction(action) {
  const path = action.dataset.portalQuickPath || "";
  const list = action.dataset.portalQuickList || "history";
  const portalAction = action.dataset.portalAction;

  if (portalAction === "remove") {
    commit(removePortalQuickAccessEntry(state, path, list), true, { undoLabel: list === "favorites" ? "移除常用目录" : "移除最近目录" });
    return;
  }

  if (portalAction === "move-up" || portalAction === "move-down") {
    commit(movePortalFavorite(state, path, portalAction === "move-down" ? "down" : "up"), true, { undoLabel: "调整常用目录顺序" });
  }
}

function openContextMenu(target, event) {
  const model = buildContextMenuModel(state, target);
  if (!model) {
    contextMenu = null;
    render();
    return;
  }

  const bounds = desktop.getBoundingClientRect();
  contextMenu = {
    ...model,
    left: clampNumber(event.clientX - bounds.left + desktop.scrollLeft, 8, desktop.scrollWidth - 232),
    top: clampNumber(event.clientY - bounds.top + desktop.scrollTop, 8, desktop.scrollHeight - 220)
  };
  render();

  window.requestAnimationFrame(() => {
    desktop.querySelector(".context-menu button:not(:disabled)")?.focus();
  });
}

function closeContextMenu() {
  contextMenu = null;
  render();
}

function renderAlignmentGuides(guides = []) {
  clearAlignmentGuides();
  for (const guide of guides) {
    const line = document.createElement("span");
    line.className = `alignment-guide is-${guide.axis}`;
    if (guide.axis === "x") {
      line.style.left = `${guide.value}px`;
    } else {
      line.style.top = `${guide.value}px`;
    }
    desktop.append(line);
  }
}

function clearAlignmentGuides() {
  desktop.querySelectorAll(".alignment-guide").forEach((line) => line.remove());
}

function startMarqueeSelection(event) {
  if (contextMenu) closeContextMenu();
  clearAlignmentGuides();

  const point = toDesktopPoint(event);
  marqueeSelection = {
    pointerId: event.pointerId,
    startX: point.x,
    startY: point.y,
    currentX: point.x,
    currentY: point.y,
    additive: event.shiftKey || event.ctrlKey || event.metaKey
  };
  desktop.classList.add("is-marquee-selecting");
  desktop.setPointerCapture(event.pointerId);
  renderMarqueeSelection();
  event.preventDefault();
}

function updateMarqueeSelection(event) {
  const point = toDesktopPoint(event);
  marqueeSelection.currentX = point.x;
  marqueeSelection.currentY = point.y;
  renderMarqueeSelection();
}

function finishMarqueeSelection(event) {
  updateMarqueeSelection(event);
  const selection = marqueeSelection;
  const rect = getMarqueeRect(selection);
  const itemRects = getSelectableItemRects();
  cancelMarqueeSelection();
  state = selectItemsInRect(state, itemRects, rect, { additive: selection.additive });
  suppressClick = true;
  render();
}

function cancelMarqueeSelection() {
  if (!marqueeSelection) return;

  if (desktop.hasPointerCapture?.(marqueeSelection.pointerId)) {
    desktop.releasePointerCapture(marqueeSelection.pointerId);
  }
  marqueeSelection = null;
  desktop.classList.remove("is-marquee-selecting");
  desktop.querySelector(".selection-marquee")?.remove();
}

function renderMarqueeSelection() {
  if (!marqueeSelection) return;

  const rect = getMarqueeRect(marqueeSelection);
  let marquee = desktop.querySelector(".selection-marquee");
  if (!marquee) {
    marquee = document.createElement("span");
    marquee.className = "selection-marquee";
    desktop.append(marquee);
  }
  marquee.style.left = `${rect.left}px`;
  marquee.style.top = `${rect.top}px`;
  marquee.style.width = `${rect.right - rect.left}px`;
  marquee.style.height = `${rect.bottom - rect.top}px`;
}

function getMarqueeRect(selection) {
  return {
    left: Math.min(selection.startX, selection.currentX),
    top: Math.min(selection.startY, selection.currentY),
    right: Math.max(selection.startX, selection.currentX),
    bottom: Math.max(selection.startY, selection.currentY)
  };
}

function getSelectableItemRects() {
  const desktopRect = desktop.getBoundingClientRect();

  return [...desktop.querySelectorAll(".desk-item")].map((item) => {
    const rect = item.getBoundingClientRect();
    return {
      id: item.dataset.itemId,
      left: rect.left - desktopRect.left + desktop.scrollLeft,
      top: rect.top - desktopRect.top + desktop.scrollTop,
      right: rect.right - desktopRect.left + desktop.scrollLeft,
      bottom: rect.bottom - desktopRect.top + desktop.scrollTop
    };
  });
}

function toDesktopPoint(event) {
  const rect = desktop.getBoundingClientRect();
  return {
    x: event.clientX - rect.left + desktop.scrollLeft,
    y: event.clientY - rect.top + desktop.scrollTop
  };
}

function startItemPointerDrag(event, itemElement) {
  const itemId = itemElement.dataset.itemId;
  if (!state.selectedIds.includes(itemId)) {
    state = { ...state, selectedIds: [itemId] };
    render();
  }

  const model = buildItemDragModel(state, itemId);
  if (!model) return;

  itemPointerDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    model,
    started: false
  };
  desktop.setPointerCapture(event.pointerId);
}

function updateItemPointerDrag(event) {
  const distance = Math.hypot(event.clientX - itemPointerDrag.startX, event.clientY - itemPointerDrag.startY);
  if (!itemPointerDrag.started && distance < 6) return;

  if (!itemPointerDrag.started) {
    itemPointerDrag.started = true;
    itemDrag = {
      ...itemPointerDrag.model,
      targetBoxId: null,
      x: 0,
      y: 0
    };
    clearAlignmentGuides();
  }

  updateItemDragFeedback(event, getDropBoxFromPoint(event));
  event.preventDefault();
}

function finishItemPointerDrag(event) {
  const drag = itemPointerDrag;
  const targetBox = drag.started ? getDropBoxFromPoint(event) : null;
  const ids = itemDrag?.ids || [];
  cancelItemPointerDrag();

  if (drag.started) {
    suppressClick = true;
    if (targetBox && ids.length) {
      commit(moveItemsToBox(state, ids, targetBox.dataset.boxId), true, { undoLabel: "拖动项目到盒子", undoHint: true });
    }
  }
}

function cancelItemPointerDrag() {
  if (itemPointerDrag && desktop.hasPointerCapture?.(itemPointerDrag.pointerId)) {
    desktop.releasePointerCapture(itemPointerDrag.pointerId);
  }
  itemPointerDrag = null;
  clearItemDragFeedback();
}

function getDropBoxFromPoint(event) {
  return document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".desk-box") || null;
}

function updateItemDragFeedback(event, targetBox) {
  if (!itemDrag) return;

  const point = toDesktopPoint(event);
  itemDrag.x = point.x;
  itemDrag.y = point.y;
  itemDrag.targetBoxId = targetBox?.dataset.boxId || null;
  clearDragOverBoxes();

  if (targetBox) {
    targetBox.classList.add("drag-over");
    targetBox.dataset.dragLabel = `放入 ${itemDrag.count} 项`;
  }

  renderItemDragFeedback();
}

function renderItemDragFeedback() {
  if (!itemDrag) return;

  const targetBox = state.boxes.find((box) => box.id === itemDrag.targetBoxId);
  let feedback = desktop.querySelector(".item-drag-feedback");
  if (!feedback) {
    feedback = document.createElement("div");
    feedback.className = "item-drag-feedback";
    desktop.append(feedback);
  }

  feedback.style.left = `${itemDrag.x + 14}px`;
  feedback.style.top = `${itemDrag.y + 14}px`;
  feedback.innerHTML = `
    <strong>${escapeHtml(itemDrag.title)}</strong>
    <span>${escapeHtml(targetBox ? `放入「${targetBox.title}」` : itemDrag.subtitle || "拖到目标盒子")}</span>
  `;
}

function clearItemDragFeedback() {
  itemDrag = null;
  clearDragOverBoxes();
  desktop.querySelector(".item-drag-feedback")?.remove();
}

function clearDragOverBoxes() {
  desktop.querySelectorAll(".desk-box.drag-over").forEach((box) => {
    box.classList.remove("drag-over");
    box.removeAttribute("data-drag-label");
  });
}

async function handleContextMenuAction(button) {
  if (!contextMenu || button.disabled) return;

  const action = button.dataset.menuAction;
  const menu = contextMenu;
  contextMenu = null;

  if (action === "toggle-item-selection" && menu.type === "item") {
    state = toggleSelection(state, menu.targetId);
    render();
    return;
  }

  if (action === "select-current-box" && menu.type === "item") {
    const item = state.items.find((entry) => entry.id === menu.targetId);
    if (item) state = selectVisibleItems(state, item.boxId);
    render();
    return;
  }

  if ((action === "open-desktop-item" || action === "reveal-desktop-item") && menu.type === "item") {
    await previewDesktopOpen(menu.moveIds?.length > 1 ? menu.moveIds : menu.targetId, action === "reveal-desktop-item" ? "reveal" : "open");
    return;
  }

  if (action === "open-desktop-folder-portal" && menu.type === "item") {
    const item = state.items.find((entry) => entry.id === menu.targetId);
    if (!item?.path || item.kind !== "folder") {
      flash("请选择真实桌面文件夹");
      render();
      return;
    }
    await refreshPortalFromServer(item.path);
    return;
  }

  if (action === "toggle-desktop-folder-favorite" && menu.type === "item") {
    const item = state.items.find((entry) => entry.id === menu.targetId);
    if (!item?.path || item.kind !== "folder") {
      flash("请选择真实桌面文件夹");
      render();
      return;
    }
    commit(togglePortalFavorite(state, item.path), true, { undoLabel: "切换门户常用目录" });
    return;
  }

  if (action === "show-desktop-properties" && menu.type === "item") {
    await showDesktopProperties(menu.moveIds?.length > 1 ? menu.moveIds : menu.targetId);
    return;
  }

  if (action === "copy-desktop-path" && menu.type === "item") {
    await copyDesktopPath(menu.moveIds?.length > 1 ? menu.moveIds : menu.targetId);
    return;
  }

  if (action === "copy-desktop-name" && menu.type === "item") {
    await copyDesktopName(menu.moveIds?.length > 1 ? menu.moveIds : menu.targetId);
    return;
  }

  if (action === "copy-desktop-list" && menu.type === "item") {
    await copyDesktopList(menu.moveIds?.length > 1 ? menu.moveIds : menu.targetId);
    return;
  }

  if (action === "preview-delete-desktop-item" && menu.type === "item") {
    await previewDesktopDelete(menu.moveIds?.length > 1 ? menu.moveIds : menu.targetId);
    return;
  }

  if (action === "rename-desktop-item" && menu.type === "item") {
    if (menu.moveIds?.length > 1) {
      openBatchRenamePreview(menu.moveIds);
    } else {
      openRenamePreview(menu.targetId);
    }
    return;
  }

  if (action === "move-to-box" && menu.type === "item") {
    commit(moveItemsToBox(state, menu.moveIds, button.dataset.menuBoxId), true, { undoLabel: "右键移动项目", undoHint: true });
    return;
  }

  if (menu.type === "portal-item") {
    const item = state.portalItems.find((entry) => entry.id === menu.targetId);
    if (!item) {
      render();
      return;
    }

    if (action === "enter-portal-folder") {
      await refreshPortalFromServer(item.path);
      return;
    }

    if (action === "open-portal-item") {
      await previewPortalOpen(item.path, "open", item.name);
      return;
    }

    if (action === "reveal-portal-item") {
      await previewPortalOpen(item.path, "reveal", item.name);
      return;
    }

    if (action === "refresh-portal-box") {
      await refreshPortalFromServer(state.portalPath);
      return;
    }
  }

  if (action === "clear-context-selection" && menu.type === "box") {
    state = clearSelection(state);
    render();
    return;
  }

  if (action === "refresh-current-box" && menu.type === "box") {
    flash("正在只读刷新当前盒子...");
    try {
      await refreshDesktopBoxFromServer(menu.targetId, {
        clearExecutionState: true,
        undoLabel: "右键刷新当前盒子"
      });
      flash("当前盒子已刷新");
    } catch (error) {
      flash(`刷新失败：${error instanceof Error ? error.message : "无法读取桌面"}`);
      render();
    }
    return;
  }

  if (action === "refresh-desktop-box" && menu.type === "box") {
    flash("正在只读刷新真实桌面...");
    try {
      await refreshDesktopFromServer({
        clearExecutionState: true,
        undoLabel: "右键刷新真实桌面"
      });
      flash("真实桌面已刷新");
    } catch (error) {
      flash(`刷新失败：${error instanceof Error ? error.message : "无法读取桌面"}`);
      render();
    }
    return;
  }

  if (action === "select-box-items" && menu.type === "box") {
    state = selectVisibleItems(state, menu.targetId);
    render();
    return;
  }

  if (action === "move-selected-here" && menu.type === "box") {
    commit(moveItemsToBox(state, state.selectedIds, menu.targetId), true, { undoLabel: "移动所选项目", undoHint: true });
    return;
  }

  if (action === "toggle-box-pin" && menu.type === "box") {
    commit(toggleBoxFlag(state, menu.targetId, "pinned"), true, { undoLabel: "固定或取消固定盒子" });
    return;
  }

  if (action === "toggle-box-view" && menu.type === "box") {
    commit(toggleBoxViewMode(state, menu.targetId), true, { undoLabel: "切换盒子视图" });
    return;
  }

  if (action === "toggle-box-density" && menu.type === "box") {
    commit(toggleBoxDensity(state, menu.targetId), true, { undoLabel: "切换盒子密度" });
    return;
  }

  if (action === "toggle-box-collapse" && menu.type === "box") {
    commit(toggleBoxFlag(state, menu.targetId, "collapsed"), true, { undoLabel: "折叠或展开盒子" });
    return;
  }

  if (action === "refresh-portal-box" && menu.type === "box") {
    await refreshPortalFromServer(state.portalPath);
    return;
  }

  render();
}

function render() {
  const counts = getCounts(state);
  const health = getDesktopHealth(state);
  const themeLabel = workspaceThemeLabel(state.theme);
  const boxAppearance = getWorkspaceBoxAppearance(state);
  const boxAppearanceLabel = workspaceBoxAppearanceLabel(boxAppearance);
  const gridSize = getWorkspaceGridSize(state);
  const gridLabel = workspaceGridLabel(gridSize);
  const displayProfile = getWorkspaceDisplayProfile(state);
  const displayBounds = getWorkspaceDisplayBounds(state);
  const displayLabel = workspaceDisplayLabel(displayProfile);
  const workspaceVisibility = getWorkspaceVisibility(state);
  const workspaceAutomation = getWorkspaceAutomationState(state);
  const workspaceVisibilityLabel = workspaceVisibilityModeLabel(workspaceVisibility);
  document.documentElement.dataset.theme = state.theme || "classic";
  document.documentElement.dataset.boxAppearance = boxAppearance;
  document.documentElement.dataset.workspaceVisibility = workspaceVisibility;
  document.documentElement.style.setProperty("--workspace-grid", `${gridSize}px`);
  searchInput.value = state.filter;
  themeBtn.title = `切换主题：当前${themeLabel}`;
  themeBtn.setAttribute("aria-label", themeBtn.title);
  boxAppearanceBtn.title = `盒子外观：当前${boxAppearanceLabel}`;
  boxAppearanceBtn.setAttribute("aria-label", boxAppearanceBtn.title);
  gridBtn.title = `网格间距：当前${gridLabel} ${gridSize}px`;
  gridBtn.setAttribute("aria-label", gridBtn.title);
  displayBtn.title = `显示布局：当前${displayLabel}`;
  displayBtn.setAttribute("aria-label", displayBtn.title);
  workspaceVisibilityBtn.title =
    workspaceVisibility === "normal" ? "快速隐藏桌面盒子" : `恢复桌面盒子：当前${workspaceVisibilityLabel}`;
  workspaceVisibilityBtn.setAttribute("aria-label", workspaceVisibilityBtn.title);
  workspaceVisibilityBtn.setAttribute("aria-pressed", workspaceVisibility === "normal" ? "false" : "true");
  workspaceVisibilityBtn.classList.toggle("is-active", workspaceVisibility !== "normal");
  automationPauseBtn.title = workspaceAutomation.paused ? "恢复自动整理" : "暂停自动整理";
  automationPauseBtn.setAttribute("aria-label", automationPauseBtn.title);
  automationPauseBtn.setAttribute("aria-pressed", workspaceAutomation.paused ? "true" : "false");
  automationPauseBtn.classList.toggle("is-active", workspaceAutomation.paused);
  organizeBtn.disabled = workspaceAutomation.paused;
  arrangeAllBtn.disabled = workspaceAutomation.paused;
  organizeBtn.title = workspaceAutomation.paused ? "自动整理已暂停" : "";
  arrangeAllBtn.title = workspaceAutomation.paused ? "自动整理已暂停" : "";
  document.querySelector(".display-migration-panel")?.remove();
  document.querySelector(".screen-profile-panel")?.remove();

  statStrip.innerHTML = [
    statMarkup("桌面项目", health.totalItems),
    statMarkup("待整理", health.inboxCount),
    statMarkup("已归类", `${health.arrangedRatio}%`),
    statMarkup("已固定盒子", health.pinnedBoxes),
    statMarkup("外观", boxAppearanceLabel),
    statMarkup("网格", `${gridSize}px`),
    statMarkup("布局", displayLabel),
    workspaceVisibility !== "normal" ? statMarkup("显示", workspaceVisibilityLabel) : "",
    workspaceAutomation.paused ? statMarkup("整理", "已暂停") : "",
    state.screenProfileAnalysis ? statMarkup("屏幕", state.screenProfileAnalysis.recommendedLabel || displayLabel) : "",
    statMarkup("已选", health.selectedCount),
    state.lastDesktopScan ? statMarkup("真实扫描", state.lastDesktopScan.returned) : ""
  ].join("");
  toast.insertAdjacentHTML("afterend", `${renderDisplayMigrationPanel()}${renderScreenProfilePanel()}`);
  bindScreenProfileActionButtons();

  desktop.dataset.displayProfile = displayProfile;
  desktop.dataset.visibility = workspaceVisibility;
  desktop.classList.toggle("is-hidden", workspaceVisibility === "hidden");
  desktop.classList.toggle("is-peeking", workspaceVisibility === "peek");
  desktop.style.minWidth = "";
  desktop.style.minHeight = "";
  const desktopGuides = workspaceVisibility === "hidden" ? "" : renderDisplayGuides(displayProfile, displayBounds);
  const desktopBoxes =
    workspaceVisibility === "hidden" ? "" : state.boxes.map((box) => renderBox(box, counts[box.id] || 0)).join("");
  desktop.innerHTML = `${desktopGuides}${desktopBoxes}${renderWorkspaceVisibilityOverlay(workspaceVisibility, health)}${renderContextMenu()}`;

  renderRules();
  renderSelection();
  renderWorkspaceSnapshots();
  renderSnapshotMappingRules();
  renderSnapshotImportPreview();
  renderArrangePlan();
  renderAuditTrail();
  renderUndoControl();
}

function renderBox(box, count) {
  const items = getItemsForBox(state, box.id);
  const selectedText = state.selectedIds.length ? `移动 ${state.selectedIds.length} 项到这里` : "拖入项目";
  const collapsed = box.collapsed ? " is-collapsed" : "";
  const viewMode = box.viewMode === "columns" ? "columns" : "list";
  const viewLabel = viewMode === "columns" ? "切换为单列列表" : "切换为多列列表";
  const density = box.density === "compact" ? "compact" : "comfortable";
  const densityLabel = density === "compact" ? "切换为舒适密度" : "切换为紧凑密度";

  return `
    <section
      class="desk-box${collapsed}"
      data-box-id="${box.id}"
      data-tone="${box.tone}"
      data-view-mode="${viewMode}"
      data-density="${density}"
      style="left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px"
      tabindex="0"
      aria-label="${escapeHtml(box.title)}"
    >
      <header class="box-titlebar">
        <div class="box-title">
          <h3>${escapeHtml(box.title)}</h3>
          <p>${count} 项 · ${selectedText}</p>
        </div>
        <div class="box-actions">
          <button class="box-action" type="button" data-action="select-box" title="选择本盒子项目" aria-label="选择本盒子项目">
            ${icon("check-square")}
          </button>
          ${
            box.portal
              ? ""
              : `<button class="box-action" type="button" data-action="toggle-view" title="${viewLabel}" aria-label="${viewLabel}">
                  ${icon(viewMode === "columns" ? "list" : "columns")}
                </button>
                <button class="box-action" type="button" data-action="toggle-density" title="${densityLabel}" aria-label="${densityLabel}">
                  ${icon("density")}
                </button>`
          }
          <button class="box-action" type="button" data-action="pin" title="${box.pinned ? "取消固定" : "固定盒子"}" aria-label="${box.pinned ? "取消固定" : "固定盒子"}">
            ${icon(box.pinned ? "pin-filled" : "pin")}
          </button>
          <button class="box-action" type="button" data-action="collapse" title="${box.collapsed ? "展开" : "折叠"}" aria-label="${box.collapsed ? "展开" : "折叠"}">
            ${icon(box.collapsed ? "chevron-down" : "chevron-up")}
          </button>
        </div>
      </header>
      <div class="box-body">
        ${box.portal ? renderPortal(items) : renderItems(items)}
      </div>
      <span class="resize-handle" aria-hidden="true"></span>
    </section>
  `;
}

function renderWorkspaceVisibilityOverlay(visibility, health) {
  if (visibility === "normal") return "";
  const hidden = visibility === "hidden";
  const title = hidden ? "桌面盒子已隐藏" : "临时窥视中";
  const detail = hidden
    ? "桌面内容已收起，适合演示、共享屏幕或快速清空视野。"
    : "盒子以低干扰状态显示，按 Escape 或点击恢复退出窥视。";
  const primaryAction = hidden ? "peek-workspace" : "hide-workspace";
  const primaryLabel = hidden ? "临时窥视" : "重新隐藏";

  return `
    <div class="workspace-visibility-overlay is-${escapeHtml(visibility)}" role="status" aria-live="polite">
      <div>
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(`${health.totalItems || 0} 项 · ${health.pinnedBoxes || 0} 个固定盒子 · ${health.arrangedRatio || 0}% 已归类`)}</span>
        <p>${escapeHtml(detail)}</p>
      </div>
      <div class="workspace-visibility-actions">
        <button class="chip-button" type="button" data-action="${primaryAction}">${escapeHtml(primaryLabel)}</button>
        <button class="chip-button" type="button" data-action="show-workspace">恢复桌面</button>
      </div>
    </div>
  `;
}

function renderDisplayGuides(displayProfile, bounds) {
  const boundary = `<span class="display-boundary" style="left:${bounds.width - 1}px;top:${bounds.height - 1}px" aria-hidden="true"></span>`;
  if (displayProfile === "dual-horizontal") {
    return `${boundary}<span class="display-divider is-vertical" style="left:${bounds.width / 2}px;height:${bounds.height}px" aria-hidden="true"></span>`;
  }

  if (displayProfile === "dual-vertical") {
    return `${boundary}<span class="display-divider is-horizontal" style="top:${bounds.height / 2}px;width:${bounds.width}px" aria-hidden="true"></span>`;
  }

  return boundary;
}

function renderDisplayMigrationPanel() {
  const migration = state.lastDisplayMigration;
  if (!migration || migration.mode !== "workspace-display-migration") return "";

  const migratedBoxes = migration.migratedBoxes || [];
  const boxText = migratedBoxes.length
    ? `迁移：${migratedBoxes
        .slice(0, 3)
        .map((box) => box.title)
        .join("、")}${migratedBoxes.length > 3 ? ` 等 ${migratedBoxes.length} 个` : ""}`
    : "盒子位置保持不变";
  const canvasText = `${migration.currentBounds?.width || 0}x${migration.currentBounds?.height || 0} -> ${
    migration.targetBounds?.width || 0
  }x${migration.targetBounds?.height || 0}`;

  return `
    <div class="display-migration-panel is-${escapeHtml(migration.severity || "info")}" role="status" aria-live="polite">
      <strong>${escapeHtml(migration.message || "显示布局已切换")}</strong>
      <span>${escapeHtml(`${migration.currentLabel || ""} -> ${migration.targetLabel || ""} · ${canvasText}`)}</span>
      <span>${escapeHtml(boxText)}</span>
      <small>${escapeHtml(migration.nextStep || "")}</small>
    </div>
  `;
}

function bindScreenProfileActionButtons() {
  document.querySelectorAll("[data-screen-profile-action]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await handleScreenProfileAction(event.currentTarget.dataset.screenProfileAction);
    });
  });
}

function renderScreenProfilePanel() {
  const analysis = state.screenProfileAnalysis;
  if (!analysis || analysis.mode !== "workspace-screen-profile") return "";

  const sourceLabel = analysis.source === "window-management" ? "系统屏幕" : "浏览器屏幕";
  const permissionLabel = getScreenPermissionLabel(analysis);
  const availableText = `${analysis.availableBounds?.width || 0}x${analysis.availableBounds?.height || 0}`;
  const expectedText = `${analysis.expectedBounds?.width || 0}x${analysis.expectedBounds?.height || 0}`;
  const viewportText = `${analysis.viewport?.width || 0}x${analysis.viewport?.height || 0}`;
  const nativeAction = analysis.nativeSupport && analysis.source !== "window-management";
  const diagnostics = (analysis.diagnostics || []).slice(0, 3);

  return `
    <div class="screen-profile-panel is-${escapeHtml(analysis.severity || "info")}" role="status" aria-live="polite">
      <strong>${escapeHtml(analysis.message || "屏幕画像已更新")}</strong>
      <span>${escapeHtml(`${sourceLabel} · ${permissionLabel} · ${analysis.displayCount || 1} 屏 · ${availableText} · 视口 ${viewportText}`)}</span>
      <span>${escapeHtml(`当前画布：${analysis.displayLabel || ""} ${expectedText} · 建议：${analysis.recommendedLabel || ""}`)}</span>
      <small>${escapeHtml(analysis.nextStep || "")}</small>
      ${
        diagnostics.length
          ? `<ul class="screen-profile-diagnostics">${diagnostics.map((entry) => renderScreenProfileDiagnostic(entry)).join("")}</ul>`
          : ""
      }
      <div class="screen-profile-actions">
        <button class="chip-button screen-profile-action" type="button" data-screen-profile-action="export-diagnostics">导出诊断</button>
        ${
          nativeAction
            ? `<button class="chip-button screen-profile-action" type="button" data-screen-profile-action="capture-native">${analysis.canRequestNativeProfile ? "检测系统多屏" : "重新检测"}</button>`
            : ""
        }
      </div>
      ${renderScreenProfileDiagnosticExportPanel(analysis)}
    </div>
  `;
}

function renderScreenProfileDiagnostic(entry) {
  return `
    <li class="is-${escapeHtml(entry.severity || "info")}">
      <strong>${escapeHtml(entry.label || entry.code || "屏幕诊断")}</strong>
      <span>${escapeHtml(entry.detail || entry.nextStep || "")}</span>
    </li>
  `;
}

function renderScreenProfileDiagnosticExportPanel(analysis) {
  const result = state.lastScreenProfileDiagnosticExport;
  if (!result) return "";
  if (result.fingerprint && result.fingerprint !== analysis.fingerprint) return "";
  if (result.displayProfile && result.displayProfile !== analysis.displayProfile) return "";

  return `
    <div class="screen-profile-export${result.copied ? "" : " is-fallback"}">
      <div>
        <strong>屏幕画像诊断 JSON</strong>
        <span>${escapeHtml(result.copied ? "已复制到剪贴板" : result.error || "可手动复制")}</span>
      </div>
      <textarea readonly rows="4">${escapeHtml(result.payload || "")}</textarea>
    </div>
  `;
}

function getScreenPermissionLabel(analysis) {
  if (analysis.source === "window-management") return "系统权限已启用";
  if (!analysis.nativeSupport) return "不支持系统多屏";
  const labels = {
    granted: "系统权限已启用",
    prompt: "可授权系统多屏",
    denied: "权限未开启",
    unsupported: "不支持系统多屏",
    error: "系统画像失败",
    unknown: "权限状态未知"
  };
  return labels[analysis.permissionStatus] || labels.unknown;
}

function renderPortal(items) {
  const scan = state.lastPortalScan;
  const scanSummary = scan
    ? `${scan.returned} / ${scan.total} 项${scan.truncated ? " · 已截断" : ""}`
    : `${state.portalItems.length} 项`;
  const parentPath = scan?.parentPath && scan.parentPath !== state.portalPath ? scan.parentPath : "";
  const breadcrumbs = buildPortalBreadcrumbs(state.portalPath);
  const quickAccess = getPortalQuickAccess(state);
  const favoriteActive = isPortalFavorite(state);
  const favoriteLabel = favoriteActive ? "取消常用目录" : "收藏常用目录";
  const portalSort = getPortalSort(state);

  return `
    <form class="portal-strip" data-portal-form>
      ${icon("folder")}
      <label>
        <span class="sr-only">文件夹门户路径</span>
        <input name="portalPath" type="text" value="${escapeHtml(state.portalPath)}" autocomplete="off" spellcheck="false" />
      </label>
      <button class="portal-favorite-toggle${favoriteActive ? " is-active" : ""}" type="button" data-action="toggle-portal-favorite" title="${favoriteLabel}" aria-label="${favoriteLabel}">
        ${icon("star")}
      </button>
      ${renderPortalSortControls(portalSort)}
      <button class="portal-nav" type="button" data-portal-path="${escapeHtml(parentPath)}" ${parentPath ? "" : "disabled"}>上级</button>
      <button class="portal-refresh" type="submit">刷新</button>
    </form>
    ${renderPortalBreadcrumbs(breadcrumbs)}
    ${renderPortalQuickAccess(quickAccess)}
    ${renderPortalBulkActions()}
    ${renderPortalPathCopyPanel()}
    ${renderPortalOpenPanel({ excludeSource: "arrange-preflight" })}
    ${renderPortalOpenObservationPanel({ excludeSource: "arrange-preflight" })}
    ${renderPortalOpenReconcilePanel({ excludeSource: "arrange-preflight" })}
    ${renderPortalOpenDiagnosticPanel({ excludeSource: "arrange-preflight" })}
    ${renderPortalOpenHistoryPanel({ excludeSource: "arrange-preflight" })}
    <p class="portal-summary">${escapeHtml(scanSummary)}</p>
    ${renderItems(items)}
    <div class="item-list portal-list">
      ${state.portalItems.length ? state.portalItems.map((item) => renderPortalItem(item)).join("") : `<div class="empty-box">输入文件夹路径后刷新</div>`}
    </div>
  `;
}

function renderPortalSortControls(sort) {
  const keyOptions = Object.entries(PORTAL_SORT_KEY_LABELS)
    .map(
      ([key, label]) =>
        `<option value="${escapeHtml(key)}" ${sort.key === key ? "selected" : ""}>${escapeHtml(label)}</option>`
    )
    .join("");
  const directionOptions = Object.entries(PORTAL_SORT_DIRECTION_LABELS)
    .map(
      ([direction, label]) =>
        `<option value="${escapeHtml(direction)}" ${sort.direction === direction ? "selected" : ""}>${escapeHtml(label)}</option>`
    )
    .join("");

  return `
    <span class="portal-sort-controls">
      <select name="portalSortKey" data-portal-sort-control aria-label="文件夹门户排序字段" title="文件夹门户排序字段">
        ${keyOptions}
      </select>
      <select name="portalSortDirection" data-portal-sort-control aria-label="文件夹门户排序方向" title="文件夹门户排序方向" ${sort.key === "natural" ? "disabled" : ""}>
        ${directionOptions}
      </select>
    </span>
  `;
}

function renderPortalOpenPanel(options = {}) {
  const preview = state.lastPortalOpenPreview;
  const result = state.lastPortalOpenResult;
  if (!preview && !result) return "";
  const source = result?.source || preview?.source || "";
  if (options.source && source !== options.source) return "";
  if (options.excludeSource && source === options.excludeSource) return "";

  if (result) {
    const resultActions = result.actions || [];
    const resultFailures = result.failures || [];
    const resultBatchVerb = getPortalOpenBatchVerb(resultActions);
    const resultTitle = result.batch ? `批量${resultBatchVerb} ${result.summary?.opened || resultActions.length || 0} 项` : result.action?.name || "门户项目";
    if (result.mode === "error" || result.summary?.failed > 0) {
      const action = result.action || {};
      return `
        <div class="portal-open-panel is-error">
          <strong>${escapeHtml(result.batch ? `批量${resultBatchVerb}失败 ${result.summary?.failed || resultActions.length || 1} 项` : action.name || action.path || "门户项目")}</strong>
          <span>${escapeHtml(result.message || "门户打开失败")}</span>
          ${renderPortalOpenSupplement(result, { code: result.error })}
          ${renderPortalOpenActionList(result.batch ? resultFailures.map((failure) => ({ ...failure.action, message: failure.error || "启动失败", status: "failed" })) : resultActions)}
          ${renderPortalOpenFailureGroups(result)}
          ${resultFailures.length ? `<button class="portal-open-retry" type="button" data-action="retry-portal-open-failures">重试全部失败项</button>` : ""}
          ${result.batch || result.action?.path ? `<button id="reconcilePortalOpenBtn" class="portal-open-reconcile" type="button" data-action="reconcile-portal-open">核对定位路径</button>` : ""}
          ${result.batch || result.action?.path ? `<button id="diagnosePortalOpenBtn" class="portal-open-diagnose" type="button" data-action="diagnose-portal-open">诊断系统打开</button>` : ""}
        </div>
      `;
    }

    return `
      <div class="portal-open-panel is-success">
        <strong>${escapeHtml(resultTitle)}</strong>
        <span>${escapeHtml(result.message || `已交给系统${PORTAL_OPEN_MODE_LABELS[result.action?.mode] || "打开"}`)}</span>
        ${renderPortalOpenSupplement(result)}
        ${renderPortalOpenActionList(resultActions)}
        ${result.batch || result.action?.path ? `<button id="reconcilePortalOpenBtn" class="portal-open-reconcile" type="button" data-action="reconcile-portal-open">核对定位路径</button>` : ""}
        ${result.batch || result.action?.path ? `<button id="diagnosePortalOpenBtn" class="portal-open-diagnose" type="button" data-action="diagnose-portal-open">诊断系统打开</button>` : ""}
      </div>
    `;
  }

  const action = preview.action || {};
  const actions = preview.actions || [];
  const isBatch = Boolean(preview.batch || actions.length);
  const previewBatchVerb = getPortalOpenBatchVerb(actions);
  if (preview.summary.blocked > 0) {
    return `
      <div class="portal-open-panel is-blocked">
        <strong>${escapeHtml(isBatch ? `批量${previewBatchVerb}预检 ${preview.summary.total || actions.length} 项` : action.name || action.path || "门户项目")}</strong>
        <span>${escapeHtml(isBatch ? preview.message || "批量预检阻断" : action.message || action.reason || "预检阻断")}</span>
        ${renderPortalOpenSupplement(isBatch ? preview : action, { code: isBatch ? "PORTAL_OPEN_BATCH_BLOCKED" : action.reason })}
        ${renderPortalOpenActionList(actions)}
      </div>
    `;
  }

  return `
    <div class="portal-open-panel">
      <div>
        <strong>${escapeHtml(isBatch ? `批量${previewBatchVerb} ${preview.summary.executable || actions.length} 项` : action.name)}</strong>
        <span>${escapeHtml(isBatch ? `${previewBatchVerb} · batch` : `${PORTAL_OPEN_MODE_LABELS[action.mode] || "打开"} · ${action.kind || ""}`)}</span>
      </div>
      ${isBatch ? renderPortalOpenActionList(actions) : `<p title="${escapeHtml(action.path)}">${escapeHtml(action.path)}</p>`}
      ${renderPortalOpenSupplement(isBatch ? preview : action, { hideNextStep: true })}
      <label>
        <span>输入 ${PORTAL_OPEN_CONFIRMATION} 交给系统打开</span>
        <input id="portalOpenConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
      </label>
      <button id="portalOpenExecuteBtn" class="portal-open-execute" type="button" disabled>${isBatch ? getPortalOpenBatchConfirmLabel(actions) : "确认打开"}</button>
    </div>
  `;
}

function renderPortalOpenReconcilePanel(options = {}) {
  const result = state.lastPortalOpenReconcileResult;
  if (!result) return "";
  const source = result.source || "";
  if (options.source && source !== options.source) return "";
  if (options.excludeSource && source === options.excludeSource) return "";

  const abnormal = Number(result.summary?.missing || 0) + Number(result.summary?.blocked || 0);
  return `
    <div class="portal-open-reconcile-panel${abnormal ? " is-warning" : ""}">
      <div class="portal-open-reconcile-head">
        <strong>${escapeHtml(result.message || "门户定位核对")}</strong>
        <time>${escapeHtml(formatTime(result.reconciledAt))}</time>
      </div>
      <div class="reconcile-summary">
        <span><strong>${Number(result.summary?.verified) || 0}</strong>已确认</span>
        <span><strong>${Number(result.summary?.missing) || 0}</strong>缺失</span>
        <span><strong>${Number(result.summary?.blocked) || 0}</strong>阻断</span>
      </div>
      ${renderPortalOpenActionList(
        (result.checks || []).map((check) => ({
          ...check,
          status: check.checkStatus === "verified" ? "ok" : check.checkStatus,
          message: check.checkStatus === "verified" ? "路径正常" : check.message || check.reason
        }))
      )}
      ${renderPortalOpenSupplement(result)}
    </div>
  `;
}

function renderPortalOpenObservationPanel(options = {}) {
  const result = state.lastPortalOpenObservationResult;
  if (!result) return "";
  const source = result.source || "";
  if (options.source && source !== options.source) return "";
  if (options.excludeSource && source === options.excludeSource) return "";

  const status = result.status || "pending";
  const statusLabel = PORTAL_OPEN_OBSERVATION_LABELS[status] || status;
  const responseText = result.responseMs == null ? "等待确认" : `响应耗时 ${formatDurationMs(result.responseMs)}`;
  const needsDiagnosis = ["no-response", "not-detected", "unsupported", "partial-detected"].includes(status);
  const negativeLabel = ["auto-detected", "partial-detected"].includes(status) ? "误报，未响应" : "未响应";
  return `
    <div class="portal-open-observation-panel is-${escapeHtml(status)}">
      <div class="portal-open-reconcile-head">
        <strong>窗口响应观测 · ${escapeHtml(statusLabel)}</strong>
        <time>${escapeHtml(result.observedAt ? formatTime(result.observedAt) : formatTime(result.executedAt))}</time>
      </div>
      <div class="reconcile-summary">
        <span><strong>${Number(result.count) || 0}</strong>已发送</span>
        <span><strong>${escapeHtml(statusLabel)}</strong>状态</span>
        <span><strong>${escapeHtml(responseText)}</strong>反馈</span>
      </div>
      ${renderPortalOpenObservationStats(result)}
      ${renderPortalOpenObservationCorrectionStats(options)}
      ${renderPortalOpenObservationTrend(options)}
      ${renderPortalOpenObservationAlerts(options)}
      ${renderPortalOpenObservationCommandStats(options)}
      ${renderPortalOpenObservationExportPanel(options)}
      <p class="portal-open-observation-detail">${escapeHtml(result.detail || result.message || "")}</p>
      ${renderPortalOpenObservationCommands(result.commands || [])}
      ${renderPortalOpenObservationSamples(result.samples || [])}
      <div class="portal-open-observation-actions">
        <button type="button" data-action="mark-portal-open-observation" data-portal-open-observation="observed">已看到窗口</button>
        <button type="button" data-action="mark-portal-open-observation" data-portal-open-observation="no-response">${negativeLabel}</button>
        ${
          needsDiagnosis
            ? `<button type="button" data-action="diagnose-portal-open">诊断系统打开</button>`
            : ""
        }
      </div>
    </div>
  `;
}

function renderPortalOpenObservationStats(result = {}) {
  const summary = result.summary || {};
  const total = Number(summary.total) || 0;
  if (!total) return "";

  const detected = Number(summary.detected) || 0;
  const notDetected = Number(summary.notDetected) || 0;
  const unsupported = Number(summary.unsupported) || 0;
  const falsePositiveRisk = Number(summary.falsePositiveRisk) || 0;
  const detectedRatio = Number.isFinite(Number(summary.detectedRatio)) ? Number(summary.detectedRatio) : detected / total;
  const minDetectedRatio = Number(summary.threshold?.minDetectedRatio ?? result.strategy?.minDetectedRatio);
  const thresholdText = Number.isFinite(minDetectedRatio) ? `${Math.round(minDetectedRatio * 100)}%` : "-";

  return `
    <div class="portal-open-observation-stats">
      <span><strong>${detected}/${total}</strong>自动命中</span>
      <span><strong>${Math.round(detectedRatio * 100)}%</strong>命中率</span>
      <span><strong>${notDetected}</strong>未确认</span>
      <span><strong>${unsupported}</strong>不支持</span>
      <span><strong>${falsePositiveRisk}</strong>误报风险</span>
      <span><strong>${escapeHtml(thresholdText)}</strong>阈值</span>
    </div>
  `;
}

function renderPortalOpenObservationCorrectionStats(options = {}) {
  const history = getPortalOpenObservationHistoryEntries(options);
  const stats = history.length ? getPortalOpenObservationStatsForEntries(history) : state.portalOpenObservationStats || {};
  const observed = Math.max(0, Math.trunc(Number(stats.observed) || 0));
  const noResponse = Math.max(0, Math.trunc(Number(stats.noResponse) || 0));
  const falsePositiveCorrections = Math.max(0, Math.trunc(Number(stats.falsePositiveCorrections) || 0));
  if (!observed && !noResponse && !falsePositiveCorrections) return "";

  return `
    <div class="portal-open-observation-corrections">
      人工确认 ${observed} · 未响应 ${noResponse} · 误报修正 ${falsePositiveCorrections}
    </div>
  `;
}

function renderPortalOpenObservationTrend(options = {}) {
  const history = getPortalOpenObservationHistoryEntries(options);
  const trend = getPortalOpenObservationTrend(history);
  if (!trend.total) return "";

  const successRate = trend.successRate == null ? "-" : `${Math.round(trend.successRate * 100)}%`;
  const averageDetectedRatio =
    trend.averageDetectedRatio == null ? "-" : `${Math.round(trend.averageDetectedRatio * 100)}%`;
  return `
    <div class="portal-open-observation-trend">
      <span><strong>${trend.total}</strong>近次样本</span>
      <span><strong>${escapeHtml(successRate)}</strong>响应率</span>
      <span><strong>${escapeHtml(averageDetectedRatio)}</strong>平均命中</span>
      <span><strong>${trend.consecutiveAnomalies}</strong>连续异常</span>
    </div>
    <div class="portal-open-observation-timeline">
      ${trend.recent
        .map((entry) => {
          const label = PORTAL_OPEN_OBSERVATION_LABELS[entry.status] || entry.status;
          const ratio = entry.detectedRatio == null ? "" : ` · ${Math.round(entry.detectedRatio * 100)}%`;
          const correction = entry.correctionType === "false-positive" ? " · 误报修正" : "";
          return `<span class="is-${escapeHtml(entry.status)}"><strong>${escapeHtml(label)}</strong>${escapeHtml(ratio)}${escapeHtml(correction)}</span>`;
        })
        .join("")}
    </div>
  `;
}

function renderPortalOpenObservationAlerts(options = {}) {
  const history = getPortalOpenObservationHistoryEntries(options);
  const alerts = getPortalOpenObservationAlerts(history, getPortalOpenObservationStatsForEntries(history));
  if (!alerts.length) return "";

  return `
    <div class="portal-open-observation-alerts">
      ${alerts
        .map(
          (alert) => `
            <div class="is-${escapeHtml(alert.severity || "info")}">
              <strong>${escapeHtml(alert.title || "观测提醒")}</strong>
              <span>${escapeHtml(alert.message || "")}</span>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderPortalOpenObservationCommandStats(options = {}) {
  const history = getPortalOpenObservationHistoryEntries(options);
  const commands = getPortalOpenObservationCommandStats(history);
  if (!commands.length) return "";
  const scopeAttrs = renderPortalOpenObservationScopeAttrs(options);
  const needsDiagnosis = commands.some((entry) => entry.diagnosticRecommended);
  const canDiagnose = Boolean(state.lastPortalOpenResult);

  return `
    <div class="portal-open-observation-command-panel">
      <div class="portal-open-observation-command-head">
        <strong>命令聚合</strong>
        <div>
          <span>${commands.length} 类 · ${history.length} 次</span>
          ${needsDiagnosis && canDiagnose ? `<button type="button" data-action="diagnose-portal-open">诊断系统打开</button>` : ""}
          <button type="button" data-action="export-portal-open-observation"${scopeAttrs}>导出</button>
          <button type="button" data-action="clear-portal-open-observation"${scopeAttrs}>重置</button>
        </div>
      </div>
      <div class="portal-open-observation-command-list">
        ${commands
          .slice(0, 4)
          .map((entry) => {
            const responseRate = entry.responseRate == null ? "-" : `${Math.round(entry.responseRate * 100)}%`;
            const averageDetectedRatio =
              entry.averageDetectedRatio == null ? "-" : `${Math.round(entry.averageDetectedRatio * 100)}%`;
            const suggestedThreshold =
              entry.suggestedMinDetectedRatio == null ? "-" : `${Math.round(entry.suggestedMinDetectedRatio * 100)}%`;
            const statusLabel = PORTAL_OPEN_OBSERVATION_LABELS[entry.latestStatus] || entry.latestStatus || "记录";
            return `
              <div class="${entry.diagnosticRecommended || entry.hasAnomaly ? "is-warning" : ""}">
                <strong title="${escapeHtml(entry.command)}">${escapeHtml(entry.command)}</strong>
                <span>${entry.total} 次 · 响应 ${escapeHtml(responseRate)} · 命中 ${escapeHtml(averageDetectedRatio)}</span>
                <span>${escapeHtml(statusLabel)} · 未响应 ${entry.noResponse} · 误报修正 ${entry.falsePositiveCorrections}</span>
                <span>建议阈值 ${escapeHtml(suggestedThreshold)} · ${escapeHtml(entry.thresholdAdvice || "")}</span>
                ${entry.diagnosticReason ? `<span>${escapeHtml(entry.diagnosticReason)}</span>` : ""}
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderPortalOpenObservationScopeAttrs(options = {}) {
  return `${options.source ? ` data-portal-open-observation-source="${escapeHtml(options.source)}"` : ""}${
    options.excludeSource ? ` data-portal-open-observation-exclude-source="${escapeHtml(options.excludeSource)}"` : ""
  }`;
}

function renderPortalOpenObservationExportPanel(options = {}) {
  const result = state.lastPortalOpenObservationExport;
  if (!result) return "";
  if (options.source && result.source !== options.source) return "";
  if (options.excludeSource && result.excludeSource !== options.excludeSource) return "";

  return `
    <div class="portal-open-observation-export">
      <div>
        <strong>观测导出 JSON · ${Number(result.count) || 0} 条</strong>
        <span>${escapeHtml(result.copied ? "已复制到剪贴板" : result.error || "可手动复制")}</span>
      </div>
      <textarea readonly>${escapeHtml(result.payload || "")}</textarea>
    </div>
  `;
}

function renderPortalOpenObservationCommands(commands = []) {
  if (!commands.length) return "";
  return `
    <div class="portal-command-list">
      ${commands
        .map((command) => {
          const args = command.args?.length ? ` ${command.args.join(" ")}` : "";
          return `<span>${escapeHtml(`${command.command}${args}`)}</span>`;
        })
        .join("")}
    </div>
  `;
}

function renderPortalOpenObservationSamples(samples = []) {
  if (!samples.length) return "";
  return `
    <div class="portal-open-action-list">
      ${samples.map((sample) => `<span>${escapeHtml(sample)}</span>`).join("")}
    </div>
  `;
}

function renderPortalOpenDiagnosticPanel(options = {}) {
  const result = state.lastPortalOpenDiagnosticResult;
  if (!result) return "";
  const source = result.source || "";
  if (options.source && source !== options.source) return "";
  if (options.excludeSource && source === options.excludeSource) return "";

  const abnormal = Number(result.summary?.pathIssues || 0) + Number(result.summary?.launcherWarnings || 0);
  return `
    <div class="portal-open-diagnostic-panel${abnormal ? " is-warning" : ""}">
      <div class="portal-open-reconcile-head">
        <strong>${escapeHtml(result.message || "系统打开诊断")}</strong>
        <time>${escapeHtml(formatTime(result.diagnosedAt))}</time>
      </div>
      <div class="reconcile-summary">
        <span><strong>${Number(result.summary?.ready) || 0}</strong>可处理</span>
        <span><strong>${Number(result.summary?.pathIssues) || 0}</strong>路径问题</span>
        <span><strong>${Number(result.summary?.launcherWarnings) || 0}</strong>命令警告</span>
      </div>
      ${renderPortalOpenActionList(
        (result.checks || []).map((check) => ({
          ...check,
          status: check.diagnosticStatus === "ready" ? "ok" : "blocked",
          message: check.message || check.diagnosticStatus || check.reason
        }))
      )}
      ${renderPortalCommandList(result.commands || [])}
      ${renderPortalOpenSupplement(result)}
    </div>
  `;
}

function renderPortalCommandList(commands = []) {
  if (!commands.length) return "";
  return `
    <div class="portal-command-list">
      ${commands
        .map((command) => {
          const status = command.available ? "已找到" : "未找到";
          const detail = command.available ? command.path : command.reason || "COMMAND_NOT_FOUND";
          return `<span class="${command.available ? "" : "is-blocked"}">${escapeHtml(command.command)} · ${escapeHtml(status)} · ${escapeHtml(detail)}</span>`;
        })
        .join("")}
    </div>
  `;
}

function renderPortalOpenSupplement(source = {}, options = {}) {
  const detail = source.detail || "";
  const nextStep = options.hideNextStep ? "" : source.nextStep || "";
  const code = options.code || "";
  return `
    ${detail ? `<p class="portal-open-detail">${escapeHtml(detail)}</p>` : ""}
    ${nextStep ? `<p class="portal-open-next">${escapeHtml(nextStep)}</p>` : ""}
    ${code ? `<span class="portal-open-code">${escapeHtml(code)}</span>` : ""}
  `;
}

function renderPortalOpenActionList(actions = []) {
  if (!actions.length) return "";
  const visibleActions = actions.slice(0, 5);
  const overflow = actions.length - visibleActions.length;

  return `
    <div class="portal-open-action-list">
      ${visibleActions
        .map((action) => {
          const blocked = action.status && action.status !== "ok";
          const label = action.name || action.path || "门户项目";
          const note = blocked ? action.message || action.reason || "阻断" : PORTAL_OPEN_MODE_LABELS[action.mode] || "打开";
          return `<span class="${blocked ? "is-blocked" : ""}" title="${escapeHtml(action.path || label)}">${escapeHtml(label)} · ${escapeHtml(note)}</span>`;
        })
        .join("")}
      ${overflow > 0 ? `<span>另有 ${overflow} 项</span>` : ""}
    </div>
  `;
}

function renderPortalOpenFailureGroups(result = {}) {
  const groups = getPortalOpenFailureGroups(result);
  if (!groups.length) return "";

  return `
    <div class="portal-open-failure-groups">
      <div class="portal-open-failure-head">
        <strong>失败分组</strong>
        <span>${groups.length} 类 · ${groups.reduce((total, group) => total + group.count, 0)} 项</span>
      </div>
      ${groups
        .map((group) => {
          const samples = group.samples.length ? ` · ${group.samples.join("、")}` : "";
          return `
            <div class="portal-open-failure-group">
              <div>
                <strong>${escapeHtml(group.label)}</strong>
                <span title="${escapeHtml(samples)}">${escapeHtml(`${group.count} 项${samples}`)}</span>
              </div>
              <button class="portal-open-retry" type="button" data-action="retry-portal-open-failures" data-portal-open-failure-key="${escapeHtml(group.key)}">重试本组</button>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderPortalOpenHistoryPanel(options = {}) {
  const entries = getPortalOpenHistoryEntries(options);
  if (!entries.length) return "";
  const scopeAttrs = renderPortalOpenHistoryScopeAttrs(options);

  return `
    <div class="portal-open-history-panel">
      <div class="portal-open-reconcile-head">
        <strong>定位记录</strong>
        <div class="portal-open-history-actions">
          <time>最近 ${entries.length} 条</time>
          <button type="button" data-action="export-portal-open-history"${scopeAttrs}>导出</button>
          <button type="button" data-action="clear-portal-open-history"${scopeAttrs}>清理</button>
        </div>
      </div>
      <div class="portal-open-history-list">
        ${entries.slice(0, 5).map((entry) => renderPortalOpenHistoryEntry(entry)).join("")}
      </div>
      ${renderPortalOpenHistoryExportPanel(options)}
    </div>
  `;
}

function renderPortalOpenHistoryScopeAttrs(options = {}) {
  return `${options.source ? ` data-portal-open-history-source="${escapeHtml(options.source)}"` : ""}${
    options.excludeSource ? ` data-portal-open-history-exclude-source="${escapeHtml(options.excludeSource)}"` : ""
  }`;
}

function renderPortalOpenHistoryEntry(entry = {}) {
  const kindLabel = PORTAL_OPEN_HISTORY_KIND_LABELS[entry.kind] || "记录";
  const statusLabel = entry.status === "failed" ? "失败" : entry.status === "blocked" ? "阻断" : "正常";
  const summary = entry.summary || {};
  const summaryText = [
    summary.total ? `${summary.total} 项` : "",
    summary.opened ? `打开 ${summary.opened}` : "",
    summary.failed ? `失败 ${summary.failed}` : "",
    summary.executable ? `可执行 ${summary.executable}` : "",
    summary.blocked ? `阻断 ${summary.blocked}` : ""
  ]
    .filter(Boolean)
    .join(" · ");
  const samples = entry.samples?.length ? entry.samples.join("、") : "";

  return `
    <div class="portal-open-history-item is-${escapeHtml(entry.status || "ok")}">
      <div class="portal-open-history-main">
        <strong>${escapeHtml(entry.title || kindLabel)}</strong>
        <span>${escapeHtml(`${kindLabel} · ${statusLabel}${summaryText ? ` · ${summaryText}` : ""}`)}</span>
        ${samples ? `<p title="${escapeHtml(samples)}">${escapeHtml(samples)}</p>` : ""}
      </div>
      <time>${escapeHtml(formatTime(entry.at))}</time>
      ${
        entry.failureGroups?.length
          ? `<div class="portal-open-history-failures">${entry.failureGroups
              .map((group) => `<span>${escapeHtml(`${group.label} · ${group.count} 项`)}</span>`)
              .join("")}</div>`
          : ""
      }
    </div>
  `;
}

function renderPortalOpenHistoryExportPanel(options = {}) {
  const result = state.lastPortalOpenHistoryExport;
  if (!result) return "";
  if ((options.source || "") !== (result.source || "")) return "";
  if ((options.excludeSource || "") !== (result.excludeSource || "")) return "";

  const status = result.copied ? "已复制到剪贴板" : result.error || "可手动复制";
  return `
    <div class="portal-open-history-export">
      <div>
        <strong>导出 JSON · ${Number(result.count) || 0} 条</strong>
        <span>${escapeHtml(`${status} · ${formatTime(result.exportedAt)}`)}</span>
      </div>
      <textarea readonly spellcheck="false">${escapeHtml(result.payload || "")}</textarea>
    </div>
  `;
}

function renderPortalBreadcrumbs(breadcrumbs) {
  if (!breadcrumbs.length) return "";
  const currentPath = state.portalPath.replaceAll("\\", "/").replace(/\/+$/, "");
  return `
    <div class="portal-breadcrumbs" aria-label="文件夹路径层级">
      ${breadcrumbs
        .map((crumb, index) => {
          const crumbPath = crumb.path.replaceAll("\\", "/").replace(/\/+$/, "");
          const isCurrent = crumbPath === currentPath || (crumb.path === "/" && currentPath === "");
          return `
            <button class="portal-crumb" type="button" data-portal-path="${escapeHtml(crumb.path)}" ${isCurrent ? "disabled" : ""}>
              ${escapeHtml(crumb.label)}
            </button>
            ${index < breadcrumbs.length - 1 ? `<span class="portal-crumb-separator">/</span>` : ""}
          `;
        })
        .join("")}
    </div>
  `;
}

function renderPortalQuickAccess(quickAccess) {
  const favorites = quickAccess.favorites || [];
  const history = quickAccess.history || [];
  if (!favorites.length && !history.length) return "";

  return `
    <div class="portal-quick-access">
      ${renderPortalQuickAccessRow("常用", favorites, "点星标收藏当前路径", "favorites")}
      ${renderPortalQuickAccessRow("最近", history, "刷新文件夹后显示", "history")}
    </div>
  `;
}

function renderPortalQuickAccessRow(label, entries, emptyText, list) {
  return `
    <div class="portal-quick-row">
      <span class="portal-quick-label">${escapeHtml(label)}</span>
      <div class="portal-chip-list">
        ${
          entries.length
            ? entries
                .map((entry, index) => renderPortalQuickAccessChip(entry, list, index, entries.length))
                .join("")
            : `<span class="portal-empty-note">${escapeHtml(emptyText)}</span>`
        }
      </div>
    </div>
  `;
}

function renderPortalQuickAccessChip(entry, list, index, total) {
  const path = escapeHtml(entry.path);
  const label = escapeHtml(entry.label);
  const canMove = list === "favorites";

  return `
    <span class="portal-chip-group">
      <button class="portal-chip" type="button" data-portal-path="${path}" title="${path}">
        ${label}
      </button>
      ${
        canMove
          ? `<button class="portal-chip-tool" type="button" data-portal-action="move-up" data-portal-quick-list="${list}" data-portal-quick-path="${path}" title="上移常用目录" aria-label="上移常用目录" ${index === 0 ? "disabled" : ""}>${icon("chevron-up")}</button>
             <button class="portal-chip-tool" type="button" data-portal-action="move-down" data-portal-quick-list="${list}" data-portal-quick-path="${path}" title="下移常用目录" aria-label="下移常用目录" ${index === total - 1 ? "disabled" : ""}>${icon("chevron-down")}</button>`
          : ""
      }
      <button class="portal-chip-tool" type="button" data-portal-action="remove" data-portal-quick-list="${list}" data-portal-quick-path="${path}" title="移除${list === "favorites" ? "常用目录" : "最近目录"}" aria-label="移除${list === "favorites" ? "常用目录" : "最近目录"}">${icon("x")}</button>
    </span>
  `;
}

function renderPortalBulkActions() {
  const actionableItems = state.portalItems.filter((item) => item.path);
  if (!actionableItems.length) return "";

  const selectedIds = new Set(state.selectedPortalItemIds || []);
  const selectedCount = actionableItems.filter((item) => selectedIds.has(item.id)).length;
  const allSelected = selectedCount === actionableItems.length;

  return `
    <div class="portal-bulk-bar">
      <span>已选 <strong>${selectedCount}</strong> / ${actionableItems.length}</span>
      <button type="button" data-action="select-portal-visible" ${allSelected ? "disabled" : ""}>全选本页</button>
      <button type="button" data-action="clear-portal-selection" ${selectedCount ? "" : "disabled"}>取消</button>
      <button type="button" data-action="preview-portal-selected-reveal" ${selectedCount ? "" : "disabled"}>预检所选位置</button>
      <button type="button" data-action="copy-portal-selected" ${selectedCount ? "" : "disabled"}>复制所选路径</button>
      <button type="button" data-action="copy-portal-all">复制本页路径</button>
    </div>
  `;
}

function renderPortalPathCopyPanel() {
  const result = state.lastPortalPathCopyResult;
  if (!result) return "";

  const paths = Array.isArray(result.paths) ? result.paths : result.path ? [result.path] : [];
  const isBatch = paths.length > 1;
  const text = result.path || paths.join("\n");

  return `
    <div class="portal-path-copy-panel${result.copied ? "" : " is-fallback"}">
      <div class="portal-path-copy-head">
        <div>
          <strong>${escapeHtml(result.name || "门户路径")}</strong>
          <span>${escapeHtml(result.copied ? "已复制" : "手动复制")}</span>
        </div>
        <time>${escapeHtml(formatTime(result.copiedAt))}</time>
      </div>
      <label>
        <span class="sr-only">门户项目路径</span>
        ${
          isBatch
            ? `<textarea readonly rows="${Math.min(paths.length, 6)}">${escapeHtml(text)}</textarea>`
            : `<input type="text" readonly value="${escapeHtml(text)}" />`
        }
      </label>
      ${result.error ? `<p>${escapeHtml(result.error)}</p>` : ""}
    </div>
  `;
}

function renderItems(items) {
  if (!items.length) {
    return `<div class="empty-box">拖入文件，或使用自动归类</div>`;
  }

  return `<div class="item-list">${items.map((item) => renderItem(item)).join("")}</div>`;
}

function renderItem(item) {
  const selected = state.selectedIds.includes(item.id);
  return `
    <article class="desk-item${selected ? " is-selected" : ""}" data-item-id="${item.id}">
      <input class="item-check" data-action="toggle-item" type="checkbox" ${selected ? "checked" : ""} aria-label="选择 ${escapeHtml(item.name)}" />
      <div class="item-main">
        <p class="item-name">${escapeHtml(item.name)}</p>
        <p class="item-meta">${escapeHtml(item.size)} · ${escapeHtml(item.modified)}</p>
      </div>
      <span class="item-kind" title="${escapeHtml(item.kind)}">${icon(iconForKind(item))}</span>
    </article>
  `;
}

function renderContextMenu() {
  if (!contextMenu) return "";

  return `
    <div
      class="context-menu"
      role="menu"
      aria-label="${escapeHtml(contextMenu.title)}"
      style="left:${contextMenu.left}px;top:${contextMenu.top}px"
    >
      <div class="context-menu-heading">
        <strong>${escapeHtml(contextMenu.title)}</strong>
        <span>${escapeHtml(contextMenu.subtitle)}</span>
      </div>
      <div class="context-menu-items">
        ${contextMenu.items.map((item) => renderContextMenuItem(item)).join("")}
      </div>
    </div>
  `;
}

function renderContextMenuItem(item) {
  if (item.group) {
    return `<div class="context-menu-group" role="presentation">${escapeHtml(item.label)}</div>`;
  }

  if (item.separator) return `<div class="context-menu-separator" role="separator"></div>`;
  const tone = item.tone ? ` is-${escapeHtml(item.tone)}` : "";

  return `
    <button
      class="context-menu-item${tone}"
      type="button"
      role="menuitem"
      data-menu-action="${escapeHtml(item.id)}"
      ${item.boxId ? `data-menu-box-id="${escapeHtml(item.boxId)}"` : ""}
      ${item.disabled ? "disabled" : ""}
    >
      ${escapeHtml(item.label)}
    </button>
  `;
}

function renderPortalItem(item) {
  const selected = (state.selectedPortalItemIds || []).includes(item.id);
  return `
    <article class="portal-item${selected ? " is-selected" : ""}" data-portal-item-id="${escapeHtml(item.id)}">
      <input class="portal-item-check" data-action="toggle-portal-item" type="checkbox" ${selected ? "checked" : ""} aria-label="选择 ${escapeHtml(item.name)}" />
      <span class="item-kind">${icon(iconForKind(item))}</span>
      <div class="item-main">
        <p class="item-name">${escapeHtml(item.name)}</p>
        <p class="item-meta">${escapeHtml(item.size)} · ${escapeHtml(item.modified)}</p>
      </div>
      ${renderPortalItemActions(item)}
    </article>
  `;
}

function renderPortalItemActions(item) {
  if (!item.path) return `<span class="portal-file-state">只读</span>`;
  const openName = escapeHtml(item.name);
  const path = escapeHtml(item.path);
  const enterButton =
    item.kind === "folder" ? `<button class="portal-nav" type="button" data-portal-path="${path}">进入</button>` : "";
  const openButton =
    item.kind !== "folder"
      ? `<button class="portal-open" type="button" data-portal-open-mode="open" data-portal-open-name="${openName}" data-portal-open-path="${path}">打开</button>`
      : "";
  return `
    <div class="portal-actions">
      ${enterButton}
      ${openButton}
      <button class="portal-open" type="button" data-portal-open-mode="reveal" data-portal-open-name="${openName}" data-portal-open-path="${path}">位置</button>
    </div>
  `;
}

function renderRules() {
  const boxById = new Map(state.boxes.map((box) => [box.id, box]));
  customRuleTarget.innerHTML = state.boxes
    .filter((box) => box.id !== "inbox")
    .map((box) => `<option value="${box.id}">${escapeHtml(box.title)}</option>`)
    .join("");
  customRuleTemplate.innerHTML = renderRuleTemplateOptions(boxById);

  const customRules = state.customRules || [];
  const rulePreviews = getClassificationRulePreviews(state);
  const ruleAudit = getClassificationRuleAudit(state);
  const ruleSuggestions = getClassificationRuleSuggestions(state, { limit: 3 });
  const ignoredRuleSuggestionCount = getIgnoredRuleSuggestionCount();
  const ignoredRuleSuggestions = getIgnoredClassificationRuleSuggestions(state, { limit: 5 });
  const suggestionPreview = ruleSuggestionAcceptancePreview;
  const customRows = customRules
    .map((rule, index) =>
      renderRuleRow(rule, boxById, { custom: true, index, total: customRules.length, preview: rulePreviews[index] })
    )
    .join("");
  const defaultRows = DEFAULT_RULES.map((rule, index) => renderRuleRow(rule, boxById, { preview: rulePreviews[customRules.length + index] })).join("");
  ruleList.innerHTML = `${renderRuleAudit(ruleAudit)}${renderRuleSuggestions(ruleSuggestions, ignoredRuleSuggestionCount, ignoredRuleSuggestions, suggestionPreview)}${customRows}${defaultRows}`;
}

function renderRuleTemplateOptions(boxById) {
  const options = RULE_TEMPLATES.filter((template) => boxById.has(template.target))
    .map((template) => `<option value="${escapeHtml(template.id)}">${escapeHtml(template.label)}</option>`)
    .join("");

  return `<option value="">规则模板</option>${options}`;
}

function renderRuleAudit(audit) {
  if (!audit) return "";
  const hasIssues = audit.summary.issues > 0;
  const issues = (audit.issues || []).slice(0, 4);
  const safeRepairs = Number(audit.summary.safeRepairs) || 0;
  return `
    <div class="rule-audit-panel${hasIssues ? " is-warning" : ""}">
      <div class="rule-audit-head">
        <strong>${escapeHtml(audit.message)}</strong>
        <time>${escapeHtml(formatTime(audit.generatedAt))}</time>
      </div>
      <div class="rule-audit-summary">
        <span><strong>${Number(audit.summary.custom) || 0}</strong>自定义</span>
        <span><strong>${Number(audit.summary.warnings) || 0}</strong>警告</span>
        <span><strong>${Number(audit.summary.suggestions) || 0}</strong>建议</span>
        <span><strong>${Number(audit.summary.repairable) || 0}</strong>可修复</span>
      </div>
      ${
        safeRepairs
          ? `<div class="rule-audit-actions"><button class="rule-audit-clean" type="button" data-rule-repair-all title="清理可安全自动修复的规则问题" aria-label="清理可安全自动修复的规则问题">${icon("wrench")}<span>安全清理 ${safeRepairs} 项</span></button></div>`
          : ""
      }
      ${
        issues.length
          ? `<ul class="rule-audit-list">${issues.map((issue) => renderRuleAuditIssue(issue)).join("")}</ul>`
          : `<p>${escapeHtml(audit.nextStep)}</p>`
      }
      ${audit.issues.length > issues.length ? `<p>${escapeHtml(`另有 ${audit.issues.length - issues.length} 项规则提示`)}</p>` : ""}
    </div>
  `;
}

function renderRuleAuditIssue(issue) {
  const severity = issue.severity ? ` is-${escapeHtml(issue.severity)}` : "";
  const repairLabel = issue.repair?.label || "";
  const repairButton = issue.repair
    ? `<button class="rule-audit-fix" type="button" data-rule-repair-code="${escapeHtml(issue.code)}" data-rule-repair-id="${escapeHtml(issue.ruleId)}" title="${escapeHtml(repairLabel)}" aria-label="${escapeHtml(repairLabel)}">${icon("wrench")}</button>`
    : "";
  return `
    <li class="${severity}">
      <div class="rule-audit-line">
        <strong>${escapeHtml(issue.label)} · ${escapeHtml(issue.message)}</strong>
        ${repairButton}
      </div>
      <span>${escapeHtml(issue.detail)}</span>
    </li>
  `;
}

function renderRuleSuggestions(suggestions, ignoredCount = 0, ignoredSuggestions = [], preview = null) {
  if (!suggestions.length && !ignoredCount && !state.lastDesktopScan) return "";
  const staleIgnoredCount = ignoredSuggestions.filter((suggestion) => suggestion.stale).length;
  const weightMode = getRuleSuggestionWeightMode(state);

  return `
    <div class="rule-suggestion-panel">
      <div class="rule-suggestion-head">
        <strong>扫描建议</strong>
        <div class="rule-suggestion-head-actions">
          <span>${suggestions.length} 条${ignoredCount ? ` · 已忽略 ${ignoredCount}` : ""}</span>
          ${suggestions.length ? `<button class="rule-suggestion-apply" type="button" data-rule-suggestion-preview>预览采纳</button>` : ""}
          ${ignoredCount ? `<button class="rule-suggestion-apply" type="button" data-rule-suggestion-restore>恢复忽略</button>` : ""}
          ${staleIgnoredCount ? `<button class="rule-suggestion-apply" type="button" data-rule-suggestion-clear-stale>清理失效</button>` : ""}
        </div>
      </div>
      ${renderRuleSuggestionWeightControls(weightMode)}
      <div class="rule-suggestion-list">
        ${
          suggestions.length
            ? suggestions.map((suggestion) => renderRuleSuggestion(suggestion)).join("")
            : `<p class="rule-suggestion-empty">当前没有可显示的扫描建议。</p>`
        }
      </div>
      ${renderRuleSuggestionAcceptancePreview(preview)}
      ${renderIgnoredRuleSuggestions(ignoredSuggestions, ignoredCount)}
    </div>
  `;
}

function renderRuleSuggestionWeightControls(activeMode) {
  return `
    <div class="rule-suggestion-weight" title="${escapeHtml(getRuleSuggestionWeightModeNote(activeMode))}">
      <span>权重</span>
      <div class="rule-suggestion-weight-options">
        ${RULE_SUGGESTION_WEIGHT_MODES.map((mode) => {
          const active = mode === activeMode ? " is-active" : "";
          return `<button class="rule-suggestion-weight-button${active}" type="button" data-rule-suggestion-weight="${escapeHtml(mode)}" aria-pressed="${mode === activeMode}">${escapeHtml(getRuleSuggestionWeightModeLabel(mode))}</button>`;
        }).join("")}
      </div>
      <em>${escapeHtml(getRuleSuggestionWeightModeNote(activeMode))}</em>
    </div>
  `;
}

function renderRuleSuggestion(suggestion) {
  const samples = suggestion.sampleNames?.length ? ` · ${suggestion.sampleNames.join("、")}` : "";
  const source = suggestion.sourceDetail ? ` · ${suggestion.sourceDetail}` : "";
  const score = Number(suggestion.score) ? ` · 评分 ${suggestion.score}` : "";
  const pinLabel = suggestion.pinned ? "取消固定" : "固定";
  return `
    <div class="rule-suggestion-item ${suggestion.pinned ? "is-pinned" : ""}">
      <div>
        <strong>${escapeHtml(suggestion.label)} -> ${escapeHtml(suggestion.boxTitle || suggestion.boxId)}</strong>
        <p>${escapeHtml(`${suggestion.detail || ""}${source}${samples}${score}`)}</p>
        ${renderRuleSuggestionMatchedItems(suggestion.matchedItems)}
      </div>
      <div class="rule-suggestion-actions">
        <button class="rule-suggestion-apply" type="button" data-rule-suggestion-pin="${escapeHtml(suggestion.id)}">${escapeHtml(pinLabel)}</button>
        <button class="rule-suggestion-apply" type="button" data-rule-suggestion="${escapeHtml(suggestion.id)}">套用</button>
        <button class="rule-suggestion-apply" type="button" data-rule-suggestion-ignore="${escapeHtml(suggestion.id)}">忽略</button>
      </div>
    </div>
  `;
}

function renderRuleSuggestionAcceptancePreview(preview) {
  if (!preview) return "";
  const rows = preview.suggestions.length
    ? preview.suggestions.map((entry) => renderRuleSuggestionAcceptancePreviewRow(entry)).join("")
    : `<p class="rule-suggestion-empty">当前没有可采纳的扫描建议。</p>`;
  const disabled = preview.acceptedCount ? "" : "disabled";

  return `
    <div class="rule-suggestion-preview">
      <div class="rule-suggestion-preview-head">
        <strong>采纳预览</strong>
        <span>${escapeHtml(preview.message)} · ${escapeHtml(preview.weightLabel)}权重</span>
      </div>
      ${renderRuleSuggestionImpact(preview.impact)}
      ${renderRuleSuggestionArrangePreview(preview.arrangePreview)}
      <div class="rule-suggestion-list">
        ${rows}
      </div>
      ${
        preview.overflowCount || preview.invalidCount
          ? `<p class="rule-suggestion-preview-note">${escapeHtml(formatRuleSuggestionPreviewLimit(preview))}</p>`
          : ""
      }
      <div class="rule-suggestion-preview-actions">
        <button class="rule-suggestion-apply" type="button" data-rule-suggestion-accept-all ${disabled}>确认新增 ${preview.acceptedCount} 条</button>
        ${
          preview.arrangePreview
            ? `<button class="rule-suggestion-apply is-primary" type="button" data-rule-suggestion-accept-plan ${disabled}>采纳并生成预案</button>`
            : ""
        }
        ${
          preview.arrangePreview
            ? `<button class="rule-suggestion-apply is-primary" type="button" data-rule-suggestion-accept-preflight ${disabled}>采纳并预检</button>`
            : ""
        }
        <button class="rule-suggestion-apply" type="button" data-rule-suggestion-cancel>取消</button>
      </div>
    </div>
  `;
}

function renderRuleSuggestionAcceptancePreviewRow(entry) {
  const statusText =
    entry.status === "ready"
      ? `新增规则 ${entry.ruleLabel}`
      : entry.status === "overflow"
        ? "规则数量已达上限，暂不新增"
        : "条件不可用，暂不新增";
  const statusClass = entry.status === "ready" ? "" : " is-muted";
  const samples = entry.sampleNames?.length ? ` · ${entry.sampleNames.join("、")}` : "";
  const source = entry.sourceDetail ? ` · ${entry.sourceDetail}` : "";
  return `
    <div class="rule-suggestion-item${statusClass}">
      <div>
        <strong>${escapeHtml(entry.label)} -> ${escapeHtml(entry.boxTitle || entry.boxId)}</strong>
        <p>${escapeHtml(`${statusText} · 命中 ${entry.matches} 项，${entry.wouldMove} 项可调整${source}${samples} · 评分 ${entry.score}`)}</p>
        ${renderRuleSuggestionMatchedItems(entry.matchedItems, { compact: true })}
      </div>
      <span class="rule-suggestion-preview-status">${escapeHtml(entry.status === "ready" ? "待新增" : "跳过")}</span>
    </div>
  `;
}

function renderRuleSuggestionMatchedItems(items = [], options = {}) {
  if (!items.length) return "";
  const visible = items.slice(0, options.compact ? 4 : 6);
  const movableCount = items.filter((item) => item.wouldMove).length;
  const omittedCount = Math.max(0, items.length - visible.length);
  return `
    <details class="rule-suggestion-matches">
      <summary>命中项 ${items.length} · 可调整 ${movableCount}${omittedCount ? ` · 另有 ${omittedCount}` : ""}</summary>
      <div class="rule-suggestion-match-list">
        ${visible.map((item) => renderRuleSuggestionMatchedItem(item)).join("")}
      </div>
    </details>
  `;
}

function renderRuleSuggestionMatchedItem(item) {
  const fromTitle = item.currentBoxTitle || item.fromBoxTitle || item.currentBoxId || item.fromBoxId || "";
  const toTitle = item.targetBoxTitle || item.toBoxTitle || item.targetBoxId || item.toBoxId || "";
  const transition = item.wouldMove === false || fromTitle === toTitle ? `保持在「${fromTitle}」` : `${fromTitle} -> ${toTitle}`;
  const reasons = item.reasons?.length ? ` · ${item.reasons.join("、")}` : "";
  return `
    <div class="rule-suggestion-match-row">
      <strong>${escapeHtml(item.name || item.id)}</strong>
      <span>${escapeHtml(`${transition}${reasons}`)}</span>
    </div>
  `;
}

function renderRuleSuggestionImpact(impact) {
  if (!impact) return "";
  const boxChanges = impact.boxChanges || [];
  const movedItems = impact.movedItems || [];
  const movedRows = movedItems.slice(0, 5).map((item) => `
    <div class="rule-suggestion-impact-row">
      <strong>${escapeHtml(item.name || item.id)}</strong>
      <span>${escapeHtml(`${item.fromBoxTitle || item.fromBoxId} -> ${item.toBoxTitle || item.toBoxId}`)}</span>
    </div>
  `).join("");

  return `
    <div class="rule-suggestion-impact">
      <div class="rule-suggestion-impact-head">
        <strong>采纳前影响对比</strong>
        <span>${Number(impact.movedCount) || 0} 项会改变归类</span>
      </div>
      ${
        boxChanges.length
          ? `<div class="rule-suggestion-impact-boxes">${boxChanges.map((entry) => `<span>${escapeHtml(entry.boxTitle)} ${entry.before} -> ${entry.after}</span>`).join("")}</div>`
          : `<p class="rule-suggestion-empty">确认后不会改变当前扫描项归类。</p>`
      }
      ${movedRows ? `<div class="rule-suggestion-impact-list">${movedRows}</div>` : ""}
      ${movedItems.length > 5 ? `<p class="rule-suggestion-preview-note">另有 ${movedItems.length - 5} 项会改变归类</p>` : ""}
    </div>
  `;
}

function renderRuleSuggestionArrangePreview(arrangePreview) {
  if (!arrangePreview) return "";
  const linkedActions = arrangePreview.linkedActions || [];
  const conflictActions = arrangePreview.conflictActions || [];
  const actionRows = linkedActions.length
    ? linkedActions.map((action) => renderRuleSuggestionArrangeAction(action)).join("")
    : `<p class="rule-suggestion-empty">本次建议不会新增受影响的整理动作。</p>`;
  const conflictNote = conflictActions.length
    ? `<p class="rule-suggestion-preview-note">预案中另有 ${conflictActions.length} 个冲突动作，生成正式预案后需处理。</p>`
    : "";

  return `
    <div class="rule-suggestion-arrange">
      <div class="rule-suggestion-arrange-head">
        <strong>整理预案联动预检</strong>
        <span>${Number(arrangePreview.summary?.ready) || 0} 可移动 · ${Number(arrangePreview.summary?.conflicts) || 0} 冲突 · ${Number(arrangePreview.summary?.skipped) || 0} 跳过</span>
      </div>
      <p class="rule-suggestion-arrange-target" title="${escapeHtml(arrangePreview.targetRoot || "")}">${escapeHtml(arrangePreview.targetRoot || "")}</p>
      <div class="rule-suggestion-arrange-list">
        ${actionRows}
      </div>
      ${conflictNote}
      <p class="rule-suggestion-preview-note">确认采纳后，可在整理预案区生成正式预案并做文件系统预检。</p>
    </div>
  `;
}

function renderRuleSuggestionArrangeAction(action) {
  const statusLabel = action.status === "ready" ? "可移动" : action.status === "conflict" ? "冲突" : "跳过";
  const target = action.originalToPath ? `${action.toPath}（重命名）` : action.toPath;
  const detail = action.status === "ready" ? target : action.reason || target;
  return `
    <div class="rule-suggestion-arrange-row is-${escapeHtml(action.status || "ready")}">
      <strong>${escapeHtml(action.name || action.itemId)}</strong>
      <span>${escapeHtml(`${statusLabel} · ${detail}`)}</span>
    </div>
  `;
}

function formatRuleSuggestionPreviewLimit(preview) {
  const parts = [];
  if (preview.overflowCount) parts.push(`${preview.overflowCount} 条因自定义规则上限 ${preview.maxCustomRules} 被跳过`);
  if (preview.invalidCount) parts.push(`${preview.invalidCount} 条因条件不可用被跳过`);
  return parts.join("，");
}

function renderIgnoredRuleSuggestions(ignoredSuggestions, ignoredCount = 0) {
  if (!ignoredCount) return "";

  return `
    <div class="rule-suggestion-ignored">
      <div class="rule-suggestion-ignored-head">
        <strong>已忽略</strong>
        <span>${ignoredCount} 条${ignoredSuggestions.length < ignoredCount ? ` · 显示 ${ignoredSuggestions.length}` : ""}</span>
      </div>
      <div class="rule-suggestion-list">
        ${ignoredSuggestions.map((suggestion) => renderIgnoredRuleSuggestion(suggestion)).join("")}
      </div>
    </div>
  `;
}

function renderIgnoredRuleSuggestion(suggestion) {
  const title = suggestion.stale
    ? `${suggestion.label} · 已失效`
    : `${suggestion.label} -> ${suggestion.boxTitle || suggestion.boxId}`;
  const samples = suggestion.sampleNames?.length ? ` · ${suggestion.sampleNames.join("、")}` : "";
  const source = suggestion.sourceDetail ? ` · ${suggestion.sourceDetail}` : "";
  return `
    <div class="rule-suggestion-item is-ignored ${suggestion.stale ? "is-stale" : ""}">
      <div>
        <strong>${escapeHtml(title)}</strong>
        <p>${escapeHtml(`${suggestion.detail || ""}${source}${samples}`)}</p>
      </div>
      <div class="rule-suggestion-actions">
        <button class="rule-suggestion-apply" type="button" data-rule-suggestion-restore-one="${escapeHtml(suggestion.id)}">恢复</button>
      </div>
    </div>
  `;
}

function getIgnoredRuleSuggestionCount() {
  return new Set((state.ignoredRuleSuggestionIds || []).map((id) => String(id || "").trim()).filter(Boolean)).size;
}

function renderRuleTargetSelect(rule) {
  const options = state.boxes
    .filter((box) => box.id !== "inbox")
    .map(
      (box) =>
        `<option value="${escapeHtml(box.id)}" ${box.id === rule.boxId ? "selected" : ""}>${escapeHtml(box.title)}</option>`
    )
    .join("");

  return `<select class="rule-target-select" data-rule-target data-rule-id="${escapeHtml(rule.id)}" title="调整规则目标" aria-label="调整规则目标">${options}</select>`;
}

function renderRuleRow(rule, boxById, options = {}) {
  const box = boxById.get(rule.boxId);
  const tokens = [
    ...(rule.extensions || []).map((ext) => `.${ext}`),
    ...(rule.keywords || []).map((keyword) => `“${keyword}”`),
    ...(rule.wildcards || []).map((pattern) => `wildcard:${pattern}`),
    ...(rule.pathKeywords || []).map((keyword) => `path:${keyword}`),
    ...(rule.timeConditions || []).map(formatTimeConditionToken)
  ].filter(Boolean);
  const tokenText = `${rule.matchMode === "all" ? "全部满足：" : ""}${tokens.join(" / ")}`;

  return `
    <div class="rule-row ${options.custom ? "is-custom" : ""}" style="--box-ink:${toneColor(box?.tone)}">
      <span class="rule-dot" aria-hidden="true"></span>
      <div>
        <strong>${escapeHtml(rule.label)} -> ${escapeHtml(box?.title || rule.boxId)}</strong>
        <p>${escapeHtml(tokenText)}</p>
        ${renderRulePreview(options.preview)}
      </div>
      ${
        options.custom
          ? `<div class="rule-actions">
              ${renderRuleTargetSelect(rule)}
              <button class="rule-action" type="button" data-rule-move="up" data-rule-id="${escapeHtml(rule.id)}" title="上移规则" aria-label="上移规则" ${options.index === 0 ? "disabled" : ""}>${icon("chevron-up")}</button>
              <button class="rule-action" type="button" data-rule-move="down" data-rule-id="${escapeHtml(rule.id)}" title="下移规则" aria-label="下移规则" ${options.index === options.total - 1 ? "disabled" : ""}>${icon("chevron-down")}</button>
              <button class="rule-action" type="button" data-rule-delete="${escapeHtml(rule.id)}" title="删除规则" aria-label="删除规则">${icon("x")}</button>
            </div>`
          : ""
      }
    </div>
  `;
}

function getCustomRulePatternTokens() {
  const tokens = [];
  const extension = customRuleExtension.value.trim();
  const keyword = customRuleKeyword.value.trim();
  const wildcard = customRuleWildcard.value.trim();
  const path = customRulePath.value.trim();
  const time = customRuleTime.value;
  const advanced = customRulePattern.value
    .split(/[,，\s]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (extension) tokens.push(extension.startsWith(".") ? extension : `.${extension}`);
  if (keyword) tokens.push(keyword);
  if (wildcard) tokens.push(wildcard.startsWith("wildcard:") || wildcard.startsWith("glob:") || wildcard.startsWith("name:") ? wildcard : `wildcard:${wildcard}`);
  if (path) tokens.push(path.startsWith("path:") || path.startsWith("from:") ? path : `path:${path}`);
  if (time) tokens.push(time);
  tokens.push(...advanced);
  return tokens;
}

function applyCustomRuleTemplate(template) {
  applyCustomRuleDraft(template, { templateId: template.id });
}

function applyCustomRuleDraft(draft, options = {}) {
  const fields = draft.fields || {};
  const target = draft.target || draft.boxId;
  const hasTargetBox = state.boxes.some((box) => box.id === target && box.id !== "inbox");

  clearCustomRuleInputs();
  customRuleTemplate.value = options.templateId || "";
  activeRuleTemplateLabel = draft.ruleLabel || draft.label || "";
  customRuleExtension.value = fields.extension || "";
  customRuleKeyword.value = fields.keyword || "";
  customRuleWildcard.value = fields.wildcard || "";
  customRulePath.value = fields.path || "";
  customRuleTime.value = fields.time || "";
  customRulePattern.value = fields.advanced || "";
  customRuleMatchMode.value = draft.matchMode || "any";
  if (hasTargetBox) customRuleTarget.value = target;
}

function clearCustomRuleInputs() {
  activeRuleTemplateLabel = "";
  customRuleTemplate.value = "";
  customRuleExtension.value = "";
  customRuleKeyword.value = "";
  customRuleWildcard.value = "";
  customRulePath.value = "";
  customRuleTime.value = "";
  customRulePattern.value = "";
  customRuleMatchMode.value = "any";
}

function formatTimeConditionToken(condition) {
  if (typeof condition === "string") return condition;
  if (!condition || typeof condition !== "object") return "";
  if (condition.raw) return condition.raw;
  if (condition.operator === "today") return "modified:today";
  if (condition.operator === "yesterday") return "modified:yesterday";
  if (condition.operator === "older" && condition.days) return `older:${condition.days}d`;
  if (condition.operator === "newer" && condition.days) return `newer:${condition.days}d`;
  return "";
}

function renderRulePreview(preview) {
  if (!preview) return "";
  const shadowed = preview.shadowed ? ` · ${preview.shadowed} 项被${formatShadowedBy(preview.shadowedBy)}覆盖` : "";
  const explanationLines = (preview.sampleExplanations || [])
    .slice(0, 2)
    .map((entry) => {
      const reasons = entry.reasons?.length ? entry.reasons.join("、") : "匹配规则条件";
      return `${entry.name}: ${reasons}`;
    });

  return `
    <p class="rule-preview"><strong>${preview.matches}</strong> 命中 · <strong>${preview.inboxMatches}</strong> 待整理${escapeHtml(shadowed)}</p>
    ${
      explanationLines.length
        ? `<ul class="rule-explain-list">${explanationLines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>`
        : ""
    }
  `;
}

function formatShadowedBy(shadowedBy = []) {
  const sources = shadowedBy
    .slice(0, 2)
    .map((entry) => `${entry.label || entry.ruleId || entry.ruleKey} ${entry.count} 项`)
    .filter(Boolean);
  if (!sources.length) return "高优先级";
  return sources.length > 1 ? `${sources.join("、")} 等高优先级规则` : `${sources[0]} 高优先级规则`;
}

function renderSelection() {
  const selected = state.items.filter((item) => state.selectedIds.includes(item.id));

  if (!selected.length) {
    selectionPanel.innerHTML = `<p class="selection-summary">单击或勾选桌面项目后，可批量移动到任意盒子。</p>`;
    return;
  }

  selectionPanel.innerHTML = `
    <p class="selection-summary">已选择 ${selected.length} 项。拖到目标盒子，或直接选择目标。</p>
    <div class="move-grid">
      ${state.boxes.map((box) => `<button class="chip-button" type="button" data-move-target="${box.id}">${escapeHtml(box.title)}</button>`).join("")}
    </div>
    <div class="selection-list">
      ${selected.map((item) => `<div class="selection-row"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.modified)}</span></div>`).join("")}
    </div>
  `;

  selectionPanel.querySelectorAll("[data-move-target]").forEach((button) => {
    button.addEventListener("click", () => {
      commit(moveItemsToBox(state, state.selectedIds, button.dataset.moveTarget), true, { undoLabel: "侧栏移动所选项目", undoHint: true });
    });
  });
}

function renderSnapshotMappingRules() {
  const rules = state.workspaceSnapshotBoxMappingRules || [];
  const boxesById = new Map((state.boxes || []).map((box) => [box.id, box]));
  const audit = getWorkspaceSnapshotBoxMappingRuleAudit(state, snapshotRuleTransferInput.value);
  const auditMarkup = renderSnapshotMappingRuleAudit(audit);
  if (!rules.length) {
    snapshotMappingRulesPanel.innerHTML = `${auditMarkup}<p class="selection-summary">导入快照时手动确认的跨设备盒子映射会保存在这里。</p>`;
    clearSnapshotMappingRulesBtn.disabled = true;
    return;
  }

  clearSnapshotMappingRulesBtn.disabled = false;
  const visibleRules = rules.slice(0, 5);
  const hiddenCount = Math.max(0, rules.length - visibleRules.length);
  snapshotMappingRulesPanel.innerHTML = `
    ${auditMarkup}
    <div class="snapshot-mapping-rule-summary">
      <span>${escapeHtml(`${rules.length} 条已保存规则`)}</span>
      ${hiddenCount ? `<small>${escapeHtml(`另有 ${hiddenCount} 条`)}</small>` : ""}
    </div>
    <ul class="snapshot-mapping-rule-list">
      ${visibleRules
        .map((rule) => {
          const targetBox = boxesById.get(rule.targetBoxId);
          const targetTitle = targetBox?.title || rule.targetTitle || rule.targetBoxId;
          const lastUsed = rule.lastUsedAt || rule.updatedAt || rule.createdAt;
          return `
            <li>
              <div>
                <strong>${escapeHtml(rule.sourceTitle || rule.sourceBoxId || "远端盒子")}</strong>
                <p>${escapeHtml(`${targetTitle} · 使用 ${Number(rule.useCount) || 0} 次${lastUsed ? ` · ${formatTime(lastUsed)}` : ""}`)}</p>
              </div>
              <button class="chip-button" type="button" data-snapshot-mapping-rule-delete="${escapeHtml(rule.id)}">删除</button>
            </li>
          `;
        })
        .join("")}
    </ul>
  `;
}

function renderSnapshotMappingRuleAudit(audit) {
  if (!audit || (!audit.summary.issues && !audit.summary.incoming && !audit.summary.current)) return "";
  const issues = (audit.issues || []).slice(0, 4);
  return `
    <div class="snapshot-mapping-rule-audit${audit.status === "warning" ? " is-warning" : ""}">
      <div class="snapshot-mapping-rule-audit-head">
        <strong>${escapeHtml(audit.message)}</strong>
        <time>${escapeHtml(formatTime(audit.generatedAt))}</time>
      </div>
      <div class="snapshot-mapping-rule-audit-summary">
        <span><strong>${Number(audit.summary.current) || 0}</strong>已存</span>
        <span><strong>${Number(audit.summary.incoming) || 0}</strong>导入</span>
        <span><strong>${Number(audit.summary.accepted) || 0}</strong>可用</span>
        <span><strong>${Number(audit.summary.warnings) || 0}</strong>警告</span>
      </div>
      ${
        issues.length
          ? `<ul class="snapshot-mapping-rule-audit-list">${issues.map((issue) => renderSnapshotMappingRuleAuditIssue(issue)).join("")}</ul>`
          : `<p>${escapeHtml(audit.nextStep)}</p>`
      }
      ${(audit.issues || []).length > issues.length ? `<p>${escapeHtml(`另有 ${audit.issues.length - issues.length} 项映射规则提示`)}</p>` : ""}
    </div>
  `;
}

function renderSnapshotMappingRuleAuditIssue(issue) {
  const repairButton = issue.repair?.action === "dedupe-target"
    ? `<button class="chip-button" type="button" data-snapshot-mapping-rule-repair="${escapeHtml(issue.repair.targetBoxId || issue.targetBoxId || "")}">清理</button>`
    : "";
  return `
    <li class="is-${escapeHtml(issue.severity || "info")}">
      <div>
        <strong>${escapeHtml(issue.message || issue.code)}</strong>
        <span>${escapeHtml(issue.detail || "")}</span>
      </div>
      ${repairButton}
    </li>
  `;
}

function requestWorkspaceSnapshotRestore(snapshotId, options = {}) {
  const preview = getWorkspaceSnapshotRestorePreview(state, snapshotId);
  if (!preview.valid) {
    flash("无法恢复：快照不存在");
    return;
  }

  if (preview.risk?.level === "high" && options.confirmHighRisk !== true) {
    pendingHighRiskSnapshotId = snapshotId;
    renderWorkspaceSnapshots();
    focusWorkspaceSnapshotDiagnosticTarget("snapshot-row", snapshotId);
    flash("高风险恢复已拦截，请先复核缺失项并在快照行内确认");
    return;
  }

  const next = restoreWorkspaceSnapshot(state, snapshotId, { confirmHighRisk: options.confirmHighRisk === true });
  if (next === state) {
    flash(preview.risk?.level === "high" ? "高风险恢复需要先确认" : "无法恢复：快照不存在");
    return;
  }

  pendingHighRiskSnapshotId = "";
  commit(next, true, { undoLabel: options.undoLabel || "恢复布局快照" });
}

function requestWorkspaceSnapshotBoxRestore(snapshotId, boxId, options = {}) {
  const preview = getWorkspaceSnapshotBoxRestorePreview(state, snapshotId, boxId);
  if (!preview.valid) {
    flash(preview.message || "无法按盒恢复快照");
    return;
  }

  const next = restoreWorkspaceSnapshotBox(state, snapshotId, boxId, { restoredAt: options.restoredAt });
  if (next === state) {
    flash("这个盒子当前无需恢复");
    return;
  }

  pendingHighRiskSnapshotId = "";
  commit(next, true, { undoLabel: options.undoLabel || "按盒恢复布局快照" });
}

async function executeWorkspaceSnapshotDiagnosticSuggestion(action, target, snapshotId = "") {
  if (action === "refresh-desktop") {
    try {
      await refreshDesktopFromServer({
        undoLabel: "按快照诊断刷新桌面",
        auditMessage: (payload) => `按快照诊断刷新真实桌面：${Number(payload?.items?.length) || 0} 项`
      });
      pendingHighRiskSnapshotId = snapshotId || pendingHighRiskSnapshotId;
      renderWorkspaceSnapshots();
      if (snapshotId) focusWorkspaceSnapshotDiagnosticTarget("snapshot-row", snapshotId);
      flash("已按诊断建议刷新真实桌面，请复核恢复前风险");
    } catch (error) {
      flash(`刷新真实桌面失败：${error?.message || "请检查本地服务"}`);
    }
    return;
  }

  focusWorkspaceSnapshotDiagnosticTarget(target, snapshotId);
}

function focusWorkspaceSnapshotDiagnosticTarget(target, snapshotId = "") {
  let element = null;
  let message = "";

  if (target === "snapshot-row" && snapshotId) {
    element = document.querySelector(`[data-snapshot-row="${escapeSelectorAttribute(snapshotId)}"]`);
    message = "已定位到相关快照";
  } else if (target === "snapshot-transfer") {
    element = snapshotTransferInput;
    message = "已定位到快照导入预览";
  } else if (target === "snapshot-mapping-rules") {
    element = snapshotMappingRulesPanel;
    message = "已定位到跨设备映射规则";
  } else if (target === "screen-profile") {
    element = document.querySelector(".screen-profile-panel") || statStrip;
    message = "已定位到屏幕画像诊断";
  } else if (target === "desktop-scan") {
    element = scanDesktopBtn;
    message = "已定位到真实桌面扫描入口";
  }

  if (!element) {
    flash("暂时无法定位到对应区域");
    return;
  }

  element.scrollIntoView({ block: "center", behavior: "smooth" });
  if (typeof element.focus === "function") element.focus({ preventScroll: true });
  flash(message);
}

function escapeSelectorAttribute(value) {
  return String(value || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function renderWorkspaceSnapshots() {
  const snapshots = state.workspaceSnapshots || [];
  const benchmarkMarkup = renderWorkspaceSnapshotBenchmarkReport();
  const diagnosticsMarkup = renderWorkspaceSnapshotDiagnostics();
  const convergenceReviewMarkup = renderWorkspaceSnapshotConvergenceReview();
  const versionComparisonMarkup = renderWorkspaceSnapshotVersionComparisons(snapshots);

  if (!snapshots.length) {
    workspaceSnapshotsPanel.innerHTML = `${benchmarkMarkup}${diagnosticsMarkup}${convergenceReviewMarkup}<p class="selection-summary">保存当前盒子布局和项目分盒状态，之后可一键恢复。</p>`;
    return;
  }

  workspaceSnapshotsPanel.innerHTML = `
    ${benchmarkMarkup}
    ${diagnosticsMarkup}
    ${convergenceReviewMarkup}
    ${versionComparisonMarkup}
    <div class="snapshot-list">
      ${snapshots.map((snapshot, index) => renderWorkspaceSnapshot(snapshot, snapshots[index + 1])).join("")}
    </div>
  `;
}

function renderWorkspaceSnapshotBenchmarkReport() {
  const report = getWorkspaceSnapshotBenchmarkReport(state);
  const stability = report.stability || {};
  const summary = report.summary || {};
  const signals = (stability.signals || []).slice(0, 4);
  const thresholds = (stability.thresholds || []).slice(0, 4);
  const thresholdSummary = stability.thresholdSummary || {};
  const longTerm = stability.longTerm || {};
  const longTermMetrics = (longTerm.metrics || []).slice(0, 4);
  const nativeReadiness = report.nativeReadiness || {};
  const nativeChecks = (nativeReadiness.checks || []).slice(0, 4);
  const startupRestore = report.startupRestoreProfile || {};
  const nativeHostLaunchPlan = report.nativeHostLaunchPlan || {};
  const focus = (report.focus || []).slice(0, 3);
  const capabilityHighlights = (report.capabilities || [])
    .filter((capability) => capability.status === "ahead" || capability.status === "partial" || capability.status === "gap")
    .slice(0, 5);

  return `
    <div class="snapshot-benchmark-panel is-${escapeHtml(report.status || "ready")}">
      <div class="snapshot-benchmark-head">
        <div>
          <strong>对标与快照稳定性</strong>
          <span>${escapeHtml(`稳定 ${stability.score || 0} · 覆盖 ${summary.coverageScore || 0}% · 缺口 ${summary.gap || 0}`)}</span>
        </div>
        <div class="snapshot-benchmark-actions">
          <button class="chip-button" type="button" data-snapshot-benchmark-action="capture-shell-contract">检测宿主</button>
          <button class="chip-button" type="button" data-snapshot-benchmark-action="capture-bridge-status">检测桥接</button>
          <button class="chip-button" type="button" data-snapshot-benchmark-action="capture-resource-budget">采集资源</button>
          <button class="chip-button" type="button" data-snapshot-benchmark-action="capture-host-smoke">宿主自检</button>
          <button class="chip-button" type="button" data-snapshot-benchmark-action="export-startup-restore">导出启动</button>
          <button class="chip-button" type="button" data-snapshot-benchmark-action="export-native-host-plan">导出宿主</button>
          <button class="chip-button" type="button" data-snapshot-benchmark-action="export-report">导出基线</button>
        </div>
      </div>
      <div class="snapshot-benchmark-metrics">
        <span>${escapeHtml(`快照 ${stability.summary?.snapshots || 0}/${stability.summary?.snapshotCapacity || 8}`)}</span>
        <span>${escapeHtml(`版本漂移 ${stability.summary?.totalChanges || 0}`)}</span>
        <span>${escapeHtml(`诊断警告 ${stability.summary?.warningDiagnostics || 0}`)}</span>
        <span>${escapeHtml(`开源参考 ${summary.openSourceReferences || 0}`)}</span>
      </div>
      <div class="snapshot-threshold-summary is-${escapeHtml(thresholdSummary.status || "pass")}">
        <span>${escapeHtml(`阈值 ${thresholdSummary.pass || 0}/${thresholdSummary.total || 0}`)}</span>
        <span>${escapeHtml(`失败 ${thresholdSummary.fail || 0} · 预警 ${thresholdSummary.warning || 0} · 待验证 ${thresholdSummary.missing || 0}`)}</span>
      </div>
      <div class="snapshot-longterm-summary is-${escapeHtml(longTerm.status || "collecting")}">
        <span>${escapeHtml(`长期 ${longTerm.label || "积累样本"}`)}</span>
        <span>${escapeHtml(`窗口 ${longTerm.summary?.validationDays || 0}天 · 候选 ${longTerm.summary?.baselineCandidate ? "是" : "否"}`)}</span>
      </div>
      <div class="snapshot-native-summary is-${escapeHtml(nativeReadiness.status || "blocked")}">
        <span>${escapeHtml(`原生 ${nativeReadiness.label || "原生宿主待接入"}`)}</span>
        <span>${escapeHtml(`验收 ${nativeReadiness.summary?.pass || 0}/${nativeReadiness.summary?.total || 0} · 分 ${nativeReadiness.score || 0}`)}</span>
      </div>
      <div class="snapshot-native-summary is-${escapeHtml(startupRestore.status || "planned")}">
        <span>${escapeHtml(`启动恢复 ${startupRestore.summary?.pass || 0}/${startupRestore.summary?.total || 0}`)}</span>
        <span>${escapeHtml(`浏览器 ${startupRestore.summary?.browserReady ? "就绪" : "待修复"} · 原生 ${startupRestore.summary?.nativeReady ? "已绑定" : "待绑定"}`)}</span>
      </div>
      <div class="snapshot-native-summary is-${escapeHtml(nativeHostLaunchPlan.status || "planned")}">
        <span>${escapeHtml(`宿主计划 ${nativeHostLaunchPlan.summary?.pass || 0}/${nativeHostLaunchPlan.summary?.total || 0}`)}</span>
        <span>${escapeHtml(`基线 ${nativeHostLaunchPlan.summary?.browserBaselineReady ? "就绪" : "待修复"} · 绑定 ${nativeHostLaunchPlan.summary?.hostBindingReady ? "就绪" : "待接入"}`)}</span>
      </div>
      ${
        thresholds.length
          ? `<div class="snapshot-stability-thresholds">${thresholds
              .map(
                (threshold) =>
                  `<span class="is-${escapeHtml(threshold.status || "pass")}" title="${escapeHtml(threshold.detail || "")}">${escapeHtml(`${threshold.label} ${threshold.value} / ${threshold.target}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      ${
        longTermMetrics.length
          ? `<div class="snapshot-longterm-metrics">${longTermMetrics
              .map(
                (metric) =>
                  `<span class="is-${escapeHtml(metric.status || "missing")}" title="${escapeHtml(metric.detail || "")}">${escapeHtml(`${metric.label} ${metric.value} / ${metric.target}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      ${
        nativeChecks.length
          ? `<div class="snapshot-native-checks">${nativeChecks
              .map(
                (check) =>
                  `<span class="is-${escapeHtml(check.status || "missing")}" title="${escapeHtml(check.detail || "")}">${escapeHtml(`${check.label} ${check.value} / ${check.target}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      ${
        signals.length
          ? `<div class="snapshot-stability-signals">${signals
              .map(
                (signal) =>
                  `<span class="is-${escapeHtml(signal.status || "good")}" title="${escapeHtml(signal.detail || "")}">${escapeHtml(`${signal.label} · ${signal.value}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      ${
        capabilityHighlights.length
          ? `<div class="snapshot-benchmark-capabilities">${capabilityHighlights
              .map(
                (capability) =>
                  `<span class="is-${escapeHtml(capability.status || "ready")}" title="${escapeHtml(capability.detail || "")}">${escapeHtml(`${capability.label} · ${formatSnapshotBenchmarkStatus(capability.status)}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      ${focus.length ? `<p>${escapeHtml(focus[0].detail || report.nextStep || "")}</p>` : `<p>${escapeHtml(report.nextStep || "")}</p>`}
    </div>
  `;
}

function formatSnapshotBenchmarkStatus(status) {
  const labels = {
    ahead: "领先",
    ready: "已覆盖",
    partial: "部分",
    gap: "缺口"
  };
  return labels[status] || status || "未知";
}

function renderWorkspaceSnapshotConvergenceReview() {
  const review = getWorkspaceSnapshotConvergenceReview(state, { filter: snapshotConvergenceFilter });
  if (!review.summary?.total) return "";
  const recommendations = (review.recommendations || []).slice(0, 2);
  const records = (review.records || []).slice(0, 3);
  const trends = (review.trends || []).slice(0, 3);
  const rollbackPaths = (review.rollbackPaths || []).slice(0, 3);
  const filters = review.filters || [];
  return `
    <div class="snapshot-convergence-panel is-${escapeHtml(review.status || "ready")}">
      <div class="snapshot-convergence-head">
        <div>
          <strong>快照收敛复盘</strong>
          <span>${escapeHtml(`${review.summary.total} 次 · 整版 ${review.summary.fullRestores} · 按盒 ${review.summary.boxRestores} · 警告 ${review.summary.warnings}`)}</span>
        </div>
        <button class="chip-button" type="button" data-snapshot-convergence-action="export-review">导出复盘</button>
      </div>
      <div class="snapshot-convergence-filters">
        ${filters
          .map(
            (filter) => `
              <button class="${filter.id === review.filter ? "is-active" : ""}" type="button" data-snapshot-convergence-filter="${escapeHtml(filter.id)}">
                ${escapeHtml(filter.label)}<span>${filter.count}</span>
              </button>
            `
          )
          .join("")}
      </div>
      ${recommendations.length ? `<p>${escapeHtml(recommendations[0])}</p>` : ""}
      ${
        trends.length
          ? `<div class="snapshot-convergence-trends">${trends
              .map(
                (trend) =>
                  `<span title="${escapeHtml(trend.snapshotName || trend.snapshotId)}">${escapeHtml(`${trend.snapshotName || trend.snapshotId} · ${trend.count} 次 · 警告 ${trend.warnings}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      ${
        rollbackPaths.length
          ? `<div class="snapshot-rollback-paths">${rollbackPaths
              .map(
                (path) =>
                  `<span class="${path.recommended ? "is-recommended" : ""}" title="${escapeHtml(path.detail || path.label)}">${escapeHtml(`${path.label} · ${path.estimatedActions || 0}`)}</span>`
              )
              .join("")}</div>`
          : ""
      }
      <ul>
        ${records
          .map(
            (record) => `
              <li class="is-${escapeHtml(record.status || "ready")}">
                <span>${escapeHtml(record.label || record.snapshotName || record.snapshotId)}</span>
                <small>${escapeHtml(`${formatTime(record.createdAt)} · ${record.impact?.issues || 0} 动作 · ${record.message || ""}`)}</small>
              </li>
            `
          )
          .join("")}
      </ul>
    </div>
  `;
}

function renderWorkspaceSnapshotVersionComparisons(snapshots) {
  if ((snapshots || []).length < 2) return "";
  const view = getWorkspaceSnapshotVersionComparisonBatch(state, { filter: snapshotVersionCompareFilter });
  const comparisons = view.comparisons || [];
  const summary = view.summary || {};
  const filters = view.filters || [];

  return `
    <div class="snapshot-version-panel">
      <div class="snapshot-version-head">
        <div>
          <strong>快照版本对比</strong>
          <span>${summary.totalPairs || 0} 组 · ${summary.changedPairs || 0} 组变化 · ${summary.totalChanges || 0} 处差异</span>
        </div>
        <button class="chip-button" type="button" data-snapshot-version-action="export-batch">导出批量对比</button>
      </div>
      <div class="snapshot-version-filters">
        ${filters
          .map(
            (filter) => `
              <button class="${filter.id === view.filter ? "is-active" : ""}" type="button" data-snapshot-version-filter="${escapeHtml(filter.id)}">
                ${escapeHtml(filter.label)}<span>${filter.count}</span>
              </button>
            `
          )
          .join("")}
      </div>
      <ul>
        ${
          comparisons.length
            ? comparisons.slice(0, 4).map(renderWorkspaceSnapshotVersionComparison).join("")
            : `<li><div><strong>当前筛选没有版本差异</strong><span>切换筛选查看其他快照版本对比。</span></div></li>`
        }
      </ul>
    </div>
  `;
}

function renderWorkspaceSnapshotVersionComparison(comparison) {
  const summary = comparison.summary || {};
  const boxChanges = (summary.changedBoxes || 0) + (summary.addedBoxes || 0) + (summary.removedBoxes || 0);
  const itemChanges = (summary.movedItems || 0) + (summary.addedItems || 0) + (summary.removedItems || 0);
  const chips = [
    summary.changedWorkspaceSettings ? `设置 ${summary.changedWorkspaceSettings}` : "",
    boxChanges ? `盒子 ${boxChanges}` : "",
    itemChanges ? `项目 ${itemChanges}` : ""
  ].filter(Boolean);
  const recommendation = (comparison.recommendations || [])[0] || "";
  const focusButtons = (comparison.focusTargets || [])
    .slice(0, 3)
    .map((target) => renderWorkspaceSnapshotDiagnosticTargetButton(target))
    .join("");
  const convergenceButtons = (comparison.convergenceActions || [])
    .slice(0, 2)
    .map(
      (action) => `
        <button class="chip-button ${action.requiresConfirmation ? "danger-action" : ""}" type="button"
          data-snapshot-action="converge-version"
          data-snapshot-id="${escapeHtml(action.snapshotId)}"
          data-snapshot-convergence-label="${escapeHtml(action.label || "收敛快照版本")}"
          title="${escapeHtml(action.detail || action.snapshotName || action.snapshotId)}"
        >${escapeHtml(action.label || "收敛")}</button>
      `
    )
    .join("");
  return `
    <li class="is-${escapeHtml(comparison.status || "clean")}">
      <div>
        <strong>${escapeHtml(`${comparison.snapshotName || comparison.snapshotId} vs ${comparison.compareSnapshotName || comparison.compareSnapshotId}`)}</strong>
        <span>${escapeHtml(`${summary.totalChanges || 0} 处差异${chips.length ? ` · ${chips.join(" · ")}` : ""}`)}</span>
        ${recommendation ? `<small>${escapeHtml(recommendation)}</small>` : ""}
      </div>
      <div class="snapshot-version-actions">
        ${focusButtons}
        ${convergenceButtons}
        <button class="chip-button" type="button" data-snapshot-action="compare-version" data-snapshot-id="${escapeHtml(comparison.snapshotId)}" data-compare-snapshot-id="${escapeHtml(comparison.compareSnapshotId)}">导出本组</button>
      </div>
    </li>
  `;
}

function renderWorkspaceSnapshotDiagnostics() {
  const view = getWorkspaceSnapshotDiagnosticView(state, { filter: snapshotDiagnosticFilter });
  const records = view.records || [];
  if (!view.summary.total) return "";
  const groups = (view.issueGroups || []).slice(0, 3);
  const suggestions = (view.repairSuggestions || []).slice(0, 3);

  return `
    <div class="snapshot-diagnostic-panel">
      <div class="snapshot-diagnostic-head">
        <div>
          <strong>快照诊断留痕</strong>
          <span>${view.summary.total} 条记录 · ${view.summary.warnings} 条警告 · ${view.summary.replayable} 条可重放</span>
        </div>
        <div class="snapshot-diagnostic-actions">
          <button class="chip-button" type="button" data-snapshot-diagnostic-action="export">导出诊断</button>
          <button class="chip-button" type="button" data-snapshot-diagnostic-action="clear">清理诊断</button>
        </div>
      </div>
      <div class="snapshot-diagnostic-filters">
        ${view.filters
          .map(
            (filter) => `
              <button class="${filter.id === view.filter ? "is-active" : ""}" type="button" data-snapshot-diagnostic-filter="${escapeHtml(filter.id)}">
                ${escapeHtml(filter.label)}<span>${filter.count}</span>
              </button>
            `
          )
          .join("")}
      </div>
      ${
        suggestions.length
          ? `<div class="snapshot-diagnostic-suggestions">${suggestions
              .map((suggestion) => renderWorkspaceSnapshotDiagnosticTargetButton(suggestion, { includeCount: true }))
              .join("")}</div>`
          : ""
      }
      ${
        groups.length
          ? `<div class="snapshot-diagnostic-groups">${groups
              .map(
                (group) => `
                  <span class="is-${escapeHtml(group.severity || "info")}" title="${escapeHtml(group.message || group.code)}">
                    ${escapeHtml(group.message || group.code)} · ${group.count}
                  </span>
                `
              )
              .join("")}</div>`
          : ""
      }
      <ul>
        ${records.length ? records.slice(0, 3).map(renderWorkspaceSnapshotDiagnostic).join("") : `<li><div><strong>当前筛选没有诊断记录</strong><span>切换筛选查看其他导入/恢复记录。</span></div></li>`}
      </ul>
    </div>
  `;
}

function renderWorkspaceSnapshotDiagnostic(record) {
  const kindLabel = record.kind === "restore" ? "恢复" : "导入";
  const summary = record.summary || {};
  const summaryText =
    record.kind === "restore"
      ? `${summary.changedBoxes || 0} 盒 · ${summary.movedItems || 0} 项 · 缺失 ${summary.missingItems || 0}`
      : `${summary.boxes || 0} 盒 · ${summary.items || 0} 项 · 映射 ${summary.boxMappings || 0}`;
  const issueCodes = (record.issues || [])
    .slice(0, 3)
    .map((issue) => issue.code)
    .filter(Boolean)
    .join(" · ");
  const recommendation = (record.recommendations || [])[0] || record.nextStep || "";
  const focusButtons = (record.focusTargets || [])
    .slice(0, 2)
    .map((target) => renderWorkspaceSnapshotDiagnosticTargetButton(target))
    .join("");

  return `
    <li class="is-${escapeHtml(record.status || "ready")}">
      <div>
        <strong>${escapeHtml(`${kindLabel}：${record.snapshotName || record.snapshotId || "布局快照"}`)}</strong>
        <span>${escapeHtml(`${formatTime(record.createdAt)} · ${summaryText}`)}</span>
        ${recommendation ? `<small>${escapeHtml(recommendation)}</small>` : ""}
        ${issueCodes ? `<small>${escapeHtml(issueCodes)}</small>` : ""}
      </div>
      <div class="snapshot-diagnostic-record-actions">
        ${focusButtons}
        ${
          record.replay
            ? `<button class="chip-button" type="button" data-snapshot-diagnostic-replay="${escapeHtml(record.replay.snapshotId)}" data-snapshot-diagnostic-replay-action="${escapeHtml(record.replay.action || "restore-snapshot")}" ${record.replay.boxId ? `data-snapshot-diagnostic-box-id="${escapeHtml(record.replay.boxId)}"` : ""}>${escapeHtml(record.replay.label || "按记录恢复")}</button>`
            : ""
        }
      </div>
    </li>
  `;
}

function renderWorkspaceSnapshotDiagnosticTargetButton(target, options = {}) {
  if (!target?.target) return "";
  const countText = options.includeCount && Number(target.count) > 0 ? ` ${Number(target.count)}` : "";
  const actionAttribute =
    target.action && target.action !== "focus" ? `data-snapshot-diagnostic-execute="${escapeHtml(target.action)}"` : "";
  return `
    <button class="chip-button" type="button"
      data-snapshot-diagnostic-focus="${escapeHtml(target.target)}"
      ${actionAttribute}
      ${target.snapshotId ? `data-snapshot-id="${escapeHtml(target.snapshotId)}"` : ""}
      title="${escapeHtml(target.detail || target.label || "定位")}"
    >${escapeHtml(`${target.label || "定位"}${countText}`)}</button>
  `;
}

function renderSnapshotImportPreview(preview = null) {
  const value = snapshotTransferInput.value.trim();
  if (!value && !preview) {
    snapshotImportPreview.innerHTML = "";
    return;
  }

  const importPreview = preview || getWorkspaceSnapshotImportPreview(state, value, { boxMappings: snapshotImportBoxMappings });
  if (!importPreview.valid) {
    snapshotImportPreview.innerHTML = `
      <div class="snapshot-import-preview is-invalid">
        <strong>${escapeHtml(importPreview.message)}</strong>
        <p>${escapeHtml(importPreview.nextStep)}</p>
      </div>
    `;
    return;
  }

  const issues = (importPreview.issues || []).slice(0, 4);
  snapshotImportPreview.innerHTML = `
    <div class="snapshot-import-preview${importPreview.status === "warning" ? " is-warning" : ""}">
      <strong>${escapeHtml(importPreview.message)}</strong>
      <p>${escapeHtml(`将导入为「${importPreview.resolved.name}」；${importPreview.summary.boxes} 盒 · ${importPreview.summary.items} 项`)}</p>
      ${
        issues.length
          ? `<ul>${issues.map((issue) => `<li class="is-${escapeHtml(issue.severity)}"><span>${escapeHtml(issue.message)}</span><small>${escapeHtml(issue.detail)}</small></li>`).join("")}</ul>`
          : `<p>${escapeHtml(importPreview.nextStep)}</p>`
      }
      ${renderSnapshotBoxMappingControls(importPreview)}
      ${(importPreview.issues || []).length > issues.length ? `<p>${escapeHtml(`另有 ${importPreview.issues.length - issues.length} 项导入提示`)}</p>` : ""}
    </div>
  `;
}

function renderSnapshotBoxMappingControls(importPreview) {
  const conflictSourceIds = new Set((importPreview.boxMappingConflicts || []).flatMap((conflict) => conflict.sourceBoxIds || []));
  const mappedRows = (importPreview.boxMappings || []).map((mapping) => ({
    fromBoxId: mapping.fromBoxId,
    fromTitle: mapping.fromTitle,
    toBoxId: mapping.toBoxId,
    reason: conflictSourceIds.has(mapping.fromBoxId) ? "conflict" : mapping.reason
  }));
  const unmappedRows = (importPreview.unmappedBoxes || []).map((box) => ({
    fromBoxId: box.id,
    fromTitle: box.title,
    toBoxId: snapshotImportBoxMappings[box.id] || "",
    reason: conflictSourceIds.has(box.id) ? "conflict" : "none"
  }));
  const rows = [...mappedRows, ...unmappedRows];
  if (!rows.length) return "";

  const currentBoxes = state.boxes || [];
  return `
    <div class="snapshot-box-mapping">
      <strong>跨设备盒子映射</strong>
      ${
        (importPreview.boxMappingConflicts || []).length
          ? `<button class="chip-button snapshot-mapping-action" type="button" data-snapshot-mapping-action="clear-conflicts">清除冲突映射</button>`
          : ""
      }
      <ul>
        ${rows
          .map(
            (row) => `
              <li class="${row.reason === "conflict" ? "is-conflict" : ""}">
                <span>${escapeHtml(row.fromTitle || row.fromBoxId)}</span>
                <select data-snapshot-box-map="${escapeHtml(row.fromBoxId)}" aria-label="${escapeHtml(`映射 ${row.fromTitle || row.fromBoxId}`)}">
                  <option value="">不映射</option>
                  ${currentBoxes
                    .map(
                      (box) =>
                        `<option value="${escapeHtml(box.id)}" ${box.id === row.toBoxId ? "selected" : ""}>${escapeHtml(box.title || box.id)}</option>`
                    )
                    .join("")}
                </select>
                <small>${row.reason === "conflict" ? "冲突" : row.reason === "manual" ? "手动" : row.reason === "rule" ? "规则复用" : row.reason === "title" ? "同名自动" : "未映射"}</small>
              </li>
            `
          )
          .join("")}
      </ul>
    </div>
  `;
}

function renderWorkspaceSnapshot(snapshot, compareSnapshot = null) {
  const diff = getWorkspaceSnapshotDiff(state, snapshot.id);
  const preview = getWorkspaceSnapshotRestorePreview(state, snapshot.id);
  const strategyComparison = getWorkspaceSnapshotRestoreStrategyComparison(state, snapshot.id);
  return `
    <div class="snapshot-row" data-snapshot-row="${escapeHtml(snapshot.id)}">
      <div>
        <strong>${escapeHtml(snapshot.name)}</strong>
        <p>${formatTime(snapshot.createdAt)} · ${snapshot.summary?.boxes || 0} 盒 · ${snapshot.summary?.items || 0} 项</p>
        <p class="snapshot-diff">${escapeHtml(diff.summary)}</p>
        ${renderWorkspaceSnapshotRestorePreview(preview)}
        ${renderWorkspaceSnapshotRestoreStrategyComparison(strategyComparison)}
        ${renderWorkspaceSnapshotBoxRestoreActions(snapshot)}
        ${renderWorkspaceSnapshotDiffDetails(diff)}
      </div>
      <div class="snapshot-actions">
        <button class="chip-button" type="button" data-snapshot-action="export" data-snapshot-id="${escapeHtml(snapshot.id)}">导出</button>
        <button class="chip-button" type="button" data-snapshot-action="rehearsal" data-snapshot-id="${escapeHtml(snapshot.id)}">演练报告</button>
        <button class="chip-button" type="button" data-snapshot-action="export-strategy" data-snapshot-id="${escapeHtml(snapshot.id)}">导出方案</button>
        ${
          compareSnapshot
            ? `<button class="chip-button" type="button" data-snapshot-action="compare-version" data-snapshot-id="${escapeHtml(snapshot.id)}" data-compare-snapshot-id="${escapeHtml(compareSnapshot.id)}">版本对比</button>`
            : ""
        }
        <button class="chip-button" type="button" data-snapshot-action="restore" data-snapshot-id="${escapeHtml(snapshot.id)}">${
          preview.risk?.level === "high" ? "复核高风险" : "预览并恢复"
        }</button>
        <button class="chip-button" type="button" data-snapshot-action="delete" data-snapshot-id="${escapeHtml(snapshot.id)}">删除</button>
      </div>
    </div>
  `;
}

function renderWorkspaceSnapshotBoxRestoreActions(snapshot) {
  const currentBoxIds = new Set((state.boxes || []).map((box) => box.id));
  const rows = (snapshot.boxes || [])
    .filter((box) => currentBoxIds.has(box.id))
    .map((box) => {
      const preview = getWorkspaceSnapshotBoxRestorePreview(state, snapshot.id, box.id);
      const changedCount =
        (preview.summary?.changedBoxes || 0) + (preview.summary?.incomingItems || 0) + (preview.summary?.outgoingItems || 0);
      return {
        id: box.id,
        title: box.title || box.id,
        changedCount,
        missingItems: preview.summary?.missingItems || 0,
        disabled: !preview.valid || !changedCount
      };
    })
    .filter((row) => !row.disabled)
    .slice(0, 4);
  if (!rows.length) return "";

  return `
    <div class="snapshot-box-restore-actions">
      <span>按盒恢复</span>
      ${rows
        .map(
          (row) => `
            <button class="chip-button" type="button" data-snapshot-action="restore-box" data-snapshot-id="${escapeHtml(snapshot.id)}" data-snapshot-box-id="${escapeHtml(row.id)}" title="${escapeHtml(`恢复 ${row.title}`)}">
              ${escapeHtml(`${row.title} ${row.changedCount}${row.missingItems ? ` / 缺失 ${row.missingItems}` : ""}`)}
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function renderWorkspaceSnapshotRestorePreview(preview) {
  if (!preview?.valid) return "";
  const risk = preview.risk || {};
  const summary = preview.summary || {};
  const suggestions = (preview.repairSuggestions || []).filter((entry) => entry.id !== "restore-preview-clean").slice(0, 2);
  const reasons = (risk.reasons || []).slice(0, 2).join(" · ");
  const missingAudit = preview.missingItemAudit;
  const isPendingHighRisk = risk.level === "high" && pendingHighRiskSnapshotId === preview.snapshotId;
  return `
    <div class="snapshot-risk-preview is-${escapeHtml(risk.level || "none")}">
      <div>
        <strong>${escapeHtml(preview.message || "恢复前风险")}</strong>
        <span>${escapeHtml(`评分 ${risk.score || 0} · ${summary.changedBoxes || 0} 盒 · ${summary.movedItems || 0} 项 · 缺失 ${summary.missingItems || 0}`)}</span>
        ${reasons ? `<small>${escapeHtml(reasons)}</small>` : ""}
        ${missingAudit?.summary?.total ? `<small>${escapeHtml(missingAudit.message || "")}</small>` : ""}
      </div>
      ${
        suggestions.length
          ? `<div class="snapshot-risk-actions">${suggestions
              .map((suggestion) =>
                renderWorkspaceSnapshotDiagnosticTargetButton({
                  ...suggestion,
                  snapshotId: suggestion.snapshotId || preview.snapshotId
                })
              )
              .join("")}</div>`
          : ""
      }
      ${
        isPendingHighRisk
          ? `<div class="snapshot-risk-confirm">
              <strong>高风险恢复需要确认</strong>
              <span>${escapeHtml(preview.nextStep || "请先复核风险，再确认恢复。")}</span>
              <button class="chip-button danger-action" type="button" data-snapshot-action="confirm-restore" data-snapshot-id="${escapeHtml(preview.snapshotId)}">确认恢复</button>
            </div>`
          : ""
      }
    </div>
  `;
}

function renderWorkspaceSnapshotRestoreStrategyComparison(comparison) {
  if (!comparison?.valid) return "";
  const strategies = (comparison.strategies || []).slice(0, 4);
  if (!strategies.length) return "";
  const recommended = strategies.find((strategy) => strategy.recommended);
  return `
    <div class="snapshot-strategy-panel is-${escapeHtml(comparison.status || "ready")}">
      <div class="snapshot-strategy-head">
        <strong>恢复方案对比</strong>
        <span>${escapeHtml(recommended ? `推荐：${recommended.label}` : comparison.nextStep || "复核差异后选择方案")}</span>
      </div>
      <ul>
        ${strategies
          .map(
            (strategy) => `
              <li class="${strategy.recommended ? "is-recommended" : ""}">
                <span>${escapeHtml(strategy.label || strategy.id)}</span>
                <small>${escapeHtml(`${strategy.estimatedActions || 0} 动作 · 风险 ${strategy.riskLabel || strategy.riskLevel || "无"} · ${strategy.detail || ""}`)}</small>
              </li>
            `
          )
          .join("")}
      </ul>
    </div>
  `;
}

function renderWorkspaceSnapshotDiffDetails(diff) {
  const lines = getWorkspaceSnapshotDiffLines(diff).slice(0, 4);
  if (!lines.length) return "";

  const total =
    (diff.details?.workspaceSettings?.length || 0) +
    (diff.details?.boxes?.length || 0) +
    (diff.details?.movedItems?.length || 0) +
    (diff.details?.missingItems?.length || 0);
  const more = total > lines.length ? `<li>另有 ${total - lines.length} 项变化</li>` : "";

  return `
    <ul class="snapshot-detail-list">
      ${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
      ${more}
    </ul>
  `;
}

function getWorkspaceSnapshotDiffLines(diff) {
  const details = diff.details || {};
  const lines = [];

  for (const setting of details.workspaceSettings || []) {
    lines.push(`${setting.label}: ${setting.current} -> ${setting.snapshot}`);
  }

  for (const box of details.boxes || []) {
    const changes = (box.changes || []).map((change) => change.label).join("、");
    lines.push(`${box.title}: ${changes}`);
  }

  for (const item of details.movedItems || []) {
    lines.push(`${item.name}: ${item.fromBoxTitle} -> ${item.toBoxTitle}`);
  }

  for (const item of details.missingItems || []) {
    lines.push(`${item.name}: 当前不存在`);
  }

  return lines;
}

function renderArrangePlan() {
  const plan = state.lastArrangePlan;
  const renamePreviewMarkup = renderRenamePreview();
  const renameResultMarkup = renderRenameExecutionResult();
  const scopedRefreshMarkup = renderScopedRefreshDiff();
  const desktopPathCopyMarkup = renderDesktopPathCopyPanel();
  const desktopPropertiesMarkup = renderDesktopPropertiesPanel();
  const desktopDeleteMarkup = renderDesktopDeletePreviewPanel();
  const arrangePortalOpenMarkup = renderPortalOpenPanel({ source: "arrange-preflight" });
  const arrangePortalOpenObservationMarkup = renderPortalOpenObservationPanel({ source: "arrange-preflight" });
  const arrangePortalOpenReconcileMarkup = renderPortalOpenReconcilePanel({ source: "arrange-preflight" });
  const arrangePortalOpenDiagnosticMarkup = renderPortalOpenDiagnosticPanel({ source: "arrange-preflight" });
  const arrangePortalOpenHistoryMarkup = renderPortalOpenHistoryPanel({ source: "arrange-preflight" });
  clearPlanBtn.disabled = !plan;
  preflightPlanBtn.disabled = !plan;

  if (!plan) {
    arrangePlanPanel.innerHTML = `
      ${renderConflictStrategyControl()}
      ${scopedRefreshMarkup}
      ${desktopPathCopyMarkup}
      ${desktopPropertiesMarkup}
      ${desktopDeleteMarkup}
      ${arrangePortalOpenMarkup}
      ${arrangePortalOpenObservationMarkup}
      ${arrangePortalOpenReconcileMarkup}
      ${arrangePortalOpenDiagnosticMarkup}
      ${arrangePortalOpenHistoryMarkup}
      ${renamePreviewMarkup}
      ${renameResultMarkup}
      <p class="selection-summary">扫描真实桌面并完成分盒后，可生成整理预案。预案只做路径规划、冲突检测和撤销清单，不会移动文件。</p>
    `;
    return;
  }

  const previewActions = getArrangePlanPreviewActions(plan);

  arrangePlanPanel.innerHTML = `
    ${renderConflictStrategyControl()}
    ${scopedRefreshMarkup}
    ${desktopPathCopyMarkup}
    ${desktopPropertiesMarkup}
    ${desktopDeleteMarkup}
    ${arrangePortalOpenMarkup}
    ${arrangePortalOpenObservationMarkup}
    ${arrangePortalOpenReconcileMarkup}
    ${arrangePortalOpenDiagnosticMarkup}
    ${arrangePortalOpenHistoryMarkup}
    ${renamePreviewMarkup}
    ${renameResultMarkup}
    <div class="plan-summary">
      <span><strong>${plan.summary.ready}</strong>可移动</span>
      <span><strong>${plan.summary.conflicts}</strong>冲突</span>
      <span><strong>${plan.summary.skipped}</strong>跳过</span>
    </div>
    <p class="plan-target" title="${escapeHtml(plan.targetRoot)}">${escapeHtml(plan.targetRoot)}</p>
    <div class="plan-list">
      ${
        previewActions.length
          ? previewActions.map((action) => renderPlanAction(action)).join("")
          : `<div class="empty-box">当前没有可移动或冲突项目</div>`
      }
    </div>
    <p class="plan-note">已生成 ${plan.undoManifest.length} 条撤销动作；同名策略为 ${escapeHtml(CONFLICT_STRATEGY_LABELS[plan.conflictStrategy] || plan.conflictStrategy)}。</p>
    ${renderExecutionPreview()}
  `;
}

function getArrangePlanPreviewActions(plan) {
  const previewActions = plan.actions.filter((action) => action.status !== "skipped").slice(0, 6);
  if (!arrangePlanFocusActionId || previewActions.some((action) => action.id === arrangePlanFocusActionId)) {
    return previewActions;
  }

  const focusedAction = plan.actions.find((action) => action.id === arrangePlanFocusActionId);
  return focusedAction ? [...previewActions, focusedAction] : previewActions;
}

function renderDesktopDeletePreviewPanel() {
  if (state.lastDesktopDeleteResult) {
    const result = state.lastDesktopDeleteResult;
    const action = result.action || result.changes?.[0]?.action || {};
    const trash = result.trash || result.changes?.[0]?.trash || {};
    const resultCount = Number(result.summary?.movedToTrash) || result.changes?.length || 1;
    return `
      <div class="desktop-delete-panel">
        <div class="desktop-delete-head">
          <div>
            <strong>${escapeHtml(resultCount > 1 ? `已暂存 ${resultCount} 项` : action.name || "桌面项目")}</strong>
            <p title="${escapeHtml(action.path || "")}">${escapeHtml(action.path || "")}</p>
          </div>
          <span>已暂存</span>
        </div>
        <p class="desktop-delete-path" title="${escapeHtml(trash.path || "")}">暂存位置：${escapeHtml(trash.path || "-")}</p>
        ${renderDesktopDeleteNameList(result.changes?.map((change) => change.name) || [])}
        <p>${escapeHtml(resultCount > 1 ? `${resultCount} 个项目已移动到 ClearDesker 暂存区，可用下方确认短语恢复到原路径；不会永久删除。` : "项目已移动到 ClearDesker 暂存区，可用下方确认短语恢复到原路径；不会永久删除。")}</p>
        <button id="reconcileDeleteBtn" class="chip-button reconcile-button" type="button">核对暂存结果</button>
        ${renderDesktopDeleteReconcileResult()}
        <div class="danger-confirm">
          <label>
            <span>输入 ${DELETE_UNDO_CONFIRMATION} 从暂存区恢复</span>
            <input id="deleteUndoConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
          </label>
          <button id="undoDeleteBtn" class="danger-action" type="button" disabled>从暂存区恢复</button>
        </div>
      </div>
    `;
  }

  if (state.lastDesktopDeleteUndoResult) {
    const result = state.lastDesktopDeleteUndoResult;
    const action = result.action || result.changes?.[0]?.action || {};
    const restored = Number(result.summary?.restored) || result.changes?.length || 1;
    return `
      <div class="desktop-delete-panel">
        <div class="desktop-delete-head">
          <div>
            <strong>${escapeHtml(restored > 1 ? `已恢复 ${restored} 项` : action.name || "桌面项目")}</strong>
            <p title="${escapeHtml(action.toPath || "")}">${escapeHtml(action.toPath || "")}</p>
          </div>
          <span>已恢复</span>
        </div>
        ${renderDesktopDeleteNameList(result.changes?.map((change) => change.name) || [])}
        <p>${escapeHtml(restored > 1 ? `${restored} 个暂存区项目已恢复到原路径。` : "暂存区项目已恢复到原路径。")}</p>
      </div>
    `;
  }

  const preview = state.lastDesktopDeletePreview;
  if (!preview) return "";

  const isBatch = Array.isArray(preview.actions);
  const action = isBatch ? preview.actions[0] || {} : preview.action || {};
  if (preview.summary?.blocked > 0 || (!isBatch && action.status !== "ready")) {
    const blockedRows = isBatch ? preview.actions.filter((entry) => entry.status !== "ready").slice(0, 4) : [];
    return `
      <div class="desktop-delete-panel is-blocked">
        <div class="desktop-delete-head">
          <strong>${escapeHtml(isBatch ? "批量删除预案" : action.name || "删除预案")}</strong>
          <span>已阻断</span>
        </div>
        <p>${escapeHtml(isBatch ? `${preview.summary.blocked} 项阻断，暂不显示执行入口。` : action.reason || "无法生成删除预案")}</p>
        ${renderDesktopDeleteNameList(blockedRows.map((entry) => `${entry.name || entry.path || "桌面项目"} · ${entry.reason || "阻断"}`))}
      </div>
    `;
  }

  if (isBatch) {
    return `
      <div class="desktop-delete-panel">
        <div class="desktop-delete-head">
          <div>
            <strong>${escapeHtml(`批量删除预案 · ${preview.summary.ready} 项`)}</strong>
            <p>${escapeHtml(state.lastDesktopScan?.path || "真实桌面")}</p>
          </div>
          <span>可暂存</span>
        </div>
        <div class="desktop-delete-grid">
          <span><strong>${Number(preview.summary.total) || 0}</strong>总数</span>
          <span><strong>${Number(preview.summary.ready) || 0}</strong>可暂存</span>
          <span><strong>${Number(preview.summary.blocked) || 0}</strong>阻断</span>
        </div>
        ${renderDesktopDeleteNameList(preview.actions.map((entry) => entry.name || entry.path || "桌面项目"))}
        <p>执行后会将这些项目移动到桌面根目录下的 .cleardesker-trash 暂存区，可撤销；不会永久删除。</p>
        ${
          preview.deleteToken
            ? `<div class="danger-confirm">
                <label>
                  <span>输入 ${DELETE_CONFIRMATION} 将 ${Number(preview.summary.ready) || 0} 项移动到 ClearDesker 暂存区</span>
                  <input id="deleteConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
                </label>
                <button id="executeDeleteBtn" class="danger-action" type="button" disabled>移动 ${Number(preview.summary.ready) || 0} 项到暂存区</button>
              </div>`
            : ""
        }
      </div>
    `;
  }

  const kindLabel = action.kind === "folder" ? "文件夹" : action.kind === "shortcut" ? "快捷方式" : "文件";
  const sizeLabel = action.kind === "folder" ? `${Number(action.childCount) || 0} 项` : action.size || "";
  return `
    <div class="desktop-delete-panel">
      <div class="desktop-delete-head">
        <div>
          <strong>${escapeHtml(action.name || "删除预案")}</strong>
          <p title="${escapeHtml(action.path || "")}">${escapeHtml(action.path || "")}</p>
        </div>
        <span>可暂存</span>
      </div>
      <div class="desktop-delete-grid">
        <span><strong>${escapeHtml(kindLabel)}</strong>类型</span>
        <span><strong>${escapeHtml(sizeLabel || "-")}</strong>大小</span>
        <span><strong>${escapeHtml(action.parentPath || "-")}</strong>所在位置</span>
      </div>
      <p>执行后会移动到桌面根目录下的 .cleardesker-trash 暂存区，可撤销；不会永久删除。</p>
      ${
        preview.deleteToken
          ? `<div class="danger-confirm">
              <label>
                <span>输入 ${DELETE_CONFIRMATION} 将项目移动到 ClearDesker 暂存区</span>
                <input id="deleteConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
              </label>
              <button id="executeDeleteBtn" class="danger-action" type="button" disabled>移动到暂存区</button>
            </div>`
          : ""
      }
    </div>
  `;
}

function renderDesktopDeleteReconcileResult() {
  const result = state.lastDesktopDeleteReconcileResult;
  if (!result) return "";

  return `
    <div class="reconcile-summary">
      <span><strong>${result.summary.verified}</strong>已暂存</span>
      <span><strong>${result.summary.pending}</strong>未完成</span>
      <span><strong>${result.summary.duplicate + result.summary.missing}</strong>异常</span>
    </div>
  `;
}

function renderDesktopDeleteNameList(names = []) {
  const visibleNames = names.filter(Boolean).slice(0, 5);
  if (!visibleNames.length) return "";
  const overflow = names.length - visibleNames.length;
  return `
    <div class="desktop-delete-list">
      ${visibleNames.map((name) => `<span title="${escapeHtml(name)}">${escapeHtml(name)}</span>`).join("")}
      ${overflow > 0 ? `<span>另有 ${overflow} 项</span>` : ""}
    </div>
  `;
}

function renderDesktopPathCopyPanel() {
  const result = state.lastDesktopPathCopyResult;
  if (!result) return "";
  const values = Array.isArray(result.values)
    ? result.values
    : Array.isArray(result.paths)
      ? result.paths
      : result.path
        ? [result.path]
        : [];
  const isBatch = values.length > 1;
  const text = result.path || values.join("\n");
  const isNameCopy = result.kind === "names";
  const title = result.kind === "list" ? "桌面项目清单" : isNameCopy ? "桌面项目名称" : "桌面项目路径";

  return `
    <div class="desktop-path-copy-panel${result.copied ? "" : " is-fallback"}">
      <div class="desktop-path-copy-head">
        <div>
          <strong>${escapeHtml(result.name || title)}</strong>
          <span>${escapeHtml(result.copied ? "已复制" : "手动复制")}</span>
        </div>
        <time>${escapeHtml(formatTime(result.copiedAt))}</time>
      </div>
      <label>
        <span class="sr-only">${escapeHtml(title)}</span>
        ${
          isBatch
            ? `<textarea readonly rows="${Math.min(values.length, 6)}">${escapeHtml(text)}</textarea>`
            : `<input type="text" readonly value="${escapeHtml(text)}" />`
        }
      </label>
      ${result.error ? `<p>${escapeHtml(result.error)}</p>` : ""}
    </div>
  `;
}

function renderDesktopPropertiesPanel() {
  const result = state.lastDesktopProperties;
  if (!result) return "";

  if (Array.isArray(result.actions)) {
    const actions = result.actions || [];
    const blocked = Number(result.summary?.blocked) || 0;
    const available = Number(result.summary?.available) || 0;
    const total = Number(result.summary?.total) || actions.length;
    const folderCount = actions.filter((action) => action.kind === "folder" && action.status === "ok").length;
    const fileCount = actions.filter((action) => action.status === "ok" && action.kind !== "folder").length;

    return `
      <div class="desktop-properties-panel${blocked > 0 ? " is-blocked" : ""}">
        <div class="desktop-properties-head">
          <div>
            <strong>${escapeHtml(`批量属性 · ${total} 项`)}</strong>
            <p>${escapeHtml(state.lastDesktopScan?.path || "真实桌面")}</p>
          </div>
          <span>${escapeHtml(blocked > 0 ? "部分阻断" : "只读属性")}</span>
        </div>
        <dl class="desktop-properties-grid">
          <div>
            <dt>总数</dt>
            <dd>${total}</dd>
          </div>
          <div>
            <dt>可读取</dt>
            <dd>${available}</dd>
          </div>
          <div>
            <dt>阻断</dt>
            <dd>${blocked}</dd>
          </div>
          <div>
            <dt>类型</dt>
            <dd>${escapeHtml(`${fileCount} 文件 / ${folderCount} 文件夹`)}</dd>
          </div>
        </dl>
        ${renderDesktopPropertiesList(actions)}
      </div>
    `;
  }

  const action = result.action || {};
  if (result.summary?.blocked > 0 || action.status !== "ok") {
    return `
      <div class="desktop-properties-panel is-blocked">
        <div class="desktop-properties-head">
          <strong>${escapeHtml(action.name || "桌面项目属性")}</strong>
          <span>已阻断</span>
        </div>
        <p>${escapeHtml(action.reason || "无法读取属性")}</p>
      </div>
    `;
  }

  const kindLabel = action.kind === "folder" ? "文件夹" : action.kind === "shortcut" ? "快捷方式" : "文件";
  const rows = [
    ["类型", kindLabel],
    ["大小", action.kind === "folder" ? `${Number(action.childCount) || 0} 项` : action.size || ""],
    ["扩展名", action.extension ? `.${action.extension}` : "无"],
    ["修改时间", formatDateTime(action.modifiedAt)],
    ["创建时间", formatDateTime(action.createdAt)],
    ["访问时间", formatDateTime(action.accessedAt)]
  ];

  return `
    <div class="desktop-properties-panel">
      <div class="desktop-properties-head">
        <div>
          <strong>${escapeHtml(action.name || "桌面项目属性")}</strong>
          <p title="${escapeHtml(action.path || "")}">${escapeHtml(action.path || "")}</p>
        </div>
        <span>只读属性</span>
      </div>
      <dl class="desktop-properties-grid">
        ${rows
          .map(
            ([label, value]) => `
              <div>
                <dt>${escapeHtml(label)}</dt>
                <dd>${escapeHtml(value || "-")}</dd>
              </div>
            `
          )
          .join("")}
      </dl>
    </div>
  `;
}

function renderDesktopPropertiesList(actions = []) {
  const visibleActions = actions.slice(0, 5);
  const overflow = actions.length - visibleActions.length;
  if (!visibleActions.length) return "";

  return `
    <div class="desktop-properties-list">
      ${visibleActions
        .map((action) => {
          const blocked = action.status !== "ok";
          const kindLabel = action.kind === "folder" ? "文件夹" : action.kind === "shortcut" ? "快捷方式" : "文件";
          const detail = blocked
            ? action.reason || "阻断"
            : action.kind === "folder"
              ? `${Number(action.childCount) || 0} 项`
              : action.size || "-";
          return `<span class="${blocked ? "is-blocked" : ""}" title="${escapeHtml(action.path || action.name || "")}">${escapeHtml(
            `${action.name || action.path || "桌面项目"} · ${blocked ? detail : `${kindLabel} · ${detail}`}`
          )}</span>`;
        })
        .join("")}
      ${overflow > 0 ? `<span>另有 ${overflow} 项</span>` : ""}
    </div>
  `;
}

function renderScopedRefreshDiff() {
  const scan = state.lastDesktopScan;
  const diff = scan?.scopedDiff;
  if (!scan?.scopedBoxId || !diff) return "";

  const details = [
    diff.addedNames?.length ? `新增：${diff.addedNames.join("、")}` : "",
    diff.removedNames?.length ? `移除：${diff.removedNames.join("、")}` : "",
    diff.updatedNames?.length ? `更新：${diff.updatedNames.join("、")}` : ""
  ].filter(Boolean);
  const detailText = details.length ? details.join("；") : "当前盒子内容未变化";

  return `
    <div class="scoped-refresh-panel">
      <div class="scoped-refresh-head">
        <strong>${escapeHtml(scan.scopedBoxTitle || "当前盒子")} 刷新差异</strong>
        <span>${escapeHtml(formatTime(scan.scannedAt))}</span>
      </div>
      <div class="scoped-refresh-stats">
        <span><strong>${Number(diff.added) || 0}</strong>新增</span>
        <span><strong>${Number(diff.removed) || 0}</strong>移除</span>
        <span><strong>${Number(diff.updated) || 0}</strong>更新</span>
        <span><strong>${Number(diff.unchanged) || 0}</strong>保留</span>
      </div>
      <p title="${escapeHtml(detailText)}">${escapeHtml(detailText)}</p>
    </div>
  `;
}

function renderRenamePreview() {
  const preview = state.lastRenamePreview;
  if (!preview) return "";
  if (Array.isArray(preview.actions)) return renderBatchRenamePreview(preview);

  const action = preview.action || {};
  const status = action.status || "blocked";
  const statusLabel =
    status === "ready" ? "可重命名" : status === "draft" ? "待预检" : "已阻断";
  const detail =
    status === "ready"
      ? action.toPath
      : action.reason || "请修改新名称后重新预检";

  return `
    <div class="rename-preview-panel is-${escapeHtml(status)}">
      <div class="rename-preview-head">
        <div>
          <strong>${escapeHtml(action.name || "重命名项目")}</strong>
          <p title="${escapeHtml(action.fromPath || "")}">${escapeHtml(action.fromPath || "缺少真实路径")}</p>
        </div>
        <span>${escapeHtml(statusLabel)}</span>
      </div>
      <label class="rename-preview-field">
        <span>新名称</span>
        <input id="renamePreviewNameInput" type="text" value="${escapeHtml(action.proposedName || action.name || "")}" autocomplete="off" spellcheck="false" />
      </label>
      <p class="rename-preview-target" title="${escapeHtml(detail)}">${escapeHtml(detail)}</p>
      ${renderRenameExecutionControls(preview)}
      <div class="rename-preview-actions">
        <button id="renamePreviewBtn" class="chip-button" type="button">预检</button>
        <button id="clearRenamePreviewBtn" class="chip-button" type="button">关闭</button>
      </div>
    </div>
  `;
}

function renderBatchRenamePreview(preview) {
  const actions = preview.actions || [];
  const summary = preview.summary || {};
  const blocked = Number(summary.blocked) || 0;
  const ready = Number(summary.ready) || 0;
  const draft = Number(summary.draft) || 0;
  const status = blocked > 0 ? "blocked" : ready > 0 ? "ready" : "draft";
  const statusLabel = status === "ready" ? "预检通过" : status === "draft" || draft > 0 ? "待预检" : "已阻断";
  const total = Number(summary.total) || actions.length;

  return `
    <div class="rename-preview-panel is-${escapeHtml(status)}">
      <div class="rename-preview-head">
        <div>
          <strong>${escapeHtml(`批量重命名预案 · ${total} 项`)}</strong>
          <p title="${escapeHtml(preview.desktopRoot || "")}">${escapeHtml(preview.desktopRoot || "真实桌面")}</p>
        </div>
        <span>${escapeHtml(statusLabel)}</span>
      </div>
      <div class="rename-batch-fields">
        <label class="rename-preview-field">
          <span>统一前缀</span>
          <input id="batchRenamePrefixInput" type="text" value="${escapeHtml(preview.strategy?.prefix || "")}" autocomplete="off" spellcheck="false" />
        </label>
        <label class="rename-preview-field">
          <span>起始序号</span>
          <input id="batchRenameStartInput" type="number" min="1" step="1" value="${escapeHtml(preview.strategy?.startIndex || 1)}" />
        </label>
      </div>
      <div class="rename-batch-summary">
        <span><strong>${ready}</strong>可重命名</span>
        <span><strong>${blocked}</strong>阻断</span>
        <span><strong>${draft}</strong>待预检</span>
      </div>
      ${renderBatchRenameActionList(actions)}
      <p class="rename-preview-target">${preview.renameToken && blocked === 0 && ready === total ? "服务端 dry-run 已通过，输入确认短语后可执行真实批量重命名。" : "先生成服务端 dry-run 预案，存在阻断时不会显示执行入口。"}</p>
      ${renderRenameExecutionControls(preview)}
      <div class="rename-preview-actions">
        <button id="renamePreviewBtn" class="chip-button" type="button">预检</button>
        <button id="clearRenamePreviewBtn" class="chip-button" type="button">关闭</button>
      </div>
    </div>
  `;
}

function renderBatchRenameActionList(actions = [], options = {}) {
  const visibleActions = actions.slice(0, 5);
  const overflow = actions.length - visibleActions.length;
  if (!visibleActions.length) return "";

  return `
    <div class="rename-batch-list">
      ${visibleActions
        .map((action) => {
          const blocked = action.status === "blocked";
          const statusText = blocked ? action.reason || "阻断" : action.status === "draft" ? "待预检" : options.readyLabel || "可重命名";
          return `<span class="${blocked ? "is-blocked" : ""}" title="${escapeHtml(action.toPath || action.fromPath || "")}">${escapeHtml(
            `${action.name || "桌面项目"} -> ${action.proposedName || "-"} · ${statusText}`
          )}</span>`;
        })
        .join("")}
      ${overflow > 0 ? `<span>另有 ${overflow} 项</span>` : ""}
    </div>
  `;
}

function renderRenameExecutionControls(preview) {
  if (Array.isArray(preview?.actions)) {
    const total = Number(preview.summary?.total) || preview.actions.length;
    const ready = Number(preview.summary?.ready) || 0;
    if (preview.summary?.blocked > 0 || ready !== total || !preview.renameToken) return "";

    return `
      <div class="danger-confirm">
        <label>
          <span>输入 ${RENAME_CONFIRMATION} 执行真实批量重命名 ${ready} 项</span>
          <input id="renameConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
        </label>
        <button id="executeRenameBtn" class="danger-action" type="button" disabled>执行批量重命名</button>
      </div>
    `;
  }
  if (preview?.summary?.blocked > 0 || preview?.action?.status !== "ready" || !preview.renameToken) return "";

  return `
    <div class="danger-confirm">
      <label>
        <span>输入 ${RENAME_CONFIRMATION} 执行真实重命名</span>
        <input id="renameConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
      </label>
      <button id="executeRenameBtn" class="danger-action" type="button" disabled>执行真实重命名</button>
    </div>
  `;
}

function renderRenameExecutionResult() {
  if (state.lastRenameResult) {
    if (state.lastRenameResult.mode === "execute-error") {
      return renderRenameExecutionFailure(state.lastRenameResult);
    }
    if (Array.isArray(state.lastRenameResult.actions)) {
      const count = Number(state.lastRenameResult.summary?.renamed) || state.lastRenameResult.actions.length || 0;
      return `
        <div class="execution-result">
          真实批量重命名完成：${count} 项
        </div>
        ${renderBatchRenameActionList(state.lastRenameResult.actions, { readyLabel: "已重命名" })}
        <button id="reconcileRenameBtn" class="chip-button reconcile-button" type="button">核对重命名结果</button>
        ${renderRenameReconcileResult()}
        <div class="danger-confirm">
          <label>
            <span>输入 ${RENAME_UNDO_CONFIRMATION} 撤销上次真实批量重命名</span>
            <input id="renameUndoConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
          </label>
          <button id="undoRenameBtn" class="danger-action" type="button" disabled>撤销批量重命名</button>
        </div>
      `;
    }
    const action = state.lastRenameResult.action || {};
    return `
      <div class="execution-result">
        真实重命名完成：${escapeHtml(action.name || "")} -> ${escapeHtml(action.proposedName || "")}
      </div>
      <button id="reconcileRenameBtn" class="chip-button reconcile-button" type="button">核对重命名结果</button>
      ${renderRenameReconcileResult()}
      <div class="danger-confirm">
        <label>
          <span>输入 ${RENAME_UNDO_CONFIRMATION} 撤销上次真实重命名</span>
          <input id="renameUndoConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
        </label>
        <button id="undoRenameBtn" class="danger-action" type="button" disabled>撤销真实重命名</button>
      </div>
    `;
  }
  if (state.lastRenameUndoResult) {
    if (Array.isArray(state.lastRenameUndoResult.actions)) {
      const count = Number(state.lastRenameUndoResult.summary?.restored) || state.lastRenameUndoResult.actions.length || 0;
      return `<p class="execution-result">批量重命名撤销完成：${count} 项</p>`;
    }
    const action = state.lastRenameUndoResult.action || {};
    return `<p class="execution-result">重命名撤销完成：${escapeHtml(action.name || "")} -> ${escapeHtml(action.proposedName || "")}</p>`;
  }
  return "";
}

function renderRenameExecutionFailure(result = {}) {
  const actions = Array.isArray(result.actions) ? result.actions : result.action ? [result.action] : [];
  const isBatch = result.batch || actions.length > 1;
  const failed = Number(result.summary?.failed) || actions.length || 1;
  const action = result.action || actions[0] || {};
  const title = isBatch
    ? `真实批量重命名失败：${failed} 项需核对`
    : `真实重命名失败：${action.name || "桌面项目"}${action.proposedName ? ` -> ${action.proposedName}` : ""}`;

  return `
    <div class="execution-result is-error">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(result.message || "真实重命名执行失败")}</p>
      ${result.detail ? `<p>${escapeHtml(result.detail)}</p>` : ""}
      <p>${escapeHtml(result.recovery || "请核对源/目标路径确认当前桌面状态。")}</p>
    </div>
    ${isBatch ? renderBatchRenameActionList(actions, { readyLabel: "需核对" }) : ""}
    ${renderRenameRollbackErrors(result.rollbackErrors)}
    <button id="reconcileRenameBtn" class="chip-button reconcile-button" type="button">核对重命名结果</button>
    ${renderRenameRetryControl(result)}
    ${renderRenameReconcileResult()}
  `;
}

function renderRenameRollbackErrors(errors = []) {
  const visibleErrors = Array.isArray(errors) ? errors.slice(0, 3) : [];
  if (!visibleErrors.length) return "";
  const overflow = errors.length - visibleErrors.length;

  return `
    <div class="rename-rollback-list">
      ${visibleErrors.map((error) => `<span title="${escapeHtml(String(error))}">${escapeHtml(String(error))}</span>`).join("")}
      ${overflow > 0 ? `<span>另有 ${overflow} 项回滚异常</span>` : ""}
    </div>
  `;
}

function renderRenameReconcileResult() {
  const result = state.lastRenameReconcileResult;
  if (!result) return "";

  return `
    <div class="reconcile-summary">
      <span><strong>${result.summary.verified}</strong>已确认</span>
      <span><strong>${result.summary.pending}</strong>未完成</span>
      <span><strong>${result.summary.duplicate + result.summary.missing}</strong>异常</span>
    </div>
    ${renderRenameReconcileChecks(result)}
  `;
}

function renderRenameRetryControl(result = {}) {
  const actions = getRenameRetryCandidateActions(result, state.lastRenameReconcileResult);
  if (!actions.length && state.lastRenameReconcileResult) {
    return `<p class="rename-retry-note">核对显示全部目标已完成，无需重新预检。</p>`;
  }
  if (!actions.length) return "";
  const label = state.lastRenameReconcileResult ? `重新预检未完成 ${actions.length} 项` : `重新预检失败 ${actions.length} 项`;
  return `
    <div class="rename-recovery-actions">
      <button id="retryRenameFailureBtn" class="chip-button" type="button">${escapeHtml(label)}</button>
    </div>
  `;
}

function renderRenameReconcileChecks(result = {}) {
  const checks = Array.isArray(result.checks) ? result.checks : [];
  if (!checks.length) return "";
  const visibleChecks = checks.slice(0, 5);
  const overflow = checks.length - visibleChecks.length;

  return `
    <div class="rename-reconcile-list">
      ${visibleChecks
        .map((check) => {
          const status = check.status || "pending";
          return `<span class="is-${escapeHtml(status)}" title="${escapeHtml(check.toPath || check.fromPath || "")}">${escapeHtml(
            `${check.name || "桌面项目"} -> ${check.proposedName || "-"} · ${getRenameReconcileStatusLabel(status)}`
          )}</span>`;
        })
        .join("")}
      ${overflow > 0 ? `<span>另有 ${overflow} 项</span>` : ""}
    </div>
  `;
}

function getRenameReconcileStatusLabel(status) {
  const labels = {
    verified: "已完成",
    pending: "未完成",
    duplicate: "源/目标均存在",
    missing: "源/目标均缺失"
  };
  return labels[status] || status || "待核对";
}

function renderConflictStrategyControl() {
  const strategy = state.conflictStrategy || "skip";

  return `
    <div class="conflict-strategy">
      <label for="conflictStrategySelect">
        <span>同名冲突</span>
        <select id="conflictStrategySelect">
          ${CONFLICT_STRATEGIES.map(
            (entry) => `<option value="${entry}" ${entry === strategy ? "selected" : ""}>${escapeHtml(CONFLICT_STRATEGY_LABELS[entry])}</option>`
          ).join("")}
        </select>
      </label>
      <p>${escapeHtml(CONFLICT_STRATEGY_NOTES[strategy])}</p>
    </div>
  `;
}

function renderExecutionPreview() {
  const preview = state.lastExecutionPreview;
  if (!preview) {
    return `<p class="plan-note">点击“预检”会检查源文件是否存在、目标是否冲突、路径是否越界；该步骤仍然不会移动文件。</p>`;
  }

  const blockedChecks = preview.checks.filter((check) => check.status !== "ok");
  const blockedRows = blockedChecks.slice(0, 4);

  return `
    <div class="execution-summary">
      <span><strong>${preview.summary.executable}</strong>可执行</span>
      <span><strong>${preview.summary.blocked}</strong>阻断</span>
      <span><strong>${preview.summary.targetConflicts}</strong>同名</span>
    </div>
    ${
      blockedRows.length
        ? `<div class="execution-list">${blockedRows.map((check) => renderExecutionBlocker(check)).join("")}</div>`
        : `<p class="plan-note">模拟预检通过：目标目录可规划，当前无阻断项。真实移动仍需单独确认。</p>`
    }
    ${blockedChecks.length > blockedRows.length ? `<p class="plan-note">另有 ${blockedChecks.length - blockedRows.length} 项阻断，可使用下方分组处理。</p>` : ""}
    ${renderExecutionRepairActions(preview)}
    ${renderExecutionControls(preview)}
    ${renderExecutionResult()}
  `;
}

function renderExecutionRepairActions(preview) {
  if (!preview?.summary?.blocked) return "";
  const blockedChecks = preview.checks.filter((check) => check.status !== "ok");
  const groups = getExecutionBlockerGroups(preview.checks);
  const renameRepairCount = Number(preview.summary.targetConflicts || 0) + Number(preview.summary.backupConflicts || 0);
  const hasSourcePaths = blockedChecks.some((check) => check.fromPath);
  const hasTargetPaths = blockedChecks.some((check) => check.toPath);
  return `
    <div class="execution-repair-panel">
      <div>
        <strong>修复预检阻断</strong>
        <span>${renameRepairCount ? `${renameRepairCount} 项同名可改用自动重命名；` : ""}可按原因分组处理，也可在上方单项处理。</span>
      </div>
      <div class="execution-repair-actions">
        <button class="chip-button" type="button" data-arrange-preflight-copy="all" title="复制全部阻断项的源路径、目标路径和备份路径">${icon("list")}<span>复制全部路径</span></button>
        ${hasSourcePaths ? `<button class="chip-button" type="button" data-arrange-preflight-reveal="source" title="批量预检全部阻断项的源位置">${icon("arrow-up-right")}<span>定位全部源</span></button>` : ""}
        ${hasTargetPaths ? `<button class="chip-button" type="button" data-arrange-preflight-reveal="target" title="批量预检全部阻断项的目标位置">${icon("arrow-up-right")}<span>定位全部目标</span></button>` : ""}
      </div>
      <div class="execution-repair-actions">
        ${
          renameRepairCount
            ? `<button class="chip-button" type="button" data-arrange-preflight-repair="rename-conflicts" title="将全部同名冲突改为自动重命名并重新预检">${icon("wrench")}<span>全部同名重命名</span></button>`
            : ""
        }
        <button class="chip-button" type="button" data-arrange-preflight-repair="skip-blocked" title="从本次整理预案排除全部阻断项并重新预检">${icon("wrench")}<span>排除全部阻断</span></button>
      </div>
      <div class="execution-repair-groups">
        ${groups.map((group) => renderExecutionRepairGroup(group)).join("")}
      </div>
    </div>
  `;
}

function getExecutionBlockerGroups(checks = []) {
  const groups = new Map();
  for (const check of checks) {
    if (check.status === "ok") continue;
    const reason = check.reason || "UNKNOWN";
    if (!groups.has(reason)) groups.set(reason, []);
    groups.get(reason).push(check);
  }
  return [...groups.entries()]
    .map(([reason, entries]) => ({ reason, entries }))
    .sort((a, b) => b.entries.length - a.entries.length || getExecutionBlockerReason(a.reason).localeCompare(getExecutionBlockerReason(b.reason), "zh-Hans-CN"));
}

function renderExecutionRepairGroup(group) {
  const label = getExecutionBlockerReason(group.reason);
  const canRename = isRenameRepairReason(group.reason);
  const hasSourcePaths = group.entries.some((check) => check.fromPath);
  const hasTargetPaths = group.entries.some((check) => check.toPath);
  return `
    <div class="execution-repair-group">
      <span><strong>${group.entries.length}</strong>${escapeHtml(label)}</span>
      <div>
        <button class="chip-button" type="button" data-arrange-preflight-copy="all" data-arrange-reason="${escapeHtml(group.reason)}" title="复制本组阻断项的源路径、目标路径和备份路径">${icon("list")}<span>复制本组</span></button>
        ${hasSourcePaths ? `<button class="chip-button" type="button" data-arrange-preflight-reveal="source" data-arrange-reason="${escapeHtml(group.reason)}" title="批量预检本组阻断项的源位置">${icon("arrow-up-right")}<span>定位本组源</span></button>` : ""}
        ${hasTargetPaths ? `<button class="chip-button" type="button" data-arrange-preflight-reveal="target" data-arrange-reason="${escapeHtml(group.reason)}" title="批量预检本组阻断项的目标位置">${icon("arrow-up-right")}<span>定位本组目标</span></button>` : ""}
        ${
          canRename
            ? `<button class="chip-button" type="button" data-arrange-preflight-repair="rename-conflicts" data-arrange-reason="${escapeHtml(group.reason)}" title="仅将该原因下的阻断项改为自动重命名">${icon("wrench")}<span>本组重命名</span></button>`
            : ""
        }
        <button class="chip-button" type="button" data-arrange-preflight-repair="skip-blocked" data-arrange-reason="${escapeHtml(group.reason)}" title="仅排除该原因下的阻断项并重新预检">${icon("wrench")}<span>排除本组</span></button>
      </div>
    </div>
  `;
}

function renderExecutionControls(preview) {
  if (state.lastExecutionResult) {
    return `
      <button id="reconcilePlanBtn" class="chip-button reconcile-button" type="button">核对执行结果</button>
      <div class="danger-confirm">
        <label>
          <span>输入 ${UNDO_CONFIRMATION} 撤销上次真实移动</span>
          <input id="undoConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
        </label>
        <button id="undoPlanBtn" class="danger-action" type="button" disabled>撤销真实移动</button>
      </div>
    `;
  }
  if (preview.summary.blocked > 0) {
    return `<p class="plan-note">存在阻断项，不能执行真实移动。请先处理缺失源、同名目标、路径越界或受保护路径。</p>`;
  }

  return `
    <div class="danger-confirm">
      <label>
        <span>输入 ${EXECUTE_CONFIRMATION} 执行真实移动</span>
        <input id="executeConfirmationInput" type="text" autocomplete="off" spellcheck="false" />
      </label>
      <button id="executePlanBtn" class="danger-action" type="button" disabled>执行真实移动</button>
    </div>
  `;
}

function renderExecutionResult() {
  if (state.lastExecutionResult) {
    return `
      <p class="execution-result">已真实移动 ${state.lastExecutionResult.summary.moved} 项。可使用上方撤销确认短语恢复。</p>
      ${renderReconcileResult()}
    `;
  }
  if (state.lastUndoResult) {
    return `<p class="execution-result">最近一次撤销已恢复 ${state.lastUndoResult.summary.restored} 项。</p>`;
  }
  return "";
}

function renderReconcileResult() {
  const result = state.lastReconcileResult;
  if (!result) return "";

  return `
    <div class="reconcile-summary">
      <span><strong>${result.summary.verified}</strong>已确认</span>
      <span><strong>${result.summary.pending}</strong>未移动</span>
      <span><strong>${result.summary.duplicate + result.summary.missing}</strong>异常</span>
    </div>
  `;
}

function renderExecutionBlocker(check) {
  const canRename = isRenameRepairReason(check.reason);
  const actionId = escapeHtml(check.actionId || "");
  return `
    <div class="execution-blocker" data-execution-blocker-action-id="${escapeHtml(check.actionId || "")}">
      <div>
        <strong>${escapeHtml(check.name)}</strong>
        <p title="${escapeHtml(check.toPath || check.fromPath || "")}">${escapeHtml(getExecutionBlockerReason(check.reason))}${check.toPath ? ` · ${escapeHtml(check.toPath)}` : ""}</p>
      </div>
      <div class="execution-blocker-path-actions">
        <button class="chip-button" type="button" data-arrange-preflight-copy="all" data-arrange-action-id="${actionId}">复制路径</button>
        ${check.fromPath ? `<button class="chip-button" type="button" data-arrange-preflight-reveal="source" data-arrange-action-id="${actionId}">定位源</button>` : ""}
        ${check.toPath ? `<button class="chip-button" type="button" data-arrange-preflight-reveal="target" data-arrange-action-id="${actionId}">定位目标</button>` : ""}
      </div>
      <div class="execution-blocker-actions">
        <button class="chip-button" type="button" data-arrange-preflight-focus="${actionId}">定位预案</button>
        ${
          canRename
            ? `<button class="chip-button" type="button" data-arrange-preflight-repair="rename-conflicts" data-arrange-action-id="${actionId}">重命名此项</button>`
            : ""
        }
        <button class="chip-button" type="button" data-arrange-preflight-repair="skip-blocked" data-arrange-action-id="${actionId}">排除此项</button>
      </div>
    </div>
  `;
}

function isRenameRepairReason(reason) {
  return reason === "TARGET_EXISTS" || reason === "BACKUP_EXISTS";
}

function getExecutionBlockerReason(reason) {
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

function renderPlanAction(action) {
  const label = getPlanActionLabel(action);
  const focused = action.id === arrangePlanFocusActionId ? " is-focused" : "";

  return `
    <div class="plan-action is-${escapeHtml(action.status)}${focused}" data-plan-action-id="${escapeHtml(action.id)}">
      <div>
        <strong>${escapeHtml(action.name)}</strong>
        <p>${escapeHtml(action.boxTitle)} -> ${escapeHtml(action.toPath)}</p>
      </div>
      <span title="${escapeHtml(action.reason || label)}">${escapeHtml(label)}</span>
    </div>
  `;
}

function getPlanActionLabel(action) {
  if (action.status === "conflict") return "冲突";
  if (action.status === "skipped") return "跳过";
  if (action.conflictStrategy === "backup" && action.backupPath) return "备份";
  if (action.conflictStrategy === "rename" && action.originalToPath) return "重命名";
  return "预备";
}

function renderAuditTrail() {
  auditTrail.innerHTML = state.auditTrail
    .map((entry) => `<li>${escapeHtml(entry.message)}<br /><span>${formatTime(entry.at)}</span></li>`)
    .join("");
}

function renderUndoControl() {
  const hint = getWorkspaceUndoHint(state);
  undoWorkspaceBtn.disabled = !hint;
  undoWorkspaceBtn.classList.toggle("is-ready", Boolean(hint));
  undoWorkspaceBtn.title = hint ? `${hint.message}，恢复到上一步工作区` : "没有可撤销的工作区操作";
  undoWorkspaceBtn.setAttribute("aria-label", undoWorkspaceBtn.title);
}

function commit(nextState, shouldPersist = false, options = {}) {
  const undoLabel = typeof options === "string" ? options : options?.undoLabel;
  ruleSuggestionAcceptancePreview = null;
  state = undoLabel ? pushWorkspaceUndo(nextState, state, undoLabel) : nextState;
  if (shouldPersist) persist();
  render();
  const hint = options?.undoHint ? getWorkspaceUndoHint(state) : null;
  const message = state.auditTrail[0]?.message || "已更新";
  flash(hint ? `${message} · 可点顶部撤销按钮恢复` : message);
}

function scheduleWorkspaceScreenProfileCapture(delay = 0) {
  window.clearTimeout(screenProfileTimer);
  screenProfileTimer = window.setTimeout(() => {
    updateWorkspaceScreenProfile();
  }, delay);
}

async function updateWorkspaceScreenProfile() {
  const profile = await captureWorkspaceScreenProfile();
  const next = setWorkspaceScreenProfile(state, profile);
  if (next === state) return;
  state = next;
  persist();
  render();
}

async function requestNativeWorkspaceScreenProfile() {
  const button = document.querySelector("[data-screen-profile-action='capture-native']");
  if (button) button.disabled = true;
  flash("正在检测系统多屏画像...");

  const profile = await captureWorkspaceScreenProfile({ requestNative: true });
  const next = setWorkspaceScreenProfile(state, profile);
  state = next;
  persist();
  render();

  if (profile.source === "window-management") {
    flash(`已记录系统多屏画像：${profile.displayCount || 1} 屏`);
  } else if (profile.permissionStatus === "denied") {
    flash("系统多屏权限未开启，已保留浏览器屏幕画像");
  } else if (profile.permissionStatus === "error") {
    flash("系统多屏画像读取失败，已保留浏览器屏幕画像");
  } else {
    flash("已记录浏览器屏幕画像");
  }
}

async function exportScreenProfileDiagnostics() {
  const analysis = state.screenProfileAnalysis;
  if (!analysis || analysis.mode !== "workspace-screen-profile") {
    flash("没有可导出的屏幕画像诊断");
    return;
  }

  const exportedAt = new Date().toISOString();
  const payload = exportWorkspaceScreenProfileDiagnostics(state, { exportedAt });
  let copied = false;
  let error = "";
  try {
    await writeTextToClipboard(payload);
    copied = true;
  } catch (copyError) {
    copied = false;
    error = copyError instanceof Error ? copyError.message : "无法写入剪贴板";
  }

  state = {
    ...state,
    lastScreenProfileDiagnosticExport: {
      exportedAt,
      fingerprint: analysis.fingerprint || "",
      displayProfile: analysis.displayProfile || "",
      payload,
      copied,
      error
    },
    auditTrail: [
      {
        at: exportedAt,
        message: copied ? "已导出屏幕画像诊断到剪贴板" : "已生成屏幕画像诊断导出文本"
      },
      ...state.auditTrail
    ].slice(0, 8)
  };
  persist();
  render();
  flash(state.auditTrail[0].message);
}

async function captureNativeResourceBudget() {
  const button = document.querySelector("[data-snapshot-benchmark-action='capture-resource-budget']");
  if (button) button.disabled = true;
  flash("正在采集资源基线...");

  try {
    const response = await fetch("/api/native/resource-budget", {
      headers: { accept: "application/json" }
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Resource budget capture failed");
    }
    const next = setNativeResourceBaseline(state, payload);
    state = next;
    persist();
    render();
    const metrics = state.nativeResourceBaseline?.metrics;
    flash(metrics ? `已采集资源基线：RSS ${metrics.rssMb}MB · Heap ${metrics.heapUsedMb}MB` : "已采集资源基线");
  } catch (error) {
    if (button) button.disabled = false;
    flash(error instanceof Error ? `资源基线采集失败：${error.message}` : "资源基线采集失败");
  }
}

function withNativeHostBindingQuery(path) {
  const bindings = getNativeHostBindingQuery();
  if (!bindings) return path;
  const url = new URL(path, window.location.origin);
  url.searchParams.set("bindings", bindings);
  return `${url.pathname}${url.search}`;
}

function getNativeHostBindingQuery() {
  try {
    const params = new URLSearchParams(window.location.search);
    return String(params.get("hostBindings") || params.get("bindings") || "").trim();
  } catch {
    return "";
  }
}

async function captureNativeHostSmokeReport() {
  const button = document.querySelector("[data-snapshot-benchmark-action='capture-host-smoke']");
  if (button) button.disabled = true;
  flash("正在执行原生宿主自检...");

  try {
    const response = await fetch(withNativeHostBindingQuery("/api/native/host-smoke"), {
      headers: { accept: "application/json" }
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Native host smoke failed");
    }
    const next = setNativeHostSmokeReport(state, payload);
    state = next;
    persist();
    render();
    const summary = state.nativeHostSmokeReport?.summary;
    flash(summary ? `宿主自检：通过 ${summary.pass}/${summary.total} · 缺失 ${summary.missing}` : "已执行原生宿主自检");
  } catch (error) {
    if (button) button.disabled = false;
    flash(error instanceof Error ? `宿主自检失败：${error.message}` : "宿主自检失败");
  }
}

async function captureNativeBridgeStatus() {
  const button = document.querySelector("[data-snapshot-benchmark-action='capture-bridge-status']");
  if (button) button.disabled = true;
  flash("正在检测真实桌面桥接...");

  try {
    const response = await fetch(withNativeHostBindingQuery("/api/native/bridge-status"), {
      headers: { accept: "application/json" }
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Native bridge status failed");
    }
    const next = setNativeBridgeStatus(state, payload);
    state = next;
    persist();
    render();
    const summary = state.nativeBridgeStatus?.summary;
    flash(summary ? `已检测桥接：${summary.endpointCount} 个端点 · ${summary.filesystemBridgeReady ? "文件桥接就绪" : "仍有缺口"}` : "已检测真实桌面桥接");
  } catch (error) {
    if (button) button.disabled = false;
    flash(error instanceof Error ? `桥接检测失败：${error.message}` : "桥接检测失败");
  }
}

async function captureNativeShellContract() {
  const button = document.querySelector("[data-snapshot-benchmark-action='capture-shell-contract']");
  if (button) button.disabled = true;
  flash("正在检测原生宿主契约...");

  try {
    const response = await fetch(withNativeHostBindingQuery("/api/native/shell-contract"), {
      headers: { accept: "application/json" }
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Native shell contract failed");
    }
    const next = setNativeShellContract(state, payload);
    state = next;
    persist();
    render();
    const summary = state.nativeShellContract?.summary;
    flash(
      summary
        ? `已检测宿主契约：${summary.requiredCount} 项 · ${summary.hostBindingReady ? "宿主绑定就绪" : "宿主绑定待接入"}`
        : "已检测原生宿主契约"
    );
  } catch (error) {
    if (button) button.disabled = false;
    flash(error instanceof Error ? `宿主契约检测失败：${error.message}` : "宿主契约检测失败");
  }
}

async function captureWorkspaceScreenProfile(options = {}) {
  const nativeSupport = typeof window.getScreenDetails === "function";
  const permissionStatus = nativeSupport ? await getWindowManagementPermissionState() : "unsupported";
  const base = {
    capturedAt: new Date().toISOString(),
    source: "browser-screen",
    nativeSupport,
    permissionStatus,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      visualWidth: Math.round(window.visualViewport?.width || window.innerWidth),
      visualHeight: Math.round(window.visualViewport?.height || window.innerHeight)
    },
    screen: {
      width: window.screen?.width || 0,
      height: window.screen?.height || 0,
      availWidth: window.screen?.availWidth || window.screen?.width || 0,
      availHeight: window.screen?.availHeight || window.screen?.height || 0,
      colorDepth: window.screen?.colorDepth || 0,
      pixelDepth: window.screen?.pixelDepth || 0,
      orientationType: window.screen?.orientation?.type || "",
      orientationAngle: window.screen?.orientation?.angle || 0,
      devicePixelRatio: window.devicePixelRatio || 1
    }
  };

  if (!nativeSupport) return base;
  if (!options.requestNative && permissionStatus !== "granted") return base;

  try {
    const details = await window.getScreenDetails();
    const screens = Array.from(details.screens || []).map((entry) => ({
      label: entry.label || "",
      left: entry.left || 0,
      top: entry.top || 0,
      width: entry.width || 0,
      height: entry.height || 0,
      availLeft: entry.availLeft || entry.left || 0,
      availTop: entry.availTop || entry.top || 0,
      availWidth: entry.availWidth || entry.width || 0,
      availHeight: entry.availHeight || entry.height || 0,
      devicePixelRatio: entry.devicePixelRatio || window.devicePixelRatio || 1,
      isPrimary: Boolean(entry.isPrimary),
      isInternal: Boolean(entry.isInternal),
      isCurrent: entry === details.currentScreen
    }));
    return {
      ...base,
      source: "window-management",
      permissionStatus: "granted",
      displayCount: screens.length || 1,
      currentScreenIndex: Math.max(0, screens.findIndex((entry) => entry.isCurrent)),
      screens
    };
  } catch (error) {
    const nextPermissionStatus = await getWindowManagementPermissionState();
    return {
      ...base,
      permissionStatus: nextPermissionStatus === "unknown" || nextPermissionStatus === "granted" ? "error" : nextPermissionStatus,
      permissionError: error instanceof Error ? error.name || error.message : "ScreenDetailsError"
    };
  }
}

async function getWindowManagementPermissionState() {
  if (!navigator.permissions?.query) return "unknown";
  for (const name of ["window-management", "window-placement"]) {
    try {
      const status = await navigator.permissions.query({ name });
      if (status?.state) return status.state;
    } catch {
      // Try the legacy permission name before falling back to unknown.
    }
  }
  return "unknown";
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  try {
    return hydrateState(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return buildDefaultState();
  }
}

function getBounds() {
  const displayBounds = getWorkspaceDisplayBounds(state);
  return {
    width: Math.max(displayBounds.width, desktop.clientWidth),
    height: Math.max(displayBounds.height, desktop.clientHeight)
  };
}

function isTypingTarget(target) {
  return Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function flash(message) {
  toast.textContent = message;
  window.clearTimeout(flash.timer);
  flash.timer = window.setTimeout(() => {
    toast.textContent = "";
  }, 2200);
}

function statMarkup(label, value) {
  return `<span class="stat"><strong>${escapeHtml(String(value))}</strong>${escapeHtml(label)}</span>`;
}

function iconForKind(item) {
  if (item.kind === "folder") return "folder";
  if (item.kind === "shortcut") return "arrow-up-right";
  return "file";
}

function nextWorkspaceTheme(theme) {
  const currentIndex = WORKSPACE_THEMES.indexOf(theme);
  return WORKSPACE_THEMES[(currentIndex + 1) % WORKSPACE_THEMES.length] || WORKSPACE_THEMES[0];
}

function nextWorkspaceBoxAppearance(appearance) {
  const currentAppearance = getWorkspaceBoxAppearance(appearance);
  const currentIndex = WORKSPACE_BOX_APPEARANCES.indexOf(currentAppearance);
  return WORKSPACE_BOX_APPEARANCES[(currentIndex + 1) % WORKSPACE_BOX_APPEARANCES.length] || WORKSPACE_BOX_APPEARANCES[0];
}

function nextWorkspaceGridSize(gridSize) {
  const currentGridSize = getWorkspaceGridSize(gridSize);
  const currentIndex = WORKSPACE_GRID_SIZES.indexOf(currentGridSize);
  return WORKSPACE_GRID_SIZES[(currentIndex + 1) % WORKSPACE_GRID_SIZES.length] || WORKSPACE_GRID_SIZES[0];
}

function nextWorkspaceDisplayProfile(displayProfile) {
  const currentDisplayProfile = getWorkspaceDisplayProfile(displayProfile);
  const currentIndex = WORKSPACE_DISPLAY_PROFILES.indexOf(currentDisplayProfile);
  return WORKSPACE_DISPLAY_PROFILES[(currentIndex + 1) % WORKSPACE_DISPLAY_PROFILES.length] || WORKSPACE_DISPLAY_PROFILES[0];
}

function workspaceThemeLabel(theme) {
  const labels = {
    classic: "清爽",
    graphite: "石墨",
    warm: "暖光"
  };
  return labels[theme] || labels.classic;
}

function workspaceBoxAppearanceLabel(appearance) {
  const labels = {
    solid: "实色",
    translucent: "半透明",
    glass: "玻璃"
  };
  return labels[getWorkspaceBoxAppearance(appearance)] || labels.solid;
}

function workspaceGridLabel(gridSize) {
  const labels = {
    16: "细密",
    24: "标准",
    32: "宽松",
    40: "展示"
  };
  return labels[getWorkspaceGridSize(gridSize)] || labels[24];
}

function workspaceDisplayLabel(displayProfile) {
  const labels = {
    single: "单屏",
    "dual-horizontal": "双屏横向",
    "dual-vertical": "双屏纵向"
  };
  return labels[getWorkspaceDisplayProfile(displayProfile)] || labels.single;
}

function workspaceVisibilityModeLabel(visibility) {
  const normalized = WORKSPACE_VISIBILITY_MODES.includes(visibility) ? visibility : "normal";
  const labels = {
    normal: "正常显示",
    hidden: "快速隐藏",
    peek: "临时窥视"
  };
  return labels[normalized] || labels.normal;
}

function icon(name) {
  const icons = {
    "arrow-up-right": '<path d="M7 17 17 7M8 7h9v9" />',
    "check-square": '<path d="M9 11l2 2 4-5" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />',
    "chevron-down": '<path d="m6 9 6 6 6-6" />',
    "chevron-up": '<path d="m18 15-6-6-6 6" />',
    columns: '<path d="M4 4h6v16H4Z" /><path d="M14 4h6v16h-6Z" />',
    density: '<path d="M4 6h16" /><path d="M4 10h16" /><path d="M4 14h16" /><path d="M4 18h16" />',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" />',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z" />',
    list: '<path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" />',
    pin: '<path d="m12 17-5 5M14 3l7 7-4 1-4 4-4-4 4-4Z" />',
    "pin-filled": '<path d="m12 17-5 5M14 3l7 7-4 1-4 4-4-4 4-4Z" />',
    star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18v3h3l6.7-6.7a4 4 0 0 0 5-5l-2.8 2.8-3-3Z" />',
    x: '<path d="M18 6 6 18M6 6l12 12" />'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.file}</svg>`;
}

function toneColor(tone) {
  const colors = {
    green: "#267154",
    blue: "#2f6f9f",
    amber: "#9b681b",
    rose: "#a1495c",
    violet: "#6d5a9b",
    cyan: "#317b83",
    neutral: "#6b756c"
  };
  return colors[tone] || colors.neutral;
}

function formatTime(value) {
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function formatDateTime(value) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
