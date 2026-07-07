import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getNativeHostBindingsFromEnvironment } from "./native-host-bindings.mjs";
import { buildNativeBridgeStatus } from "./native-bridge-status.mjs";
import { buildNativeResourceBudget } from "./native-resource-budget.mjs";
import { buildNativeShellContract } from "./native-shell-contract.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

export function buildNativeHostSmokeReport(options = {}) {
  const checkedAt = options.checkedAt || new Date().toISOString();
  const hostRoot = resolve(String(options.root || root));
  const port = Math.max(0, Math.round(Number(options.port) || 4173));
  const pid = Math.max(0, Math.round(Number(options.pid) || process.pid));
  const bindings = getNativeHostSmokeBindingInput(options);
  const shellContract =
    options.shellContract ||
    buildNativeShellContract({
      checkedAt,
      port,
      root: hostRoot,
      pid,
      bindings
    });
  const bridgeStatus = options.bridgeStatus || buildNativeBridgeStatus({ checkedAt, port, root: hostRoot, pid, bindings });
  const resourceBudget =
    options.resourceReport ||
    buildNativeResourceBudget({
      collectedAt: checkedAt,
      pid,
      memoryUsage: options.memoryUsage,
      cpuUsage: options.cpuUsage,
      budget: options.budget,
      totalmem: options.totalmem,
      uptimeSec: options.uptimeSec,
      platform: options.platform,
      arch: options.arch,
      release: options.release,
      nodeVersion: options.nodeVersion
    });
  const workbenchReady = hasWorkbenchEntry(hostRoot, options.workbenchExists);
  const bindingChecks = (shellContract.bindings || []).map((binding) =>
    buildSmokeCheck(
      binding.id,
      binding.label,
      binding.target || "host-binding",
      binding.present ? "available" : "missing",
      binding.present ? "pass" : "missing",
      binding.present
        ? `${binding.label} binding is available for host smoke.`
        : `${binding.label} binding is still missing from the host surface.`,
      binding.phase || "host",
      binding.requiredApis || []
    )
  );
  const checks = [
    buildSmokeCheck(
      "workbench-entry",
      "Workbench entry",
      "index.html",
      workbenchReady ? "available" : "missing",
      workbenchReady ? "pass" : "fail",
      workbenchReady ? "Static workbench entry is available for the native shell." : "index.html is missing from the host root.",
      "bootstrap",
      ["app.loadWorkbench", "storage.persistState"]
    ),
    buildSmokeCheck(
      "native-shell-contract",
      "Native shell contract",
      `${shellContract.summary.requiredCount} bindings`,
      shellContract.summary.contractReady ? "ready" : "missing",
      shellContract.summary.contractReady ? "pass" : "fail",
      shellContract.nextStep || "Native shell contract must be generated before host smoke.",
      "contract",
      ["native.shellContract"]
    ),
    ...bindingChecks,
    buildSmokeCheck(
      "filesystem-bridge",
      "Filesystem bridge",
      "desktop endpoints",
      `${bridgeStatus.summary.endpointCount} endpoints`,
      bridgeStatus.summary.filesystemBridgeReady ? "pass" : "warning",
      bridgeStatus.nextStep || "Filesystem bridge must be ready before native host migration.",
      "integration",
      (bridgeStatus.endpoints || []).map((endpoint) => `${endpoint.method} ${endpoint.path}`)
    ),
    buildSmokeCheck(
      "resource-budget",
      "Resource budget",
      "resident process",
      `${resourceBudget.metrics.rssMb}MB RSS · ${resourceBudget.metrics.heapUsedMb}MB heap`,
      resourceBudget.summary.withinBudget ? "pass" : "warning",
      resourceBudget.nextStep || "Resource budget must stay inside the resident-app envelope.",
      "validation",
      ["diagnostics.resourceBudget"]
    )
  ];
  const summary = summarizeSmokeChecks(checks);
  const status = summary.fail ? "blocked" : summary.missing || summary.warning ? "planned" : "ready";

  return {
    mode: "native-host-smoke-report",
    source: options.source || "dev-server",
    checkedAt,
    contractVersion: shellContract.contractVersion,
    status,
    host: {
      port,
      root: hostRoot,
      processId: pid,
      runtime: options.runtime || "browser-dev-server"
    },
    summary: {
      ...summary,
      workbenchReady,
      hostBindingReady: Boolean(shellContract.summary.hostBindingReady),
      filesystemBridgeReady: Boolean(bridgeStatus.summary.filesystemBridgeReady),
      resourceWithinBudget: Boolean(resourceBudget.summary.withinBudget),
      launchSmokeReady: status === "ready"
    },
    checks,
    blockers: checks
      .filter((check) => check.status === "fail" || check.status === "missing")
      .map((check) => ({
        id: check.id,
        label: check.label,
        phase: check.phase,
        detail: check.detail
      })),
    bridgeStatus,
    shellContract,
    resourceBudget,
    nextStep: getSmokeNextStep(status, summary, shellContract)
  };
}

function getNativeHostSmokeBindingInput(options) {
  if (Object.hasOwn(options, "bindings")) return options.bindings;
  if (Object.hasOwn(options, "hostCapabilities")) return options.hostCapabilities;
  return getNativeHostBindingsFromEnvironment();
}

function hasWorkbenchEntry(hostRoot, override) {
  if (typeof override === "boolean") return override;
  const entry = resolve(hostRoot, "index.html");
  try {
    return existsSync(entry) && statSync(entry).isFile();
  } catch {
    return false;
  }
}

function buildSmokeCheck(id, label, target, value, status, detail, phase, evidence = []) {
  return {
    id,
    label,
    target,
    value,
    status,
    detail,
    phase,
    evidence: evidence.map(String).filter(Boolean).slice(0, 16)
  };
}

function summarizeSmokeChecks(checks) {
  const summary = { total: checks.length, pass: 0, warning: 0, fail: 0, missing: 0 };
  for (const check of checks) {
    if (check.status === "pass") summary.pass += 1;
    else if (check.status === "fail") summary.fail += 1;
    else if (check.status === "missing") summary.missing += 1;
    else summary.warning += 1;
  }
  return summary;
}

function getSmokeNextStep(status, summary, shellContract) {
  if (status === "ready") return "Native host smoke is ready; run real overlay, hotkey, startup, and tray acceptance next.";
  if (summary.fail) return "Fix the workbench entry or contract generation before running native host smoke again.";
  if (!shellContract.summary.hostBindingReady) {
    return "Implement the missing desktop overlay, global hotkey, startup resident, and tray lifecycle bindings.";
  }
  if (summary.warning) return "Review filesystem bridge or resource budget warnings before packaging the native host.";
  return "Run native host smoke again after the host surface changes.";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = buildNativeHostSmokeReport({
    port: process.env.PORT,
    root: process.env.CLEARDESKER_ROOT,
    source: "cli"
  });
  console.log(JSON.stringify(report, null, 2));
}
