using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using DesktopShell.Core;
using Button = System.Windows.Controls.Button;
using Dock = System.Windows.Controls.Dock;
using DockPanel = System.Windows.Controls.DockPanel;
using Grid = System.Windows.Controls.Grid;
using HorizontalAlignment = System.Windows.HorizontalAlignment;
using ListBox = System.Windows.Controls.ListBox;
using Orientation = System.Windows.Controls.Orientation;
using StackPanel = System.Windows.Controls.StackPanel;
using TextBlock = System.Windows.Controls.TextBlock;
using TextBox = System.Windows.Controls.TextBox;

namespace DesktopShell.App;

public enum QuickAccessAction
{
    Open,
    RevealInExplorer,
    CopyPath
}

public sealed class QuickAccessDialog : Window
{
    private readonly IReadOnlyList<QuickAccessEntry> _entries;
    private readonly TextBox _searchBox = new();
    private readonly ListBox _resultList = new();
    private readonly TextBlock _status = new();

    public QuickAccessDialog(Window owner, IReadOnlyList<QuickAccessEntry> entries)
    {
        Owner = owner;
        _entries = entries;

        Title = "Quick Access";
        Width = 720;
        Height = 520;
        MinWidth = 520;
        MinHeight = 360;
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

        buttons.Children.Add(CreateButton("Open", (_, _) => Commit(QuickAccessAction.Open), isDefault: true));
        buttons.Children.Add(CreateButton("Location", (_, _) => Commit(QuickAccessAction.RevealInExplorer)));
        buttons.Children.Add(CreateButton("Copy Path", (_, _) => Commit(QuickAccessAction.CopyPath)));
        buttons.Children.Add(CreateButton("Close", (_, _) => DialogResult = false, isCancel: true));

        _status.Margin = new Thickness(0, 0, 0, 8);
        DockPanel.SetDock(_status, Dock.Bottom);
        root.Children.Add(_status);

        _searchBox.Margin = new Thickness(0, 0, 0, 10);
        _searchBox.MinHeight = 30;
        _searchBox.FontSize = 15;
        _searchBox.TextChanged += (_, _) => RefreshResults();
        _searchBox.KeyDown += (_, args) =>
        {
            if (args.Key == Key.Down && _resultList.Items.Count > 0)
            {
                _resultList.Focus();
                _resultList.SelectedIndex = Math.Max(0, _resultList.SelectedIndex);
                args.Handled = true;
            }
        };
        DockPanel.SetDock(_searchBox, Dock.Top);
        root.Children.Add(_searchBox);

        _resultList.MouseDoubleClick += (_, _) => Commit(QuickAccessAction.Open);
        _resultList.KeyDown += (_, args) =>
        {
            if (args.Key == Key.Enter)
            {
                Commit(QuickAccessAction.Open);
                args.Handled = true;
            }
            else if (args.Key == Key.C &&
                Keyboard.Modifiers.HasFlag(ModifierKeys.Control) &&
                Keyboard.Modifiers.HasFlag(ModifierKeys.Shift))
            {
                Commit(QuickAccessAction.CopyPath);
                args.Handled = true;
            }
        };
        root.Children.Add(_resultList);

        Loaded += (_, _) =>
        {
            RefreshResults();
            _searchBox.Focus();
        };
    }

    public QuickAccessEntry? SelectedEntry { get; private set; }

    public QuickAccessAction SelectedAction { get; private set; } = QuickAccessAction.Open;

    private void RefreshResults()
    {
        var matches = QuickAccessIndex.Search(_entries, _searchBox.Text);
        _resultList.Items.Clear();
        foreach (var entry in matches)
        {
            _resultList.Items.Add(new QuickAccessListItem(entry));
        }

        if (_resultList.Items.Count > 0)
        {
            _resultList.SelectedIndex = 0;
        }

        _status.Text = $"{matches.Count} result(s)";
    }

    private void Commit(QuickAccessAction action)
    {
        if (_resultList.SelectedItem is not QuickAccessListItem item)
        {
            return;
        }

        SelectedEntry = item.Entry;
        SelectedAction = action;
        DialogResult = true;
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

    private sealed class QuickAccessListItem
    {
        public QuickAccessListItem(QuickAccessEntry entry)
        {
            Entry = entry;
        }

        public QuickAccessEntry Entry { get; }

        public override string ToString()
        {
            return $"{Entry.DisplayName}  |  {Entry.SourceName}  |  {Entry.Detail}";
        }
    }
}
