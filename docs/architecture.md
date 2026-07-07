# Architecture

ClearDesker is split into small projects with one-way dependencies:

| Project | Responsibility |
|---|---|
| `DesktopShell.App` | WPF entry point, DI, lifecycle, tray commands, hotkey dispatch |
| `DesktopShell.UI` | Box rendering surface and WPF interaction controls |
| `DesktopShell.Core` | Domain models, rule engine, layout and snapshot logic |
| `DesktopShell.Storage` | JSON settings, SQLite schema, migrations, audit persistence |
| `DesktopShell.Windows` | Win32/Windows integration: monitors, hotkeys, tray, startup, Explorer recovery |
| `DesktopShell.FileSystem` | Inventory scanning, Folder Portal listing, watcher, safe operation planning/execution |
| `DesktopShell.Tests` | Unit and integration regression tests |

## Main Flow

```mermaid
flowchart LR
  Watcher["FolderWatcher"] --> Inventory["DesktopInventory"]
  Inventory --> Rule["RuleEngine"]
  Rule --> Planner["FileOperationPlanner"]
  Planner --> Audit["Audit Log"]
  UI["BoxSurface"] --> Store["SqliteStateStore"]
  Store --> UI
  Monitor["MonitorService"] --> Layout["LayoutEngine"]
  Layout --> UI
  Tray["TrayController"] --> App["MainWindow"]
  Hotkey["GlobalHotkeyService"] --> App
```

The WPF layer does not perform direct file moves. File operations are generated as plans, checked against a whitelist, logged, and then executed only when dry-run is disabled and execution is explicitly allowed.
