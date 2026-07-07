import test from "node:test";
import assert from "node:assert/strict";
import { buildNativeHostSmokeReport } from "../scripts/native-host-smoke.mjs";

const memoryUsage = {
  rss: 80 * 1024 * 1024,
  heapTotal: 30 * 1024 * 1024,
  heapUsed: 18 * 1024 * 1024,
  external: 2 * 1024 * 1024,
  arrayBuffers: 1 * 1024 * 1024
};

test("builds native host smoke report with missing native bindings", () => {
  const report = buildNativeHostSmokeReport({
    checkedAt: "2026-07-07T00:00:00.000Z",
    port: 4182,
    root: "C:/Users/Example/ClearDesker",
    pid: 1234,
    workbenchExists: true,
    memoryUsage,
    cpuUsage: { user: 1000, system: 500 },
    totalmem: 16 * 1024 * 1024 * 1024,
    uptimeSec: 12
  });

  assert.equal(report.mode, "native-host-smoke-report");
  assert.equal(report.source, "dev-server");
  assert.equal(report.status, "planned");
  assert.equal(report.host.port, 4182);
  assert.equal(report.summary.total, 8);
  assert.equal(report.summary.pass, 4);
  assert.equal(report.summary.missing, 4);
  assert.equal(report.summary.fail, 0);
  assert.equal(report.summary.workbenchReady, true);
  assert.equal(report.summary.hostBindingReady, false);
  assert.equal(report.summary.filesystemBridgeReady, true);
  assert.equal(report.summary.resourceWithinBudget, true);
  assert.equal(report.summary.launchSmokeReady, false);
  assert.ok(report.checks.some((check) => check.id === "workbench-entry" && check.status === "pass"));
  assert.ok(report.checks.some((check) => check.id === "desktop-overlay" && check.status === "missing"));
  assert.ok(report.blockers.some((blocker) => blocker.id === "tray-lifecycle"));
  assert.equal(report.bridgeStatus.summary.endpointCount, 16);
});

test("marks native host smoke ready when host bindings are available", () => {
  const report = buildNativeHostSmokeReport({
    checkedAt: "2026-07-07T00:05:00.000Z",
    workbenchExists: true,
    memoryUsage,
    cpuUsage: { user: 1000, system: 500 },
    bindings: "all"
  });

  assert.equal(report.summary.total, 8);
  assert.equal(report.summary.pass, 8);
  assert.equal(report.summary.missing, 0);
  assert.equal(report.summary.hostBindingReady, true);
  assert.equal(report.summary.launchSmokeReady, true);
  assert.equal(report.status, "ready");
  assert.deepEqual(report.blockers, []);
});
