namespace DesktopShell.Core;

public sealed class LayoutEngine
{
    public const double MinimumBoxWidth = 180;
    public const double MinimumBoxHeight = 120;
    public const double WorkAreaPadding = 24;

    public BoxDefinition EnsureVisible(BoxDefinition box, IEnumerable<MonitorProfile> monitors)
    {
        ArgumentNullException.ThrowIfNull(box);
        ArgumentNullException.ThrowIfNull(monitors);

        var monitorList = monitors.ToList();
        if (monitorList.Count == 0)
        {
            return box with { Bounds = box.Bounds.ClampMinimum(MinimumBoxWidth, MinimumBoxHeight) };
        }

        var bounds = box.Bounds.ClampMinimum(MinimumBoxWidth, MinimumBoxHeight);
        if (monitorList.Any(monitor => IsMostlyVisible(bounds, monitor.WorkArea)))
        {
            return box with { Bounds = bounds };
        }

        var target = monitorList.FirstOrDefault(monitor => monitor.IsPrimary) ?? monitorList[0];
        var clamped = ClampToWorkArea(bounds, target.WorkArea);
        return box with { Bounds = clamped };
    }

    public IReadOnlyList<BoxDefinition> EnsureAllVisible(IEnumerable<BoxDefinition> boxes, IEnumerable<MonitorProfile> monitors)
    {
        var monitorList = monitors.ToList();
        return boxes.Select(box => EnsureVisible(box, monitorList)).ToList();
    }

    public BoxDefinition ScaleForDpi(BoxDefinition box, double oldDpi, double newDpi)
    {
        if (oldDpi <= 0 || newDpi <= 0 || Math.Abs(oldDpi - newDpi) < 0.1)
        {
            return box;
        }

        var ratio = newDpi / oldDpi;
        return box with
        {
            Bounds = new BoxBounds(
                Math.Round(box.Bounds.X * ratio, 2),
                Math.Round(box.Bounds.Y * ratio, 2),
                Math.Round(Math.Max(MinimumBoxWidth, box.Bounds.Width * ratio), 2),
                Math.Round(Math.Max(MinimumBoxHeight, box.Bounds.Height * ratio), 2))
        };
    }

    public LayoutSnapshot CreateSnapshot(string workspaceId, IEnumerable<MonitorProfile> monitors, IEnumerable<BoxDefinition> boxes)
    {
        ArgumentNullException.ThrowIfNull(monitors);
        ArgumentNullException.ThrowIfNull(boxes);

        return new LayoutSnapshot
        {
            WorkspaceId = workspaceId,
            MonitorSignature = BuildMonitorSetSignature(monitors),
            Boxes = boxes.ToList()
        };
    }

    public LayoutSnapshot? MatchSnapshot(IEnumerable<LayoutSnapshot> snapshots, IEnumerable<MonitorProfile> monitors)
    {
        var monitorList = monitors.ToList();
        var signature = BuildMonitorSetSignature(monitorList);
        var snapshotList = snapshots.OrderByDescending(snapshot => snapshot.CreatedUtc).ToList();

        return snapshotList.FirstOrDefault(snapshot => string.Equals(snapshot.MonitorSignature, signature, StringComparison.Ordinal)) ??
            snapshotList.FirstOrDefault(snapshot => snapshot.MonitorSignature.Contains("primary:", StringComparison.OrdinalIgnoreCase)) ??
            snapshotList.FirstOrDefault();
    }

    public static string BuildMonitorSetSignature(IEnumerable<MonitorProfile> monitors)
    {
        return string.Join("|", monitors
            .OrderByDescending(monitor => monitor.IsPrimary)
            .ThenBy(monitor => monitor.DeviceName, StringComparer.OrdinalIgnoreCase)
            .Select(monitor =>
            {
                var primary = monitor.IsPrimary ? "primary:" : "";
                return $"{primary}{monitor.DeviceName}:{monitor.Bounds.X},{monitor.Bounds.Y},{monitor.Bounds.Width},{monitor.Bounds.Height}:dpi{monitor.DpiX:0}";
            }));
    }

    private static bool IsMostlyVisible(BoxBounds box, BoxBounds workArea)
    {
        var intersectionLeft = Math.Max(box.X, workArea.X);
        var intersectionTop = Math.Max(box.Y, workArea.Y);
        var intersectionRight = Math.Min(box.X + box.Width, workArea.X + workArea.Width);
        var intersectionBottom = Math.Min(box.Y + box.Height, workArea.Y + workArea.Height);

        if (intersectionRight <= intersectionLeft || intersectionBottom <= intersectionTop)
        {
            return false;
        }

        var visibleArea = (intersectionRight - intersectionLeft) * (intersectionBottom - intersectionTop);
        var boxArea = box.Width * box.Height;
        return visibleArea / boxArea >= 0.35;
    }

    private static BoxBounds ClampToWorkArea(BoxBounds box, BoxBounds workArea)
    {
        var width = Math.Min(Math.Max(box.Width, MinimumBoxWidth), Math.Max(MinimumBoxWidth, workArea.Width - WorkAreaPadding * 2));
        var height = Math.Min(Math.Max(box.Height, MinimumBoxHeight), Math.Max(MinimumBoxHeight, workArea.Height - WorkAreaPadding * 2));
        var minX = workArea.X + WorkAreaPadding;
        var minY = workArea.Y + WorkAreaPadding;
        var maxX = workArea.X + workArea.Width - width - WorkAreaPadding;
        var maxY = workArea.Y + workArea.Height - height - WorkAreaPadding;

        return new BoxBounds(
            Math.Clamp(box.X, minX, Math.Max(minX, maxX)),
            Math.Clamp(box.Y, minY, Math.Max(minY, maxY)),
            width,
            height);
    }
}
