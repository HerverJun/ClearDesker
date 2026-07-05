namespace DesktopShell.Core;

public sealed record BoxItemRenderPlan<T>(IReadOnlyList<T> VisibleItems, int HiddenCount);

public static class BoxItemRenderBudget
{
    public const int DefaultMaxVisibleItems = 220;

    public static int ExpandVisibleLimit(int currentLimit, int increment = DefaultMaxVisibleItems)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(increment, 1);

        if (currentLimit < DefaultMaxVisibleItems)
        {
            return DefaultMaxVisibleItems;
        }

        return currentLimit > int.MaxValue - increment
            ? int.MaxValue
            : currentLimit + increment;
    }

    public static BoxItemRenderPlan<T> Apply<T>(IEnumerable<T> items, int maxVisibleItems = DefaultMaxVisibleItems)
    {
        ArgumentNullException.ThrowIfNull(items);
        ArgumentOutOfRangeException.ThrowIfLessThan(maxVisibleItems, 1);

        var visible = new List<T>(capacity: Math.Min(maxVisibleItems, 64));
        var hidden = 0;
        foreach (var item in items)
        {
            if (visible.Count < maxVisibleItems)
            {
                visible.Add(item);
            }
            else
            {
                hidden++;
            }
        }

        return new BoxItemRenderPlan<T>(visible, hidden);
    }
}
