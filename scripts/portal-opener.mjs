import { createHash } from "node:crypto";
import { execFile, spawn } from "node:child_process";
import { stat } from "node:fs/promises";
import { basename, delimiter, dirname, join, parse, resolve, sep } from "node:path";
import { promisify } from "node:util";

export const PORTAL_OPEN_CONFIRMATION = "OPEN_CLEAR_DESKER_PORTAL";
const DEFAULT_OBSERVE_DETECTED_RATIO = 0.5;

const PORTAL_OPEN_MODE_TEXT = {
  open: "打开项目",
  reveal: "打开所在位置"
};

const PORTAL_OPEN_KIND_TEXT = {
  file: "文件",
  folder: "文件夹"
};
const execFileAsync = promisify(execFile);

export async function dryRunPortalOpen(request, options = {}) {
  const action = withPortalOpenGuidance(await checkPortalOpenRequest(request));
  const blocked = action.status !== "ok";
  const result = {
    mode: "dry-run",
    generatedAt: new Date().toISOString(),
    summary: {
      executable: blocked ? 0 : 1,
      blocked: blocked ? 1 : 0
    },
    action
  };

  result.portalOpenToken = fingerprintAction(action);
  return result;
}

export async function dryRunPortalOpenBatch(requests = [], options = {}) {
  if (!Array.isArray(requests) || requests.length === 0) {
    const error = new Error("Portal open batch requires at least one item");
    error.code = "PORTAL_OPEN_BATCH_EMPTY";
    error.detail = "批量门户打开没有收到任何项目。";
    error.nextStep = "先在文件夹门户中选择项目，再生成批量定位预检。";
    throw error;
  }

  const actions = [];
  for (const request of requests) {
    const action = withPortalOpenGuidance(await checkPortalOpenRequest(request));
    actions.push({
      ...action,
      batchIndex: actions.length
    });
  }

  const seenTargets = new Set();
  const normalizedActions = actions.map((action) => {
    if (action.status !== "ok") return action;
    const key = `${action.mode}:${normalizeCase(action.path || "")}`;
    if (seenTargets.has(key)) {
      return withPortalOpenGuidance({
        ...action,
        status: "blocked",
        reason: "DUPLICATE_PORTAL_OPEN_TARGET"
      });
    }
    seenTargets.add(key);
    return action;
  });
  const blocked = normalizedActions.filter((action) => action.status !== "ok").length;
  const executable = normalizedActions.length - blocked;
  const batchText = getPortalOpenBatchText(normalizedActions);
  const result = {
    mode: "dry-run-batch",
    batch: true,
    generatedAt: new Date().toISOString(),
    summary: {
      total: normalizedActions.length,
      executable,
      blocked
    },
    actions: normalizedActions,
    message: blocked > 0 ? `${batchText}预检阻断：${blocked} 项` : `${batchText}预检通过：${executable} 项`,
    detail:
      blocked > 0
        ? "存在缺失、越界或重复的门户项目，系统打开动作尚未执行。"
        : `所有项目都位于当前门户根目录内，可在确认后交给系统处理。`,
    nextStep:
      blocked > 0
        ? "刷新门户或取消问题项目后重新生成批量预检。"
        : `输入 ${PORTAL_OPEN_CONFIRMATION} 后批量交给系统处理。`
  };

  if (blocked === 0) {
    result.portalOpenToken = fingerprintBatch(normalizedActions);
  }

  return result;
}

export async function executePortalOpen(request, options = {}) {
  const preflight = await dryRunPortalOpen(request, options);
  if (options.confirmation !== PORTAL_OPEN_CONFIRMATION) {
    const error = new Error("Portal open confirmation phrase is required");
    error.code = "PORTAL_OPEN_CONFIRMATION_REQUIRED";
    error.detail = "确认短语缺失或不匹配，系统打开动作未执行。";
    error.nextStep = `重新输入 ${PORTAL_OPEN_CONFIRMATION} 后再确认打开。`;
    throw error;
  }
  if (!options.portalOpenToken || options.portalOpenToken !== preflight.portalOpenToken) {
    const error = new Error("Portal open token does not match current preflight");
    error.code = "PORTAL_OPEN_TOKEN_MISMATCH";
    error.detail = "当前执行请求与最近一次预检结果不一致，可能是路径或打开方式已经变化。";
    error.nextStep = "重新点击打开或位置按钮，生成新的预检后再执行。";
    throw error;
  }
  if (preflight.summary.blocked > 0) {
    const error = new Error("Portal open blocked by preflight failures");
    error.code = "PORTAL_OPEN_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    error.detail = preflight.action.detail;
    error.nextStep = preflight.action.nextStep;
    throw error;
  }

  const launcher = options.launcher || launchSystemTarget;
  let launch;
  try {
    launch = await launcher(preflight.action);
  } catch (cause) {
    const error = new Error("Portal open launcher failed");
    error.code = "PORTAL_OPEN_LAUNCH_FAILED";
    error.cause = cause;
    error.preflight = preflight;
    error.detail = "系统打开命令未能启动，文件没有被交给操作系统处理。";
    error.nextStep = "检查默认应用、系统权限或文件关联后，重新执行打开动作。";
    throw error;
  }

  const modeText = PORTAL_OPEN_MODE_TEXT[preflight.action.mode] || "打开项目";
  return {
    mode: "execute",
    executedAt: new Date().toISOString(),
    summary: {
      opened: 1,
      failed: 0
    },
    action: preflight.action,
    launch,
    message: `已向系统发送${modeText}请求`,
    detail: `${preflight.action.name} 已交给 ${launch.command || "系统"} 处理。`,
    nextStep: "如果系统没有响应，请检查默认应用、文件关联或资源管理器状态。"
  };
}

export async function executePortalOpenBatch(requests = [], options = {}) {
  const preflight = await dryRunPortalOpenBatch(requests, options);
  if (options.confirmation !== PORTAL_OPEN_CONFIRMATION) {
    const error = new Error("Portal open confirmation phrase is required");
    error.code = "PORTAL_OPEN_CONFIRMATION_REQUIRED";
    error.detail = "确认短语缺失或不匹配，批量系统打开动作未执行。";
    error.nextStep = `重新输入 ${PORTAL_OPEN_CONFIRMATION} 后再确认批量打开。`;
    throw error;
  }
  if (!options.portalOpenToken || options.portalOpenToken !== preflight.portalOpenToken) {
    const error = new Error("Portal open token does not match current preflight");
    error.code = "PORTAL_OPEN_TOKEN_MISMATCH";
    error.detail = "当前批量执行请求与最近一次预检结果不一致，可能是选择或路径已经变化。";
    error.nextStep = "重新生成批量预检后再执行。";
    throw error;
  }
  if (preflight.summary.blocked > 0 || preflight.summary.executable !== preflight.summary.total) {
    const error = new Error("Portal open batch blocked by preflight failures");
    error.code = "PORTAL_OPEN_PREFLIGHT_BLOCKED";
    error.preflight = preflight;
    error.detail = preflight.detail;
    error.nextStep = preflight.nextStep;
    throw error;
  }

  const launcher = options.launcher || launchSystemTarget;
  const launches = [];
  const failures = [];
  for (const action of preflight.actions) {
    try {
      launches.push({
        action,
        launch: await launcher(action)
      });
    } catch (cause) {
      failures.push({
        action,
        error: cause instanceof Error ? cause.message : "Launcher failed"
      });
    }
  }

  if (failures.length) {
    const error = new Error("Portal open batch launcher failed");
    error.code = "PORTAL_OPEN_BATCH_LAUNCH_FAILED";
    error.preflight = preflight;
    error.result = {
      mode: "execute-batch",
      batch: true,
      executedAt: new Date().toISOString(),
      summary: {
        opened: launches.length,
        failed: failures.length
      },
      actions: preflight.actions,
      launches,
      failures
    };
    error.detail = `已成功交给系统 ${launches.length} 项，${failures.length} 项启动失败。`;
    error.nextStep = "检查默认应用、系统权限或资源管理器状态后，重新选择失败项目再试。";
    throw error;
  }

  const batchText = getPortalOpenBatchText(preflight.actions);
  return {
    mode: "execute-batch",
    batch: true,
    executedAt: new Date().toISOString(),
    summary: {
      opened: launches.length,
      failed: 0
    },
    actions: preflight.actions,
    launches,
    message: `已向系统发送${batchText}请求：${launches.length} 项`,
    detail: `${launches.length} 项门户项目已交给系统处理。`,
    nextStep: "如果系统没有响应，请检查资源管理器状态或默认应用。"
  };
}

export async function reconcilePortalOpenRecord(record = {}) {
  const actions = getPortalOpenRecordActions(record);
  if (!actions.length) {
    const error = new Error("Portal open record is invalid");
    error.code = "PORTAL_OPEN_RECONCILE_RECORD_INVALID";
    error.detail = "没有可核对的门户打开记录。";
    error.nextStep = "先执行一次门户打开或批量定位，再进行结果核对。";
    throw error;
  }

  const checks = [];
  for (const action of actions) {
    const checkedAction = withPortalOpenGuidance(
      await checkPortalOpenRequest({
        mode: action.mode,
        name: action.name,
        path: action.path,
        basePath: action.basePath
      })
    );
    checks.push({
      ...checkedAction,
      batchIndex: action.batchIndex,
      checkStatus: checkedAction.status === "ok" ? "verified" : checkedAction.reason === "TARGET_MISSING" ? "missing" : "blocked"
    });
  }

  const summary = {
    total: checks.length,
    verified: checks.filter((check) => check.checkStatus === "verified").length,
    missing: checks.filter((check) => check.checkStatus === "missing").length,
    blocked: checks.filter((check) => check.checkStatus === "blocked").length
  };

  return {
    mode: "reconcile",
    batch: actions.length > 1 || Boolean(record.batch),
    reconciledAt: new Date().toISOString(),
    summary,
    checks,
    message:
      summary.missing + summary.blocked > 0
        ? `门户定位核对发现 ${summary.missing + summary.blocked} 项异常`
        : `门户定位核对通过：${summary.verified} 项`,
    detail: "核对仅确认目标路径仍存在且仍在门户根目录内，不判断系统窗口是否已打开。",
    nextStep:
      summary.missing + summary.blocked > 0
        ? "刷新门户列表，确认异常项目是否已被移动、删除、重命名或不再属于当前门户根目录。"
        : "路径状态正常；如系统窗口未响应，请重新执行定位或检查资源管理器状态。"
  };
}

export async function diagnosePortalOpenRecord(record = {}, options = {}) {
  const actions = getPortalOpenRecordActions(record);
  if (!actions.length) {
    const error = new Error("Portal open record is invalid");
    error.code = "PORTAL_OPEN_DIAGNOSE_RECORD_INVALID";
    error.detail = "没有可诊断的门户打开记录。";
    error.nextStep = "先执行一次门户打开或批量定位，再进行系统打开诊断。";
    throw error;
  }

  const platform = options.platform || process.platform;
  const commandCache = new Map();
  const checks = [];
  for (const action of actions) {
    const checkedAction = withPortalOpenGuidance(
      await checkPortalOpenRequest({
        mode: action.mode,
        name: action.name,
        path: action.path,
        basePath: action.basePath
      })
    );

    if (checkedAction.status !== "ok") {
      checks.push({
        ...checkedAction,
        batchIndex: action.batchIndex,
        diagnosticStatus: "path-issue",
        detail: checkedAction.detail,
        nextStep: checkedAction.nextStep
      });
      continue;
    }

    const launcher = getPortalLauncherDescriptor(checkedAction, platform);
    if (!commandCache.has(launcher.command)) {
      commandCache.set(launcher.command, await resolvePortalLauncherCommand(launcher.command, { ...options, platform }));
    }
    const commandCheck = commandCache.get(launcher.command);
    const diagnosticStatus = commandCheck.available ? "ready" : "launcher-warning";
    checks.push({
      ...checkedAction,
      batchIndex: action.batchIndex,
      launcher,
      commandCheck,
      diagnosticStatus,
      message: commandCheck.available ? `${launcher.label} 可用` : `${launcher.command} 未找到`,
      detail: commandCheck.available
        ? `将使用 ${launcher.command} 处理该项目，命令已在系统路径中解析。`
        : `未在当前系统路径中找到 ${launcher.command}，系统打开动作可能无法启动或没有响应。`,
      nextStep: commandCheck.available
        ? "如果系统窗口仍无响应，请检查默认应用、资源管理器状态或系统权限。"
        : "检查 PATH、系统组件或默认应用关联后，重新执行门户打开动作。"
    });
  }

  const summary = {
    total: checks.length,
    ready: checks.filter((check) => check.diagnosticStatus === "ready").length,
    pathIssues: checks.filter((check) => check.diagnosticStatus === "path-issue").length,
    launcherWarnings: checks.filter((check) => check.diagnosticStatus === "launcher-warning").length
  };
  const abnormal = summary.pathIssues + summary.launcherWarnings;

  return {
    mode: "diagnose",
    batch: actions.length > 1 || Boolean(record.batch),
    diagnosedAt: new Date().toISOString(),
    platform,
    summary,
    commands: [...commandCache.values()],
    checks,
    message: abnormal > 0 ? `系统打开诊断发现 ${abnormal} 项需处理` : `系统打开诊断通过：${summary.ready} 项`,
    detail: "诊断仅确认目标路径、门户边界和系统打开命令可用性，不判断系统窗口是否已经显示。",
    nextStep:
      abnormal > 0
        ? "优先处理缺失/越界路径或系统打开命令异常，再重新执行门户定位。"
        : "打开环境正常；如窗口仍无响应，请重试定位或检查资源管理器、默认应用和系统权限。"
  };
}

export async function observePortalOpenRecord(record = {}, options = {}) {
  const launches = getPortalOpenRecordLaunches(record);
  if (!launches.length) {
    const error = new Error("Portal open observation record is invalid");
    error.code = "PORTAL_OPEN_OBSERVE_RECORD_INVALID";
    error.detail = "没有可观测的系统打开启动记录。";
    error.nextStep = "先执行一次门户打开或批量定位，再进行窗口响应观测。";
    throw error;
  }

  const platform = options.platform || process.platform;
  const observedAt = new Date().toISOString();
  const executedAt = record.executedAt || record.failedAt || observedAt;
  const minDetectedRatio = getObservationThreshold(options);
  const processCache = new Map();
  const checks = [];

  for (const entry of launches) {
    const launch = entry.launch || {};
    const command = launch.command || "";
    const cacheKey = `${platform}:${command}`;
    if (!processCache.has(cacheKey)) {
      processCache.set(cacheKey, await probePortalLauncherProcess(command, { ...options, platform }));
    }
    const processCheck = processCache.get(cacheKey);
    const observationStatus = processCheck.supported === false ? "unsupported" : processCheck.running ? "auto-detected" : "not-detected";
    checks.push({
      action: entry.action || null,
      launch,
      processCheck,
      observationStatus,
      confidence: processCheck.falsePositiveRisk ? "low" : processCheck.running ? "medium" : "low",
      message:
        observationStatus === "auto-detected"
          ? `${processCheck.processName || command} 进程可见`
          : observationStatus === "not-detected"
            ? `${processCheck.processName || command} 进程未确认`
            : `${processCheck.processName || command || "系统打开命令"} 暂不支持自动探测`,
      detail:
        observationStatus === "auto-detected"
          ? "已在系统进程列表中看到对应启动命令；该信号可能来自既有窗口或常驻进程，仍需用户确认。"
          : observationStatus === "not-detected"
            ? "未在系统进程列表中确认对应启动命令；可能是命令快速退出、默认应用已接管或系统窗口未响应。"
            : "当前平台或命令不支持进程级自动观测，请使用手动确认。"
    });
  }

  const summary = {
    total: checks.length,
    detected: checks.filter((check) => check.observationStatus === "auto-detected").length,
    notDetected: checks.filter((check) => check.observationStatus === "not-detected").length,
    unsupported: checks.filter((check) => check.observationStatus === "unsupported").length,
    falsePositiveRisk: checks.filter((check) => check.processCheck.falsePositiveRisk).length
  };
  summary.detectedRatio = summary.total ? summary.detected / summary.total : 0;
  summary.threshold = {
    minDetectedRatio
  };
  const status = getObservationStatus(summary, minDetectedRatio);
  const thresholdText = `${Math.round(minDetectedRatio * 100)}%`;

  return {
    mode: "observe",
    source: record.source || "",
    status,
    executedAt,
    observedAt,
    responseMs: Math.max(0, new Date(observedAt).getTime() - new Date(executedAt).getTime()),
    count: Number(record.summary?.opened) || launches.length,
    commands: launches.map((entry) => entry.launch).filter(Boolean),
    samples: launches.map((entry) => entry.action?.name || entry.action?.path).filter(Boolean).slice(0, 3),
    summary,
    strategy: {
      minDetectedRatio,
      detectedRatio: summary.detectedRatio,
      passed: status === "auto-detected" || status === "partial-detected",
      description: `批量观测阈值：至少 ${thresholdText} 项启动记录需要出现可见进程信号。`
    },
    checks,
    message:
      status === "auto-detected"
        ? `自动观测到 ${summary.detected} 个系统打开进程信号`
        : status === "partial-detected"
          ? `自动观测到部分系统打开进程信号：${summary.detected}/${summary.total}`
        : status === "unsupported"
          ? "当前系统打开记录暂不支持自动观测"
          : summary.detected > 0
            ? `自动观测信号不足：${summary.detected}/${summary.total}`
            : "暂未自动观测到系统打开响应",
    detail:
      status === "auto-detected"
        ? "自动观测基于启动命令的系统进程信号，可能存在既有窗口导致的误报。"
        : status === "partial-detected"
          ? `部分启动记录出现进程信号，已达到 ${thresholdText} 批量阈值；未命中的项目仍建议手动确认，进程信号也可能来自既有窗口。`
        : status === "unsupported"
          ? "当前平台或启动命令无法可靠进行进程级观测。"
          : summary.detected > 0
            ? `仅 ${summary.detected}/${summary.total} 项出现进程信号，低于 ${thresholdText} 批量阈值；可手动确认或运行系统打开诊断。`
            : "未确认到对应进程信号，不代表窗口一定失败；可手动确认或运行系统打开诊断。",
    nextStep:
      status === "auto-detected"
        ? "如果没有看到窗口，请标记为未响应以修正误报，并继续诊断。"
        : status === "partial-detected"
          ? "请抽查未命中的项目；如果没有看到窗口，请标记为未响应以修正误报，并继续诊断。"
        : "如未看到窗口，请运行系统打开诊断并检查默认应用、资源管理器或系统权限。"
  };
}

function getObservationThreshold(options = {}) {
  const raw = Number(options.minDetectedRatio ?? options.threshold?.minDetectedRatio);
  if (!Number.isFinite(raw)) return DEFAULT_OBSERVE_DETECTED_RATIO;
  return Math.min(Math.max(raw, 0), 1);
}

function getObservationStatus(summary = {}, minDetectedRatio = DEFAULT_OBSERVE_DETECTED_RATIO) {
  if (!summary.total) return "unsupported";
  if (summary.detected === summary.total) return "auto-detected";
  if (summary.detected === 0) return summary.unsupported === summary.total ? "unsupported" : "not-detected";
  return summary.detectedRatio >= minDetectedRatio ? "partial-detected" : "not-detected";
}

function getPortalOpenRecordActions(record = {}) {
  if (Array.isArray(record.actions)) return record.actions.filter((action) => action && action.path);
  if (record.action?.path) return [record.action];
  if (Array.isArray(record.failures)) return record.failures.map((failure) => failure.action).filter((action) => action?.path);
  return [];
}

function getPortalOpenRecordLaunches(record = {}) {
  if (Array.isArray(record.launches)) {
    return record.launches
      .map((entry) => ({
        action: entry.action || null,
        launch: entry.launch || null
      }))
      .filter((entry) => entry.launch?.command);
  }

  if (record.launch?.command) {
    return [
      {
        action: record.action || null,
        launch: record.launch
      }
    ];
  }

  return [];
}

function withPortalOpenGuidance(action) {
  const guidance = getPortalOpenGuidance(action);
  return {
    ...action,
    ...guidance
  };
}

function getPortalOpenGuidance(action) {
  if (action.status === "ok") {
    const modeText = PORTAL_OPEN_MODE_TEXT[action.mode] || "打开项目";
    const kindText = PORTAL_OPEN_KIND_TEXT[action.kind] || "项目";
    return {
      message: `${modeText}预检通过`,
      detail: `目标是${kindText}，位于当前门户根目录内。`,
      nextStep: `输入 ${PORTAL_OPEN_CONFIRMATION} 后交给系统处理。`
    };
  }

  if (action.reason === "PATH_REQUIRED") {
    return {
      message: "缺少可打开路径",
      detail: "门户项目没有有效路径，或当前门户根目录为空。",
      nextStep: "先刷新文件夹门户，再从列表或右键菜单重新选择项目。"
    };
  }

  if (action.reason === "OUTSIDE_PORTAL_ROOT") {
    return {
      message: "目标不在当前门户根目录内",
      detail: "为避免越权打开，门户只允许打开当前门户根目录下的项目。",
      nextStep: "切换到目标所在文件夹并刷新门户后重试。"
    };
  }

  if (action.reason === "TARGET_MISSING") {
    return {
      message: "目标已不存在",
      detail: "预检时没有在磁盘上找到该文件或文件夹。",
      nextStep: "刷新门户列表，确认项目是否已被移动、删除或重命名。"
    };
  }

  if (action.reason === "DUPLICATE_PORTAL_OPEN_TARGET") {
    return {
      message: "目标重复",
      detail: "批量预检中发现重复的门户路径，避免重复打开同一个位置。",
      nextStep: "取消重复项目后重新生成批量预检。"
    };
  }

  return {
    message: "门户打开预检阻断",
    detail: "当前项目暂时不能交给系统打开。",
    nextStep: "刷新门户后重新选择项目。"
  };
}

function getPortalOpenBatchText(actions = []) {
  const modes = new Set(actions.map((action) => action.mode));
  if (modes.size === 1 && modes.has("reveal")) return "批量定位";
  if (modes.size === 1 && modes.has("open")) return "批量打开";
  return "批量打开/定位";
}

async function checkPortalOpenRequest(request = {}) {
  const mode = request.mode === "reveal" ? "reveal" : "open";
  const rawPath = String(request.path || "").trim();
  const rawBasePath = String(request.basePath || rawPath).trim();
  const name = String(request.name || "").trim();

  if (!rawPath || !rawBasePath) {
    return {
      mode,
      name,
      path: rawPath,
      basePath: rawBasePath,
      status: "blocked",
      reason: "PATH_REQUIRED"
    };
  }

  const targetPath = resolve(rawPath);
  const basePath = resolve(rawBasePath);
  const baseStat = await safeStat(basePath);
  const rootPath = baseStat?.isFile() ? dirname(basePath) : basePath;
  const baseExists = Boolean(baseStat);
  const rootAllowsTarget = samePath(targetPath, rootPath) || isInsideRoot(targetPath, rootPath);
  if (!rootAllowsTarget) {
    return {
      mode,
      name: name || targetPath,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      status: "blocked",
      reason: "OUTSIDE_PORTAL_ROOT"
    };
  }

  const targetStat = await safeStat(targetPath);
  if (!targetStat) {
    return {
      mode,
      name: name || targetPath,
      path: targetPath,
      basePath: rootPath,
      baseExists,
      status: "blocked",
      reason: "TARGET_MISSING"
    };
  }

  const kind = targetStat.isDirectory() ? "folder" : "file";
  return {
    mode,
    name: name || targetPath.split(/[\\/]/).filter(Boolean).at(-1) || targetPath,
    kind,
    path: targetPath,
    basePath: rootPath,
    parentPath: dirname(targetPath),
    status: "ok",
    reason: ""
  };
}

async function safeStat(path) {
  try {
    return await stat(path);
  } catch {
    return null;
  }
}

function launchSystemTarget(action) {
  const platform = process.platform;
  const launcher = getPortalLauncherDescriptor(action, platform);
  return spawnDetached(launcher.command, launcher.args);
}

function getPortalLauncherDescriptor(action, platform = process.platform) {
  if (platform === "win32") {
    if (action.mode === "reveal") {
      return {
        command: "explorer.exe",
        args: [`/select,${action.path}`],
        label: "资源管理器定位",
        intent: "reveal"
      };
    }
    if (action.kind === "folder") {
      return {
        command: "explorer.exe",
        args: [action.path],
        label: "资源管理器打开文件夹",
        intent: "open-folder"
      };
    }
    return {
      command: "rundll32.exe",
      args: ["url.dll,FileProtocolHandler", action.path],
      label: "默认应用打开文件",
      intent: "open-file"
    };
  }

  if (platform === "darwin") {
    return {
      command: "open",
      args: action.mode === "reveal" ? ["-R", action.path] : [action.path],
      label: action.mode === "reveal" ? "Finder 定位" : "系统打开",
      intent: action.mode === "reveal" ? "reveal" : "open"
    };
  }

  const openPath = action.mode === "reveal" && action.kind === "file" ? action.parentPath : action.path;
  return {
    command: "xdg-open",
    args: [openPath],
    label: "系统打开",
    intent: action.mode === "reveal" ? "reveal-parent" : "open"
  };
}

async function resolvePortalLauncherCommand(command, options = {}) {
  if (typeof options.commandResolver === "function") {
    return normalizeCommandResolution(command, await options.commandResolver(command, options));
  }

  const candidates = getCommandCandidates(command, options.platform || process.platform, options.env || process.env);
  for (const candidate of candidates) {
    const candidateStat = await safeStat(candidate);
    if (candidateStat?.isFile()) {
      return {
        command,
        available: true,
        path: candidate,
        searched: candidates.length
      };
    }
  }

  return {
    command,
    available: false,
    path: "",
    searched: candidates.length,
    reason: "COMMAND_NOT_FOUND"
  };
}

async function probePortalLauncherProcess(command, options = {}) {
  if (typeof options.processProbe === "function") {
    return normalizeProcessProbeResult(command, await options.processProbe(command, options));
  }

  const platform = options.platform || process.platform;
  if (platform === "win32") return probeWindowsProcess(command, options);
  if (platform === "darwin" || platform === "linux") return probePosixProcess(command, options);

  return {
    command,
    processName: getProcessName(command, platform),
    supported: false,
    running: false,
    pids: [],
    method: "unsupported-platform",
    falsePositiveRisk: true,
    reason: "UNSUPPORTED_PLATFORM"
  };
}

function normalizeProcessProbeResult(command, result) {
  const processName = getProcessName(command);
  if (result && typeof result === "object") {
    return {
      command,
      processName: String(result.processName || processName),
      supported: result.supported !== false,
      running: Boolean(result.running),
      pids: Array.isArray(result.pids) ? result.pids : [],
      method: String(result.method || "custom"),
      falsePositiveRisk: result.falsePositiveRisk !== false,
      reason: result.reason || ""
    };
  }

  return {
    command,
    processName,
    supported: true,
    running: Boolean(result),
    pids: [],
    method: "custom",
    falsePositiveRisk: true,
    reason: result ? "" : "PROCESS_NOT_FOUND"
  };
}

async function probeWindowsProcess(command, options = {}) {
  const processName = getProcessName(command, "win32");
  if (!processName) {
    return {
      command,
      processName,
      supported: false,
      running: false,
      pids: [],
      method: "tasklist",
      falsePositiveRisk: true,
      reason: "COMMAND_EMPTY"
    };
  }

  try {
    const { stdout } = await execFileAsync("tasklist.exe", ["/FI", `IMAGENAME eq ${processName}`, "/FO", "CSV", "/NH"], {
      timeout: Number(options.timeoutMs) || 1500,
      windowsHide: true
    });
    const pids = parseTasklistPids(stdout, processName);
    return {
      command,
      processName,
      supported: true,
      running: pids.length > 0,
      pids,
      method: "tasklist",
      falsePositiveRisk: true,
      reason: pids.length ? "" : "PROCESS_NOT_FOUND"
    };
  } catch (error) {
    return {
      command,
      processName,
      supported: false,
      running: false,
      pids: [],
      method: "tasklist",
      falsePositiveRisk: true,
      reason: error instanceof Error ? error.message : "PROCESS_PROBE_FAILED"
    };
  }
}

async function probePosixProcess(command, options = {}) {
  const processName = getProcessName(command, options.platform || process.platform);
  if (!processName) {
    return {
      command,
      processName,
      supported: false,
      running: false,
      pids: [],
      method: "pgrep",
      falsePositiveRisk: true,
      reason: "COMMAND_EMPTY"
    };
  }

  try {
    const { stdout } = await execFileAsync("pgrep", ["-x", processName], {
      timeout: Number(options.timeoutMs) || 1500
    });
    const pids = stdout
      .split(/\s+/)
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value > 0);
    return {
      command,
      processName,
      supported: true,
      running: pids.length > 0,
      pids,
      method: "pgrep",
      falsePositiveRisk: true,
      reason: pids.length ? "" : "PROCESS_NOT_FOUND"
    };
  } catch (error) {
    return {
      command,
      processName,
      supported: true,
      running: false,
      pids: [],
      method: "pgrep",
      falsePositiveRisk: true,
      reason: error instanceof Error ? error.message : "PROCESS_NOT_FOUND"
    };
  }
}

function parseTasklistPids(stdout, processName) {
  return String(stdout || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !line.startsWith("INFO:"))
    .map((line) => line.match(/^"([^"]+)","(\d+)"/))
    .filter((match) => match && match[1].toLowerCase() === processName.toLowerCase())
    .map((match) => Number(match[2]))
    .filter((pid) => Number.isInteger(pid) && pid > 0);
}

function getProcessName(command, platform = process.platform) {
  const raw = String(command || "").trim();
  if (!raw) return "";
  const name = basename(raw);
  if (platform === "win32") return name.toLowerCase().endsWith(".exe") ? name : `${name}.exe`;
  return parse(name).name || name;
}

function normalizeCommandResolution(command, result) {
  if (result && typeof result === "object") {
    return {
      command,
      available: Boolean(result.available),
      path: String(result.path || ""),
      searched: Number(result.searched) || 0,
      reason: result.reason || (result.available ? "" : "COMMAND_NOT_FOUND")
    };
  }

  return {
    command,
    available: Boolean(result),
    path: "",
    searched: 0,
    reason: result ? "" : "COMMAND_NOT_FOUND"
  };
}

function getCommandCandidates(command, platform = process.platform, env = process.env) {
  const trimmedCommand = String(command || "").trim();
  if (!trimmedCommand) return [];
  if (/[\\/]/.test(trimmedCommand)) return [resolve(trimmedCommand)];

  const pathValue = env.PATH || env.Path || env.path || "";
  const dirs = pathValue.split(delimiter).filter(Boolean);
  if (platform === "win32") {
    const windowsRoot = env.SystemRoot || env.WINDIR || env.windir || "C:\\Windows";
    dirs.push(windowsRoot, join(windowsRoot, "System32"));
  }

  const uniqueDirs = [...new Set(dirs)];
  const extensions = platform === "win32" ? getWindowsCommandExtensions(trimmedCommand, env.PATHEXT) : [""];
  return uniqueDirs.flatMap((dir) => extensions.map((extension) => join(dir, `${trimmedCommand}${extension}`)));
}

function getWindowsCommandExtensions(command, pathext = ".COM;.EXE;.BAT;.CMD") {
  if (/\.[^\\/]+$/.test(command)) return [""];
  return String(pathext || ".COM;.EXE;.BAT;.CMD")
    .split(";")
    .map((extension) => extension.trim().toLowerCase())
    .filter(Boolean);
}

function spawnDetached(command, args) {
  const child = spawn(command, args, {
    detached: true,
    stdio: "ignore",
    windowsHide: false
  });
  child.unref();
  return {
    command,
    args
  };
}

function fingerprintAction(action) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        mode: action.mode,
        path: action.path,
        basePath: action.basePath,
        kind: action.kind,
        status: action.status,
        reason: action.reason
      })
    )
    .digest("hex");
}

function fingerprintBatch(actions) {
  return createHash("sha256")
    .update(
      JSON.stringify(
        actions.map((action) => ({
          mode: action.mode,
          path: action.path,
          basePath: action.basePath,
          kind: action.kind,
          status: action.status,
          reason: action.reason,
          batchIndex: action.batchIndex
        }))
      )
    )
    .digest("hex");
}

function samePath(left, right) {
  return normalizeCase(left) === normalizeCase(right);
}

function isInsideRoot(child, root) {
  const normalizedChild = normalizeCase(child);
  const normalizedRoot = normalizeCase(root).replace(/[\\/]+$/, "");
  return normalizedChild.startsWith(`${normalizedRoot}${sep}`);
}

function normalizeCase(path) {
  const normalized = resolve(path);
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}
