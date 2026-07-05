using System.Windows;
using System.Windows.Controls;
using Button = System.Windows.Controls.Button;
using HorizontalAlignment = System.Windows.HorizontalAlignment;
using Orientation = System.Windows.Controls.Orientation;
using TextBox = System.Windows.Controls.TextBox;

namespace DesktopShell.App;

public sealed class PromptDialog : Window
{
    private readonly TextBox _textBox;

    private PromptDialog(string title, string label, string defaultValue, bool multiline)
    {
        Title = title;
        Width = multiline ? 460 : 380;
        Height = multiline ? 300 : 160;
        MinWidth = 320;
        ResizeMode = ResizeMode.NoResize;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;

        var root = new DockPanel { Margin = new Thickness(14) };
        Content = root;

        var labelBlock = new TextBlock
        {
            Text = label,
            Margin = new Thickness(0, 0, 0, 8)
        };
        DockPanel.SetDock(labelBlock, Dock.Top);
        root.Children.Add(labelBlock);

        var buttons = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            HorizontalAlignment = HorizontalAlignment.Right,
            Margin = new Thickness(0, 12, 0, 0)
        };
        DockPanel.SetDock(buttons, Dock.Bottom);
        root.Children.Add(buttons);

        var ok = new Button
        {
            Content = "OK",
            IsDefault = true,
            MinWidth = 72,
            Margin = new Thickness(0, 0, 8, 0)
        };
        ok.Click += (_, _) => DialogResult = true;
        buttons.Children.Add(ok);

        var cancel = new Button
        {
            Content = "Cancel",
            IsCancel = true,
            MinWidth = 72
        };
        buttons.Children.Add(cancel);

        _textBox = new TextBox
        {
            Text = defaultValue,
            AcceptsReturn = multiline,
            TextWrapping = multiline ? TextWrapping.Wrap : TextWrapping.NoWrap,
            VerticalScrollBarVisibility = multiline ? ScrollBarVisibility.Auto : ScrollBarVisibility.Disabled,
            MinHeight = multiline ? 140 : 0
        };
        root.Children.Add(_textBox);
    }

    public string Value => _textBox.Text;

    public static string? Ask(Window owner, string title, string label, string defaultValue)
    {
        var dialog = new PromptDialog(title, label, defaultValue, multiline: false)
        {
            Owner = owner
        };
        var result = dialog.ShowDialog();
        return result == true ? dialog.Value : null;
    }

    public static string? AskMultiline(Window owner, string title, string label, string defaultValue)
    {
        var dialog = new PromptDialog(title, label, defaultValue, multiline: true)
        {
            Owner = owner
        };
        var result = dialog.ShowDialog();
        return result == true ? dialog.Value : null;
    }
}
