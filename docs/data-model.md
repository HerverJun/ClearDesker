# Data Model

SQLite file: `%LOCALAPPDATA%\ClearDesker\data\state.db`.

Schema version is stored in `PRAGMA user_version`. The current schema version is `4`.

| Table | Purpose |
|---|---|
| `workspace` | Workspace namespace; MVP creates `workspace-default` |
| `box` | Standard desktop boxes, Folder Portal boxes, text/todo boxes, bounds, style JSON including color, opacity, and optional background image path, collapsed state, sort/view mode, layout lock state |
| `rule` | Rule priority, matcher JSON, target box |
| `item` | Reserved inventory table for canonical desktop items |
| `placement` | Reserved item-to-box placement table |
| `note_item` | Local text/todo box notes with checked state, order, and timestamps |
| `layout_snapshot` | Monitor signature plus serialized box layout |
| `setting` | Reserved key/value settings table |
| `audit_log` | Structured audit records for lifecycle startup/close-to-tray/exit, file operations, portals, hotkeys, layout, clipboard path copies, and backing-folder access; automatically pruned to the newest 5,000 rows |

Version `2` adds per-box `view_mode` for icon grid, small-icon grid, and compact list rendering. Version `3` adds `note_item`; note rows are local application data and are not represented as files on the desktop or inside Folder Portals. Version `4` adds per-box layout locking so boxes can be protected from accidental drag and resize changes.

Portable layout backups use `ClearDesker.LayoutBackup`. Legacy `HerverDesk.LayoutBackup` files remain importable. Backup version `2` includes text-box notes in a `notes` array so exported text/todo boxes can be restored with their content. Backup version `1` files without notes remain importable.

Settings are stored separately in `%LOCALAPPDATA%\ClearDesker\config\settings.json` so a user can inspect and back them up. Corrupt JSON is copied to `backups/settings.json.*.bad` and replaced with defaults. Corrupt SQLite is moved to `data/backups/state.db.*.bad` and rebuilt.
