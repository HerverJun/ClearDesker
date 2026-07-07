# ClearDesker

ClearDesker is a Windows-only desktop organizer built as a clean-room WPF application. It provides movable desktop boxes, managed box folders, Explorer drag/drop into boxes, Folder Portal views, direct backing-folder access, Windows Shell file/app icons inside boxes, text/todo boxes, preview/apply rule organization, quick access search, low-presence transparent desktop mode, theme and transparency controls, manual and automatic layout snapshots, layout import/export, manual update checks, tray control, global hotkeys, Peek access, JSON settings, SQLite state storage, and structured audit logs.

This WPF codebase is the product spine for ClearDesker. The earlier JS/HTML prototype remains a reference branch for benchmark documentation, diagnostics, and interaction experiments; runtime development continues here.

The active replacement roadmap is maintained in [docs/cleardesker-replacement-todo.md](docs/cleardesker-replacement-todo.md).

## Run

```powershell
dotnet run --project src/DesktopShell.App/DesktopShell.App.csproj
```

The application stores user data under `%LOCALAPPDATA%\ClearDesker`:

- `config/settings.json`
- `data/state.db`
- `logs/crash.log`
- `backups/`

## Test

```powershell
dotnet test DesktopShell.sln -c Debug
```

## Daily Use

- `Ctrl+Alt+H` shows or hides the desktop boxes.
- `Ctrl+Alt+F` opens Quick Access search across box contents, managed box folders, and Portal contents.
- `Ctrl+Alt+Space` enters Peek mode, temporarily placing boxes above normal windows for quick file access.
- `Preview` explains planned organization without moving files.
- `Apply` confirms and moves matched desktop items into managed box folders.
- Standard box names are kept unique by their backing-folder name, so boxes do not accidentally share one managed desktop directory.
- Deleting a standard box with managed items can first restore those items back to the desktop; conflicts are renamed instead of overwritten.
- Folder Portal boxes show their current rooted path, drill into mapped subfolders in-place, and use the `Up` / `Rt` header buttons to return toward the mapped parent or root.
- Folder Portal paths that are malformed, missing, or unavailable degrade to an in-box unavailable/missing state instead of crashing the desktop layer.
- Folder Portal file entries are read-only inside ClearDesker by default: open, locate, copy path, and in-box folder navigation are available, while rename is reserved for managed standard boxes.
- Standard boxes and Folder Portal boxes use the `F` header button to open the real backing folder; empty standard boxes create their managed desktop folder before opening it.
- Large standard boxes and Folder Portals show `More` when their visible budget is full; each click expands only that box by another 220 visible items.
- Box file items can copy their filesystem path from the context menu or, after focusing the item, with `Ctrl+Shift+C`.
- `Text` creates a local text/todo box; use the `N` button in that box to add notes, then check, edit, or delete them from the box.
- `Snap` / `Restore` manage layout snapshots; automatic snapshots are also kept after layout changes.
- `Export` / `Import` writes and restores portable JSON layout backups, including text box notes, without deleting or moving user files.
- Each box can cycle grid, small-icon grid, and compact list views from its header.
- Each box can be locked from its header to prevent accidental drag and resize changes while preserving normal item access.
- Box items use Windows Shell icons, so apps, shortcuts, folders, and documents keep their familiar icons where available.
- Compact list view groups modified-time sorting into Today, Yesterday, This Week, This Month, and Older sections.
- `Quiet` toggles the default low-presence mode: boxes keep their hit areas and text but remove visible background, border, and shadow; header controls and the resize grip appear only while hovered, and the command bar becomes an almost invisible hot area until hovered.
- When boxes are hidden to the tray, ClearDesker sheds the WPF box visual tree and rebuilds it from current state when shown again.
- `Glass` / `Theme` cycles transparency and color themes globally; each box also has per-box controls and can use a local image as a subtle background.
- `Find` opens the same Quick Access search from the command bar, including managed box folders, Portal current folders, text box note bodies, and files in large boxes or Portals that have not been rendered with `More` yet.
- `Settings` edits startup, tray startup, watcher behavior, snapshots, and hotkeys without restarting.
- `Update` checks a configured manifest URL and can open a download link; ClearDesker does not install updates automatically.
- Display changes, resume/unlock, reconnect, and Explorer restart trigger automatic surface/layout recovery.
- Watcher startup records requested, canonical, active, and skipped root counts in debug logs for easier Portal/desktop refresh diagnosis.
- Startup completion, close-to-tray, and explicit app exit are written as lifecycle audit events.
- Performance telemetry records startup time, first real render time, periodic CPU/memory samples, and desktop/Portal refresh scan durations in debug logs; default performance-budget breaches are emitted as warnings.
- Structured SQLite audit history is bounded to the latest 5,000 events so long-running desktop use does not grow audit storage without limit.
- Crash logging is bounded as well: `%LOCALAPPDATA%\ClearDesker\logs\crash.log` keeps the newest content up to 1 MB.
- In low-presence mode, nonessential background timers are quieter: performance sampling drops to a 5-minute cadence and full resync is no more frequent than hourly while realtime watchers remain active.

## Safety Defaults

Desktop file organization is preview-first. The `Preview` path records audit events without moving files, while `Apply` shows a confirmation report before moving matched desktop items into box-named folders. Standard boxes render those managed folders as their real contents, and Explorer file drops into a box use the same audited executor path. Deleting a standard box can restore managed items to the desktop through that executor path. Folder Portal entries are treated as read-only desktop views inside ClearDesker; mutating actions such as box-item rename are blocked and audited. Lifecycle actions such as startup, close-to-tray, and explicit exit are also audited. Structured audit retention keeps the newest 5,000 events, and crash-log retention caps `crash.log` at 1 MB. Execution is whitelist-checked in both the planner and executor, delays temporary downloads such as `.crdownload`, never deletes files, and renames target conflicts instead of overwriting.

## Build Release

```powershell
pwsh tools/release.ps1
```

If Inno Setup is installed and `ISCC.exe` is on `PATH`, the release script also builds `installer/ClearDesker.iss`.
Release output includes a SHA256 manifest at `artifacts/ClearDesker-0.1.0-beta-win-x64-manifest.json`; optional Authenticode signing is enabled when signing environment variables are configured, and the manifest records the actual Authenticode status of the app executable and installer.
The manifest can include `installerUrl`, `installerSha256`, and `releaseNotesUrl` for the manual update checker.
Current local release output is self-contained `win-x64`, 253 files / 134.15 MB, with no PDB files or unused culture resource directories; the installer is 44.26 MB.

Verify the installer:

```powershell
pwsh tools/verify-installer.ps1
```

Run a published-build stability/resource check:

```powershell
pwsh tools/soak.ps1 -DurationSeconds 60
pwsh tools/soak.ps1 -HiddenLowPresence -DurationSeconds 60
```

The hidden low-presence soak uses an isolated app-data directory under `artifacts/diagnostics/` and leaves your normal `%LOCALAPPDATA%\ClearDesker` settings alone. The soak report is written under `artifacts/diagnostics/` and includes per-metric resource threshold results. By default the published soak fails when average CPU exceeds 2%, peak working set exceeds 256 MB, peak private memory exceeds 256 MB, the process exits early, no resource sample is collected, or the crash log grows.
