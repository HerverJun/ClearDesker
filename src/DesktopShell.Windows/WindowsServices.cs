using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using DesktopShell.Core;
using DesktopShell.Core;
using Microsoft.Win32;

namespace DesktopShell.Windows;

public sealed class MonitorService
{
    public IReadOnlyList<MonitorProfile> GetMonitors()
    {
        var systemDpi = GetFallbackDpi();
        var monitors = new List<MonitorProfile>();
        NativeMethods.EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, (monitor, _, _, _) =>
        {
            var info = NativeMethods.MONITORINFOEX.Create();
            if (!NativeMethods.GetMonitorInfo(monitor, ref info))
            {
                return true;
            }

            var dpi = NativeMethods.TryGetDpiForMonitor(monitor, out var dpiX, out var dpiY)
                ? (DpiX: (double)dpiX, DpiY: (double)dpiY)
                : systemDpi;

            var bounds = ToDeviceIndependentBounds(info.rcMonitor, systemDpi.DpiX, systemDpi.DpiY);
            var workArea = ToDeviceIndependentBounds(info.rcWork, systemDpi.DpiX, systemDpi.DpiY);
            var isPrimary = (info.dwFlags & NativeMethods.MonitorInfoPrimary) != 0;
            var signature = $"{info.szDevice}:{bounds.X},{bounds.Y},{bounds.Width},{bounds.Height}:dpi{dpi.DpiX:0}:primary{isPrimary}";

            monitors.Add(new MonitorProfile
            {
                DeviceName = info.szDevice,
                Bounds = bounds,
                WorkArea = workArea,
                DpiX = dpi.DpiX,
                DpiY = dpi.DpiY,
                IsPrimary = isPrimary,
                Signature = signature
            });
            return true;
        }, IntPtr.Zero);

        return monitors;
    }

    private static BoxBounds ToDeviceIndependentBounds(NativeMethods.RECT bounds, double dpiX, double dpiY)
    {
        var scaleX = dpiX <= 0 ? 1 : dpiX / 96d;
        var scaleY = dpiY <= 0 ? 1 : dpiY / 96d;

        return new BoxBounds(
            bounds.Left / scaleX,
            bounds.Top / scaleY,
            (bounds.Right - bounds.Left) / scaleX,
            (bounds.Bottom - bounds.Top) / scaleY);
    }

    private static (double DpiX, double DpiY) GetFallbackDpi()
    {
        try
        {
            var dpi = NativeMethods.GetDpiForSystem();
            return (dpi, dpi);
        }
        catch (EntryPointNotFoundException)
        {
            return (96, 96);
        }
    }
}

public sealed class GlobalHotkeyService : IDisposable
{
    public const int WmHotkey = 0x0312;
    private readonly Dictionary<int, HotkeyDefinition> _registrations = [];
    private int _nextId = 100;

    public IReadOnlyDictionary<int, HotkeyDefinition> Registrations => _registrations;

    public int Register(IntPtr windowHandle, HotkeyDefinition definition)
    {
        ArgumentNullException.ThrowIfNull(definition);
        if (definition.VirtualKey == 0x7B)
        {
            throw new InvalidOperationException("F12 is reserved by Windows and cannot be registered as an application hotkey.");
        }

        var id = _nextId++;
        var modifiers = (uint)(definition.Modifiers | HotkeyModifiers.NoRepeat);
        if (!NativeMethods.RegisterHotKey(windowHandle, id, modifiers, (uint)definition.VirtualKey))
        {
            throw new Win32Exception(Marshal.GetLastWin32Error(), $"Unable to register hotkey '{definition.Name}'.");
        }

        _registrations[id] = definition;
        return id;
    }

    public void UnregisterAll(IntPtr windowHandle)
    {
        foreach (var id in _registrations.Keys.ToList())
        {
            NativeMethods.UnregisterHotKey(windowHandle, id);
        }

        _registrations.Clear();
    }

    public HotkeyDefinition? ResolveMessage(IntPtr wParam)
    {
        var id = wParam.ToInt32();
        return _registrations.TryGetValue(id, out var definition) ? definition : null;
    }

    public void Dispose()
    {
        _registrations.Clear();
    }
}

public static class HotkeyParser
{
    public static HotkeyDefinition Parse(string name, string text)
    {
        var parts = text.Split('+', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        var modifiers = HotkeyModifiers.None;
        var key = 0;

        foreach (var part in parts)
        {
            if (part.Equals("Ctrl", StringComparison.OrdinalIgnoreCase) ||
                part.Equals("Control", StringComparison.OrdinalIgnoreCase))
            {
                modifiers |= HotkeyModifiers.Control;
            }
            else if (part.Equals("Alt", StringComparison.OrdinalIgnoreCase))
            {
                modifiers |= HotkeyModifiers.Alt;
            }
            else if (part.Equals("Shift", StringComparison.OrdinalIgnoreCase))
            {
                modifiers |= HotkeyModifiers.Shift;
            }
            else if (part.Equals("Win", StringComparison.OrdinalIgnoreCase) ||
                part.Equals("Windows", StringComparison.OrdinalIgnoreCase))
            {
                modifiers |= HotkeyModifiers.Windows;
            }
            else
            {
                key = ResolveVirtualKey(part);
            }
        }

        if (key == 0 || modifiers == HotkeyModifiers.None)
        {
            throw new FormatException($"Invalid hotkey '{text}'.");
        }

        return new HotkeyDefinition
        {
            Name = name,
            Modifiers = modifiers,
            VirtualKey = key
        };
    }

    private static int ResolveVirtualKey(string key)
    {
        if (key.Length == 1)
        {
            return char.ToUpperInvariant(key[0]);
        }

        if (key.StartsWith('F') &&
            int.TryParse(key[1..], System.Globalization.NumberStyles.Integer, System.Globalization.CultureInfo.InvariantCulture, out var functionKey) &&
            functionKey is >= 1 and <= 24)
        {
            return 0x70 + functionKey - 1;
        }

        return key.ToUpperInvariant() switch
        {
            "ESC" or "ESCAPE" => 0x1B,
            "SPACE" => 0x20,
            "TAB" => 0x09,
            "ENTER" => 0x0D,
            _ => 0
        };
    }
}

public sealed class StartupTaskService
{
    private const string RunKeyPath = @"Software\Microsoft\Windows\CurrentVersion\Run";
    private readonly string _entryName;
    private readonly string _executablePath;

    public StartupTaskService(string entryName, string executablePath)
    {
        _entryName = entryName;
        _executablePath = executablePath;
    }

    public bool IsEnabled()
    {
        using var key = Registry.CurrentUser.OpenSubKey(RunKeyPath, writable: false);
        return string.Equals(key?.GetValue(_entryName)?.ToString(), Quote(_executablePath), StringComparison.OrdinalIgnoreCase);
    }

    public void SetEnabled(bool enabled)
    {
        using var key = Registry.CurrentUser.OpenSubKey(RunKeyPath, writable: true) ??
            Registry.CurrentUser.CreateSubKey(RunKeyPath, writable: true);

        if (enabled)
        {
            key.SetValue(_entryName, Quote(_executablePath), RegistryValueKind.String);
        }
        else
        {
            key.DeleteValue(_entryName, throwOnMissingValue: false);
        }
    }

    private static string Quote(string path) => "\"" + path + "\"";
}

public sealed class TrayController : IDisposable
{
    public const int CallbackMessage = 0x8000 + 73;
    private const uint IconId = 1;
    private IntPtr _windowHandle;
    private bool _visible;

    public TrayController()
    {
    }

    public event EventHandler? OrganizeRequested;
    public event EventHandler? ApplyRequested;
    public event EventHandler? QuickAccessRequested;
    public event EventHandler? PeekRequested;
    public event EventHandler? ToggleRequested;
    public event EventHandler? SettingsRequested;
    public event EventHandler? ExitRequested;
    public event EventHandler? ShowRequested;

    public void Show(IntPtr windowHandle)
    {
        _windowHandle = windowHandle;
        if (_windowHandle == IntPtr.Zero)
        {
            return;
        }

        var data = CreateNotifyData();
        NativeMethods.Shell_NotifyIcon(NativeMethods.NimAdd, ref data);
        _visible = true;
    }

    public void Hide()
    {
        if (!_visible || _windowHandle == IntPtr.Zero)
        {
            return;
        }

        var data = CreateNotifyData();
        NativeMethods.Shell_NotifyIcon(NativeMethods.NimDelete, ref data);
        _visible = false;
    }

    public void Notify(string title, string message)
    {
        if (!_visible || _windowHandle == IntPtr.Zero)
        {
            return;
        }

        var data = CreateNotifyData();
        data.uFlags = NativeMethods.NifInfo;
        data.szInfoTitle = title;
        data.szInfo = message;
        data.dwInfoFlags = NativeMethods.NiifInfo;
        NativeMethods.Shell_NotifyIcon(NativeMethods.NimModify, ref data);
    }

    public void Refresh()
    {
        if (!_visible || _windowHandle == IntPtr.Zero)
        {
            return;
        }

        Hide();
        Show(_windowHandle);
    }

    public bool HandleWindowMessage(int msg, IntPtr lParam)
    {
        if (msg != CallbackMessage)
        {
            return false;
        }

        var mouseMessage = lParam.ToInt32();
        if (mouseMessage is NativeMethods.WmLButtonDoubleClick)
        {
            ShowRequested?.Invoke(this, EventArgs.Empty);
            return true;
        }

        if (mouseMessage is NativeMethods.WmRButtonUp or NativeMethods.WmContextMenu)
        {
            ShowContextMenu();
            return true;
        }

        return false;
    }

    public void Dispose()
    {
        Hide();
    }

    private NativeMethods.NOTIFYICONDATA CreateNotifyData()
    {
        return new NativeMethods.NOTIFYICONDATA
        {
            cbSize = (uint)Marshal.SizeOf<NativeMethods.NOTIFYICONDATA>(),
            hWnd = _windowHandle,
            uID = IconId,
            uFlags = NativeMethods.NifMessage | NativeMethods.NifIcon | NativeMethods.NifTip,
            uCallbackMessage = CallbackMessage,
            hIcon = NativeMethods.LoadIcon(IntPtr.Zero, NativeMethods.IdiApplication),
            szTip = AppIdentity.Product
        };
    }

    private void ShowContextMenu()
    {
        var menu = NativeMethods.CreatePopupMenu();
        if (menu == IntPtr.Zero)
        {
            return;
        }

        try
        {
            AppendMenuItem(menu, TrayCommand.PreviewOrganize, "Preview Organize");
            AppendMenuItem(menu, TrayCommand.ApplyOrganize, "Apply Organize...");
            AppendMenuItem(menu, TrayCommand.QuickAccess, "Quick Access");
            AppendMenuItem(menu, TrayCommand.PeekBoxes, "Peek Boxes");
            AppendMenuItem(menu, TrayCommand.ToggleBoxes, "Show / Hide Boxes");
            AppendMenuItem(menu, TrayCommand.Settings, "Settings");
            NativeMethods.AppendMenu(menu, NativeMethods.MfSeparator, 0, null);
            AppendMenuItem(menu, TrayCommand.Exit, "Exit");

            NativeMethods.GetCursorPos(out var point);
            NativeMethods.SetForegroundWindow(_windowHandle);
            var command = NativeMethods.TrackPopupMenuEx(
                menu,
                NativeMethods.TpmReturNcmd | NativeMethods.TpmRightButton,
                point.X,
                point.Y,
                _windowHandle,
                IntPtr.Zero);
            InvokeMenuCommand(command);
        }
        finally
        {
            NativeMethods.DestroyMenu(menu);
        }
    }

    private static void AppendMenuItem(IntPtr menu, TrayCommand command, string text)
    {
        NativeMethods.AppendMenu(menu, NativeMethods.MfString, (uint)command, text);
    }

    private void InvokeMenuCommand(int command)
    {
        switch ((TrayCommand)command)
        {
            case TrayCommand.PreviewOrganize:
                OrganizeRequested?.Invoke(this, EventArgs.Empty);
                break;
            case TrayCommand.ApplyOrganize:
                ApplyRequested?.Invoke(this, EventArgs.Empty);
                break;
            case TrayCommand.QuickAccess:
                QuickAccessRequested?.Invoke(this, EventArgs.Empty);
                break;
            case TrayCommand.PeekBoxes:
                PeekRequested?.Invoke(this, EventArgs.Empty);
                break;
            case TrayCommand.ToggleBoxes:
                ToggleRequested?.Invoke(this, EventArgs.Empty);
                break;
            case TrayCommand.Settings:
                SettingsRequested?.Invoke(this, EventArgs.Empty);
                break;
            case TrayCommand.Exit:
                ExitRequested?.Invoke(this, EventArgs.Empty);
                break;
        }
    }

    private enum TrayCommand
    {
        None = 0,
        PreviewOrganize = 100,
        ApplyOrganize = 101,
        QuickAccess = 102,
        PeekBoxes = 103,
        ToggleBoxes = 104,
        Settings = 105,
        Exit = 106
    }
}

public sealed class ShellRecoveryService : IDisposable
{
    private readonly System.Threading.Timer _timer;
    private int _lastExplorerProcessHash;
    private bool _started;

    public ShellRecoveryService()
    {
        _timer = new System.Threading.Timer(CheckExplorer, null, Timeout.InfiniteTimeSpan, Timeout.InfiniteTimeSpan);
    }

    public event EventHandler? ExplorerRestartDetected;

    public void Start()
    {
        _lastExplorerProcessHash = CalculateExplorerHash();
        _started = true;
        _timer.Change(TimeSpan.FromSeconds(3), TimeSpan.FromSeconds(3));
    }

    public void Dispose()
    {
        _timer.Dispose();
    }

    private void CheckExplorer(object? state)
    {
        if (!_started)
        {
            return;
        }

        var current = CalculateExplorerHash();
        if (_lastExplorerProcessHash != 0 && current != 0 && current != _lastExplorerProcessHash)
        {
            _lastExplorerProcessHash = current;
            ExplorerRestartDetected?.Invoke(this, EventArgs.Empty);
            return;
        }

        if (current != 0)
        {
            _lastExplorerProcessHash = current;
        }
    }

    private static int CalculateExplorerHash()
    {
        var processes = Process.GetProcessesByName("explorer")
            .OrderBy(process => process.Id)
            .Select(process =>
            {
                try
                {
                    return HashCode.Combine(process.Id, process.StartTime.ToFileTimeUtc());
                }
                catch (InvalidOperationException)
                {
                    return process.Id;
                }
                finally
                {
                    process.Dispose();
                }
            });

        var hash = new HashCode();
        foreach (var processHash in processes)
        {
            hash.Add(processHash);
        }

        return hash.ToHashCode();
    }
}

public enum DesktopLifecycleEventKind
{
    DisplaySettingsChanged,
    PowerResume,
    SessionResume
}

public sealed record DesktopLifecycleEventArgs(DesktopLifecycleEventKind Kind, string Reason);

public sealed class DesktopLifecycleService : IDisposable
{
    private bool _started;

    public event EventHandler<DesktopLifecycleEventArgs>? LifecycleChanged;

    public void Start()
    {
        if (_started)
        {
            return;
        }

        SystemEvents.DisplaySettingsChanged += OnDisplaySettingsChanged;
        SystemEvents.PowerModeChanged += OnPowerModeChanged;
        SystemEvents.SessionSwitch += OnSessionSwitch;
        _started = true;
    }

    public void Dispose()
    {
        if (!_started)
        {
            return;
        }

        SystemEvents.DisplaySettingsChanged -= OnDisplaySettingsChanged;
        SystemEvents.PowerModeChanged -= OnPowerModeChanged;
        SystemEvents.SessionSwitch -= OnSessionSwitch;
        _started = false;
    }

    public static bool IsRelevantPowerMode(PowerModes mode) => mode == PowerModes.Resume;

    public static bool IsRelevantSessionSwitch(SessionSwitchReason reason)
    {
        return reason is
            SessionSwitchReason.SessionUnlock or
            SessionSwitchReason.ConsoleConnect or
            SessionSwitchReason.RemoteConnect or
            SessionSwitchReason.SessionLogon;
    }

    private void OnDisplaySettingsChanged(object? sender, EventArgs args)
    {
        LifecycleChanged?.Invoke(this, new DesktopLifecycleEventArgs(
            DesktopLifecycleEventKind.DisplaySettingsChanged,
            "Display settings changed."));
    }

    private void OnPowerModeChanged(object? sender, PowerModeChangedEventArgs args)
    {
        if (!IsRelevantPowerMode(args.Mode))
        {
            return;
        }

        LifecycleChanged?.Invoke(this, new DesktopLifecycleEventArgs(
            DesktopLifecycleEventKind.PowerResume,
            "System resumed from suspend."));
    }

    private void OnSessionSwitch(object? sender, SessionSwitchEventArgs args)
    {
        if (!IsRelevantSessionSwitch(args.Reason))
        {
            return;
        }

        LifecycleChanged?.Invoke(this, new DesktopLifecycleEventArgs(
            DesktopLifecycleEventKind.SessionResume,
            $"Session event: {args.Reason}."));
    }
}

public sealed class PerformanceSampler
{
    private DateTimeOffset _lastTimestamp = DateTimeOffset.UtcNow;
    private TimeSpan _lastCpu = Process.GetCurrentProcess().TotalProcessorTime;

    public PerformanceSample Sample()
    {
        using var process = Process.GetCurrentProcess();
        var now = DateTimeOffset.UtcNow;
        var cpu = process.TotalProcessorTime;
        var elapsed = now - _lastTimestamp;
        var cpuDelta = cpu - _lastCpu;
        var cpuPercent = elapsed.TotalMilliseconds <= 0
            ? 0
            : cpuDelta.TotalMilliseconds / (elapsed.TotalMilliseconds * Environment.ProcessorCount) * 100;

        _lastTimestamp = now;
        _lastCpu = cpu;

        return new PerformanceSample
        {
            TimestampUtc = now,
            CpuPercent = Math.Max(0, cpuPercent),
            WorkingSetBytes = process.WorkingSet64,
            ProcessTotalCpu = cpu
        };
    }
}

internal static partial class NativeMethods
{
    public const int WmLButtonDoubleClick = 0x0203;
    public const int WmRButtonUp = 0x0205;
    public const int WmContextMenu = 0x007B;
    public const uint NimAdd = 0x00000000;
    public const uint NimModify = 0x00000001;
    public const uint NimDelete = 0x00000002;
    public const uint NifMessage = 0x00000001;
    public const uint NifIcon = 0x00000002;
    public const uint NifTip = 0x00000004;
    public const uint NifInfo = 0x00000010;
    public const uint NiifInfo = 0x00000001;
    public const uint MfString = 0x00000000;
    public const uint MfSeparator = 0x00000800;
    public const uint TpmRightButton = 0x00000002;
    public const uint TpmReturNcmd = 0x00000100;
    public const uint MonitorInfoPrimary = 0x00000001;
    public static readonly IntPtr IdiApplication = new(32512);

    [DllImport("user32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);

    [DllImport("user32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool UnregisterHotKey(IntPtr hWnd, int id);

    public delegate bool MonitorEnumProc(IntPtr hMonitor, IntPtr hdcMonitor, IntPtr lprcMonitor, IntPtr dwData);

    [DllImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool EnumDisplayMonitors(IntPtr hdc, IntPtr lprcClip, MonitorEnumProc lpfnEnum, IntPtr dwData);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool GetMonitorInfo(IntPtr hMonitor, ref MONITORINFOEX lpmi);

    [DllImport("user32.dll")]
    public static extern uint GetDpiForSystem();

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool Shell_NotifyIcon(uint dwMessage, ref NOTIFYICONDATA lpData);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern IntPtr LoadIcon(IntPtr hInstance, IntPtr lpIconName);

    [DllImport("user32.dll")]
    public static extern IntPtr CreatePopupMenu();

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool AppendMenu(IntPtr hMenu, uint uFlags, uint uIDNewItem, string? lpNewItem);

    [DllImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool DestroyMenu(IntPtr hMenu);

    [DllImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool GetCursorPos(out POINT lpPoint);

    [DllImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern int TrackPopupMenuEx(IntPtr hMenu, uint uFlags, int x, int y, IntPtr hwnd, IntPtr lptpm);

    [DllImport("shcore.dll")]
    private static extern int GetDpiForMonitor(IntPtr hmonitor, MonitorDpiType dpiType, out uint dpiX, out uint dpiY);

    public static bool TryGetDpiForMonitor(IntPtr monitor, out uint dpiX, out uint dpiY)
    {
        dpiX = 96;
        dpiY = 96;

        try
        {
            return monitor != IntPtr.Zero &&
                GetDpiForMonitor(monitor, MonitorDpiType.Effective, out dpiX, out dpiY) == 0;
        }
        catch (DllNotFoundException)
        {
            return false;
        }
        catch (EntryPointNotFoundException)
        {
            return false;
        }
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct POINT
    {
        public int X;
        public int Y;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT
    {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct MONITORINFOEX
    {
        public int cbSize;
        public RECT rcMonitor;
        public RECT rcWork;
        public uint dwFlags;

        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
        public string szDevice;

        public static MONITORINFOEX Create()
        {
            return new MONITORINFOEX { cbSize = Marshal.SizeOf<MONITORINFOEX>(), szDevice = string.Empty };
        }
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct NOTIFYICONDATA
    {
        public uint cbSize;
        public IntPtr hWnd;
        public uint uID;
        public uint uFlags;
        public int uCallbackMessage;
        public IntPtr hIcon;

        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)]
        public string szTip;

        public uint dwState;
        public uint dwStateMask;

        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 256)]
        public string szInfo;

        public uint uTimeoutOrVersion;

        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 64)]
        public string szInfoTitle;

        public uint dwInfoFlags;
    }

    private enum MonitorDpiType
    {
        Effective = 0
    }
}
