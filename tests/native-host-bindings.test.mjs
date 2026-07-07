import test from "node:test";
import assert from "node:assert/strict";
import {
  NATIVE_BINDING_IDS,
  getNativeHostBindingsFromEnvironment,
  normalizeNativeHostBindingId,
  parseNativeHostBindings
} from "../scripts/native-host-bindings.mjs";

test("parses all native host bindings from a string token", () => {
  const bindings = parseNativeHostBindings("all");

  assert.deepEqual(Object.keys(bindings), NATIVE_BINDING_IDS);
  assert.ok(NATIVE_BINDING_IDS.every((id) => bindings[id].present));
});

test("parses mixed native host binding aliases and statuses", () => {
  const bindings = parseNativeHostBindings("desktopOverlay,global-hotkeys=available,startupResident:missing,tray-lifecycle=true");

  assert.equal(bindings["desktop-overlay"].present, true);
  assert.equal(bindings["global-hotkeys"].present, true);
  assert.equal(bindings["startup-resident"].present, false);
  assert.equal(bindings["tray-lifecycle"].present, true);
});

test("parses object bindings with camelCase and status fields", () => {
  const bindings = parseNativeHostBindings({
    desktopOverlay: { status: "available" },
    globalHotkeys: { present: true },
    startupResident: { enabled: false },
    trayLifecycle: true,
    ignoredCapability: true
  });

  assert.equal(bindings["desktop-overlay"].present, true);
  assert.equal(bindings["global-hotkeys"].present, true);
  assert.equal(bindings["startup-resident"].present, false);
  assert.equal(bindings["tray-lifecycle"].present, true);
  assert.equal(bindings.ignoredCapability, undefined);
});

test("reads native host bindings from environment aliases", () => {
  const bindings = getNativeHostBindingsFromEnvironment({
    CLEARDESKER_NATIVE_BINDINGS: "desktop-overlay,trayLifecycle"
  });

  assert.equal(bindings["desktop-overlay"].present, true);
  assert.equal(bindings["tray-lifecycle"].present, true);
  assert.equal(bindings["global-hotkeys"], undefined);
});

test("normalizes supported native host binding identifiers", () => {
  assert.equal(normalizeNativeHostBindingId("desktopOverlay"), "desktop-overlay");
  assert.equal(normalizeNativeHostBindingId("global_hotkeys"), "global-hotkeys");
  assert.equal(normalizeNativeHostBindingId("startup resident"), "startup-resident");
  assert.equal(normalizeNativeHostBindingId("unknown"), "");
});
