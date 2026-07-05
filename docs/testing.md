# Testing

Automated tests use xUnit and temporary directories. They do not depend on the real desktop.

Run:

```powershell
dotnet test DesktopShell.sln -c Debug
```

Published-build stability check:

```powershell
pwsh tools/release.ps1
pwsh tools/verify-installer.ps1
pwsh tools/soak.ps1 -DurationSeconds 60
```

The soak check launches `artifacts/publish/win-x64/DesktopShell.App.exe`, samples CPU, working set, and private memory, verifies the process remains alive for the requested duration, checks that `%LOCALAPPDATA%\HerverDesk\logs\crash.log` does not grow, and writes a JSON report to `artifacts/diagnostics/`.
The installer verification performs a silent install to `artifacts/install-test/HerverDesk Beta`, starts the installed app for a smoke window, silently uninstalls it, checks install directory cleanup, and verifies no HKCU Run startup entry remains.

Current coverage:

| Area | Tests |
|---|---|
| Rules | priority, temporary download delay, conflict detection |
| Layout | off-screen recovery, DPI scaling, snapshot matching |
| Item grouping | modified-time bucket labels and recency group ordering |
| Layout backup | portable JSON round-trip, small-icon view round-trip, text note round-trip, v1 compatibility, duplicate box/note id rejection, invalid note reference rejection |
| Themes | palette cycling and opacity preservation |
| Shell icons | document extension icon caching, path-specific app/shortcut icon caching, note pseudo-path exclusion, and real Shell icon extraction for a temporary `.docx` file |
| Visual presence | low-presence profile removes body, header, tile, border, shadow, idle header controls, and idle resize grip opacity while preserving hover-reveal command access |
| Runtime power | low-presence timer profile reduces performance sampling and stretches full resync while visible mode keeps configured intervals |
| Updates | manifest version comparison, download URL resolution, signing/hash metadata, product mismatch rejection |
| Quick access | search ranking, recent-item fallback, path deduplication, hidden note-body search, hotkey parsing |
| File safety | dry-run planning, whitelist skip, target conflict rename |
| Directory safety | whitelisted directory move in a temporary test directory, managed target directory skip, managed box disband restore planning |
| Portal | missing path error state, bounded subfolder navigation, outside-root rejection, parent navigation stopping at mapped root |
| Watcher | debounced create/change event |
| Storage | schema creation, box persistence, view-mode and note-table migration, small-icon view persistence, text-box note persistence, note cleanup on box delete, per-box note replacement, editable settings persistence including low-presence/update settings, snapshot pruning, rule delete, bad SQLite backup, bad JSON backup, audit persistence |
| Windows integration | hotkey parsing for Peek and Quick Access shortcuts, lifecycle event relevance filters |

Manual validation remains required for Windows+D, real sleep/wake, RDP, real multi-monitor hot-plug, mixed DPI, and Explorer restart behavior. The app now listens for display, resume, and session reconnect/unlock events, but physical validation is still required.
