import test from "node:test";
import assert from "node:assert/strict";
import { buildNativeResourceBudget } from "../scripts/native-resource-budget.mjs";

test("builds native resource budget snapshots with budget status", () => {
  const baseline = buildNativeResourceBudget({
    collectedAt: "2026-07-07T00:00:00.000Z",
    platform: "win32",
    arch: "x64",
    release: "10.0.0",
    nodeVersion: "v22.0.0",
    pid: 1234,
    uptimeSec: 12.4,
    totalmem: 16 * 1024 * 1024 * 1024,
    memoryUsage: {
      rss: 90 * 1024 * 1024,
      heapTotal: 32 * 1024 * 1024,
      heapUsed: 18 * 1024 * 1024,
      external: 2 * 1024 * 1024,
      arrayBuffers: 512 * 1024
    },
    cpuUsage: {
      user: 1_250_000,
      system: 250_000
    },
    budget: {
      rssMb: 128,
      heapUsedMb: 64
    }
  });
  const overBudget = buildNativeResourceBudget({
    memoryUsage: {
      rss: 300 * 1024 * 1024,
      heapTotal: 160 * 1024 * 1024,
      heapUsed: 140 * 1024 * 1024,
      external: 0,
      arrayBuffers: 0
    },
    cpuUsage: {
      user: 0,
      system: 0
    },
    budget: {
      rssMb: 128,
      heapUsedMb: 64
    }
  });

  assert.equal(baseline.mode, "native-resource-budget");
  assert.equal(baseline.source, "dev-server");
  assert.equal(baseline.metrics.rssMb, 90);
  assert.equal(baseline.metrics.heapUsedMb, 18);
  assert.equal(baseline.metrics.totalSystemMemoryMb, 16384);
  assert.equal(baseline.metrics.uptimeSec, 12);
  assert.equal(baseline.metrics.cpuUserMs, 1250);
  assert.equal(baseline.metrics.cpuSystemMs, 250);
  assert.equal(baseline.summary.withinBudget, true);
  assert.equal(baseline.summary.memoryHeadroomMb, 38);
  assert.equal(overBudget.summary.withinBudget, false);
  assert.match(overBudget.nextStep, /超过预算/);
});
