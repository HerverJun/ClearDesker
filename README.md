# HerverDesk

HerverDesk is a Windows-only desktop organizer built as a clean-room WPF application. It provides movable desktop boxes, managed box folders, Explorer drag/drop into boxes, Folder Portal views, Windows Shell file/app icons inside boxes, text/todo boxes, preview/apply rule organization, quick access search, low-presence transparent desktop mode, theme and transparency controls, manual and automatic layout snapshots, layout import/export, manual update checks, tray control, global hotkeys, Peek access, JSON settings, SQLite state storage, and structured audit logs.

## Run

```powershell
dotnet run --project src/DesktopShell.App/DesktopShell.App.csproj
```

The application stores user data under `%LOCALAPPDATA%\HerverDesk`:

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
- `Ctrl+Alt+F` opens Quick Access search across box and Portal contents.
- `Ctrl+Alt+Space` enters Peek mode, temporarily placing boxes above normal windows for quick file access.
- `Preview` explains planned organization without moving files.
- `Apply` confirms and moves matched desktop items into managed box folders.
- Deleting a standard box with managed items can first restore those items back to the desktop; conflicts are renamed instead of overwritten.
- Folder Portal boxes can drill into mapped subfolders in-place; use the `Up` header button to return toward the mapped root.
- Large standard boxes and Folder Portals show `More` when their visible budget is full; each click expands only that box by another 220 visible items.
- `Text` creates a local text/todo box; use the `N` button in that box to add notes, then check, edit, or delete them from the box.
- `Snap` / `Restore` manage layout snapshots; automatic snapshots are also kept after layout changes.
- `Export` / `Import` writes and restores portable JSON layout backups, including text box notes, without deleting or moving user files.
- Each box can cycle grid, small-icon grid, and compact list views from its header.
- Box items use Windows Shell icons, so apps, shortcuts, folders, and documents keep their familiar icons where available.
- Compact list view groups modified-time sorting into Today, Yesterday, This Week, This Month, and Older sections.
- `Quiet` toggles the default low-presence mode: boxes keep their hit areas and text but remove visible background, border, and shadow; header controls and the resize grip appear only while hovered, and the command bar becomes an almost invisible hot area until hovered.
- When boxes are hidden to the tray, HerverDesk sheds the WPF box visual tree and rebuilds it from current state when shown again.
- `Glass` / `Theme` cycles transparency and color themes globally; each box also has per-box controls.
- `Find` opens the same Quick Access search from the command bar, including text box note bodies and files in large boxes or Portals that have not been rendered with `More` yet.
- `Settings` edits startup, tray startup, watcher behavior, snapshots, and hotkeys without restarting.
- `Update` checks a configured manifest URL and can open a download link; HerverDesk does not install updates automatically.
- Display changes, resume/unlock, reconnect, and Explorer restart trigger automatic surface/layout recovery.
- In low-presence mode, nonessential background timers are quieter: performance sampling drops to a 5-minute cadence and full resync is no more frequent than hourly while realtime watchers remain active.

## Safety Defaults

Desktop file organization is preview-first. The `Preview` path records audit events without moving files, while `Apply` shows a confirmation report before moving matched desktop items into box-named folders. Standard boxes render those managed folders as their real contents, and Explorer file drops into a box use the same audited executor path. Deleting a standard box can restore managed items to the desktop through that executor path. Execution is whitelist-checked in both the planner and executor, delays temporary downloads such as `.crdownload`, never deletes files, and renames target conflicts instead of overwriting.

## Build Release

```powershell
pwsh tools/release.ps1
```

If Inno Setup is installed and `ISCC.exe` is on `PATH`, the release script also builds `installer/HerverDesk.iss`.
Release output includes a SHA256 manifest at `artifacts/HerverDesk-0.1.0-beta-win-x64-manifest.json`; optional Authenticode signing is enabled when signing environment variables are configured.
The manifest can include `installerUrl`, `installerSha256`, and `releaseNotesUrl` for the manual update checker.
Current local release output is self-contained `win-x64`, 253 files / 134.10 MB, with no PDB files or unused culture resource directories; the installer is 44.25 MB.

Verify the installer:

```powershell
pwsh tools/verify-installer.ps1
```

Run a published-build stability/resource check:

```powershell
pwsh tools/soak.ps1 -DurationSeconds 60
pwsh tools/soak.ps1 -HiddenLowPresence -DurationSeconds 60
```

The hidden low-presence soak uses an isolated app-data directory under `artifacts/diagnostics/` and leaves your normal `%LOCALAPPDATA%\HerverDesk` settings alone. The soak report is written under `artifacts/diagnostics/`.
