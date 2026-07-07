export const NATIVE_BINDING_IDS = ["desktop-overlay", "global-hotkeys", "startup-resident", "tray-lifecycle"];

const TRUE_VALUES = new Set(["1", "true", "yes", "on", "available", "present", "ready", "enabled", "pass", "ok"]);
const FALSE_VALUES = new Set(["0", "false", "no", "off", "missing", "absent", "disabled", "fail", "failed"]);
const ALL_TOKENS = new Set(["*", "all", "ready", "available"]);
const NONE_TOKENS = new Set(["", "none", "missing", "off", "false", "0"]);

export function parseNativeHostBindings(value, options = {}) {
  const source = String(options.source || "input");
  const bindings = {};

  applyNativeHostBindingValue(bindings, value, source);

  return bindings;
}

export function getNativeHostBindingsFromEnvironment(env = process.env) {
  const value = env.CLEARDESKER_NATIVE_BINDINGS || env.CLEARDESKER_HOST_BINDINGS || env.NATIVE_HOST_BINDINGS || "";
  return parseNativeHostBindings(value, { source: "environment" });
}

export function normalizeNativeHostBindingId(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const id = raw
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return NATIVE_BINDING_IDS.includes(id) ? id : "";
}

function applyNativeHostBindingValue(bindings, value, source) {
  if (value == null) return;

  if (typeof value === "string") {
    applyNativeHostBindingString(bindings, value, source);
    return;
  }

  if (Array.isArray(value)) {
    for (const entry of value) {
      if (typeof entry === "string") applyNativeHostBindingToken(bindings, entry, source);
      else if (entry && typeof entry === "object") applyNativeHostBindingObject(bindings, entry, source);
    }
    return;
  }

  if (typeof value === "object") {
    applyNativeHostBindingObject(bindings, value, source);
  }
}

function applyNativeHostBindingString(bindings, value, source) {
  const trimmed = value.trim();
  if (!trimmed) return;

  const lower = trimmed.toLowerCase();
  if (ALL_TOKENS.has(lower)) {
    setAllNativeHostBindings(bindings, true, source);
    return;
  }
  if (NONE_TOKENS.has(lower)) return;

  if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
    try {
      applyNativeHostBindingValue(bindings, JSON.parse(trimmed), source);
      return;
    } catch {
      // Fall back to token parsing below.
    }
  }

  for (const token of trimmed.split(/[,;\s]+/)) {
    applyNativeHostBindingToken(bindings, token, source);
  }
}

function applyNativeHostBindingObject(bindings, value, source) {
  for (const [rawKey, rawValue] of Object.entries(value)) {
    const key = String(rawKey || "").trim();
    if (!key) continue;
    if (ALL_TOKENS.has(key.toLowerCase())) {
      setAllNativeHostBindings(bindings, parseNativeHostBindingPresence(rawValue), source);
      continue;
    }
    const id = normalizeNativeHostBindingId(key);
    if (!id) continue;
    setNativeHostBinding(bindings, id, parseNativeHostBindingPresence(rawValue), source);
  }
}

function applyNativeHostBindingToken(bindings, token, source) {
  const trimmed = String(token || "").trim();
  if (!trimmed) return;

  const lower = trimmed.toLowerCase();
  if (ALL_TOKENS.has(lower)) {
    setAllNativeHostBindings(bindings, true, source);
    return;
  }
  if (NONE_TOKENS.has(lower)) return;

  const separatorIndex = findBindingTokenSeparator(trimmed);
  const rawId = separatorIndex >= 0 ? trimmed.slice(0, separatorIndex) : trimmed;
  const rawPresence = separatorIndex >= 0 ? trimmed.slice(separatorIndex + 1) : true;
  const id = normalizeNativeHostBindingId(rawId);
  if (!id) return;
  setNativeHostBinding(bindings, id, parseNativeHostBindingPresence(rawPresence), source);
}

function findBindingTokenSeparator(token) {
  const colon = token.indexOf(":");
  const equals = token.indexOf("=");
  if (colon < 0) return equals;
  if (equals < 0) return colon;
  return Math.min(colon, equals);
}

function parseNativeHostBindingPresence(value) {
  if (value === true) return true;
  if (value === false || value == null) return false;

  if (typeof value === "object") {
    if ("present" in value) return parseNativeHostBindingPresence(value.present);
    if ("available" in value) return parseNativeHostBindingPresence(value.available);
    if ("enabled" in value) return parseNativeHostBindingPresence(value.enabled);
    if ("status" in value) return parseNativeHostBindingPresence(value.status);
    return false;
  }

  const text = String(value).trim().toLowerCase();
  if (TRUE_VALUES.has(text)) return true;
  if (FALSE_VALUES.has(text)) return false;
  return false;
}

function setAllNativeHostBindings(bindings, present, source) {
  for (const id of NATIVE_BINDING_IDS) {
    setNativeHostBinding(bindings, id, present, source);
  }
}

function setNativeHostBinding(bindings, id, present, source) {
  bindings[id] = { id, present: Boolean(present), source };
}
