namespace DesktopShell.Core;

public sealed record ItemTimeGroup<T>(string Label, IReadOnlyList<T> Items);

public static class ItemTimeGrouping
{
    public const string Today = "Today";
    public const string Yesterday = "Yesterday";
    public const string ThisWeek = "This Week";
    public const string ThisMonth = "This Month";
    public const string Older = "Older";

    private static readonly IReadOnlyList<string> GroupOrder =
    [
        Today,
        Yesterday,
        ThisWeek,
        ThisMonth,
        Older
    ];

    public static IReadOnlyList<ItemTimeGroup<T>> GroupByModifiedTime<T>(
        IEnumerable<T> items,
        Func<T, DateTimeOffset> modifiedSelector,
        DateTimeOffset now)
    {
        ArgumentNullException.ThrowIfNull(items);
        ArgumentNullException.ThrowIfNull(modifiedSelector);

        var buckets = GroupOrder.ToDictionary(label => label, _ => new List<T>(), StringComparer.Ordinal);
        foreach (var item in items)
        {
            buckets[LabelFor(modifiedSelector(item), now)].Add(item);
        }

        return GroupOrder
            .Select(label => new ItemTimeGroup<T>(label, buckets[label]))
            .Where(group => group.Items.Count > 0)
            .ToList();
    }

    public static string LabelFor(DateTimeOffset modified, DateTimeOffset now)
    {
        var localNow = now;
        var localModified = modified.ToOffset(localNow.Offset);
        var today = localNow.Date;
        var modifiedDate = localModified.Date;

        if (modifiedDate == today)
        {
            return Today;
        }

        if (modifiedDate == today.AddDays(-1))
        {
            return Yesterday;
        }

        if (modifiedDate >= today.AddDays(-6))
        {
            return ThisWeek;
        }

        if (modifiedDate.Year == today.Year && modifiedDate.Month == today.Month)
        {
            return ThisMonth;
        }

        return Older;
    }
}
