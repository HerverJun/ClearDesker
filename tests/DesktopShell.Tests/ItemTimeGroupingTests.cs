using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class ItemTimeGroupingTests
{
    [Fact]
    public void LabelFor_ReturnsExpectedTimeBuckets()
    {
        var now = new DateTimeOffset(2026, 7, 20, 18, 0, 0, TimeSpan.FromHours(8));

        Assert.Equal(ItemTimeGrouping.Today, ItemTimeGrouping.LabelFor(now.AddHours(-2), now));
        Assert.Equal(ItemTimeGrouping.Yesterday, ItemTimeGrouping.LabelFor(now.AddDays(-1), now));
        Assert.Equal(ItemTimeGrouping.ThisWeek, ItemTimeGrouping.LabelFor(now.AddDays(-4), now));
        Assert.Equal(ItemTimeGrouping.ThisMonth, ItemTimeGrouping.LabelFor(now.AddDays(-10), now));
        Assert.Equal(ItemTimeGrouping.Older, ItemTimeGrouping.LabelFor(now.AddMonths(-2), now));
    }

    [Fact]
    public void GroupByModifiedTime_PreservesBucketOrderAndItemOrder()
    {
        var now = new DateTimeOffset(2026, 7, 5, 18, 0, 0, TimeSpan.Zero);
        var items = new[]
        {
            new TimedItem("today-a", now.AddHours(-1)),
            new TimedItem("today-b", now.AddHours(-2)),
            new TimedItem("older", now.AddMonths(-1)),
            new TimedItem("yesterday", now.AddDays(-1))
        };

        var groups = ItemTimeGrouping.GroupByModifiedTime(items, item => item.ModifiedUtc, now);

        Assert.Collection(
            groups,
            group =>
            {
                Assert.Equal(ItemTimeGrouping.Today, group.Label);
                Assert.Equal(["today-a", "today-b"], group.Items.Select(item => item.Name));
            },
            group =>
            {
                Assert.Equal(ItemTimeGrouping.Yesterday, group.Label);
                Assert.Equal(["yesterday"], group.Items.Select(item => item.Name));
            },
            group =>
            {
                Assert.Equal(ItemTimeGrouping.Older, group.Label);
                Assert.Equal(["older"], group.Items.Select(item => item.Name));
            });
    }

    private sealed record TimedItem(string Name, DateTimeOffset ModifiedUtc);
}
