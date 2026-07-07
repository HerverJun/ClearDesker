# Competitive Baseline: Coodesker-Class Usability

Date: 2026-07-05

Goal: move ClearDesker from a beta organizer toward a Coodesker-class desktop utility while preserving clean-room boundaries. This document records public behavioral requirements only; it must not be used to copy proprietary code, assets, formats, or branding.

## Public Baseline

Sources:

- Official repository README: https://github.com/coodesker/coodesker-desktop
- Official repository releases: https://github.com/coodesker/coodesker-desktop/releases
- Steam product page: https://store.steampowered.com/app/2442500/Coodesker/
- Official homepage: https://www.coodesker.com/
- Steam community update v2.2.1.7, 2026-01-09: adds text boxes for note/todo-like use and mentions hibernation/resolution layout fixes.

Observed baseline capabilities:

| Area | Coodesker-class expectation | ClearDesker state after this pass |
|---|---|---|
| Desktop boxes | Resizable shaded desktop boxes for icons and files | Improved: resizable boxes plus Windows Shell file/app icons instead of text-only type badges |
| Automatic classification | Rules place shortcuts, directories, images, documents, and other files into chosen boxes | Improved: configurable rules plus preview/apply organize; managed box folders now render as real box contents |
| Rule customization | User can define classification rules by name/type | Improved: rule manager supports extensions, name patterns, shortcuts, folders, priorities, target boxes |
| Folder portals | Any folder can appear as a live desktop view with in-box folder navigation | Improved: Portal boxes render mapped folders, show current rooted paths, drill into subfolders in place, jump to parent/root in-box, and refresh watched current folders |
| Text/todo boxes | Desktop text boxes can hold note-like or todo content | Improved: `Text` boxes persist local note items, support add/edit/delete/check, and are searchable through Quick Access |
| Direct manipulation | Drag files into boxes, keep familiar file/app icons, and use file context actions | Improved: Explorer file drops move into standard boxes; standard boxes keep unique backing-folder names, can open their real backing folder from the header, and preserve Windows Shell icons for apps, shortcuts, folders, and documents where available; standard items support rename; Folder Portals stay read-only in-box with open, open location, copy path, folder navigation, and current-folder opening; focused file items support `Ctrl+Shift+C` path copy |
| Reversibility | Users can undo a box structure without losing access to files | Improved: deleting a standard box with managed items can restore those items back to the desktop through audited safe moves |
| Fast/lightweight | Low CPU/memory, stable long-running behavior | Improved: compact overlay bounds, release soak script, bounded Shell icon cache, 220-item render budgets, per-box `More` expansion, on-demand lightweight Quick Access indexing, hidden-state visual-tree shedding, isolated hidden-low-presence soak coverage, and smaller clean publish output; latest default 30s published soak passed at 0.133% CPU and 194.879 MB peak working set, hidden-low-presence soak passed at 0% CPU and 185.387 MB peak working set; still needs long-run physical telemetry and further memory reduction toward the public 100 MB-class expectation |
| Peek/top desktop | Fast temporary desktop access for files/folders/apps | Improved: `Ctrl+Alt+Space` / tray / toolbar Peek shows boxes topmost, then returns to prior visibility |
| Visual customization | Box color, transparency, background imagery, low-visibility desktop integration | Improved: per-box and global transparency/theme cycling, optional per-box background images, plus default low-presence mode with transparent, borderless, shadowless boxes; header controls, resize grip, titles, labels, and secondary details fade down at idle and reveal on hover |
| Multi-column/list view | Optional dense/small-icon, list, and time-oriented modes for scannability | Improved: per-box icon grid / small-icon grid / compact list toggle; modified-time compact lists group items by recency |
| Smart box/quick navigation | Shortcut-driven quick access box | Improved: toolbar/tray/`Ctrl+Alt+F` Quick Access search across standard boxes, managed box folders, Folder Portal current folders, text boxes, and not-yet-rendered overflow files through an on-demand lightweight scan |
| Settings | User-adjustable startup, behavior, hotkeys, backup cadence | Improved: real settings dialog with persisted startup/tray, watcher, hotkey, and snapshot controls |
| Layout backup | Global layout backup and restore, preferably automatic | Improved: manual/automatic snapshots, retention pruning, and portable JSON import/export including text box notes |
| Layout locking | Users can protect arranged boxes from accidental movement or resizing | Improved: per-box layout lock is persisted in SQLite and portable layout backups; locked boxes keep item access but disable header drag and resize handles |
| Resilience | Handles hibernation, resolution changes, and layout disorder | Improved: listens for display changes, power resume, session unlock/reconnect, and Explorer restart; recovers overlay, layout visibility, watchers, and contents; watcher startup skips bad roots, reports coverage counts, and requests resync instead of failing the whole watcher set; still needs physical validation |
| Distribution | Polished install/update/signing path | Improved: installer, SHA256 release manifest, optional Authenticode signing hook, actual Authenticode status in release manifests, silent install/uninstall verifier, and manual manifest-based update check; real certificate signing and automatic updater still missing |

## Current Priority Order

1. Make classification genuinely user-controllable and safely executable.
2. Add direct desktop item interactions: drag/drop into boxes, context actions, rename/delete/open location.
3. Add view modes: icon grid, small-icon grid, compact list, per-box sort controls.
4. Add quick/peek desktop mode and smart quick-access box.
5. Add automatic layout backup/restore and physical Windows validation.
6. Polish performance, signing, installer UX, and dependency hygiene.

## This Pass

- Added a rule manager for custom rules.
- Added confirmed `Apply` organize execution after preview.
- Kept a dry-run preview path.
- Added executor-level whitelist enforcement.
- Added managed target directory skipping so generated box folders do not recursively organize themselves.
- Pinned SQLite native bundle to a newer package line to address the previously reported vulnerable transitive native library.

## 2026-07-05 Follow-up Pass

- Standard boxes now render files from their real managed desktop folders first, then add top-level unapplied desktop items by rule. This closes the gap where `Apply` moved files into folders but the box UI still behaved like a virtual preview.
- Explorer file drops onto standard boxes move items into the box folder through the audited executor path.
- Box item context menus support open, open location, and rename.
- Box rename attempts to rename the corresponding managed folder when safe.
- Watchers include existing managed box folders, so changes made outside the app can refresh the box contents.
- Each box can cycle sort mode plus icon grid, small-icon grid, and compact list views from the header.

## 2026-07-05 Peek And Backup Pass

- Added a Peek mode available from toolbar, tray, and `Ctrl+Alt+Space`.
- Peek mode temporarily makes the desktop surface topmost, allowing box/file access over normal windows, and exits back to the previous visibility state.
- Hotkeys now register independently so one conflict does not disable the others.
- Added automatic layout snapshots: first-run baseline plus dirty-layout snapshots at a configurable interval.
- Added snapshot retention pruning so automatic backups do not grow without bound.

## 2026-07-05 Theme And Layout Portability Pass

- Added per-box theme cycling from the box header.
- Added global theme cycling from the command bar.
- Added portable JSON layout export/import with format/version validation, duplicate box rejection, monitor-mismatch warning, on-screen clamping, and audit logging.
- Layout import replaces box layout only; it does not delete or move user files.

## 2026-07-05 Quick Access Pass

- Added a Quick Access search index over standard boxes and Folder Portal contents.
- Added `Find` on the command bar, `Quick Access` in the tray menu, and `Ctrl+Alt+F` as the default hotkey.
- Search results rank direct display-name matches above path/source matches, fall back to recent items for empty queries, and deduplicate duplicate paths across boxes and portals.
- Quick Access can open an item or reveal it in Explorer and records audit events for requested actions.

## 2026-07-05 Settings Usability Pass

- Replaced the status-only settings message with a real settings dialog.
- Settings now persist startup, start-minimized, watcher behavior, hotkeys, and automatic snapshot cadence/retention.
- Saving settings immediately syncs the Windows startup task, restarts file watchers with the new cadence, updates the auto-snapshot timer, and re-registers global hotkeys.
- Previously stored `StartMinimizedToTray` and `ReclassifyOnRename` options now affect runtime behavior.

## 2026-07-05 Stability Evidence Pass

- Added `tools/soak.ps1` for published-build idle validation.
- The soak script launches the published EXE, samples CPU, working set, and private memory, verifies process liveness, checks crash-log growth, and writes JSON diagnostics under `artifacts/diagnostics/`.
- This gives a repeatable gate for lightweight/stability claims while longer physical sleep/wake/RDP/multi-monitor validation remains required.
- Replaced the full virtual-desktop transparent overlay bounds with compact bounds around visible boxes and the command bar, with drag padding.
- Published short soak improved from roughly 1410 MB peak working set / 1160 MB peak private memory before the compact overlay to roughly 221.316 MB / 200.129 MB after it on the current machine.

## 2026-07-05 Desktop Resilience Pass

- Added a Windows lifecycle service for display-setting changes, power resume, session unlock/logon, and console/remote reconnect.
- Lifecycle recovery repositions the compact overlay, clamps boxes back onto visible monitors, refreshes standard boxes and Folder Portals, rebuilds file watchers, records audit events, and preserves hidden/visible state unless recovery is from Explorer restart.
- Explorer restart recovery now shares the same recovery path.

## 2026-07-05 Distribution Verification Pass

- Release script now writes a SHA256 manifest for publish files and the installer.
- Release script has optional Authenticode signing hooks for local certificate-store or PFX-based signing.
- Added `tools/verify-installer.ps1` to validate silent install, installed-app smoke start, silent uninstall, install directory cleanup, and startup residuals.

## 2026-07-05 Text And Todo Boxes Pass

- Added a `Text` command bar action that creates a local text/todo box.
- Text boxes store note items in SQLite schema v3 under `note_item`, separate from user files and Folder Portals.
- Text box headers expose `N` for new notes; note items can be checked open/done, edited, or deleted.
- Quick Access now includes text boxes and searches hidden note body text while keeping the visible result compact.
- Tests expanded to cover note persistence, v2-to-v3 migration, note cleanup when deleting a box, and hidden note body search.

## 2026-07-05 Box Reversibility Pass

- Deleting a non-empty standard box now offers to restore managed folder contents back to the desktop before removing the box.
- Restore uses the same audited `FileOperationExecutor` path as organize/apply and drag/drop moves.
- Target conflicts are renamed rather than overwritten.
- The now-empty managed box directory is removed only after all restore moves succeed.
- Tests cover restore planning for files and directories plus rejection of managed directories outside the desktop root.

## 2026-07-05 Portable Notes Backup Pass

- Layout backup format moved to version 2 and now includes `notes` for text/todo boxes.
- Version 1 layout backups without notes remain importable.
- Import replaces notes for imported text boxes with the backed-up notes so restored text boxes are not empty shells.
- Backup validation rejects duplicate note ids and notes attached to non-text boxes.
- Tests expanded for note round-trip, v1 compatibility, invalid note references, and per-box note replacement in SQLite.

## 2026-07-05 Small Icon Density Pass

- Added `SmallIconGrid` as a third per-box view mode between icon grid and compact list.
- Small-icon grid uses denser tiles, smaller labels, compact badges, and hides secondary detail text for fast scanning.
- The header view button now cycles icon grid, small-icon grid, and compact list.
- SQLite persistence and portable layout backup round-trip the small-icon view mode.
- Tests expanded to cover small-icon view persistence and backup compatibility; Debug and Release verification both pass at 47/47 tests.

## 2026-07-05 Portal Navigation Pass

- Folder Portal boxes now keep an in-memory current folder rooted at the mapped Portal path.
- Double-clicking or opening a directory inside a Portal drills into that directory in the box instead of immediately leaving to Explorer.
- Portal headers now include `Up` to move back toward the mapped root without escaping it.
- Portal navigation rejects paths outside the mapped root and records audit events for navigation success or blocked attempts.
- Watchers now include the current Portal folders and refresh Portal contents on file-system changes.
- Tests expanded to cover bounded child navigation, outside-root rejection, and parent navigation stopping at the mapped root; Debug and Release verification both pass at 50/50 tests.

## 2026-07-05 Modified-Time Grouping Pass

- Compact list view now adds recency headers when a box is sorted by modified time.
- Groups are `Today`, `Yesterday`, `This Week`, `This Month`, and `Older`, preserving the existing modified-time ordering inside each group.
- The grouping logic lives in Core and is covered by deterministic tests for bucket labels and group order; Debug and Release verification both pass at 52/52 tests.

## 2026-07-05 Low Presence And Manual Update Pass

- Added default `LowPresenceMode` so desktop boxes render as transparent, borderless, shadowless hit areas with original item icons emphasized and text/chrome reduced until hover.
- Added `Quiet` on the command bar and a settings checkbox to toggle low-presence mode without restarting.
- The command bar now fades to a near-invisible idle opacity in low-presence mode and brightens while hovered, reducing desktop visual noise.
- Added a testable `BoxVisualProfile` so transparent/backgroundless chrome behavior is covered outside WPF rendering.
- Added a manual update checker backed by a release manifest URL; it reports current/latest versions, signing state, installer SHA256, and opens download links only after user confirmation.
- Release manifests now include optional update metadata fields: `installerUrl`, `installerSha256`, and `releaseNotesUrl`.
- Debug and Release verification both pass at 57/57 tests; 30s published soak passed at 0% average CPU, 217.168 MB peak working set, 198.809 MB peak private memory, and no crash-log growth.

## 2026-07-05 Low Power Runtime Pass

- Added `RuntimePowerProfile` so low-presence mode also reduces nonessential background activity.
- Low-presence mode now changes performance sampling from every 30 seconds to every 5 minutes.
- Low-presence mode keeps realtime watchers active, but stretches periodic full resync to at least 60 minutes.
- Tests cover quiet intervals, normal visible-mode intervals, and respecting user-configured longer resync periods; Debug and Release verification both pass at 60/60 tests.

## 2026-07-05 Low Presence Hover Chrome Pass

- Updated the low-presence visual profile so idle header action controls and the resize grip have zero opacity.
- Header actions reveal when the pointer enters the box header, preserving access to sort, view, opacity, theme, note, portal, rename/refresh, collapse, and delete controls without keeping them visible on the desktop.
- The resize grip reveals while hovering the box and stays active during resize, keeping the idle desktop cleaner without removing direct manipulation.
- Tests now cover idle/hover opacity for header actions and resize grip in the core visual profile.

## 2026-07-05 Shell Icon Fidelity Pass

- Added a cached Windows Shell icon service for box items.
- Normal documents such as Word files use extension-level Shell icons, so they keep the familiar associated application icon without repeatedly querying Shell for every file.
- Executables, shortcuts, URL shortcuts, icon files, and directories use path-specific cache keys so app-specific and shortcut-specific icons are not collapsed into a generic extension badge.
- Grid, small-icon grid, and compact-list item rendering now prefer real Shell icons and fall back to the old text badge only when Shell icon extraction is unavailable.
- To control idle memory, the service defaults to small Shell icons and uses a shared cache entry for ordinary directories while keeping executables, shortcuts, URL shortcuts, and icon files path-specific.
- Tests cover document extension caching, path-specific executable/shortcut icons, shared directory icon caching, note pseudo-path exclusion, and real Shell icon extraction for a temporary `.docx` file; Debug and Release verification both pass at 65/65 tests.

## 2026-07-05 Bounded Shell Icon Cache Pass

- Shell icon fidelity now uses a bounded LRU cache instead of unbounded dictionaries.
- Default cache limits are 384 loaded icons and 128 miss records.
- Document icons such as Word files still share extension-level cache entries; executables, shortcuts, URL shortcuts, and icon files remain path-specific so app-specific icons are preserved.
- Tests now cover cache bounding for path-specific application icons; Debug and Release verification both pass at 67/67 tests.
- Latest 30-second published soak passed with no crash-log growth, 0.133% average CPU, 214.562 MB peak working set, and 199.840 MB peak private memory.

## 2026-07-05 Per-Box Render Budget Pass

- Added `BoxItemRenderBudget` to cap immediate standard-box rendering at 220 visible items per box.
- Standard boxes now sort item descriptors and apply the budget before creating `BoxItemView` objects and before loading Shell icons.
- Hidden overflow remains in the real managed folder, with an in-box status message explaining how many items are not being rendered.
- This targets large desktop folders and Folder-like boxes where creating thousands of WPF item controls and Shell icons would fight the low-presence/low-power goal.
- Debug and Release verification both pass at 69/69 tests; installer verification passed; dependency vulnerability scan reports no known vulnerable packages.
- Latest 30-second published soak passed with no crash-log growth, 0% average CPU, 194.363 MB peak working set, and 186.375 MB peak private memory.

## 2026-07-05 Portal Render Budget Pass

- Folder Portal default page size now uses the same `BoxItemRenderBudget.DefaultMaxVisibleItems` limit as standard boxes.
- Portal listings render 220 items immediately and use `HasMore` to show an in-box overflow status instead of silently hiding that more items exist.
- This keeps Folder Portal useful for large directories while limiting WPF item creation and Shell icon loading.
- Tests now cover the default Portal page size and `HasMore` behavior; Debug and Release verification both pass at 70/70 tests.
- Latest 30-second published soak passed with no crash-log growth, 0.067% average CPU, 213.770 MB peak working set, and 201.965 MB peak private memory.

## 2026-07-05 Large Directory Load-More Pass

- Standard boxes and Folder Portals now add a low-presence `More` action when the current visible-item budget is exhausted.
- The action expands only the current box by another 220 visible items, so large folders remain reachable without making every box load more WPF controls and Shell icons.
- Portal navigation resets the expanded budget when entering a child folder or moving back to the mapped root, keeping small folders lightweight after browsing a large one.
- Tests now cover render-budget expansion and expanded Portal page sizes; Debug and Release verification both pass at 73/73 tests.
- Latest 30-second published soak passed with no crash-log growth, 0.067% average CPU, 211.059 MB peak working set, and 197.879 MB peak private memory.

## 2026-07-05 Quick Access Lightweight Index Pass

- Quick Access now builds its search entries on demand from current standard-box managed folders, unapplied desktop items, current Folder Portal directories, and text-box notes.
- This closes the gap where files beyond the rendered 220-item budget could require repeated `More` clicks before they became searchable.
- The index path creates `ItemDescriptor` and `QuickAccessEntry` objects only; it does not load Shell icons or create in-box WPF item controls.
- Tests now cover file-descriptor conversion into searchable Quick Access entries and pending-detail preservation; Debug and Release verification both pass at 75/75 tests.
- Latest 30-second published soak passed with no crash-log growth, 0.133% average CPU, 192.418 MB peak working set, and 198.246 MB peak private memory.

## 2026-07-05 Hidden-State Visual Shedding Pass

- Hiding the overlay to the tray, or leaving Peek after starting from a hidden state, now clears the `BoxSurface` visual tree instead of keeping WPF box/item controls attached while the window is hidden.
- File watcher and desktop recovery refreshes still update in-memory state while hidden, but normal `Render` calls are deferred until the overlay is shown again.
- Showing the overlay or entering Peek forces a fresh visual-tree render from the current state, preserving usability without background control churn.
- Tests now cover the render policy for visible, hidden, and forced render states; Debug and Release verification both pass at 78/78 tests.
- Latest 30-second published soak passed with no crash-log growth, 0% average CPU, 209.035 MB peak working set, and 190.949 MB peak private memory.

## 2026-07-05 Hidden Low-Presence Soak Coverage Pass

- `AppDataPaths.CreateDefault` now honors `CLEARDESKER_APPDATA_ROOT`, with `HERVERDESK_APPDATA_ROOT` retained as a legacy fallback, allowing release diagnostics to run against an isolated app-data tree without touching the user's normal `%LOCALAPPDATA%\ClearDesker`.
- `tools/soak.ps1 -HiddenLowPresence` seeds isolated settings with `startMinimizedToTray=true` and `lowPresenceMode=true`, launches the published app with the app-data override, and restores the process environment afterward.
- This adds automated evidence for the low-presence tray-hidden path, which is closer to how a desktop utility is expected to idle between interactions.
- Tests now cover the app-data root override behavior; Debug and Release verification both pass at 80/80 tests.
- Latest default 30-second published soak passed with no crash-log growth, 0.133% average CPU, 194.879 MB peak working set, and 200.840 MB peak private memory.
- Latest hidden low-presence 30-second published soak passed with no crash-log growth, 0% average CPU, 185.387 MB peak working set, and 179.086 MB peak private memory.

## 2026-07-05 Release Footprint Hygiene Pass

- Release builds now suppress debug symbols and PDB output through `Directory.Build.props`.
- The app publish is limited to `en-US` satellite resources, removing the unused culture resource directories from the self-contained package.
- `tools/release.ps1` now cleans the previous runtime publish directory after validating it is under `artifacts/publish`, preventing stale symbols and removed satellite resources from remaining in release artifacts.
- Current publish output is 253 files / 134.10 MB, down from the previous 415 files / 142.60 MB observation; PDB count is 0 and no culture resource directories remain.
- Current installer is 44.26 MB; manifest remains unsigned because no Authenticode certificate is configured, and the manifest now records app/installer `NotSigned` status explicitly.
- Debug tests pass at 120/120, Release verification passes at 120/120, installer verification passes, dependency vulnerability scan reports no known vulnerable packages, and published output still has no `Microsoft.Extensions*`, `System.Windows.Forms*`, or `WindowsFormsIntegration*` files.

## 2026-07-05 Low Dependency Runtime Pass

- Replaced the WPF app startup path's Generic Host usage with a direct `ServiceCollection` container, then replaced that remaining DI container with an explicit `AppComposition` startup root.
- Removed console logging, `Microsoft.Extensions.Logging`, and the final `Microsoft.Extensions.DependencyInjection` package from the desktop app.
- Published output no longer contains `Microsoft.Extensions*`, `System.Windows.Forms*`, or `WindowsFormsIntegration*` assemblies.
- The latest 30-second published soak passed with no crash-log growth, 0.067% average CPU, 212.680 MB peak working set, and 197.621 MB peak private memory; this reduces dependency/startup surface but does not yet prove a stable memory drop below the recent 194-213 MB short-soak range.

## 2026-07-05 WinForms Removal Pass

- Replaced monitor enumeration with Win32 `EnumDisplayMonitors` / `GetMonitorInfo`.
- Replaced the tray implementation with Win32 `Shell_NotifyIcon` and popup-menu handling.
- Replaced the Portal folder picker with WPF `OpenFolderDialog`.
- Removed `UseWindowsForms` from app and Windows project files; the published output no longer contains `System.Windows.Forms*` or `WindowsFormsIntegration*` assemblies.
- Debug and Release verification both pass at 66/66 tests; installer verification passed; current 30-second published soak passed with no crash-log growth, 0.067% average CPU, 194.402 MB peak working set, and 188.195 MB peak private memory.

## 2026-07-05 No-DI Composition Root Pass

- Removed the final `Microsoft.Extensions.DependencyInjection` package reference.
- App startup now uses an explicit composition root that constructs the persistent services and owns disposal for hotkeys, tray, Explorer recovery, and desktop lifecycle listeners.
- Debug and Release verification both pass at 66/66 tests; installer verification passed; dependency vulnerability scan reports no known vulnerable packages; current published output has no `Microsoft.Extensions*` assemblies.
- Latest 30-second published soak passed with no crash-log growth, 0.067% average CPU, 212.680 MB peak working set, and 197.621 MB peak private memory.

## 2026-07-05 Icon-First Low Presence Pass

- Extended `BoxVisualProfile` with idle/hover opacity for box titles, item labels, and secondary item details.
- In low-presence mode, original Shell icons remain fully visible while box titles, file names, and details fade down at idle and return on hover.
- Text/todo note items keep a higher idle text opacity so note boxes remain usable.
- Debug and Release verification both pass at 66/66 tests; installer verification passed; dependency vulnerability scan reports no known vulnerable packages; latest 30-second published soak passed with no crash-log growth, 0.067% average CPU, 193.227 MB peak working set, and 186.754 MB peak private memory.

## 2026-07-05 Box Layout Lock Pass

- Added a per-box layout lock that can be toggled from the box header.
- Locked boxes keep normal file, Portal, text, sort, theme, collapse, and search behavior, but disable accidental header dragging and resize-grip changes.
- SQLite schema version 4 persists `is_locked`; v3 databases migrate existing boxes as unlocked.
- Portable layout export/import and layout snapshots carry the lock state with each box.
- Debug and Release verification both pass at 85/85 tests.

## 2026-07-05 Copy Path Pass

- Added `Copy path` to box item context menus for files, folders, shortcuts, and Portal entries.
- Focused non-note box items now support `Ctrl+Shift+C` to copy the current filesystem path.
- Quick Access search results include a `Copy Path` action and the same `Ctrl+Shift+C` shortcut.
- Clipboard copy success/failure is recorded in the audit log without moving or modifying files.
- Debug and Release verification both pass at 85/85 tests.

## 2026-07-05 Box Background Image Pass

- Added a per-box background image control from the box header.
- Background image paths are stored in `BoxStyle`, preserved across theme changes, persisted in SQLite, and round-tripped through portable layout backups.
- Background images are loaded without keeping the source file locked; missing or invalid images fall back to the existing color background.
- Low-presence mode renders custom backgrounds faintly so the desktop remains quiet.
- Debug and Release verification both pass at 86/86 tests.

## 2026-07-05 Portal Path Awareness Pass

- Folder Portal boxes now show the current rooted path in the in-box status area.
- Portal overflow keeps the `More` action while preserving the current-path hint above the item-count message.
- Portal warning/error status remains visually distinct from normal path hints.
- Path display logic lives in `PortalNavigation` and is covered by deterministic root/child display tests.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 87/87.

## 2026-07-05 Backing Folder Access Pass

- Added an `F` header action for standard boxes and Folder Portal boxes.
- Standard boxes open their managed desktop folder, creating the folder first when the box is still empty and no managed directory exists yet.
- Folder Portal boxes open the current in-box Portal directory, so users can jump from a nested Portal view to the same folder in Explorer without leaving the mapped root.
- Success, creation, unavailable-folder, and launch failures are recorded in the audit log without moving or deleting files.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 87/87.

## 2026-07-05 Quick Access Folder Roots Pass

- Quick Access now indexes standard box managed folders as first-class directory entries, not only the files inside them.
- Folder Portal boxes add their current in-box folder to Quick Access when the current path exists, so nested Portal locations can be opened, located, or copied from search.
- Directory entries keep a target kind and source box id, allowing open actions to reuse the existing audited backing-folder path while ordinary files keep their previous behavior.
- Core tests cover searchable standard-box and Portal-current-folder entries.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 89/89.

## 2026-07-05 Portal Root Navigation Pass

- Folder Portal headers now include `Rt` beside `Up` for jumping directly back to the mapped Portal root.
- Root navigation resets the Portal visible-item budget, refreshes contents, rebuilds watchers, and records a `NavigateRoot` audit event.
- Portal root normalization is exposed through `PortalNavigation.GetRootPath` and covered by a deterministic canonicalization test.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 90/90.

## 2026-07-05 Standard Box Directory Collision Pass

- New standard boxes and renamed standard boxes now pick a unique title based on their backing-folder-safe directory name.
- Existing layouts loaded at startup, restored snapshots, and imported layout backups also normalize standard box titles so old data cannot keep sharing one managed desktop folder.
- Directory-name collisions caused by case or invalid filename character replacement, such as `A:B` versus `A_B`, are avoided before any managed-folder rename is attempted.
- Portal and text box titles remain independent because they do not own managed desktop folders.
- Core tests cover duplicate standard titles, safe-directory collisions, self-renames, non-standard title reuse, list normalization, and imported backup normalization.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 96/96.

## 2026-07-05 Watcher Bad-Root Resilience Pass

- `FolderWatcher` now safely ignores invalid root strings during construction.
- Watcher startup skips roots that disappeared or cannot create a `FileSystemWatcher`, while keeping the remaining roots active.
- Skipped roots emit a `ResyncRequested` change so the app can fall back to a full state refresh rather than silently trusting stale watcher coverage.
- Tests cover invalid roots and missing-root resync behavior.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 98/98.

## 2026-07-05 Portal Bad-Path Resilience Pass

- `PathNormalizer` now exposes a non-throwing canonicalization path for defensive filesystem entry points.
- `PortalService` returns an `Unavailable` listing for malformed Portal paths instead of throwing during canonicalization.
- `PortalNavigation` treats malformed Portal roots or current paths as unavailable/root fallback states, so imported or stale Portal metadata cannot crash the desktop layer.
- Tests cover malformed Portal listing, invalid-root navigation, and invalid-current-path fallback behavior.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 101/101.

## 2026-07-05 Watcher Startup Summary Pass

- `FolderWatcher.Start()` now returns requested, canonical, active, and skipped root counts.
- Repeated `Start()` calls are idempotent and return the original summary instead of registering duplicate `FileSystemWatcher` instances.
- The app logs watcher coverage during configuration, making missing Portal or desktop refresh coverage easier to diagnose without adding UI noise.
- Tests cover mixed valid/duplicate/missing/malformed roots, repeated startup behavior, and skipped-root resync reentrancy.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 104/104.

## 2026-07-05 Portal File Operation Boundary Pass

- Added `BoxItemFileOperationPolicy` to define which box item sources may perform filesystem rename.
- Standard box files, folders, and shortcuts keep in-box rename support; Folder Portal and text/note items are read-only for filesystem rename.
- Portal item context menus no longer show `Rename`; the app command handler still blocks and audits a rename request if one arrives through another path.
- Portal entries keep lower-risk actions: open, reveal in Explorer, copy path, in-box folder navigation, and opening the current backing folder.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 110/110.

## 2026-07-05 Lifecycle Audit Pass

- Startup completion now writes a `Lifecycle/Startup/Succeeded` audit event after settings, boxes, portals, notes, rendering, tray, recovery hooks, watcher, timers, and initial snapshot handling are configured.
- Startup audit details include box count, Portal count, low-presence mode, hidden state, and watcher active/skipped root counts.
- Closing the window into the tray records `Lifecycle/HideToTray/Succeeded` without treating it as process exit.
- Explicit tray exit records `Lifecycle/Exit/Requested` after pending automatic snapshot work, including uptime, box count, hidden state, and pending-render state.
- Lifecycle audit write failures are contained to the debug logger so they do not block startup, hide-to-tray, or exit behavior.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 110/110.

## 2026-07-05 Structured Audit Retention Pass

- `SqliteStateStore` now has a default structured audit retention cap of 5,000 `audit_log` rows.
- `AppendAuditAsync` prunes older audit rows in the same write lock and transaction after each insert, preventing unbounded audit growth during long-running desktop use.
- A public `PruneAuditEventsAsync` path supports explicit retention maintenance and rejects invalid retention values below one.
- Storage tests cover automatic newest-record retention with a small test cap and invalid retention rejection.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 112/112.

## 2026-07-05 Bounded Crash Log Pass

- Added `BoundedTextLog` for append-only text logs with a retention byte cap.
- Crash handlers now write `%LOCALAPPDATA%\ClearDesker\logs\crash.log` through the bounded writer instead of unbounded `File.AppendAllText`.
- `crash.log` keeps the newest content up to 1 MB, limiting persistent file growth during repeated exception reporting while preserving recent diagnostics.
- Storage tests cover newest-content retention and rejection of retention caps below 1 KB.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 114/114.

## 2026-07-05 Performance Telemetry Pass

- App startup timing now begins in `OnStartup` and is carried into the main window initialization path.
- Startup lifecycle audit and debug logs include startup elapsed milliseconds and first real render elapsed milliseconds, with hidden-startup renders marked as deferred.
- First real visual-tree render is recorded once when `BoxSurface.RenderBoxes` actually runs.
- Desktop refresh debug telemetry reports root count, desktop item count, managed-folder item count, visible item count, overflow-box count, and elapsed milliseconds.
- Folder Portal refresh debug telemetry reports Portal status, visible item count, `HasMore`, and elapsed milliseconds.
- Together with existing periodic CPU and working-set sampling, runtime telemetry now covers startup time, first render, idle CPU, memory, and large-directory scan duration indicators.
- Debug and Release solution builds pass with 0 warnings / 0 errors; tests pass at 114/114.

## 2026-07-05 Performance Budget Warning Pass

- Added a core `PerformanceBudget` evaluator for startup, first render, desktop refresh, Folder Portal refresh, CPU, and working-set warning thresholds.
- Main window telemetry now keeps the existing info logs and emits focused warning logs only when a measured value exceeds the default budget, with context such as box counts, Portal status, visible item count, or sample type.
- This turns the previous observability-only pass into actionable runtime diagnostics while keeping hard pass/fail decisions for release and long-run soak evidence outside the app loop.
- Unit coverage now includes startup, first-render, desktop-refresh, Portal-refresh, CPU, and working-set budget evaluation.

## 2026-07-05 Published Soak Budget Gate Pass

- Tightened the default published-soak resource gate from broad smoke-test limits to short-soak release limits: average CPU <= 2%, peak working set <= 256 MB, and peak private memory <= 256 MB.
- Soak reports now include per-metric `resourceThresholds` and `resourceThresholdBreaches`, making CPU, working-set, and private-memory failures directly attributable in the JSON artifact.
- The soak gate now also requires at least one resource sample, preventing an early or undersampled run from looking like a valid lightweight/stability pass.
- A fresh hidden-low-presence 10-second published soak passed the tightened gate with 10 samples, 0.1% average CPU, 162.836 MB peak working set, 206.094 MB peak private memory, no crash-log growth, and zero resource-threshold breaches.
- These limits are still evidence gates for automated short soaks, not a claim that the final 50-120 MB memory ambition or multi-day physical validation is complete.

## 2026-07-05 Release Manifest Signing Evidence Pass

- Release manifests now record actual Authenticode summaries for the app executable and installer instead of deriving trust state from signing environment variables.
- The update-facing manifest `signed` field is true only when the installer file exists and has a valid Authenticode signature.
- `signtool.exe` and `ISCC.exe` non-zero exit codes now fail the release script, preventing misleading release manifests after failed signing or packaging.
- The release script removes the current-version installer before packaging, guarded by an `artifacts/installer` path check, so missing Inno Setup cannot accidentally carry a stale installer into a fresh manifest.
- Update manifest parsing also understands `signing.installer.isValid`, preserving signed-state display if a future manifest omits the legacy top-level `signed` field.
