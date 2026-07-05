namespace DesktopShell.Core;

public static class OverlaySurfaceBounds
{
    public const double DefaultPadding = 96;

    public static BoxBounds Calculate(
        IEnumerable<MonitorProfile> monitors,
        IEnumerable<BoxDefinition> boxes,
        double commandWidth,
        double commandHeight,
        double minWidth,
        double minHeight,
        double padding = DefaultPadding)
    {
        ArgumentNullException.ThrowIfNull(monitors);
        ArgumentNullException.ThrowIfNull(boxes);

        var monitorList = monitors.ToList();
        if (monitorList.Count == 0)
        {
            return new BoxBounds(0, 0, minWidth, minHeight);
        }

        var primary = monitorList.FirstOrDefault(monitor => monitor.IsPrimary) ?? monitorList[0];
        var commandBounds = new BoxBounds(
            primary.WorkArea.X + primary.WorkArea.Width - Math.Max(1, commandWidth) - 14,
            primary.WorkArea.Y + 14,
            Math.Max(1, commandWidth) + 28,
            Math.Max(1, commandHeight) + 28);

        var regions = boxes
            .Select(box => box.Bounds.ClampMinimum(LayoutEngine.MinimumBoxWidth, LayoutEngine.MinimumBoxHeight))
            .Append(commandBounds)
            .ToList();

        var virtualLeft = monitorList.Min(monitor => monitor.Bounds.X);
        var virtualTop = monitorList.Min(monitor => monitor.Bounds.Y);
        var virtualRight = monitorList.Max(monitor => monitor.Bounds.X + monitor.Bounds.Width);
        var virtualBottom = monitorList.Max(monitor => monitor.Bounds.Y + monitor.Bounds.Height);

        var left = Math.Max(virtualLeft, Math.Floor(regions.Min(region => region.X) - padding));
        var top = Math.Max(virtualTop, Math.Floor(regions.Min(region => region.Y) - padding));
        var right = Math.Min(virtualRight, Math.Ceiling(regions.Max(region => region.X + region.Width) + padding));
        var bottom = Math.Min(virtualBottom, Math.Ceiling(regions.Max(region => region.Y + region.Height) + padding));

        var width = Math.Max(minWidth, right - left);
        var height = Math.Max(minHeight, bottom - top);
        if (left + width > virtualRight)
        {
            left = Math.Max(virtualLeft, virtualRight - width);
        }

        if (top + height > virtualBottom)
        {
            top = Math.Max(virtualTop, virtualBottom - height);
        }

        return new BoxBounds(left, top, width, height);
    }
}
