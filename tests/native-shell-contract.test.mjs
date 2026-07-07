import test from "node:test";
import assert from "node:assert/strict";
import { buildNativeShellContract } from "../scripts/native-shell-contract.mjs";

test("builds native shell contract with missing host bindings", () => {
  const contract = buildNativeShellContract({
    checkedAt: "2026-07-07T00:00:00.000Z",
    port: 4179,
    root: "C:/Users/Example/ClearDesker",
    pid: 1234
  });

  assert.equal(contract.mode, "native-shell-contract");
  assert.equal(contract.source, "dev-server");
  assert.equal(contract.contractVersion, "2026-07-07");
  assert.equal(contract.host.port, 4179);
  assert.equal(contract.host.processId, 1234);
  assert.equal(contract.summary.requiredCount, 4);
  assert.equal(contract.summary.availableCount, 0);
  assert.equal(contract.summary.missingCount, 4);
  assert.equal(contract.summary.acceptanceCount, 16);
  assert.equal(contract.summary.contractReady, true);
  assert.equal(contract.summary.hostBindingReady, false);
  assert.equal(contract.summary.nativeShellReady, false);
  assert.deepEqual(contract.missingNative, ["desktop-overlay", "global-hotkeys", "startup-resident", "tray-lifecycle"]);
  assert.deepEqual(
    contract.bindings.map((binding) => binding.id),
    ["desktop-overlay", "global-hotkeys", "startup-resident", "tray-lifecycle"]
  );
  assert.ok(contract.bindings.every((binding) => binding.status === "missing"));
  assert.ok(contract.blockers.find((blocker) => blocker.id === "global-hotkeys").requiredApis.includes("hotkeys.register"));
});

test("marks native shell bindings available when a host exposes them", () => {
  const contract = buildNativeShellContract({
    bindings: {
      desktopOverlay: true,
      "global-hotkeys": { status: "available" },
      "startup-resident": { present: true },
      trayLifecycle: { available: true }
    }
  });

  assert.equal(contract.summary.availableCount, 4);
  assert.equal(contract.summary.missingCount, 0);
  assert.equal(contract.summary.hostBindingReady, true);
  assert.equal(contract.summary.nativeShellReady, true);
  assert.deepEqual(contract.missingNative, []);
  assert.ok(contract.bindings.every((binding) => binding.present));
});
