# Release

Release script:

```powershell
pwsh tools/release.ps1
```

The script restores, builds, tests, publishes a self-contained `win-x64` build to `artifacts/publish/win-x64`, optionally signs published executables, invokes Inno Setup, optionally signs the installer, and writes a SHA256 release manifest. It locates `ISCC.exe` through `PATH`, `%LOCALAPPDATA%\Programs\Inno Setup 6`, or standard Program Files locations.

Before publishing, the script removes the previous runtime-specific publish directory after confirming it is under `artifacts/publish`, so stale files, removed satellite resources, and old symbols do not remain in release output.

Release manifest:

```powershell
artifacts/HerverDesk-0.1.0-beta-win-x64-manifest.json
```

Signing is skipped by default. To enable Authenticode signing, install Windows SDK `signtool.exe` and provide either:

- `HERVERDESK_SIGN_CERT_SHA1` for a certificate in the local certificate store.
- `HERVERDESK_SIGN_PFX` plus `HERVERDESK_SIGN_PFX_PASSWORD` for a PFX file.

Optional variables:

- `HERVERDESK_SIGNTOOL` points to a specific `signtool.exe`.
- `HERVERDESK_TIMESTAMP_URL` overrides the default timestamp URL.
- `HERVERDESK_UPDATE_INSTALLER_URL` writes an update-check download URL into the release manifest.
- `HERVERDESK_RELEASE_NOTES_URL` writes release notes URL metadata into the release manifest.

Manual update policy:

- Update checks are user-initiated through the app.
- The app downloads/parses a manifest only; it does not silently download or install packages.
- If a newer version is available, the app shows version, signing state, and installer SHA256, then asks before opening the download URL.

Published-build soak check:

```powershell
pwsh tools/soak.ps1 -DurationSeconds 60
pwsh tools/soak.ps1 -HiddenLowPresence -DurationSeconds 60
```

The soak script launches the published EXE, samples CPU, working set, and private memory, confirms the process remains alive for the requested duration, checks crash-log growth, and writes `artifacts/diagnostics/soak-*.json`. Resource gates can be tuned with `-MaxAverageCpuPercent`, `-MaxPeakWorkingSetMb`, and `-MaxPeakPrivateMemoryMb`. `-HiddenLowPresence` creates an isolated app-data root under `artifacts/diagnostics`, sets `startMinimizedToTray` and `lowPresenceMode`, launches with `HERVERDESK_APPDATA_ROOT`, and restores the process environment afterward.

Installer verification:

```powershell
pwsh tools/verify-installer.ps1
```

The verifier silently installs the generated setup into `artifacts/install-test/HerverDesk Beta`, smoke-starts the installed app, silently uninstalls it, checks install directory cleanup, checks that no `HKCU\...\Run\HerverDesk` value remains, and writes `artifacts/diagnostics/installer-verify-*.json`.

Installer policy:

- Main app runs as `asInvoker`.
- Startup is off by default.
- User data lives under `%LOCALAPPDATA%\HerverDesk`, separate from install files.
- Uninstall removes program files and leaves user data unless the user deletes it manually.
- Code signing is reserved for `signtool` or CI artifact signing; unsigned local builds may still trigger SmartScreen.
- Automatic silent update is not implemented.

Validated locally:

- Installed Inno Setup 6.7.2 with winget.
- `pwsh tools/release.ps1` built `artifacts/installer/HerverDesk-Setup-0.1.0-beta.exe` and `artifacts/HerverDesk-0.1.0-beta-win-x64-manifest.json`.
- `pwsh tools/verify-installer.ps1` validates silent install, installed-app smoke start, silent uninstall, install directory cleanup, and startup residual check.
- `pwsh tools/soak.ps1` validates published EXE startup, crash-log stability, and idle resource use.
- Current release verification on this machine: Release build 0 warnings/0 errors, 80/80 tests passed, installer verification passed.
- Current publish footprint on this machine: 253 files, 134.10 MB, no PDB files, no satellite resource directories; installer size is 44.25 MB.
- Current default short soak result on this machine: process alive for 30 seconds, no crash-log growth, 0.133% average CPU, 194.879 MB peak working set, 200.840 MB peak private memory.
- Current hidden low-presence short soak result on this machine: process alive for 30 seconds, no crash-log growth, 0% average CPU, 185.387 MB peak working set, 179.086 MB peak private memory.
- Silent install to `artifacts\install-test\HerverDesk Beta`.
- Installed app smoke start.
- Silent uninstall and startup residual check.
