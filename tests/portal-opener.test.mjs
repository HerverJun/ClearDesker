import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  PORTAL_OPEN_CONFIRMATION,
  diagnosePortalOpenRecord,
  dryRunPortalOpen,
  dryRunPortalOpenBatch,
  executePortalOpen,
  executePortalOpenBatch,
  observePortalOpenRecord,
  reconcilePortalOpenRecord
} from "../scripts/portal-opener.mjs";

test("dry-runs a portal file open without launching the system", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-"));
  try {
    const portal = join(root, "Portal");
    const file = join(portal, "readme.md");
    await mkdir(portal);
    await writeFile(file, "content");

    const result = await dryRunPortalOpen({
      mode: "open",
      name: "readme.md",
      path: file,
      basePath: portal
    });

    assert.equal(result.mode, "dry-run");
    assert.equal(result.summary.executable, 1);
    assert.equal(result.summary.blocked, 0);
    assert.equal(result.action.kind, "file");
    assert.equal(result.action.mode, "open");
    assert.equal(result.action.path, file);
    assert.equal(result.action.message, "打开项目预检通过");
    assert.match(result.action.detail, /目标是文件/);
    assert.match(result.action.nextStep, /OPEN_CLEAR_DESKER_PORTAL/);
    assert.ok(result.portalOpenToken);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks portal opens outside the current portal root", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-"));
  try {
    const portal = join(root, "Portal");
    const other = join(root, "Other");
    const file = join(other, "secret.txt");
    await mkdir(portal);
    await mkdir(other);
    await writeFile(file, "secret");

    const result = await dryRunPortalOpen({
      mode: "open",
      path: file,
      basePath: portal
    });

    assert.equal(result.summary.executable, 0);
    assert.equal(result.summary.blocked, 1);
    assert.equal(result.action.status, "blocked");
    assert.equal(result.action.reason, "OUTSIDE_PORTAL_ROOT");
    assert.equal(result.action.message, "目标不在当前门户根目录内");
    assert.match(result.action.detail, /越权打开/);
    assert.match(result.action.nextStep, /刷新门户/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("executes portal open only with confirmation and matching token", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-"));
  try {
    const portal = join(root, "Portal");
    const file = join(portal, "readme.md");
    await mkdir(portal);
    await writeFile(file, "content");
    const request = {
      mode: "reveal",
      name: "readme.md",
      path: file,
      basePath: portal
    };
    const preview = await dryRunPortalOpen(request);

    await assert.rejects(
      () => executePortalOpen(request, { portalOpenToken: preview.portalOpenToken }),
      /Portal open confirmation phrase is required/
    );
    await assert.rejects(
      () =>
        executePortalOpen(request, {
          confirmation: PORTAL_OPEN_CONFIRMATION,
          portalOpenToken: "wrong"
        }),
      /Portal open token does not match current preflight/
    );

    const launches = [];
    const result = await executePortalOpen(request, {
      confirmation: PORTAL_OPEN_CONFIRMATION,
      portalOpenToken: preview.portalOpenToken,
      launcher: async (action) => {
        launches.push(action);
        return { command: "test-launcher", args: [action.path] };
      }
    });

    assert.equal(result.mode, "execute");
    assert.equal(result.summary.opened, 1);
    assert.equal(result.action.mode, "reveal");
    assert.equal(result.message, "已向系统发送打开所在位置请求");
    assert.match(result.detail, /test-launcher/);
    assert.match(result.nextStep, /系统没有响应/);
    assert.equal(launches.length, 1);
    assert.equal(launches[0].path, file);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("dry-runs and executes portal reveal batches with one confirmation", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-batch-"));
  try {
    const portal = join(root, "Portal");
    const folder = join(portal, "Assets");
    const file = join(portal, "readme.md");
    await mkdir(portal);
    await mkdir(folder);
    await writeFile(file, "content");
    const requests = [
      { mode: "reveal", name: "readme.md", path: file, basePath: portal },
      { mode: "reveal", name: "Assets", path: folder, basePath: portal }
    ];

    const preview = await dryRunPortalOpenBatch(requests);

    assert.equal(preview.mode, "dry-run-batch");
    assert.equal(preview.batch, true);
    assert.equal(preview.summary.total, 2);
    assert.equal(preview.summary.executable, 2);
    assert.equal(preview.summary.blocked, 0);
    assert.equal(preview.actions[0].batchIndex, 0);
    assert.equal(preview.message, "批量定位预检通过：2 项");
    assert.ok(preview.portalOpenToken);

    await assert.rejects(
      () => executePortalOpenBatch(requests, { portalOpenToken: preview.portalOpenToken }),
      /Portal open confirmation phrase is required/
    );

    const launches = [];
    const result = await executePortalOpenBatch(requests, {
      confirmation: PORTAL_OPEN_CONFIRMATION,
      portalOpenToken: preview.portalOpenToken,
      launcher: async (action) => {
        launches.push(action);
        return { command: "test-launcher", args: [action.path] };
      }
    });

    assert.equal(result.mode, "execute-batch");
    assert.equal(result.batch, true);
    assert.equal(result.summary.opened, 2);
    assert.equal(result.summary.failed, 0);
    assert.equal(result.actions.length, 2);
    assert.equal(result.message, "已向系统发送批量定位请求：2 项");
    assert.equal(launches.length, 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reconciles portal reveal batch records by checking target paths", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-batch-"));
  try {
    const portal = join(root, "Portal");
    const first = join(portal, "first.md");
    const second = join(portal, "second.md");
    await mkdir(portal);
    await writeFile(first, "first");
    await writeFile(second, "second");
    const requests = [
      { mode: "reveal", name: "first.md", path: first, basePath: portal },
      { mode: "reveal", name: "second.md", path: second, basePath: portal }
    ];
    const preview = await dryRunPortalOpenBatch(requests);
    const result = await executePortalOpenBatch(requests, {
      confirmation: PORTAL_OPEN_CONFIRMATION,
      portalOpenToken: preview.portalOpenToken,
      launcher: async (action) => ({ command: "test-launcher", args: [action.path] })
    });

    const verified = await reconcilePortalOpenRecord(result);
    await rm(second);
    const missing = await reconcilePortalOpenRecord(result);

    assert.equal(verified.mode, "reconcile");
    assert.equal(verified.batch, true);
    assert.equal(verified.summary.verified, 2);
    assert.equal(verified.summary.missing, 0);
    assert.equal(missing.summary.verified, 1);
    assert.equal(missing.summary.missing, 1);
    assert.equal(missing.checks.find((check) => check.name === "second.md").checkStatus, "missing");
    assert.match(missing.detail, /不判断系统窗口/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("diagnoses portal reveal records by checking paths and launcher availability", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-diagnose-"));
  try {
    const portal = join(root, "Portal");
    const first = join(portal, "first.md");
    const second = join(portal, "second.md");
    await mkdir(portal);
    await writeFile(first, "first");
    await writeFile(second, "second");
    const requests = [
      { mode: "reveal", name: "first.md", path: first, basePath: portal },
      { mode: "reveal", name: "second.md", path: second, basePath: portal }
    ];
    const preview = await dryRunPortalOpenBatch(requests);
    const result = await executePortalOpenBatch(requests, {
      confirmation: PORTAL_OPEN_CONFIRMATION,
      portalOpenToken: preview.portalOpenToken,
      launcher: async (action) => ({ command: "test-launcher", args: [action.path] })
    });

    const ready = await diagnosePortalOpenRecord(result, {
      platform: "win32",
      commandResolver: async (command) => ({
        available: command === "explorer.exe",
        path: `C:\\Windows\\${command}`,
        searched: 1
      })
    });
    await rm(second);
    const mixed = await diagnosePortalOpenRecord(result, {
      platform: "win32",
      commandResolver: async (command) => ({
        available: command === "explorer.exe",
        path: `C:\\Windows\\${command}`,
        searched: 1
      })
    });
    const launcherWarning = await diagnosePortalOpenRecord({ action: result.actions[0] }, {
      platform: "win32",
      commandResolver: async (command) => ({
        available: false,
        reason: `${command} missing`,
        searched: 1
      })
    });

    assert.equal(ready.mode, "diagnose");
    assert.equal(ready.summary.ready, 2);
    assert.equal(ready.summary.pathIssues, 0);
    assert.equal(ready.summary.launcherWarnings, 0);
    assert.equal(ready.commands.length, 1);
    assert.equal(ready.commands[0].command, "explorer.exe");
    assert.equal(mixed.summary.ready, 1);
    assert.equal(mixed.summary.pathIssues, 1);
    assert.equal(mixed.checks.find((check) => check.name === "second.md").diagnosticStatus, "path-issue");
    assert.equal(launcherWarning.summary.ready, 0);
    assert.equal(launcherWarning.summary.launcherWarnings, 1);
    assert.equal(launcherWarning.checks[0].diagnosticStatus, "launcher-warning");
    assert.match(ready.detail, /不判断系统窗口/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("observes portal launcher process signals with false-positive risk", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-observe-"));
  try {
    const portal = join(root, "Portal");
    const file = join(portal, "readme.md");
    await mkdir(portal);
    await writeFile(file, "content");
    const request = { mode: "reveal", name: "readme.md", path: file, basePath: portal };
    const preview = await dryRunPortalOpen(request);
    const result = await executePortalOpen(request, {
      confirmation: PORTAL_OPEN_CONFIRMATION,
      portalOpenToken: preview.portalOpenToken,
      launcher: async (action) => ({ command: "explorer.exe", args: ["/select", action.path] })
    });

    const observed = await observePortalOpenRecord(result, {
      platform: "win32",
      processProbe: async (command) => ({
        command,
        processName: "explorer.exe",
        running: true,
        pids: [1234],
        falsePositiveRisk: true
      })
    });
    const notDetected = await observePortalOpenRecord(result, {
      platform: "win32",
      processProbe: async (command) => ({
        command,
        processName: "explorer.exe",
        running: false,
        pids: []
      })
    });

    assert.equal(observed.mode, "observe");
    assert.equal(observed.status, "auto-detected");
    assert.equal(observed.summary.detected, 1);
    assert.equal(observed.summary.falsePositiveRisk, 1);
    assert.equal(observed.summary.threshold.minDetectedRatio, 0.5);
    assert.equal(observed.strategy.passed, true);
    assert.match(observed.detail, /误报/);
    assert.equal(notDetected.status, "not-detected");
    assert.equal(notDetected.summary.notDetected, 1);
    assert.match(notDetected.nextStep, /诊断/);
    await assert.rejects(() => observePortalOpenRecord({ action: result.action }), /Portal open observation record is invalid/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("summarizes portal launcher observation batches with threshold strategy", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-observe-batch-"));
  try {
    const portal = join(root, "Portal");
    await mkdir(portal);
    const files = [];
    for (let index = 0; index < 4; index += 1) {
      const file = join(portal, `item-${index}.md`);
      await writeFile(file, `content ${index}`);
      files.push(file);
    }
    const requests = files.map((file, index) => ({
      mode: "reveal",
      name: `item-${index}.md`,
      path: file,
      basePath: portal
    }));
    const preview = await dryRunPortalOpenBatch(requests);
    const result = await executePortalOpenBatch(requests, {
      confirmation: PORTAL_OPEN_CONFIRMATION,
      portalOpenToken: preview.portalOpenToken,
      launcher: async (action) => ({
        command: `viewer-${action.batchIndex}.exe`,
        args: [action.path]
      })
    });
    const processProbe = async (command) => {
      const running = command === "viewer-0.exe" || command === "viewer-1.exe";
      return {
        command,
        processName: command,
        running,
        pids: running ? [1000 + Number(command.match(/\d+/)?.[0] || 0)] : [],
        falsePositiveRisk: running
      };
    };

    const observed = await observePortalOpenRecord(result, {
      platform: "win32",
      processProbe
    });
    const strict = await observePortalOpenRecord(result, {
      platform: "win32",
      minDetectedRatio: 0.75,
      processProbe
    });

    assert.equal(observed.status, "partial-detected");
    assert.equal(observed.summary.total, 4);
    assert.equal(observed.summary.detected, 2);
    assert.equal(observed.summary.notDetected, 2);
    assert.equal(observed.summary.falsePositiveRisk, 2);
    assert.equal(observed.summary.detectedRatio, 0.5);
    assert.equal(observed.summary.threshold.minDetectedRatio, 0.5);
    assert.equal(observed.strategy.passed, true);
    assert.match(observed.message, /2\/4/);
    assert.match(observed.detail, /50%/);
    assert.equal(strict.status, "not-detected");
    assert.equal(strict.summary.detectedRatio, 0.5);
    assert.equal(strict.summary.threshold.minDetectedRatio, 0.75);
    assert.equal(strict.strategy.passed, false);
    assert.match(strict.detail, /75%/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("blocks portal reveal batches with unsafe or duplicate targets", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-batch-"));
  try {
    const portal = join(root, "Portal");
    const other = join(root, "Other");
    const file = join(portal, "readme.md");
    const outside = join(other, "secret.txt");
    await mkdir(portal);
    await mkdir(other);
    await writeFile(file, "content");
    await writeFile(outside, "secret");

    const preview = await dryRunPortalOpenBatch([
      { mode: "reveal", name: "readme.md", path: file, basePath: portal },
      { mode: "reveal", name: "readme-copy.md", path: file, basePath: portal },
      { mode: "reveal", name: "secret.txt", path: outside, basePath: portal }
    ]);

    assert.equal(preview.summary.total, 3);
    assert.equal(preview.summary.executable, 1);
    assert.equal(preview.summary.blocked, 2);
    assert.equal(preview.portalOpenToken, undefined);
    assert.equal(preview.actions[1].reason, "DUPLICATE_PORTAL_OPEN_TARGET");
    assert.equal(preview.actions[2].reason, "OUTSIDE_PORTAL_ROOT");
    assert.match(preview.detail, /缺失、越界或重复/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reports portal reveal batch launcher failures with retryable actions", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-batch-"));
  try {
    const portal = join(root, "Portal");
    const first = join(portal, "first.md");
    const second = join(portal, "second.md");
    await mkdir(portal);
    await writeFile(first, "first");
    await writeFile(second, "second");
    const requests = [
      { mode: "reveal", name: "first.md", path: first, basePath: portal },
      { mode: "reveal", name: "second.md", path: second, basePath: portal }
    ];
    const preview = await dryRunPortalOpenBatch(requests);

    await assert.rejects(
      () =>
        executePortalOpenBatch(requests, {
          confirmation: PORTAL_OPEN_CONFIRMATION,
          portalOpenToken: preview.portalOpenToken,
          launcher: async (action) => {
            if (action.name === "second.md") throw new Error("explorer unavailable");
            return { command: "test-launcher", args: [action.path] };
          }
        }),
      (error) => {
        assert.equal(error.code, "PORTAL_OPEN_BATCH_LAUNCH_FAILED");
        assert.equal(error.result.summary.opened, 1);
        assert.equal(error.result.summary.failed, 1);
        assert.equal(error.result.failures[0].action.name, "second.md");
        assert.equal(error.result.failures[0].error, "explorer unavailable");
        assert.match(error.nextStep, /重新选择失败项目/);
        return true;
      }
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reports portal launcher failures with recovery guidance", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-portal-open-"));
  try {
    const portal = join(root, "Portal");
    const file = join(portal, "readme.md");
    await mkdir(portal);
    await writeFile(file, "content");
    const request = {
      mode: "open",
      name: "readme.md",
      path: file,
      basePath: portal
    };
    const preview = await dryRunPortalOpen(request);

    await assert.rejects(
      () =>
        executePortalOpen(request, {
          confirmation: PORTAL_OPEN_CONFIRMATION,
          portalOpenToken: preview.portalOpenToken,
          launcher: async () => {
            throw new Error("launcher unavailable");
          }
        }),
      (error) => {
        assert.equal(error.code, "PORTAL_OPEN_LAUNCH_FAILED");
        assert.equal(error.preflight.action.path, file);
        assert.match(error.detail, /系统打开命令/);
        assert.match(error.nextStep, /默认应用/);
        return true;
      }
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
