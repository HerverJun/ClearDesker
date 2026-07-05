# Competitive Baseline: Coodesker-Class Usability

Date: 2026-07-05

Goal: move HerverDesk from a beta organizer toward a Coodesker-class desktop utility while preserving clean-room boundaries. This document records public behavioral requirements only; it must not be used to copy proprietary code, assets, formats, or branding.

## Public Baseline

Sources:

- Official repository README: https://github.com/coodesker/coodesker-desktop
- Official repository releases: https://github.com/coodesker/coodesker-desktop/releases
- Steam product page: https://store.steampowered.com/app/2442500/Coodesker/
- Official homepage: https://www.coodesker.com/
- Steam community update v2.2.1.7, 2026-01-09: adds text boxes for note/todo-like use and mentions hibernation/resolution layout fixes.

Observed baseline capabilities:

| Area | Coodesker-class expectation | HerverDesk state after this pass |
|---|---|---|
| Desktop boxes | Resizable shaded desktop boxes for icons and files | Improved: resizable boxes plus Windows Shell file/app icons instead of text-only type badges |
| Automatic classification | Rules place shortcuts, directories, images, documents, and other files into chosen boxes | Improved: configurable rules plus preview/apply organize; managed box folders now render as real box contents |
| Rule customization | User can define classification rules by name/type | Improved: rule manager supports extensions, name patterns, shortcuts, folders, priorities, target boxes |
| Folder portals | Any folder can appear as a live desktop view with in-box folder navigation | Improved: Portal boxes render mapped folders, drill into subfolders in place, return toward root, and refresh watched current folders |
| Text/todo boxes | Desktop text boxes can hold note-like or todo content | Improved: `Text` boxes persist local note items, support add/edit/delete/check, and are searchable through Quick Access |
| Direct manipulation | Drag files into boxes, keep familiar file/app icons, and use file context actions | Improved: Explorer file drops move into standard boxes; box items preserve Windows Shell icons for apps, shortcuts, folders, and documents where available; context menu supports open, open location, rename |
| Reversibility | Users can undo a box structure without losing access to files | Improved: deleting a standard box with managed items can restore those items back to the desktop through audited safe moves |
| Fast/lightweight | Low CPU/memory, stable long-running behavior | Improved: compact overlay bounds, release soak script, bounded Shell icon cache, 220-item render budgets, per-box `More` expansion, on-demand lightweight Quick Access indexing, hidden-state visual-tree shedding, isolated hidden-low-presence soak coverage, and smaller clean publish output; latest default 30s published soak passed at 0.133% CPU and 194.879 MB peak working set, hidden-low-presence soak passed at 0% CPU and 185.387 MB peak working set; still needs long-run physical telemetry and further memory reduction toward the public 100 MB-class expectation |
| Peek/top desktop | Fast temporary desktop access for files/folders/apps | Improved: `Ctrl+Alt+Space` / tray / toolbar Peek shows boxes topmost, then returns to prior visibility |
| Visual customization | Box color, transparency, low-visibility desktop integration | Improved: per-box and global transparency/theme cycling plus default low-presence mode with transparent, borderless, shadowless boxes; header controls, resize grip, titles, labels, and secondary details fade down at idle and reveal on hover |
| Multi-column/list view | Optional dense/small-icon, list, and time-oriented modes for scannability | Improved: per-box icon grid / small-icon grid / compact list toggle; modified-time compact lists group items by recency |
| Smart box/quick navigation | Shortcut-driven quick access box | Improved: toolbar/tray/`Ctrl+Alt+F` Quick Access search across standard boxes, Folder Portals, text boxes, and not-yet-rendered overflow files through an on-demand lightweight scan |
| Settings | User-adjustable startup, behavior, hotkeys, backup cadence | Improved: real settings dialog with persisted startup/tray, watcher, hotkey, and snapshot controls |
| Layout backup | Global layout backup and restore, preferably automatic | Improved: manual/automatic snapshots, retention pruning, and portable JSON import/export including text box notes |
| Resilience | Handles hibernation, resolution changes, and layout disorder | Improved: listens for display changes, power resume, session unlock/reconnect, and Explorer restart; recovers overlay, layout visibility, watchers, and contents; still needs physical validation |
| Distribution | Polished install/update/signing path | Improved: installer, SHA256 release manifest, optional Authenticode signing hook, silent install/uninstall verifier, and manual manifest-based update check; real certificate signing and automatic updater still missing |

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

- `AppDataPaths.CreateDefault` now honors `HERVERDESK_APPDATA_ROOT`, allowing release diagnostics to run against an isolated app-data tree without touching the user's normal `%LOCALAPPDATA%\HerverDesk`.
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
- Current installer is 44.25 MB; manifest remains unsigned because no Authenticode certificate is configured.
- Debug tests pass at 80/80, Release verification passes at 80/80, installer verification passes, dependency vulnerability scan reports no known vulnerable packages, and published output still has no `Microsoft.Extensions*`, `System.Windows.Forms*`, or `WindowsFormsIntegration*` files.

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
