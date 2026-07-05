using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class BoxItemRenderBudgetTests
{
    [Fact]
    public void Apply_KeepsAllItemsWhenUnderBudget()
    {
        var plan = BoxItemRenderBudget.Apply(Enumerable.Range(1, 3), maxVisibleItems: 5);

        Assert.Collection(
            plan.VisibleItems,
            item => Assert.Equal(1, item),
            item => Assert.Equal(2, item),
            item => Assert.Equal(3, item));
        Assert.Equal(0, plan.HiddenCount);
    }

    [Fact]
    public void Apply_CapsVisibleItemsAndReportsHiddenCount()
    {
        var plan = BoxItemRenderBudget.Apply(Enumerable.Range(1, 6), maxVisibleItems: 4);

        Assert.Collection(
            plan.VisibleItems,
            item => Assert.Equal(1, item),
            item => Assert.Equal(2, item),
            item => Assert.Equal(3, item),
            item => Assert.Equal(4, item));
        Assert.Equal(2, plan.HiddenCount);
    }

    [Fact]
    public void ExpandVisibleLimit_AddsDefaultBudgetIncrement()
    {
        var expanded = BoxItemRenderBudget.ExpandVisibleLimit(BoxItemRenderBudget.DefaultMaxVisibleItems);

        Assert.Equal(BoxItemRenderBudget.DefaultMaxVisibleItems * 2, expanded);
    }

    [Fact]
    public void ExpandVisibleLimit_NormalizesSmallCurrentLimit()
    {
        var expanded = BoxItemRenderBudget.ExpandVisibleLimit(10);

        Assert.Equal(BoxItemRenderBudget.DefaultMaxVisibleItems, expanded);
    }
}
