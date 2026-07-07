import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import {
  dryRunDesktopDelete,
  formatBytes,
  getEntryKind,
  inspectDesktopItemPropertiesBatch,
  inspectDesktopItemProperties,
  scanDesktopDirectory
} from "../scripts/desktop-scanner.mjs";

test("formats byte sizes for desktop scan results", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1536), "1.5 KB");
  assert.equal(formatBytes(12 * 1024 * 1024), "12 MB");
});

test("detects folder, shortcut, and regular file entries", () => {
  assert.equal(getEntryKind({ isDirectory: () => true }, "Projects"), "folder");
  assert.equal(getEntryKind({ isDirectory: () => false }, "Chrome.url"), "shortcut");
  assert.equal(getEntryKind({ isDirectory: () => false }, "report.pdf"), "file");
});

test("scans a desktop-like directory without recursing", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-"));
  try {
    await writeFile(join(root, "report.pdf"), "pdf");
    await writeFile(join(root, "Chrome.url"), "[InternetShortcut]");
    await writeFile(join(root, "desktop.ini"), "ignored");
    await mkdir(join(root, "Projects"));
    await writeFile(join(root, "Projects", "nested.txt"), "nested");

    const snapshot = await scanDesktopDirectory(root, { limit: 10, source: "folder-portal" });
    const names = snapshot.items.map((item) => item.name).sort();

    assert.equal(snapshot.source, "folder-portal");
    assert.equal(snapshot.parentPath, dirname(root));
    assert.deepEqual(names, ["Chrome.url", "Projects", "report.pdf"]);
    assert.equal(snapshot.total, 3);
    assert.equal(snapshot.truncated, false);
    assert.equal(snapshot.items.find((item) => item.name === "Projects").kind, "folder");
    assert.equal(snapshot.items.find((item) => item.name === "Chrome.url").kind, "shortcut");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reads desktop item properties inside the scanned root only", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-properties-"));
  try {
    const desktop = join(root, "Desktop");
    const other = join(root, "Other");
    const folder = join(desktop, "Projects");
    const file = join(desktop, "report.pdf");
    const outside = join(other, "secret.txt");
    await mkdir(desktop);
    await mkdir(other);
    await mkdir(folder);
    await writeFile(file, "pdf");
    await writeFile(join(folder, "notes.md"), "notes");
    await writeFile(join(folder, "desktop.ini"), "ignored");
    await writeFile(outside, "secret");

    const fileProperties = await inspectDesktopItemProperties({
      name: "report.pdf",
      path: file,
      basePath: desktop
    });
    const folderProperties = await inspectDesktopItemProperties({
      path: folder,
      basePath: desktop
    });
    const outsideProperties = await inspectDesktopItemProperties({
      path: outside,
      basePath: desktop
    });

    assert.equal(fileProperties.summary.available, 1);
    assert.equal(fileProperties.action.status, "ok");
    assert.equal(fileProperties.action.kind, "file");
    assert.equal(fileProperties.action.extension, "pdf");
    assert.equal(fileProperties.action.size, "3 B");
    assert.equal(folderProperties.action.kind, "folder");
    assert.equal(folderProperties.action.childCount, 1);
    assert.equal(outsideProperties.summary.blocked, 1);
    assert.equal(outsideProperties.action.reason, "OUTSIDE_DESKTOP_ROOT");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reads desktop item properties in batches with blocked item summaries", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-properties-batch-"));
  try {
    const desktop = join(root, "Desktop");
    const other = join(root, "Other");
    const folder = join(desktop, "Projects");
    const file = join(desktop, "report.pdf");
    const outside = join(other, "secret.txt");
    await mkdir(desktop);
    await mkdir(other);
    await mkdir(folder);
    await writeFile(file, "pdf");
    await writeFile(join(folder, "notes.md"), "notes");
    await writeFile(outside, "secret");

    const result = await inspectDesktopItemPropertiesBatch([
      { name: "report.pdf", path: file, basePath: desktop },
      { name: "Projects", path: folder, basePath: desktop },
      { name: "secret.txt", path: outside, basePath: desktop }
    ]);

    assert.equal(result.mode, "properties-batch");
    assert.equal(result.batch, true);
    assert.equal(result.summary.total, 3);
    assert.equal(result.summary.available, 2);
    assert.equal(result.summary.blocked, 1);
    assert.equal(result.actions[0].status, "ok");
    assert.equal(result.actions[0].batchIndex, 0);
    assert.equal(result.actions[1].kind, "folder");
    assert.equal(result.actions[1].childCount, 1);
    assert.equal(result.actions[2].status, "blocked");
    assert.equal(result.actions[2].reason, "OUTSIDE_DESKTOP_ROOT");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("builds desktop delete preflights without deleting files", async () => {
  const root = await mkdtemp(join(tmpdir(), "cleardesker-delete-"));
  try {
    const desktop = join(root, "Desktop");
    const other = join(root, "Other");
    const folder = join(desktop, "Projects");
    const file = join(desktop, "report.pdf");
    const outside = join(other, "secret.txt");
    await mkdir(desktop);
    await mkdir(other);
    await mkdir(folder);
    await writeFile(file, "pdf");
    await writeFile(outside, "secret");

    const ready = await dryRunDesktopDelete({
      name: "report.pdf",
      path: file,
      basePath: desktop
    });
    const folderReady = await dryRunDesktopDelete({
      path: folder,
      basePath: desktop
    });
    const outsideBlocked = await dryRunDesktopDelete({
      path: outside,
      basePath: desktop
    });
    const rootBlocked = await dryRunDesktopDelete({
      path: desktop,
      basePath: desktop
    });
    const protectedBlocked = await dryRunDesktopDelete(
      {
        path: file,
        basePath: desktop
      },
      { protectedRoots: [desktop] }
    );

    assert.equal(ready.mode, "delete-preview-only");
    assert.equal(ready.summary.ready, 1);
    assert.equal(ready.summary.blocked, 0);
    assert.equal(ready.action.status, "ready");
    assert.equal(ready.action.kind, "file");
    assert.equal(ready.action.size, "3 B");
    assert.ok(ready.deleteToken);
    assert.equal(folderReady.action.kind, "folder");
    assert.equal(outsideBlocked.action.reason, "OUTSIDE_DESKTOP_ROOT");
    assert.equal(rootBlocked.action.reason, "ROOT_TARGET");
    assert.equal(protectedBlocked.action.reason, "PROTECTED_PATH");

    const stillThere = await inspectDesktopItemProperties({
      path: file,
      basePath: desktop
    });
    assert.equal(stillThere.summary.available, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
