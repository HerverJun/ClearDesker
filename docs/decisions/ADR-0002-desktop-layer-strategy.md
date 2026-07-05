# ADR-0002: Desktop Layer Strategy

Status: Accepted

Use a normal WPF desktop window with tray hide/show as the shipped strategy. The app includes monitor enumeration and Explorer restart recovery attempts.

WorkerW/Progman binding is documented as an experiment but not shipped by default because it is fragile across Explorer and Windows shell changes. Always-on-top is also avoided by default because it can obstruct normal work.
