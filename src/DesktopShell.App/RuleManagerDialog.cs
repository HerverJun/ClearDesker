using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using DesktopShell.Core;
using Border = System.Windows.Controls.Border;
using Button = System.Windows.Controls.Button;
using CheckBox = System.Windows.Controls.CheckBox;
using ComboBox = System.Windows.Controls.ComboBox;
using Dock = System.Windows.Controls.Dock;
using DockPanel = System.Windows.Controls.DockPanel;
using Grid = System.Windows.Controls.Grid;
using ListBox = System.Windows.Controls.ListBox;
using MessageBox = System.Windows.MessageBox;
using Orientation = System.Windows.Controls.Orientation;
using StackPanel = System.Windows.Controls.StackPanel;
using TextBlock = System.Windows.Controls.TextBlock;
using TextBox = System.Windows.Controls.TextBox;
using WpfHorizontalAlignment = System.Windows.HorizontalAlignment;

namespace DesktopShell.App;

public sealed class RuleManagerDialog : Window
{
    private readonly IReadOnlyList<BoxDefinition> _boxes;
    private readonly List<RuleDefinition> _rules;
    private readonly ListBox _ruleList = new();

    public RuleManagerDialog(Window owner, IReadOnlyList<BoxDefinition> boxes, IReadOnlyList<RuleDefinition> rules)
    {
        _boxes = boxes.Where(box => box.Kind == BoxKind.Standard).OrderBy(box => box.Title, StringComparer.OrdinalIgnoreCase).ToList();
        _rules = rules.OrderByDescending(rule => rule.Priority).ThenBy(rule => rule.Name, StringComparer.OrdinalIgnoreCase).ToList();

        Owner = owner;
        Title = "Rules";
        Width = 760;
        Height = 460;
        MinWidth = 620;
        MinHeight = 360;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;

        var root = new DockPanel { Margin = new Thickness(14) };
        Content = root;

        var buttons = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            HorizontalAlignment = WpfHorizontalAlignment.Right,
            Margin = new Thickness(0, 12, 0, 0)
        };
        DockPanel.SetDock(buttons, Dock.Bottom);
        root.Children.Add(buttons);

        buttons.Children.Add(CreateButton("Add", (_, _) => AddRule()));
        buttons.Children.Add(CreateButton("Edit", (_, _) => EditSelectedRule()));
        buttons.Children.Add(CreateButton("Delete", (_, _) => DeleteSelectedRule()));

        var spacer = new Border { Width = 16 };
        buttons.Children.Add(spacer);
        buttons.Children.Add(CreateButton("Save", (_, _) => DialogResult = true, isDefault: true));
        buttons.Children.Add(CreateButton("Cancel", (_, _) => DialogResult = false, isCancel: true));

        _ruleList.Margin = new Thickness(0);
        root.Children.Add(_ruleList);
        RefreshList();
    }

    public IReadOnlyList<RuleDefinition> Rules => _rules;

    private void AddRule()
    {
        if (_boxes.Count == 0)
        {
            MessageBox.Show(this, "Create a standard box before adding rules.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Information);
            return;
        }

        var dialog = new RuleEditDialog(this, _boxes, null);
        if (dialog.ShowDialog() == true)
        {
            _rules.Add(dialog.Rule);
            SortRules();
            RefreshList(dialog.Rule.Id);
        }
    }

    private void EditSelectedRule()
    {
        var selected = SelectedRule();
        if (selected is null)
        {
            return;
        }

        var dialog = new RuleEditDialog(this, _boxes, selected);
        if (dialog.ShowDialog() == true)
        {
            var index = _rules.FindIndex(rule => rule.Id == selected.Id);
            if (index >= 0)
            {
                _rules[index] = dialog.Rule;
                SortRules();
                RefreshList(dialog.Rule.Id);
            }
        }
    }

    private void DeleteSelectedRule()
    {
        var selected = SelectedRule();
        if (selected is null)
        {
            return;
        }

        if (MessageBox.Show(this, $"Delete rule '{selected.Name}'?", AppIdentity.Product, MessageBoxButton.YesNo, MessageBoxImage.Question) != MessageBoxResult.Yes)
        {
            return;
        }

        _rules.RemoveAll(rule => rule.Id == selected.Id);
        RefreshList();
    }

    private RuleDefinition? SelectedRule()
    {
        return _ruleList.SelectedItem is RuleListItem item
            ? _rules.FirstOrDefault(rule => rule.Id == item.RuleId)
            : null;
    }

    private void SortRules()
    {
        _rules.Sort((left, right) =>
        {
            var priority = right.Priority.CompareTo(left.Priority);
            return priority != 0 ? priority : string.Compare(left.Name, right.Name, StringComparison.OrdinalIgnoreCase);
        });
    }

    private void RefreshList(string? selectedRuleId = null)
    {
        _ruleList.Items.Clear();
        foreach (var rule in _rules)
        {
            var targetTitle = _boxes.FirstOrDefault(box => box.Id == rule.TargetBoxId)?.Title ?? "(missing box)";
            _ruleList.Items.Add(new RuleListItem(rule.Id, $"{rule.Name}  P{rule.Priority}  -> {targetTitle}  |  {MatcherSummary(rule.Matcher)}"));
        }

        if (!string.IsNullOrWhiteSpace(selectedRuleId))
        {
            foreach (var item in _ruleList.Items.OfType<RuleListItem>())
            {
                if (item.RuleId == selectedRuleId)
                {
                    _ruleList.SelectedItem = item;
                    break;
                }
            }
        }
    }

    private static Button CreateButton(string text, RoutedEventHandler handler, bool isDefault = false, bool isCancel = false)
    {
        var button = new Button
        {
            Content = text,
            MinWidth = 74,
            Height = 28,
            Margin = new Thickness(6, 0, 0, 0),
            IsDefault = isDefault,
            IsCancel = isCancel
        };
        button.Click += handler;
        return button;
    }

    private static string MatcherSummary(RuleMatcher matcher)
    {
        var parts = new List<string>();
        if (matcher.Extensions.Count > 0)
        {
            parts.Add("ext " + string.Join(", ", matcher.Extensions));
        }

        if (!string.IsNullOrWhiteSpace(matcher.NamePattern))
        {
            parts.Add("name " + matcher.NamePattern);
        }

        if (matcher.IsShortcut == true)
        {
            parts.Add("shortcut");
        }

        if (matcher.IsDirectory == true)
        {
            parts.Add("folder");
        }

        return parts.Count == 0 ? "all" : string.Join("; ", parts);
    }

    private sealed record RuleListItem(string RuleId, string Label)
    {
        public override string ToString() => Label;
    }
}

internal sealed class RuleEditDialog : Window
{
    private readonly IReadOnlyList<BoxDefinition> _boxes;
    private readonly RuleDefinition? _original;
    private readonly TextBox _nameBox = new();
    private readonly TextBox _priorityBox = new();
    private readonly TextBox _extensionsBox = new();
    private readonly TextBox _patternBox = new();
    private readonly CheckBox _enabledBox = new() { Content = "Enabled" };
    private readonly CheckBox _shortcutBox = new() { Content = "Shortcut" };
    private readonly CheckBox _directoryBox = new() { Content = "Folder" };
    private readonly ComboBox _targetBox = new();

    public RuleEditDialog(Window owner, IReadOnlyList<BoxDefinition> boxes, RuleDefinition? rule)
    {
        _boxes = boxes;
        _original = rule;

        Owner = owner;
        Title = rule is null ? "Add Rule" : "Edit Rule";
        Width = 460;
        Height = 380;
        MinWidth = 420;
        ResizeMode = ResizeMode.NoResize;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;

        var root = new DockPanel { Margin = new Thickness(14) };
        Content = root;

        var buttons = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            HorizontalAlignment = WpfHorizontalAlignment.Right,
            Margin = new Thickness(0, 14, 0, 0)
        };
        DockPanel.SetDock(buttons, Dock.Bottom);
        root.Children.Add(buttons);

        var ok = new Button
        {
            Content = "OK",
            IsDefault = true,
            MinWidth = 72,
            Height = 28,
            Margin = new Thickness(0, 0, 8, 0)
        };
        ok.Click += (_, _) => Save();
        buttons.Children.Add(ok);

        buttons.Children.Add(new Button
        {
            Content = "Cancel",
            IsCancel = true,
            MinWidth = 72,
            Height = 28
        });

        var grid = new Grid();
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(112) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        root.Children.Add(grid);

        AddRow(grid, 0, "Name", _nameBox);
        AddRow(grid, 1, "Priority", _priorityBox);
        AddRow(grid, 2, "Target box", _targetBox);
        AddRow(grid, 3, "Extensions", _extensionsBox);
        AddRow(grid, 4, "Name pattern", _patternBox);

        var kindPanel = new StackPanel { Orientation = Orientation.Horizontal };
        kindPanel.Children.Add(_shortcutBox);
        kindPanel.Children.Add(new Border { Width = 18 });
        kindPanel.Children.Add(_directoryBox);
        AddRow(grid, 5, "Kind", kindPanel);
        AddRow(grid, 6, "", _enabledBox);

        foreach (var box in _boxes)
        {
            _targetBox.Items.Add(new BoxChoice(box.Id, box.Title));
        }

        Fill(rule);
    }

    public RuleDefinition Rule { get; private set; } = new();

    private void Fill(RuleDefinition? rule)
    {
        _enabledBox.IsChecked = rule?.Enabled ?? true;
        _nameBox.Text = rule?.Name ?? "New rule";
        _priorityBox.Text = (rule?.Priority ?? 30).ToString(CultureInfo.InvariantCulture);
        _extensionsBox.Text = rule is null ? "" : string.Join(", ", rule.Matcher.Extensions);
        _patternBox.Text = rule?.Matcher.NamePattern ?? "";
        _shortcutBox.IsChecked = rule?.Matcher.IsShortcut == true;
        _directoryBox.IsChecked = rule?.Matcher.IsDirectory == true;

        var targetId = rule?.TargetBoxId ?? (_boxes.Count > 0 ? _boxes[0].Id : null);
        foreach (var item in _targetBox.Items.OfType<BoxChoice>())
        {
            if (item.BoxId == targetId)
            {
                _targetBox.SelectedItem = item;
                break;
            }
        }

        _targetBox.SelectedIndex = _targetBox.SelectedIndex < 0 && _targetBox.Items.Count > 0 ? 0 : _targetBox.SelectedIndex;
    }

    private void Save()
    {
        if (_targetBox.SelectedItem is not BoxChoice target)
        {
            MessageBox.Show(this, "Choose a target box.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        if (!int.TryParse(_priorityBox.Text, NumberStyles.Integer, CultureInfo.InvariantCulture, out var priority))
        {
            MessageBox.Show(this, "Priority must be a whole number.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        var extensions = ParseExtensions(_extensionsBox.Text);
        var namePattern = string.IsNullOrWhiteSpace(_patternBox.Text) ? null : _patternBox.Text.Trim();
        var isShortcut = _shortcutBox.IsChecked == true ? true : (bool?)null;
        var isDirectory = _directoryBox.IsChecked == true ? true : (bool?)null;

        if (isShortcut == true && isDirectory == true)
        {
            MessageBox.Show(this, "A rule cannot be both shortcut and folder.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        if (extensions.Count == 0 && string.IsNullOrWhiteSpace(namePattern) && isShortcut is null && isDirectory is null)
        {
            MessageBox.Show(this, "Add at least one matcher.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        Rule = new RuleDefinition
        {
            Id = _original?.Id ?? Ids.NewId("rule"),
            WorkspaceId = _original?.WorkspaceId ?? WorkspaceDefaults.DefaultWorkspaceId,
            Name = string.IsNullOrWhiteSpace(_nameBox.Text) ? "Rule" : _nameBox.Text.Trim(),
            Priority = priority,
            Enabled = _enabledBox.IsChecked == true,
            TargetBoxId = target.BoxId,
            Matcher = new RuleMatcher
            {
                Extensions = extensions,
                NamePattern = namePattern,
                IsShortcut = isShortcut,
                IsDirectory = isDirectory
            }
        };
        DialogResult = true;
    }

    private static List<string> ParseExtensions(string text)
    {
        return text
            .Split([',', ';', ' '], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(extension => extension.Length > 0 && extension[0] == '.' ? extension : "." + extension)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static void AddRow(Grid grid, int row, string label, FrameworkElement control)
    {
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        var labelBlock = new TextBlock
        {
            Text = label,
            VerticalAlignment = VerticalAlignment.Center,
            Margin = new Thickness(0, 0, 10, 10)
        };
        Grid.SetRow(labelBlock, row);
        Grid.SetColumn(labelBlock, 0);
        grid.Children.Add(labelBlock);

        control.Margin = new Thickness(0, 0, 0, 10);
        Grid.SetRow(control, row);
        Grid.SetColumn(control, 1);
        grid.Children.Add(control);
    }

    private sealed record BoxChoice(string BoxId, string Title)
    {
        public override string ToString() => Title;
    }
}
