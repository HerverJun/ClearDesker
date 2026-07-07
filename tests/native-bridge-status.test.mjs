import test from "node:test";
import assert from "node:assert/strict";
import { buildNativeBridgeStatus } from "../scripts/native-bridge-status.mjs";

test("builds native bridge status from dev server capabilities", () => {
  const status = buildNativeBridgeStatus({
    checkedAt: "2026-07-07T00:00:00.000Z",
    port: 4178,
    root: "C:/Users/Example/ClearDesker",
    pid: 1234
  });

  assert.equal(status.mode, "native-bridge-status");
  assert.equal(status.source, "dev-server");
  assert.equal(status.host.port, 4178);
  assert.equal(status.summary.endpointCount, 16);
  assert.equal(status.summary.filesystemBridgeReady, true);
  assert.equal(status.summary.safetyPromptsReady, true);
  assert.equal(status.summary.diagnosticsReady, true);
  assert.equal(status.summary.shellContractReady, true);
  assert.equal(status.summary.hostSmokeReady, true);
  assert.equal(status.summary.nativeShellReady, false);
  assert.ok(status.endpoints.some((endpoint) => endpoint.id === "desktop-scan" && endpoint.path === "/api/desktop"));
  assert.ok(status.endpoints.some((endpoint) => endpoint.id === "native-shell-contract" && endpoint.path === "/api/native/shell-contract"));
  assert.ok(status.endpoints.some((endpoint) => endpoint.id === "native-host-smoke" && endpoint.path === "/api/native/host-smoke"));
  assert.ok(status.endpoints.some((endpoint) => endpoint.id === "resource-budget"));
  assert.deepEqual(status.missingNative, ["desktop-overlay", "global-hotkeys", "startup-resident", "tray-lifecycle"]);
});

test("marks native bridge status ready when host bindings are exposed", () => {
  const status = buildNativeBridgeStatus({
    checkedAt: "2026-07-07T00:05:00.000Z",
    bindings: "all"
  });

  assert.equal(status.summary.nativeShellReady, true);
  assert.equal(status.summary.missingNativeCount, 0);
  assert.deepEqual(status.missingNative, []);
});
