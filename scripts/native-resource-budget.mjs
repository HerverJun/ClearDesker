import { arch, platform, release, totalmem } from "node:os";

const MB = 1024 * 1024;

export function buildNativeResourceBudget(options = {}) {
  const memory = options.memoryUsage || process.memoryUsage();
  const cpu = options.cpuUsage || process.cpuUsage();
  const budget = {
    rssMb: normalizePositiveNumber(options.budget?.rssMb, 256),
    heapUsedMb: normalizePositiveNumber(options.budget?.heapUsedMb, 128)
  };
  const metrics = {
    rssMb: toMegabytes(memory.rss),
    heapTotalMb: toMegabytes(memory.heapTotal),
    heapUsedMb: toMegabytes(memory.heapUsed),
    externalMb: toMegabytes(memory.external),
    arrayBuffersMb: toMegabytes(memory.arrayBuffers),
    totalSystemMemoryMb: toMegabytes(options.totalmem || totalmem()),
    uptimeSec: Math.round(normalizePositiveNumber(options.uptimeSec, process.uptime())),
    cpuUserMs: Math.round((Number(cpu.user) || 0) / 1000),
    cpuSystemMs: Math.round((Number(cpu.system) || 0) / 1000)
  };
  const summary = {
    rssBudgetMb: budget.rssMb,
    heapUsedBudgetMb: budget.heapUsedMb,
    memoryHeadroomMb: Math.round((budget.rssMb - metrics.rssMb) * 10) / 10,
    heapHeadroomMb: Math.round((budget.heapUsedMb - metrics.heapUsedMb) * 10) / 10,
    withinBudget: metrics.rssMb <= budget.rssMb && metrics.heapUsedMb <= budget.heapUsedMb
  };

  return {
    mode: "native-resource-budget",
    source: "dev-server",
    collectedAt: options.collectedAt || new Date().toISOString(),
    platform: options.platform || platform(),
    arch: options.arch || arch(),
    release: options.release || release(),
    nodeVersion: options.nodeVersion || process.version,
    pid: options.pid || process.pid,
    metrics,
    summary,
    nextStep: summary.withinBudget
      ? "开发期资源基线已在预算内，原生宿主阶段继续复测 CPU/内存和冷启动。"
      : "开发期资源占用超过预算，先定位常驻内存或启动流程。"
  };
}

function toMegabytes(value) {
  return Math.round(((Number(value) || 0) / MB) * 10) / 10;
}

function normalizePositiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
