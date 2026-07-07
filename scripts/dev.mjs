import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  dryRunArrangePlan,
  executeArrangePlan,
  reconcileArrangeRecord,
  undoArrangeExecution
} from "./arrange-executor.mjs";
import {
  dryRunDesktopDeleteBatch,
  executeDesktopDelete,
  executeDesktopDeleteBatch,
  reconcileDesktopDeleteRecord,
  undoDesktopDelete
} from "./delete-executor.mjs";
import {
  dryRunDesktopDelete,
  inspectDesktopItemProperties,
  inspectDesktopItemPropertiesBatch,
  scanDesktopDirectory
} from "./desktop-scanner.mjs";
import {
  diagnosePortalOpenRecord,
  dryRunPortalOpen,
  dryRunPortalOpenBatch,
  executePortalOpen,
  executePortalOpenBatch,
  observePortalOpenRecord,
  reconcilePortalOpenRecord
} from "./portal-opener.mjs";
import {
  dryRunRename,
  dryRunRenameBatch,
  executeRename,
  executeRenameBatch,
  reconcileRenameRecord,
  undoRenameExecution
} from "./rename-executor.mjs";
import { buildNativeBridgeStatus } from "./native-bridge-status.mjs";
import { getNativeHostBindingsFromEnvironment, parseNativeHostBindings } from "./native-host-bindings.mjs";
import { buildNativeHostSmokeReport } from "./native-host-smoke.mjs";
import { buildNativeResourceBudget } from "./native-resource-budget.mjs";
import { buildNativeShellContract } from "./native-shell-contract.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT || 4173);

const mime = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml; charset=utf-8"]
]);

function resolveRequestPath(pathname) {
  const candidate = normalize(join(root, pathname === "/" ? "index.html" : pathname));
  if (!candidate.startsWith(root)) return null;
  return candidate;
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(payload));
}

function statusForArrangeError(error) {
  if (!error || typeof error !== "object") return 400;
  if (error.code === "EXECUTION_CONFIRMATION_REQUIRED" || error.code === "UNDO_CONFIRMATION_REQUIRED") return 409;
  if (error.code === "EXECUTION_TOKEN_MISMATCH" || error.code === "UNDO_TOKEN_MISMATCH") return 409;
  if (error.code === "EXECUTION_PREFLIGHT_BLOCKED") return 409;
  return 400;
}

function statusForPortalOpenError(error) {
  if (!error || typeof error !== "object") return 400;
  if (error.code === "PORTAL_OPEN_CONFIRMATION_REQUIRED") return 409;
  if (error.code === "PORTAL_OPEN_TOKEN_MISMATCH") return 409;
  if (error.code === "PORTAL_OPEN_PREFLIGHT_BLOCKED") return 409;
  if (error.code === "PORTAL_OPEN_LAUNCH_FAILED") return 500;
  if (error.code === "PORTAL_OPEN_BATCH_EMPTY") return 400;
  if (error.code === "PORTAL_OPEN_BATCH_LAUNCH_FAILED") return 500;
  if (error.code === "PORTAL_OPEN_RECONCILE_RECORD_INVALID") return 400;
  if (error.code === "PORTAL_OPEN_DIAGNOSE_RECORD_INVALID") return 400;
  if (error.code === "PORTAL_OPEN_OBSERVE_RECORD_INVALID") return 400;
  return 400;
}

function statusForRenameError(error) {
  if (!error || typeof error !== "object") return 400;
  if (error.code === "RENAME_CONFIRMATION_REQUIRED" || error.code === "RENAME_UNDO_CONFIRMATION_REQUIRED") return 409;
  if (error.code === "RENAME_TOKEN_MISMATCH" || error.code === "RENAME_UNDO_TOKEN_MISMATCH") return 409;
  if (error.code === "RENAME_PREFLIGHT_BLOCKED" || error.code === "RENAME_UNDO_PREFLIGHT_BLOCKED") return 409;
  if (error.code === "RENAME_EXECUTE_FAILED" || error.code === "RENAME_BATCH_EXECUTE_FAILED") return 500;
  if (error.code === "RENAME_UNDO_BATCH_EXECUTE_FAILED") return 500;
  return 400;
}

function statusForDesktopDeleteError(error) {
  if (!error || typeof error !== "object") return 400;
  if (error.code === "DELETE_CONFIRMATION_REQUIRED" || error.code === "DELETE_UNDO_CONFIRMATION_REQUIRED") return 409;
  if (error.code === "DELETE_TOKEN_MISMATCH" || error.code === "DELETE_UNDO_TOKEN_MISMATCH") return 409;
  if (error.code === "DELETE_PREFLIGHT_BLOCKED" || error.code === "DELETE_UNDO_TARGET_EXISTS") return 409;
  if (error.code === "DELETE_UNDO_SOURCE_MISSING") return 409;
  if (error.code === "DELETE_RECONCILE_RECORD_INVALID") return 400;
  if (error.code === "DELETE_BATCH_EMPTY") return 400;
  return 400;
}

function serializeError(error, fallback) {
  return {
    error: error && typeof error === "object" && "code" in error ? error.code : fallback,
    message: error instanceof Error ? error.message : fallback,
    detail: error && typeof error === "object" && "detail" in error ? error.detail : undefined,
    nextStep: error && typeof error === "object" && "nextStep" in error ? error.nextStep : undefined,
    preflight: error && typeof error === "object" && "preflight" in error ? error.preflight : undefined,
    result: error && typeof error === "object" && "result" in error ? error.result : undefined,
    rollbackErrors: error && typeof error === "object" && "rollbackErrors" in error ? error.rollbackErrors : undefined,
    cause:
      error && typeof error === "object" && "cause" in error
        ? error.cause instanceof Error
          ? error.cause.message
          : String(error.cause || "")
        : undefined
  };
}

function getNativeHostBindingsForRequest(requestUrl) {
  const queryBindings = requestUrl.searchParams.get("bindings") || requestUrl.searchParams.get("hostBindings");
  if (queryBindings !== null) return parseNativeHostBindings(queryBindings, { source: "query" });
  return getNativeHostBindingsFromEnvironment();
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) {
      throw new Error("Request body is too large");
    }
    chunks.push(chunk);
  }

  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const server = createServer(async (req, res) => {
  const requestUrl = new URL(req.url || "/", `http://localhost:${port}`);

  if (req.method === "GET" && requestUrl.pathname === "/api/native/resource-budget") {
    sendJson(res, 200, buildNativeResourceBudget());
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/native/bridge-status") {
    sendJson(res, 200, buildNativeBridgeStatus({ port, root, bindings: getNativeHostBindingsForRequest(requestUrl) }));
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/native/shell-contract") {
    sendJson(res, 200, buildNativeShellContract({ port, root, bindings: getNativeHostBindingsForRequest(requestUrl) }));
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/native/host-smoke") {
    sendJson(res, 200, buildNativeHostSmokeReport({ port, root, bindings: getNativeHostBindingsForRequest(requestUrl) }));
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/desktop") {
    try {
      const limit = Number(requestUrl.searchParams.get("limit")) || undefined;
      sendJson(res, 200, await scanDesktopDirectory(undefined, { limit }));
    } catch (error) {
      sendJson(res, 500, {
        error: "DESKTOP_SCAN_FAILED",
        message: error instanceof Error ? error.message : "Desktop scan failed"
      });
    }
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/folder") {
    try {
      const folderPath = requestUrl.searchParams.get("path");
      if (!folderPath) {
        sendJson(res, 400, {
          error: "FOLDER_PATH_REQUIRED",
          message: "Folder path is required"
        });
        return;
      }
      const limit = Number(requestUrl.searchParams.get("limit")) || undefined;
      sendJson(res, 200, await scanDesktopDirectory(folderPath, { limit, source: "folder-portal" }));
    } catch (error) {
      sendJson(res, 500, {
        error: "FOLDER_SCAN_FAILED",
        message: error instanceof Error ? error.message : "Folder scan failed"
      });
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/properties") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        Array.isArray(payload.requests)
          ? await inspectDesktopItemPropertiesBatch(payload.requests)
          : await inspectDesktopItemProperties(payload.request)
      );
    } catch (error) {
      sendJson(res, 400, serializeError(error, "DESKTOP_PROPERTIES_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/delete") {
    try {
      const payload = await readJsonBody(req);
      const isBatch = Array.isArray(payload.requests);
      if (payload.dryRun === false) {
        sendJson(
          res,
          200,
          isBatch
            ? await executeDesktopDeleteBatch(payload.requests, {
                confirmation: payload.confirmation,
                deleteToken: payload.deleteToken,
                protectedRoots: [root]
              })
            : await executeDesktopDelete(payload.request, {
            confirmation: payload.confirmation,
            deleteToken: payload.deleteToken,
            protectedRoots: [root]
              })
        );
        return;
      }

      sendJson(
        res,
        200,
        isBatch
          ? await dryRunDesktopDeleteBatch(payload.requests, { protectedRoots: [root] })
          : await dryRunDesktopDelete(payload.request, { protectedRoots: [root] })
      );
    } catch (error) {
      sendJson(res, statusForDesktopDeleteError(error), serializeError(error, "DESKTOP_DELETE_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/delete/undo") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        await undoDesktopDelete(payload.record, {
          confirmation: payload.confirmation,
          undoToken: payload.undoToken,
          protectedRoots: [root]
        })
      );
    } catch (error) {
      sendJson(res, statusForDesktopDeleteError(error), serializeError(error, "DESKTOP_DELETE_UNDO_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/delete/reconcile") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        await reconcileDesktopDeleteRecord(payload.record, {
          expected: payload.expected,
          protectedRoots: [root]
        })
      );
    } catch (error) {
      sendJson(res, statusForDesktopDeleteError(error), serializeError(error, "DESKTOP_DELETE_RECONCILE_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/arrange/execute") {
    try {
      const payload = await readJsonBody(req);
      if (payload.dryRun === false) {
        sendJson(
          res,
          200,
          await executeArrangePlan(payload.plan, {
            confirmation: payload.confirmation,
            planToken: payload.planToken,
            protectedRoots: [root]
          })
        );
        return;
      }

      sendJson(res, 200, await dryRunArrangePlan(payload.plan, { protectedRoots: [root] }));
    } catch (error) {
      sendJson(res, statusForArrangeError(error), serializeError(error, "ARRANGE_EXECUTION_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/portal/open") {
    try {
      const payload = await readJsonBody(req);
      const isBatch = Array.isArray(payload.requests);
      if (payload.dryRun === false) {
        sendJson(
          res,
          200,
          isBatch
            ? await executePortalOpenBatch(payload.requests, {
                confirmation: payload.confirmation,
                portalOpenToken: payload.portalOpenToken
              })
            : await executePortalOpen(payload.request, {
                confirmation: payload.confirmation,
                portalOpenToken: payload.portalOpenToken
              })
        );
        return;
      }

      sendJson(res, 200, isBatch ? await dryRunPortalOpenBatch(payload.requests) : await dryRunPortalOpen(payload.request));
    } catch (error) {
      sendJson(res, statusForPortalOpenError(error), serializeError(error, "PORTAL_OPEN_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/portal/open/reconcile") {
    try {
      const payload = await readJsonBody(req);
      sendJson(res, 200, await reconcilePortalOpenRecord(payload.record));
    } catch (error) {
      sendJson(res, statusForPortalOpenError(error), serializeError(error, "PORTAL_OPEN_RECONCILE_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/portal/open/diagnose") {
    try {
      const payload = await readJsonBody(req);
      sendJson(res, 200, await diagnosePortalOpenRecord(payload.record));
    } catch (error) {
      sendJson(res, statusForPortalOpenError(error), serializeError(error, "PORTAL_OPEN_DIAGNOSE_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/portal/open/observe") {
    try {
      const payload = await readJsonBody(req);
      sendJson(res, 200, await observePortalOpenRecord(payload.record));
    } catch (error) {
      sendJson(res, statusForPortalOpenError(error), serializeError(error, "PORTAL_OPEN_OBSERVE_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/rename") {
    try {
      const payload = await readJsonBody(req);
      if (payload.dryRun === false) {
        sendJson(
          res,
          200,
          Array.isArray(payload.requests)
            ? await executeRenameBatch(payload.requests, {
                confirmation: payload.confirmation,
                renameToken: payload.renameToken,
                protectedRoots: [root]
              })
            : await executeRename(payload.request, {
                confirmation: payload.confirmation,
                renameToken: payload.renameToken,
                protectedRoots: [root]
              })
        );
        return;
      }

      sendJson(res, 200, Array.isArray(payload.requests) ? await dryRunRenameBatch(payload.requests, { protectedRoots: [root] }) : await dryRunRename(payload.request, { protectedRoots: [root] }));
    } catch (error) {
      sendJson(res, statusForRenameError(error), serializeError(error, "DESKTOP_RENAME_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/rename/undo") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        await undoRenameExecution(payload.record, {
          confirmation: payload.confirmation,
          undoToken: payload.undoToken,
          protectedRoots: [root]
        })
      );
    } catch (error) {
      sendJson(res, statusForRenameError(error), serializeError(error, "DESKTOP_RENAME_UNDO_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/desktop/rename/reconcile") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        await reconcileRenameRecord(payload.record, {
          expected: payload.expected
        })
      );
    } catch (error) {
      sendJson(res, 400, serializeError(error, "DESKTOP_RENAME_RECONCILE_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/arrange/undo") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        await undoArrangeExecution(payload.record, {
          confirmation: payload.confirmation,
          undoToken: payload.undoToken
        })
      );
    } catch (error) {
      sendJson(res, statusForArrangeError(error), serializeError(error, "ARRANGE_UNDO_FAILED"));
    }
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/arrange/reconcile") {
    try {
      const payload = await readJsonBody(req);
      sendJson(
        res,
        200,
        await reconcileArrangeRecord(payload.record, {
          expected: payload.expected
        })
      );
    } catch (error) {
      sendJson(res, 400, serializeError(error, "ARRANGE_RECONCILE_FAILED"));
    }
    return;
  }

  const filePath = resolveRequestPath(decodeURIComponent(requestUrl.pathname));
  if (!filePath || !existsSync(filePath) || !statSync(filePath).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  res.writeHead(200, {
    "content-type": mime.get(extname(filePath)) || "application/octet-stream",
    "cache-control": "no-store"
  });
  createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`ClearDesker dev server running at http://127.0.0.1:${port}/`);
});
