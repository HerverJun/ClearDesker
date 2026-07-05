# ADR-0008: Tray, Hotkey, Startup Behavior

Status: Accepted

The app runs as a tray-resident utility. Closing the window hides it; tray Exit performs a clean shutdown. Hotkeys use `RegisterHotKey`, not global hooks. Startup registration uses HKCU Run and defaults off.
