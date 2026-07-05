# Data Model

SQLite file: `%LOCALAPPDATA%\HerverDesk\data\state.db`.

Schema version is stored in `PRAGMA user_version`. The current schema version is `3`.

| Table | Purpose |
|---|---|
| `workspace` | Workspace namespace; MVP creates `workspace-default` |
| `box` | Standard desktop boxes, Folder Portal boxes, text/todo boxes, bounds, style JSON, collapsed state, sort/view mode |
| `rule` | Rule priority, matcher JSON, target box |
| `item` | Reserved inventory table for canonical desktop items |
| `placement` | Reserved item-to-box placement table |
| `note_item` | Local text/todo box notes with checked state, order, and timestamps |
| `layout_snapshot` | Monitor signature plus serialized box layout |
| `setting` | Reserved key/value settings table |
| `audit_log` | Structured audit records for file operations, startup, portals, hotkeys, layout |

Version `2` adds per-box `view_mode` for icon grid, small-icon grid, and compact list rendering. Version `3` adds `note_item`; note rows are local application data and are not represented as files on the desktop or inside Folder Portals.

Portable layout backups use `HerverDesk.LayoutBackup`. Backup version `2` includes text-box notes in a `notes` array so exported text/todo boxes can be restored with their content. Backup version `1` files without notes remain importable.

Settings are stored separately in `%LOCALAPPDATA%\HerverDesk\config\settings.json` so a user can inspect and back them up. Corrupt JSON is copied to `backups/settings.json.*.bad` and replaced with defaults. Corrupt SQLite is moved to `data/backups/state.db.*.bad` and rebuilt.
