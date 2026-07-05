using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using DesktopShell.Core;

namespace DesktopShell.UI;

public enum BoxCommandKind
{
    Rename,
    Delete,
    ToggleCollapse,
    RefreshPortal,
    NavigatePortalUp,
    NavigatePortalRoot,
    AddNote,
    CycleOpacity,
    CycleTheme,
    ChangeBackgroundImage,
    CycleSortMode,
    CycleViewMode,
    ToggleLock,
    OpenBackingFolder,
    LoadMoreItems
}

public enum BoxItemCommandKind
{
    Open,
    RevealInExplorer,
    CopyPath,
    Rename,
    ToggleComplete,
    EditNote,
    DeleteNote
}

public sealed record BoxChangedEventArgs(BoxDefinition Box);

public sealed record BoxCommandEventArgs(BoxDefinition Box, BoxCommandKind Command);

public sealed record BoxStatusView(string Message, BoxCommandKind? Command = null, string ActionText = "More", bool IsWarning = false);

public sealed record BoxItemView(
    string DisplayName,
    string Path,
    ItemKind Kind,
    string Detail,
    DateTimeOffset ModifiedUtc,
    string? Id = null,
    bool IsChecked = false,
    string SearchText = "",
    string? SourceBoxId = null,
    ImageSource? IconSource = null,
    bool CanRename = false);

public sealed record BoxItemActivatedEventArgs(BoxItemView Item);

public sealed record BoxItemCommandEventArgs(BoxItemView Item, BoxItemCommandKind Command);

public sealed record BoxFilesDroppedEventArgs(BoxDefinition Box, IReadOnlyList<string> Paths);

public sealed class BoxSurface : Canvas
{
    private readonly Dictionary<string, BoxDefinition> _boxes = new(StringComparer.Ordinal);
    private const string SecondaryTextTag = "Secondary";

    public BoxSurface()
    {
        Background = null;
        Focusable = true;
    }

    public event EventHandler<BoxChangedEventArgs>? BoxChanged;
    public event EventHandler<BoxCommandEventArgs>? CommandRequested;
    public event EventHandler<BoxItemActivatedEventArgs>? ItemActivated;
    public event EventHandler<BoxItemCommandEventArgs>? ItemCommandRequested;
    public event EventHandler<BoxFilesDroppedEventArgs>? FilesDropped;

    public double CoordinateOffsetX { get; set; }

    public double CoordinateOffsetY { get; set; }

    public void ClearBoxes()
    {
        Children.Clear();
        _boxes.Clear();
    }

    public void RenderBoxes(
        IReadOnlyList<BoxDefinition> boxes,
        Func<BoxDefinition, IEnumerable<BoxItemView>> itemProvider,
        Func<BoxDefinition, BoxStatusView?>? statusProvider = null,
        bool lowPresenceMode = false)
    {
        ArgumentNullException.ThrowIfNull(boxes);
        ArgumentNullException.ThrowIfNull(itemProvider);

        ClearBoxes();

        foreach (var box in boxes.OrderBy(box => box.ZIndex))
        {
            _boxes[box.Id] = box;
            Children.Add(CreateBoxElement(box, itemProvider, statusProvider, lowPresenceMode));
        }
    }

    private FrameworkElement CreateBoxElement(
        BoxDefinition sourceBox,
        Func<BoxDefinition, IEnumerable<BoxItemView>> itemProvider,
        Func<BoxDefinition, BoxStatusView?>? statusProvider,
        bool lowPresenceMode)
    {
        var current = sourceBox;
        var visual = BoxVisualProfile.From(current.Style, lowPresenceMode);
        var border = new Border
        {
            Width = current.Bounds.Width,
            Height = current.State == BoxState.Collapsed ? 36 : current.Bounds.Height,
            MinWidth = LayoutEngine.MinimumBoxWidth,
            MinHeight = current.State == BoxState.Collapsed ? 36 : LayoutEngine.MinimumBoxHeight,
            Background = CreateBoxBackground(current, visual),
            BorderBrush = visual.IsLowPresence ? Brushes.Transparent : BrushFrom(current.Style.AccentColor, Brushes.SeaGreen, Math.Clamp(visual.HeaderOpacity, 0.55, 0.92)),
            BorderThickness = visual.IsBorderless ? new Thickness(0) : new Thickness(1.2),
            CornerRadius = new CornerRadius(visual.IsLowPresence ? 0 : 6),
            SnapsToDevicePixels = true,
            Effect = visual.ShadowOpacity <= 0
                ? null
                : new System.Windows.Media.Effects.DropShadowEffect
            {
                BlurRadius = 18,
                ShadowDepth = 2,
                Opacity = visual.ShadowOpacity
            },
            AllowDrop = current.Kind == BoxKind.Standard
        };
        border.DragOver += (_, args) =>
        {
            if (current.Kind == BoxKind.Standard && args.Data.GetDataPresent(DataFormats.FileDrop))
            {
                args.Effects = DragDropEffects.Move;
                args.Handled = true;
            }
        };
        border.Drop += (_, args) =>
        {
            if (current.Kind == BoxKind.Standard &&
                args.Data.GetDataPresent(DataFormats.FileDrop) &&
                args.Data.GetData(DataFormats.FileDrop) is string[] paths &&
                paths.Length > 0)
            {
                FilesDropped?.Invoke(this, new BoxFilesDroppedEventArgs(current, paths));
                args.Handled = true;
            }
        };

        SetLeft(border, current.Bounds.X - CoordinateOffsetX);
        SetTop(border, current.Bounds.Y - CoordinateOffsetY);
        SetZIndex(border, current.ZIndex);

        var root = new Grid();
        root.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        root.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        root.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        border.Child = root;

        var header = CreateHeader(current, () => current, updated => current = updated, border, lowPresenceMode);
        Grid.SetRow(header, 0);
        root.Children.Add(header);

        if (current.State == BoxState.Expanded)
        {
            var content = CreateContent(current, itemProvider, statusProvider, lowPresenceMode);
            Grid.SetRow(content, 1);
            root.Children.Add(content);

            if (!current.IsLocked)
            {
                var resizeThumb = new Thumb
                {
                    Width = 18,
                    Height = 18,
                    HorizontalAlignment = HorizontalAlignment.Right,
                    VerticalAlignment = VerticalAlignment.Bottom,
                    Cursor = Cursors.SizeNWSE,
                    Background = BrushFrom(current.Style.AccentColor, Brushes.SeaGreen, visual.IsLowPresence ? 0.16 : 0.8),
                    Margin = new Thickness(0, 0, visual.IsLowPresence ? 0 : 2, visual.IsLowPresence ? 0 : 2)
                };
                var resizing = false;
                ApplyResizeGripPresence(resizeThumb, visual, pointerInside: false);
                border.MouseEnter += (_, _) => ApplyResizeGripPresence(resizeThumb, visual, pointerInside: true);
                border.MouseLeave += (_, _) =>
                {
                    if (!resizing)
                    {
                        ApplyResizeGripPresence(resizeThumb, visual, pointerInside: false);
                    }
                };
                resizeThumb.DragStarted += (_, _) =>
                {
                    resizing = true;
                    ApplyResizeGripPresence(resizeThumb, visual, pointerInside: true);
                };
                resizeThumb.DragDelta += (_, args) =>
                {
                    var width = Math.Max(LayoutEngine.MinimumBoxWidth, current.Bounds.Width + args.HorizontalChange);
                    var height = Math.Max(LayoutEngine.MinimumBoxHeight, current.Bounds.Height + args.VerticalChange);
                    current = current with { Bounds = current.Bounds with { Width = width, Height = height } };
                    border.Width = width;
                    border.Height = height;
                    PublishChanged(current);
                };
                resizeThumb.DragCompleted += (_, _) =>
                {
                    resizing = false;
                    ApplyResizeGripPresence(resizeThumb, visual, pointerInside: border.IsMouseOver);
                };
                Grid.SetRow(resizeThumb, 2);
                root.Children.Add(resizeThumb);
            }
        }

        return border;
    }

    private FrameworkElement CreateContent(
        BoxDefinition box,
        Func<BoxDefinition, IEnumerable<BoxItemView>> itemProvider,
        Func<BoxDefinition, BoxStatusView?>? statusProvider,
        bool lowPresenceMode)
    {
        var panel = new DockPanel
        {
            LastChildFill = true,
            Margin = lowPresenceMode ? new Thickness(4, 3, 4, 2) : new Thickness(8, 8, 8, 4)
        };

        var status = statusProvider?.Invoke(box);
        if (status is not null && !string.IsNullOrWhiteSpace(status.Message))
        {
            var statusRow = new DockPanel
            {
                LastChildFill = true,
                Margin = new Thickness(0, 0, 0, 6)
            };

            if (status.Command is { } command)
            {
                var action = CreateInlineStatusAction(box, status.ActionText, command, lowPresenceMode);
                DockPanel.SetDock(action, Dock.Right);
                statusRow.Children.Add(action);
            }

            statusRow.Children.Add(new TextBlock
            {
                Text = status.Message,
                Foreground = !status.IsWarning
                    ? new SolidColorBrush(Color.FromRgb(92, 103, 115))
                    : lowPresenceMode
                    ? new SolidColorBrush(Color.FromRgb(82, 92, 101)) { Opacity = 0.74 }
                    : new SolidColorBrush(Color.FromRgb(141, 44, 44)),
                FontSize = 12,
                TextWrapping = TextWrapping.Wrap,
                VerticalAlignment = VerticalAlignment.Center,
                Margin = new Thickness(0, 0, 8, 0)
            });

            DockPanel.SetDock(statusRow, Dock.Top);
            panel.Children.Add(statusRow);
        }

        var items = itemProvider(box).ToList();
        if (items.Count == 0)
        {
            panel.Children.Add(new TextBlock
            {
                Text = "Empty",
                Foreground = new SolidColorBrush(Color.FromRgb(92, 103, 115)),
                FontSize = 12,
                Margin = new Thickness(6, 4, 0, 0)
            });
            return panel;
        }

        if (box.ViewMode == BoxViewMode.CompactList)
        {
            var list = new StackPanel
            {
                Orientation = Orientation.Vertical
            };

            if (box.SortMode == SortMode.ModifiedTime)
            {
                foreach (var group in ItemTimeGrouping.GroupByModifiedTime(items, item => item.ModifiedUtc, DateTimeOffset.Now))
                {
                    list.Children.Add(CreateTimeGroupHeader(group.Label, group.Items.Count, box, lowPresenceMode));
                    foreach (var item in group.Items)
                    {
                        list.Children.Add(CreateListItem(item, box, lowPresenceMode));
                    }
                }
            }
            else
            {
                foreach (var item in items)
                {
                    list.Children.Add(CreateListItem(item, box, lowPresenceMode));
                }
            }

            panel.Children.Add(new ScrollViewer
            {
                Content = list,
                VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
                HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
                BorderThickness = new Thickness(0),
                Background = Brushes.Transparent,
                Padding = new Thickness(0)
            });
            return panel;
        }

        var smallIcons = box.ViewMode == BoxViewMode.SmallIconGrid;
        var wrap = new WrapPanel
        {
            Orientation = Orientation.Horizontal,
            ItemWidth = smallIcons ? 62 : 86,
            ItemHeight = smallIcons ? 62 : 82
        };

        foreach (var item in items)
        {
            wrap.Children.Add(CreateItemTile(item, box, smallIcons, lowPresenceMode));
        }

        var scroll = new ScrollViewer
        {
            Content = wrap,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            BorderThickness = new Thickness(0),
            Background = Brushes.Transparent,
            Padding = new Thickness(0)
        };
        panel.Children.Add(scroll);
        return panel;
    }

    private FrameworkElement CreateTimeGroupHeader(string label, int count, BoxDefinition box, bool lowPresenceMode)
    {
        return new TextBlock
        {
            Text = $"{label}  {count}",
            Foreground = BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, lowPresenceMode ? 0.72 : 0.94),
            FontSize = 10,
            FontWeight = FontWeights.SemiBold,
            Margin = new Thickness(4, 5, 0, 4),
            TextTrimming = TextTrimming.CharacterEllipsis
        };
    }

    private FrameworkElement CreateListItem(BoxItemView item, BoxDefinition box, bool lowPresenceMode)
    {
        var visual = BoxVisualProfile.From(box.Style, lowPresenceMode);
        var row = new Border
        {
            Height = lowPresenceMode ? 26 : 30,
            Margin = new Thickness(0, 0, 0, lowPresenceMode ? 1 : 3),
            Padding = new Thickness(lowPresenceMode ? 4 : 6, 0, lowPresenceMode ? 4 : 6, 0),
            Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, Math.Clamp(box.Style.Opacity + 0.16, 0.38, 0.74)),
            BorderBrush = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, visual.BorderOpacity),
            BorderThickness = visual.IsBorderless ? new Thickness(0) : new Thickness(1),
            CornerRadius = new CornerRadius(lowPresenceMode ? 0 : 4),
            Cursor = Cursors.Hand,
            Focusable = true,
            ToolTip = string.IsNullOrWhiteSpace(item.Path) ? item.DisplayName : item.Path,
            ContextMenu = CreateItemContextMenu(item)
        };
        row.MouseEnter += (_, _) => row.Background = BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, lowPresenceMode ? 0.18 : Math.Clamp(box.Style.Opacity + 0.3, 0.5, 0.84));
        row.MouseLeave += (_, _) => row.Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, Math.Clamp(box.Style.Opacity + 0.16, 0.38, 0.74));
        row.AddHandler(MouseLeftButtonDownEvent, new MouseButtonEventHandler((_, args) =>
        {
            row.Focus();
            if (args.ChangedButton == MouseButton.Left && args.ClickCount >= 2)
            {
                ItemActivated?.Invoke(this, new BoxItemActivatedEventArgs(item));
                args.Handled = true;
            }
        }), handledEventsToo: true);
        AttachCopyPathShortcut(row, item);

        var grid = new Grid();
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.Child = grid;

        var labelIdleOpacity = TextIdleOpacity(visual, item);
        var labelHoverOpacity = TextHoverOpacity(visual);
        var secondaryIdleOpacity = SecondaryIdleOpacity(visual, item);
        var secondaryHoverOpacity = SecondaryHoverOpacity(visual);
        row.MouseEnter += (_, _) => ApplyItemTextPresence(grid, labelHoverOpacity, secondaryHoverOpacity);
        row.MouseLeave += (_, _) => ApplyItemTextPresence(grid, labelIdleOpacity, secondaryIdleOpacity);

        if (item.Kind == ItemKind.Note)
        {
            var checkBox = CreateNoteCheckBox(item);
            checkBox.Width = 38;
            Grid.SetColumn(checkBox, 0);
            grid.Children.Add(checkBox);
        }
        else
        {
            var icon = CreateItemIcon(item, imageSize: 20, slotWidth: 38, margin: new Thickness(0));
            var badge = icon ?? new TextBlock
            {
                Text = LabelFor(item),
                Foreground = BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, lowPresenceMode ? 0.74 : 0.95),
                FontWeight = FontWeights.SemiBold,
                FontSize = 10,
                Width = 38,
                VerticalAlignment = VerticalAlignment.Center
            };
            Grid.SetColumn(badge, 0);
            grid.Children.Add(badge);
        }

        var name = new TextBlock
        {
            Text = item.DisplayName,
            Foreground = item.IsChecked ? new SolidColorBrush(Color.FromRgb(104, 114, 124)) : new SolidColorBrush(Color.FromRgb(27, 35, 43)),
            FontSize = lowPresenceMode ? 11 : 12,
            TextTrimming = TextTrimming.CharacterEllipsis,
            VerticalAlignment = VerticalAlignment.Center,
            Opacity = labelIdleOpacity,
            Tag = "Label",
            TextDecorations = item.IsChecked ? TextDecorations.Strikethrough : null
        };
        Grid.SetColumn(name, 1);
        grid.Children.Add(name);

        var detail = new TextBlock
        {
            Text = item.Detail,
            Foreground = new SolidColorBrush(Color.FromRgb(103, 113, 123)),
            FontSize = lowPresenceMode ? 9 : 10,
            Margin = new Thickness(8, 0, 0, 0),
            VerticalAlignment = VerticalAlignment.Center,
            Opacity = secondaryIdleOpacity,
            Tag = SecondaryTextTag
        };
        Grid.SetColumn(detail, 2);
        grid.Children.Add(detail);

        return row;
    }

    private FrameworkElement CreateItemTile(BoxItemView item, BoxDefinition box, bool smallIcons, bool lowPresenceMode)
    {
        var visual = BoxVisualProfile.From(box.Style, lowPresenceMode);
        var tile = new Border
        {
            Width = smallIcons ? 56 : 78,
            Height = smallIcons ? 58 : 76,
            Margin = new Thickness(smallIcons ? 2 : 3),
            Padding = new Thickness(smallIcons ? 3 : 4),
            Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, visual.TileOpacity),
            BorderBrush = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, visual.BorderOpacity),
            BorderThickness = visual.IsBorderless ? new Thickness(0) : new Thickness(1),
            CornerRadius = new CornerRadius(lowPresenceMode ? 0 : 5),
            Cursor = Cursors.Hand,
            Focusable = true,
            ToolTip = string.IsNullOrWhiteSpace(item.Path) ? item.DisplayName : item.Path,
            ContextMenu = CreateItemContextMenu(item)
        };

        tile.MouseEnter += (_, _) =>
        {
            tile.Background = BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, lowPresenceMode ? 0.18 : Math.Clamp(box.Style.Opacity + 0.32, 0.55, 0.88));
            tile.BorderBrush = BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, lowPresenceMode ? 0.16 : Math.Clamp(box.Style.Opacity + 0.22, 0.5, 0.82));
        };
        tile.MouseLeave += (_, _) =>
        {
            tile.Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, visual.TileOpacity);
            tile.BorderBrush = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, visual.BorderOpacity);
        };
        tile.AddHandler(MouseLeftButtonDownEvent, new MouseButtonEventHandler((_, args) =>
        {
            tile.Focus();
            if (args.ChangedButton == MouseButton.Left && args.ClickCount >= 2)
            {
                ItemActivated?.Invoke(this, new BoxItemActivatedEventArgs(item));
                args.Handled = true;
            }
        }), handledEventsToo: true);
        AttachCopyPathShortcut(tile, item);

        var stack = new StackPanel
        {
            Orientation = Orientation.Vertical,
            HorizontalAlignment = HorizontalAlignment.Center
        };
        tile.Child = stack;

        if (item.Kind == ItemKind.Note)
        {
            var checkBox = CreateNoteCheckBox(item);
            checkBox.HorizontalAlignment = HorizontalAlignment.Center;
            checkBox.Margin = new Thickness(0, 1, 0, smallIcons ? 3 : 6);
            stack.Children.Add(checkBox);
        }
        else
        {
            var icon = CreateItemIcon(
                item,
                imageSize: smallIcons ? 28 : 32,
                slotWidth: smallIcons ? 34 : 38,
                margin: new Thickness(0, 0, 0, smallIcons ? 3 : 5));
            var badge = icon ?? new Border
            {
                Width = smallIcons ? 28 : 34,
                Height = smallIcons ? 24 : 30,
                Margin = new Thickness(0, 0, 0, smallIcons ? 3 : 5),
                Background = BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, lowPresenceMode ? 0.34 : 0.88),
                CornerRadius = new CornerRadius(lowPresenceMode ? 3 : 5),
                Child = new TextBlock
                {
                    Text = LabelFor(item),
                    Foreground = Brushes.White,
                    FontWeight = FontWeights.SemiBold,
                    FontSize = smallIcons ? 8 : 10,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    VerticalAlignment = VerticalAlignment.Center,
                    TextAlignment = TextAlignment.Center
                }
            };
            stack.Children.Add(badge);
        }

        var labelIdleOpacity = TextIdleOpacity(visual, item);
        var labelHoverOpacity = TextHoverOpacity(visual);
        var secondaryIdleOpacity = SecondaryIdleOpacity(visual, item);
        var secondaryHoverOpacity = SecondaryHoverOpacity(visual);

        var name = new TextBlock
        {
            Text = item.DisplayName,
            Foreground = item.IsChecked ? new SolidColorBrush(Color.FromRgb(104, 114, 124)) : new SolidColorBrush(Color.FromRgb(27, 35, 43)),
            FontSize = lowPresenceMode ? smallIcons ? 8.5 : 10.5 : smallIcons ? 9 : 11,
            LineHeight = smallIcons ? 10 : 13,
            TextAlignment = TextAlignment.Center,
            TextWrapping = TextWrapping.Wrap,
            TextTrimming = TextTrimming.CharacterEllipsis,
            MaxHeight = smallIcons ? 22 : 30,
            Opacity = labelIdleOpacity,
            Tag = "Label",
            TextDecorations = item.IsChecked ? TextDecorations.Strikethrough : null
        };
        stack.Children.Add(name);

        if (!smallIcons && !string.IsNullOrWhiteSpace(item.Detail))
        {
            var detail = new TextBlock
            {
                Text = item.Detail,
                Foreground = new SolidColorBrush(Color.FromRgb(103, 113, 123)),
                FontSize = 9,
                TextAlignment = TextAlignment.Center,
                TextTrimming = TextTrimming.CharacterEllipsis,
                Opacity = secondaryIdleOpacity,
                Tag = SecondaryTextTag
            };
            stack.Children.Add(detail);
        }

        tile.MouseEnter += (_, _) => ApplyItemTextPresence(stack, labelHoverOpacity, secondaryHoverOpacity);
        tile.MouseLeave += (_, _) => ApplyItemTextPresence(stack, labelIdleOpacity, secondaryIdleOpacity);
        return tile;
    }

    private static FrameworkElement? CreateItemIcon(BoxItemView item, double imageSize, double slotWidth, Thickness margin)
    {
        if (item.IconSource is null)
        {
            return null;
        }

        var holder = new Grid
        {
            Width = slotWidth,
            Height = imageSize,
            Margin = margin,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center
        };
        var image = new Image
        {
            Source = item.IconSource,
            Width = imageSize,
            Height = imageSize,
            Stretch = Stretch.Uniform,
            SnapsToDevicePixels = true,
            UseLayoutRounding = true,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center
        };
        RenderOptions.SetBitmapScalingMode(image, BitmapScalingMode.HighQuality);
        holder.Children.Add(image);
        return holder;
    }

    private ContextMenu CreateItemContextMenu(BoxItemView item)
    {
        var menu = new ContextMenu();
        if (item.Kind == ItemKind.Note)
        {
            menu.Items.Add(CreateItemMenuItem(item.IsChecked ? "Mark open" : "Mark done", item, BoxItemCommandKind.ToggleComplete));
            menu.Items.Add(CreateItemMenuItem("Edit note", item, BoxItemCommandKind.EditNote));
            menu.Items.Add(CreateItemMenuItem("Delete note", item, BoxItemCommandKind.DeleteNote));
            return menu;
        }

        menu.Items.Add(CreateItemMenuItem("Open", item, BoxItemCommandKind.Open));
        menu.Items.Add(CreateItemMenuItem("Open location", item, BoxItemCommandKind.RevealInExplorer));
        menu.Items.Add(CreateItemMenuItem("Copy path", item, BoxItemCommandKind.CopyPath));
        if (item.CanRename)
        {
            menu.Items.Add(CreateItemMenuItem("Rename", item, BoxItemCommandKind.Rename));
        }

        return menu;
    }

    private void AttachCopyPathShortcut(FrameworkElement element, BoxItemView item)
    {
        if (item.Kind == ItemKind.Note)
        {
            return;
        }

        element.PreviewKeyDown += (_, args) =>
        {
            if (args.Key == Key.C &&
                Keyboard.Modifiers.HasFlag(ModifierKeys.Control) &&
                Keyboard.Modifiers.HasFlag(ModifierKeys.Shift))
            {
                ItemCommandRequested?.Invoke(this, new BoxItemCommandEventArgs(item, BoxItemCommandKind.CopyPath));
                args.Handled = true;
            }
        };
    }

    private MenuItem CreateItemMenuItem(string text, BoxItemView item, BoxItemCommandKind command)
    {
        var menuItem = new MenuItem { Header = text };
        menuItem.Click += (_, args) =>
        {
            ItemCommandRequested?.Invoke(this, new BoxItemCommandEventArgs(item, command));
            args.Handled = true;
        };
        return menuItem;
    }

    private FrameworkElement CreateHeader(
        BoxDefinition sourceBox,
        Func<BoxDefinition> getCurrent,
        Action<BoxDefinition> setCurrent,
        FrameworkElement container,
        bool lowPresenceMode)
    {
        var header = new Border
        {
            Height = lowPresenceMode ? 30 : 34,
            Cursor = sourceBox.IsLocked ? Cursors.Arrow : Cursors.SizeAll,
            Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(sourceBox.Style.HeaderColor, Brushes.DarkSlateGray, Math.Clamp(sourceBox.Style.Opacity + 0.18, 0.46, 0.9)),
            CornerRadius = new CornerRadius(lowPresenceMode ? 0 : 6, lowPresenceMode ? 0 : 6, 0, 0)
        };

        var grid = new Grid();
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        header.Child = grid;

        var title = new TextBlock
        {
            Text = sourceBox.Title,
            Foreground = lowPresenceMode ? BrushFrom(sourceBox.Style.AccentColor, Brushes.SeaGreen, 0.78) : Brushes.White,
            FontWeight = FontWeights.SemiBold,
            VerticalAlignment = VerticalAlignment.Center,
            Margin = new Thickness(lowPresenceMode ? 6 : 11, 0, 8, 0),
            FontSize = lowPresenceMode ? 12 : 13,
            TextTrimming = TextTrimming.CharacterEllipsis
        };
        Grid.SetColumn(title, 0);
        grid.Children.Add(title);

        var actions = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            VerticalAlignment = VerticalAlignment.Center,
            Margin = new Thickness(0, 0, 6, 0)
        };
        var visual = BoxVisualProfile.From(sourceBox.Style, lowPresenceMode);
        title.Opacity = visual.HeaderTitleIdleOpacity;
        Grid.SetColumn(actions, 1);
        actions.Children.Add(CreateHeaderButton(sourceBox, "S", BoxCommandKind.CycleSortMode, lowPresenceMode));
        actions.Children.Add(CreateHeaderButton(sourceBox, ViewModeButtonText(sourceBox.ViewMode), BoxCommandKind.CycleViewMode, lowPresenceMode));
        actions.Children.Add(CreateHeaderButton(sourceBox, "%", BoxCommandKind.CycleOpacity, lowPresenceMode));
        actions.Children.Add(CreateHeaderButton(sourceBox, "T", BoxCommandKind.CycleTheme, lowPresenceMode));
        actions.Children.Add(CreateHeaderButton(sourceBox, "B", BoxCommandKind.ChangeBackgroundImage, lowPresenceMode));
        if (sourceBox.Kind is BoxKind.Standard or BoxKind.Portal)
        {
            actions.Children.Add(CreateHeaderButton(sourceBox, "F", BoxCommandKind.OpenBackingFolder, lowPresenceMode));
        }

        actions.Children.Add(CreateHeaderButton(sourceBox, sourceBox.IsLocked ? "U" : "L", BoxCommandKind.ToggleLock, lowPresenceMode));
        if (sourceBox.Kind == BoxKind.Text)
        {
            actions.Children.Add(CreateHeaderButton(sourceBox, "N", BoxCommandKind.AddNote, lowPresenceMode));
        }

        if (sourceBox.Kind == BoxKind.Portal)
        {
            actions.Children.Add(CreateHeaderButton(sourceBox, "Up", BoxCommandKind.NavigatePortalUp, lowPresenceMode));
            actions.Children.Add(CreateHeaderButton(sourceBox, "Rt", BoxCommandKind.NavigatePortalRoot, lowPresenceMode));
        }

        actions.Children.Add(CreateHeaderButton(sourceBox, sourceBox.Kind == BoxKind.Portal ? "..." : "Aa", sourceBox.Kind == BoxKind.Portal ? BoxCommandKind.RefreshPortal : BoxCommandKind.Rename, lowPresenceMode));
        actions.Children.Add(CreateHeaderButton(sourceBox, sourceBox.State == BoxState.Collapsed ? "+" : "-", BoxCommandKind.ToggleCollapse, lowPresenceMode));
        actions.Children.Add(CreateHeaderButton(sourceBox, "x", BoxCommandKind.Delete, lowPresenceMode));
        ApplyHeaderActionsPresence(actions, visual, pointerInside: false);
        grid.Children.Add(actions);

        var dragging = false;
        var dragStart = new Point();
        var startBounds = sourceBox.Bounds;

        header.MouseEnter += (_, _) =>
        {
            ApplyHeaderTextPresence(title, visual, pointerInside: true);
            ApplyHeaderActionsPresence(actions, visual, pointerInside: true);
        };
        header.MouseLeave += (_, _) =>
        {
            ApplyHeaderTextPresence(title, visual, pointerInside: false);
            ApplyHeaderActionsPresence(actions, visual, pointerInside: false);
        };

        header.MouseLeftButtonDown += (_, args) =>
        {
            if (args.OriginalSource is ButtonBase || getCurrent().IsLocked)
            {
                return;
            }

            dragging = true;
            dragStart = ToWorkspacePoint(args.GetPosition(this));
            startBounds = getCurrent().Bounds;
            header.CaptureMouse();
            args.Handled = true;
        };
        header.MouseMove += (_, args) =>
        {
            if (!dragging)
            {
                return;
            }

            var currentPoint = ToWorkspacePoint(args.GetPosition(this));
            var next = getCurrent() with
            {
                Bounds = startBounds with
                {
                    X = startBounds.X + currentPoint.X - dragStart.X,
                    Y = startBounds.Y + currentPoint.Y - dragStart.Y
                }
            };
            setCurrent(next);
            SetLeft(container, next.Bounds.X - CoordinateOffsetX);
            SetTop(container, next.Bounds.Y - CoordinateOffsetY);
            PublishChanged(next);
            args.Handled = true;
        };
        header.MouseLeftButtonUp += (_, args) =>
        {
            if (!dragging)
            {
                return;
            }

            dragging = false;
            header.ReleaseMouseCapture();
            args.Handled = true;
        };

        return header;
    }

    private FrameworkElement CreateHeaderButton(BoxDefinition box, string text, BoxCommandKind command, bool lowPresenceMode)
    {
        var label = new TextBlock
        {
            Text = text,
            Foreground = lowPresenceMode ? BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, 0.62) : Brushes.White,
            FontSize = text == "Aa" ? 10 : 12,
            FontWeight = FontWeights.SemiBold,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
            TextAlignment = TextAlignment.Center
        };

        var button = new Border
        {
            Child = label,
            Width = 25,
            Height = 22,
            Margin = new Thickness(2, 0, 0, 0),
            ToolTip = ToolTipFor(command),
            Cursor = Cursors.Arrow,
            Background = lowPresenceMode ? Brushes.Transparent : new SolidColorBrush(Color.FromArgb(26, 255, 255, 255)),
            BorderBrush = lowPresenceMode ? Brushes.Transparent : new SolidColorBrush(Color.FromArgb(55, 255, 255, 255)),
            BorderThickness = lowPresenceMode ? new Thickness(0) : new Thickness(1),
            CornerRadius = new CornerRadius(lowPresenceMode ? 0 : 4)
        };
        button.MouseEnter += (_, _) => button.Background = lowPresenceMode ? BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, 0.18) : new SolidColorBrush(Color.FromArgb(48, 255, 255, 255));
        button.MouseLeave += (_, _) => button.Background = lowPresenceMode ? Brushes.Transparent : new SolidColorBrush(Color.FromArgb(26, 255, 255, 255));
        button.MouseLeftButtonDown += (_, args) =>
        {
            args.Handled = true;
            if (_boxes.TryGetValue(box.Id, out var latest))
            {
                CommandRequested?.Invoke(this, new BoxCommandEventArgs(latest, command));
            }
        };
        return button;
    }

    private FrameworkElement CreateInlineStatusAction(BoxDefinition box, string text, BoxCommandKind command, bool lowPresenceMode)
    {
        var label = new TextBlock
        {
            Text = string.IsNullOrWhiteSpace(text) ? "More" : text,
            Foreground = lowPresenceMode ? BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, 0.68) : Brushes.White,
            FontSize = 11,
            FontWeight = FontWeights.SemiBold,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
            TextAlignment = TextAlignment.Center
        };

        var action = new Border
        {
            Child = label,
            MinWidth = 42,
            Height = 22,
            Padding = new Thickness(7, 0, 7, 0),
            ToolTip = ToolTipFor(command),
            Cursor = Cursors.Hand,
            Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, 0.7),
            BorderBrush = lowPresenceMode ? BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, 0.28) : Brushes.Transparent,
            BorderThickness = lowPresenceMode ? new Thickness(1) : new Thickness(0),
            CornerRadius = new CornerRadius(lowPresenceMode ? 0 : 4)
        };
        action.MouseEnter += (_, _) => action.Background = BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, lowPresenceMode ? 0.14 : 0.84);
        action.MouseLeave += (_, _) => action.Background = lowPresenceMode ? Brushes.Transparent : BrushFrom(box.Style.AccentColor, Brushes.SeaGreen, 0.7);
        action.MouseLeftButtonDown += (_, args) =>
        {
            args.Handled = true;
            if (_boxes.TryGetValue(box.Id, out var latest))
            {
                CommandRequested?.Invoke(this, new BoxCommandEventArgs(latest, command));
            }
        };
        return action;
    }

    private static void ApplyHeaderActionsPresence(UIElement actions, BoxVisualProfile visual, bool pointerInside)
    {
        actions.Opacity = pointerInside ? visual.HeaderActionsHoverOpacity : visual.HeaderActionsIdleOpacity;
        actions.IsHitTestVisible = !visual.IsLowPresence || pointerInside;
    }

    private static void ApplyHeaderTextPresence(UIElement title, BoxVisualProfile visual, bool pointerInside)
    {
        title.Opacity = pointerInside ? visual.HeaderTitleHoverOpacity : visual.HeaderTitleIdleOpacity;
    }

    private static void ApplyResizeGripPresence(UIElement resizeGrip, BoxVisualProfile visual, bool pointerInside)
    {
        resizeGrip.Opacity = pointerInside ? visual.ResizeGripHoverOpacity : visual.ResizeGripIdleOpacity;
        resizeGrip.IsHitTestVisible = !visual.IsLowPresence || pointerInside;
    }

    private static void ApplyItemTextPresence(Panel panel, double labelOpacity, double secondaryOpacity)
    {
        foreach (var text in panel.Children.OfType<TextBlock>())
        {
            text.Opacity = text.Tag is string tag && tag == SecondaryTextTag
                ? secondaryOpacity
                : labelOpacity;
        }
    }

    private static double TextIdleOpacity(BoxVisualProfile visual, BoxItemView item)
    {
        return item.Kind == ItemKind.Note
            ? Math.Max(visual.ItemLabelIdleOpacity, 0.74)
            : visual.ItemLabelIdleOpacity;
    }

    private static double TextHoverOpacity(BoxVisualProfile visual) => visual.ItemLabelHoverOpacity;

    private static double SecondaryIdleOpacity(BoxVisualProfile visual, BoxItemView item)
    {
        return item.Kind == ItemKind.Note
            ? Math.Max(visual.SecondaryTextIdleOpacity, 0.42)
            : visual.SecondaryTextIdleOpacity;
    }

    private static double SecondaryHoverOpacity(BoxVisualProfile visual) => visual.SecondaryTextHoverOpacity;

    private CheckBox CreateNoteCheckBox(BoxItemView item)
    {
        var checkBox = new CheckBox
        {
            IsChecked = item.IsChecked,
            VerticalAlignment = VerticalAlignment.Center,
            HorizontalAlignment = HorizontalAlignment.Center,
            ToolTip = item.IsChecked ? "Mark open" : "Mark done"
        };
        checkBox.Checked += (_, args) =>
        {
            ItemCommandRequested?.Invoke(this, new BoxItemCommandEventArgs(item, BoxItemCommandKind.ToggleComplete));
            args.Handled = true;
        };
        checkBox.Unchecked += (_, args) =>
        {
            ItemCommandRequested?.Invoke(this, new BoxItemCommandEventArgs(item, BoxItemCommandKind.ToggleComplete));
            args.Handled = true;
        };
        return checkBox;
    }

    private static string ToolTipFor(BoxCommandKind command)
    {
        return command switch
        {
            BoxCommandKind.Rename => "Rename",
            BoxCommandKind.Delete => "Delete",
            BoxCommandKind.ToggleCollapse => "Collapse / expand",
            BoxCommandKind.RefreshPortal => "Refresh portal",
            BoxCommandKind.NavigatePortalUp => "Portal parent folder",
            BoxCommandKind.NavigatePortalRoot => "Portal root folder",
            BoxCommandKind.AddNote => "Add note",
            BoxCommandKind.CycleOpacity => "Transparency",
            BoxCommandKind.CycleTheme => "Theme",
            BoxCommandKind.ChangeBackgroundImage => "Background image",
            BoxCommandKind.CycleSortMode => "Sort",
            BoxCommandKind.CycleViewMode => "View mode",
            BoxCommandKind.ToggleLock => "Lock / unlock layout",
            BoxCommandKind.OpenBackingFolder => "Open backing folder",
            BoxCommandKind.LoadMoreItems => "Load more items",
            _ => command.ToString()
        };
    }

    private static string ViewModeButtonText(BoxViewMode mode)
    {
        return mode switch
        {
            BoxViewMode.IconGrid => "Sm",
            BoxViewMode.SmallIconGrid => "Li",
            _ => "Gr"
        };
    }

    private static string LabelFor(BoxItemView item)
    {
        return item.Kind switch
        {
            ItemKind.Directory => "DIR",
            ItemKind.Shortcut => "LNK",
            ItemKind.Note => "NOTE",
            _ => ExtensionLabel(item.DisplayName)
        };
    }

    private static string ExtensionLabel(string displayName)
    {
        var extension = System.IO.Path.GetExtension(displayName).TrimStart('.').ToUpperInvariant();
        return extension.Length switch
        {
            0 => "FILE",
            > 4 => extension[..4],
            _ => extension
        };
    }

    private void PublishChanged(BoxDefinition box)
    {
        _boxes[box.Id] = box;
        BoxChanged?.Invoke(this, new BoxChangedEventArgs(box));
    }

    private Point ToWorkspacePoint(Point point)
    {
        return new Point(point.X + CoordinateOffsetX, point.Y + CoordinateOffsetY);
    }

    private static Brush CreateBoxBackground(BoxDefinition box, BoxVisualProfile visual)
    {
        if (!string.IsNullOrWhiteSpace(box.Style.BackgroundImagePath) &&
            TryCreateBackgroundImageBrush(box.Style.BackgroundImagePath, visual, box.Style.Opacity, out var imageBrush))
        {
            return imageBrush;
        }

        return visual.IsLowPresence
            ? Brushes.Transparent
            : BrushFrom(box.Style.BackgroundColor, Brushes.WhiteSmoke, visual.BodyOpacity);
    }

    private static bool TryCreateBackgroundImageBrush(string imagePath, BoxVisualProfile visual, double styleOpacity, out Brush brush)
    {
        brush = Brushes.Transparent;
        try
        {
            var fullPath = System.IO.Path.GetFullPath(imagePath);
            if (!System.IO.File.Exists(fullPath))
            {
                return false;
            }

            var image = new BitmapImage();
            image.BeginInit();
            image.CacheOption = BitmapCacheOption.OnLoad;
            image.UriSource = new Uri(fullPath, UriKind.Absolute);
            image.EndInit();
            image.Freeze();

            var imageBrush = new ImageBrush(image)
            {
                AlignmentX = AlignmentX.Center,
                AlignmentY = AlignmentY.Center,
                Opacity = visual.IsLowPresence ? 0.16 : Math.Clamp(styleOpacity + 0.08, 0.26, 0.72),
                Stretch = Stretch.UniformToFill
            };
            imageBrush.Freeze();
            brush = imageBrush;
            return true;
        }
        catch (Exception ex) when (ex is ArgumentException or IOException or NotSupportedException or UnauthorizedAccessException or InvalidOperationException or UriFormatException)
        {
            return false;
        }
    }

    private static Brush BrushFrom(string color, Brush fallback, double opacity)
    {
        try
        {
            if (new BrushConverter().ConvertFromString(color) is SolidColorBrush brush)
            {
                brush = brush.Clone();
                brush.Opacity = opacity;
                return brush;
            }
        }
        catch (FormatException)
        {
        }

        if (fallback is SolidColorBrush solidFallback)
        {
            var clone = solidFallback.Clone();
            clone.Opacity = opacity;
            return clone;
        }

        return fallback;
    }
}
