# Desktop Layer Spike

Implemented strategy: WPF-rendered box surface in a normal Windows desktop application with tray hide/show fallback.

Candidate strategies:

| Strategy | Status | Notes |
|---|---|---|
| Normal WPF window | Implemented | Stable and low-risk fallback. Does not inject Explorer. |
| Borderless desktop overlay | Partially prepared | Can be evolved from `MainWindow` styling, but full click-through overlay needs more UX validation. |
| WorkerW/Progman binding | Rejected for Beta | Higher fragility across Explorer restarts and Windows builds. |
| Always-on-top overlay | Rejected by default | Risks obstructing normal windows. |

Implemented recovery hooks:

- `ShellRecoveryService` detects Explorer process changes and re-renders the surface.
- `MonitorService` enumerates displays and DPI.
- `LayoutEngine` pulls lost boxes back to the primary work area.

Manual spike scenarios still requiring physical validation:

- Windows+D behavior.
- Explorer restart after active desktop changes.
- Mixed DPI at 100%, 125%, 150%.
- Negative-coordinate secondary monitor.
- Sleep/wake and RDP reconnect.
