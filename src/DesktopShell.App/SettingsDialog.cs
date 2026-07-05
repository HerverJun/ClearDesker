using System.Windows;
using System.Windows.Controls;
using DesktopShell.Core;
using DesktopShell.Windows;
using Button = System.Windows.Controls.Button;
using CheckBox = System.Windows.Controls.CheckBox;
using Dock = System.Windows.Controls.Dock;
using DockPanel = System.Windows.Controls.DockPanel;
using Grid = System.Windows.Controls.Grid;
using HorizontalAlignment = System.Windows.HorizontalAlignment;
using MessageBox = System.Windows.MessageBox;
using Orientation = System.Windows.Controls.Orientation;
using ScrollViewer = System.Windows.Controls.ScrollViewer;
using StackPanel = System.Windows.Controls.StackPanel;
using TextBlock = System.Windows.Controls.TextBlock;
using TextBox = System.Windows.Controls.TextBox;

namespace DesktopShell.App;

public sealed class SettingsDialog : Window
{
    private readonly AppSettings _initialSettings;
    private readonly CheckBox _startWithWindows = new();
    private readonly CheckBox _startMinimizedToTray = new();
    private readonly CheckBox _autoOrganizeOnCreate = new();
    private readonly CheckBox _reclassifyOnRename = new();
    private readonly CheckBox _lowPresenceMode = new();
    private readonly TextBox _organizeHotkey = new();
    private readonly TextBox _toggleHotkey = new();
    private readonly TextBox _peekHotkey = new();
    private readonly TextBox _quickAccessHotkey = new();
    private readonly TextBox _autoSnapshotMinutes = new();
    private readonly TextBox _autoSnapshotRetention = new();
    private readonly TextBox _watcherDebounceMs = new();
    private readonly TextBox _fullResyncMinutes = new();
    private readonly TextBox _updateManifestUrl = new();

    public SettingsDialog(Window owner, string dataRoot, AppSettings settings, bool startupEnabled)
    {
        Owner = owner;
        _initialSettings = settings;
        Settings = settings;
        StartWithWindows = startupEnabled;

        Title = "Settings";
        Width = 620;
        Height = 640;
        MinWidth = 520;
        MinHeight = 480;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;

        var root = new DockPanel { Margin = new Thickness(14) };
        Content = root;

        var buttons = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            HorizontalAlignment = HorizontalAlignment.Right,
            Margin = new Thickness(0, 12, 0, 0)
        };
        DockPanel.SetDock(buttons, Dock.Bottom);
        root.Children.Add(buttons);
        buttons.Children.Add(CreateButton("Save", (_, _) => Save(), isDefault: true));
        buttons.Children.Add(CreateButton("Cancel", (_, _) => DialogResult = false, isCancel: true));

        var scroll = new ScrollViewer
        {
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto
        };
        root.Children.Add(scroll);

        var panel = new StackPanel { Orientation = Orientation.Vertical };
        scroll.Content = panel;

        AddText(panel, "Data", dataRoot);
        AddCheck(panel, "Start with Windows", _startWithWindows, startupEnabled);
        AddCheck(panel, "Start minimized to tray", _startMinimizedToTray, settings.StartMinimizedToTray);
        AddCheck(panel, "Auto preview when desktop changes", _autoOrganizeOnCreate, settings.AutoOrganizeOnCreate);
        AddCheck(panel, "Reclassify on rename/resync", _reclassifyOnRename, settings.ReclassifyOnRename);
        AddCheck(panel, "Low presence transparent desktop mode", _lowPresenceMode, settings.LowPresenceMode);

        AddTextBox(panel, "Organize hotkey", _organizeHotkey, settings.OrganizeHotkey);
        AddTextBox(panel, "Show/hide hotkey", _toggleHotkey, settings.ToggleOverlayHotkey);
        AddTextBox(panel, "Peek hotkey", _peekHotkey, settings.PeekOverlayHotkey);
        AddTextBox(panel, "Quick access hotkey", _quickAccessHotkey, settings.QuickAccessHotkey);
        AddTextBox(panel, "Auto snapshot minutes", _autoSnapshotMinutes, Math.Max(1, settings.AutoSnapshotMinutes).ToString(System.Globalization.CultureInfo.InvariantCulture));
        AddTextBox(panel, "Snapshots to keep", _autoSnapshotRetention, Math.Max(3, settings.AutoSnapshotRetention).ToString(System.Globalization.CultureInfo.InvariantCulture));
        AddTextBox(panel, "Watcher debounce ms", _watcherDebounceMs, Math.Max(50, settings.WatcherDebounceMs).ToString(System.Globalization.CultureInfo.InvariantCulture));
        AddTextBox(panel, "Full resync minutes", _fullResyncMinutes, Math.Max(1, settings.FullResyncIntervalMinutes).ToString(System.Globalization.CultureInfo.InvariantCulture));
        AddTextBox(panel, "Update manifest URL", _updateManifestUrl, settings.UpdateManifestUrl);
    }

    public AppSettings Settings { get; private set; }

    public bool StartWithWindows { get; private set; }

    private void Save()
    {
        if (!TryReadInt(_autoSnapshotMinutes, "Auto snapshot minutes", 1, 1440, out var snapshotMinutes) ||
            !TryReadInt(_autoSnapshotRetention, "Snapshots to keep", 3, 1000, out var snapshotRetention) ||
            !TryReadInt(_watcherDebounceMs, "Watcher debounce ms", 50, 5000, out var watcherDebounce) ||
            !TryReadInt(_fullResyncMinutes, "Full resync minutes", 1, 1440, out var fullResync))
        {
            return;
        }

        var hotkeys = new[]
        {
            ("organize", "Organize hotkey", _organizeHotkey.Text),
            ("toggle", "Show/hide hotkey", _toggleHotkey.Text),
            ("peek", "Peek hotkey", _peekHotkey.Text),
            ("quickAccess", "Quick access hotkey", _quickAccessHotkey.Text)
        };
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var (name, label, text) in hotkeys)
        {
            HotkeyDefinition hotkey;
            try
            {
                hotkey = HotkeyParser.Parse(name, text);
            }
            catch (FormatException ex)
            {
                MessageBox.Show(this, ex.Message, label, MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            if (!seen.Add($"{hotkey.Modifiers}:{hotkey.VirtualKey}"))
            {
                MessageBox.Show(this, "Hotkeys must be unique.", label, MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }
        }

        StartWithWindows = _startWithWindows.IsChecked == true;
        Settings = _initialSettings with
        {
            StartWithWindows = StartWithWindows,
            StartMinimizedToTray = _startMinimizedToTray.IsChecked == true,
            AutoOrganizeOnCreate = _autoOrganizeOnCreate.IsChecked == true,
            ReclassifyOnRename = _reclassifyOnRename.IsChecked == true,
            OrganizeHotkey = _organizeHotkey.Text.Trim(),
            ToggleOverlayHotkey = _toggleHotkey.Text.Trim(),
            PeekOverlayHotkey = _peekHotkey.Text.Trim(),
            QuickAccessHotkey = _quickAccessHotkey.Text.Trim(),
            AutoSnapshotMinutes = snapshotMinutes,
            AutoSnapshotRetention = snapshotRetention,
            WatcherDebounceMs = watcherDebounce,
            FullResyncIntervalMinutes = fullResync,
            LowPresenceMode = _lowPresenceMode.IsChecked == true,
            UpdateManifestUrl = _updateManifestUrl.Text.Trim()
        };
        DialogResult = true;
    }

    private static void AddText(StackPanel panel, string label, string value)
    {
        panel.Children.Add(new TextBlock
        {
            Text = label,
            Margin = new Thickness(0, 0, 0, 4),
            FontWeight = FontWeights.SemiBold
        });
        panel.Children.Add(new TextBlock
        {
            Text = value,
            TextWrapping = TextWrapping.Wrap,
            Margin = new Thickness(0, 0, 0, 12)
        });
    }

    private static void AddCheck(StackPanel panel, string label, CheckBox checkBox, bool isChecked)
    {
        checkBox.Content = label;
        checkBox.IsChecked = isChecked;
        checkBox.Margin = new Thickness(0, 0, 0, 10);
        panel.Children.Add(checkBox);
    }

    private static void AddTextBox(StackPanel panel, string label, TextBox textBox, string value)
    {
        var row = new Grid { Margin = new Thickness(0, 0, 0, 10) };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(180) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });

        var labelBlock = new TextBlock
        {
            Text = label,
            VerticalAlignment = VerticalAlignment.Center
        };
        Grid.SetColumn(labelBlock, 0);
        row.Children.Add(labelBlock);

        textBox.Text = value;
        textBox.MinHeight = 28;
        Grid.SetColumn(textBox, 1);
        row.Children.Add(textBox);
        panel.Children.Add(row);
    }

    private bool TryReadInt(TextBox textBox, string label, int min, int max, out int value)
    {
        if (!int.TryParse(textBox.Text, System.Globalization.NumberStyles.Integer, System.Globalization.CultureInfo.InvariantCulture, out value) ||
            value < min ||
            value > max)
        {
            MessageBox.Show(this, $"{label} must be between {min} and {max}.", label, MessageBoxButton.OK, MessageBoxImage.Warning);
            return false;
        }

        return true;
    }

    private static Button CreateButton(string text, RoutedEventHandler handler, bool isDefault = false, bool isCancel = false)
    {
        var button = new Button
        {
            Content = text,
            MinWidth = 78,
            Height = 30,
            Margin = new Thickness(6, 0, 0, 0),
            IsDefault = isDefault,
            IsCancel = isCancel
        };
        button.Click += handler;
        return button;
    }
}
