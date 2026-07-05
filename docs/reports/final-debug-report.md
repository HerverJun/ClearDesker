# Final Debug Report

## 2026-05-24 Desktop UX Hardening Pass

The post-review UI pass replaced the visible scaffold-style app window with a borderless desktop surface:

- Main window now spans the virtual desktop and is hidden from the taskbar.
- Empty surface areas return `HTTRANSPARENT` during hit testing so the transparent overlay does not block normal desktop clicks.
- Box positions use desktop-coordinate offsets, preserving monitor-relative layout.
- Boxes render real desktop and portal items as tiles instead of placeholder text.
- Tile double-click opens the underlying file or directory through ShellExecute.
- Header and command buttons use self-rendered WPF templates instead of default gray system buttons.
- Modified-time sorting now uses item timestamps instead of display detail text.

Verification after this pass:

- `dotnet build DesktopShell.sln -c Debug`: 0 warnings, 0 errors.
- `dotnet test DesktopShell.sln -c Debug --no-build`: 16 passed, 0 failed.
- Debug EXE smoke start: process stayed alive for 5 seconds, crash log unchanged.
- `pwsh tools/release.ps1`: Release build/test/publish/package completed, 16 passed, 0 failed.
- Published EXE smoke start: process stayed alive for 5 seconds, crash log unchanged.
- Installer smoke test: silent install to `%TEMP%\HerverDesk Installer Smoke`, installed EXE started successfully, silent uninstall removed the install directory and uninstall registry key.

## 2026-05-24 Item Open Fix

The item tile open gesture was moved from `MouseLeftButtonUp` to a handled-events-aware `MouseLeftButtonDownEvent` listener. This makes double-click activation fire from the full tile subtree, including the badge, filename, and detail text.

Verification:

- `dotnet build DesktopShell.sln -c Debug`: 0 warnings, 0 errors.
- `dotnet test DesktopShell.sln -c Debug --no-build`: 16 passed, 0 failed.
- `pwsh tools/release.ps1`: Release build/test/publish/package completed, 16 passed, 0 failed.
- Published EXE smoke start: process stayed alive for 5 seconds, crash log unchanged.

## 2026-05-24 DPI Coordinate Fix

Monitor coordinates are now converted from WinForms physical pixels into WPF device-independent pixels before being used by layout and window positioning. This fixes the high-DPI failure where the transparent desktop surface only aligned with the upper-left portion of the primary display.

Observed local display setup during verification:

- Primary display: `3840x2160`
- Secondary display: `2688x1680`, positioned left of the primary display
- System DPI: `168` / 175% scaling
- Physical virtual desktop: `-2688,0 -> 3840,2160`

Verification:

- `dotnet build DesktopShell.sln -c Debug`: 0 warnings, 0 errors.
- `dotnet test DesktopShell.sln -c Debug --no-build`: 16 passed, 0 failed.
- Debug EXE window rect: `-2688,0 -> 3840,2160`, matching the physical virtual desktop.
- `pwsh tools/release.ps1`: Release build/test/publish/package completed, 16 passed, 0 failed.
- Published EXE window rect: `-2688,0 -> 3840,2160`, matching the physical virtual desktop.
- Published EXE smoke start: process stayed alive for 5 seconds, crash log unchanged.

## 2026-05-24 Box Transparency

Box rendering now supports a glass-style transparency model:

- Default box opacity is `42%`.
- Existing legacy boxes above `78%` opacity are lowered to `42%` on startup.
- The command bar `Glass` button cycles all boxes through `42%`, `62%`, and `86%`.
- Each box header has a `%` button that cycles only that box through the same opacity levels.
- Body, header, border, shadow, and item tile brushes are all derived from the box opacity so the box becomes transparent while item text remains readable.

Verification:

- `dotnet build DesktopShell.sln -c Debug`: 0 warnings, 0 errors.
- `dotnet test DesktopShell.sln -c Debug --no-build`: 16 passed, 0 failed.
- `pwsh tools/release.ps1`: Release build/test/publish/package completed, 16 passed, 0 failed.
- Published EXE smoke start: process stayed alive for 5 seconds, crash log unchanged.

## Automated Results

Command:

```powershell
pwsh tools/release.ps1
```

Result:

- Restore/build/test/publish/package completed.
- Release build: 0 warnings, 0 errors.
- Tests: 16 passed, 0 failed.
- Publish output: `artifacts/publish/win-x64`.
- Inno Setup 6.7.2 was installed through winget.
- Installer output: `artifacts/installer/HerverDesk-Setup-0.1.0-beta.exe`.

TRX: `tests/DesktopShell.Tests/TestResults/desktop-shell-tests.trx`

## Smoke Start

```powershell
Start-Process artifacts\publish\win-x64\DesktopShell.App.exe
```

Result: process stayed alive for 5 seconds and was terminated by the smoke harness. No crash log existed at `%LOCALAPPDATA%\HerverDesk\logs\crash.log`.

## Installer Test

Silent install was tested with a path containing spaces:

```powershell
artifacts\install test\HerverDesk Beta
```

Result: install succeeded, installed executable started successfully, silent uninstall succeeded, install directory was removed, and no `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\HerverDesk` residual value existed.

## Runtime Review

Reviewed implementation paths for:

- WPF startup and single-instance mutex.
- Tray exit path and hidden-to-tray close behavior.
- Hotkey registration failure handling.
- Dry-run organizer flow from inventory to audit log.
- Portal refresh error handling.
- SQLite migration and corrupt database backup.
- Layout snapshot save/restore and off-screen clamping.

## Residual Risk

Manual Windows desktop conditions cannot be fully proven by automated tests in this environment. See `docs/testing.md` and `docs/audits/final-audit.md`.
