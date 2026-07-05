using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class PerformanceBudgetTests
{
    [Fact]
    public void CheckStartup_ReturnsBreachWhenElapsedExceedsBudget()
    {
        var budget = new PerformanceBudget { StartupWarningMs = 100 };

        var breach = PerformanceBudgetEvaluator.CheckStartup(125, budget);

        Assert.NotNull(breach);
        Assert.Equal("Startup", breach.Metric);
        Assert.Equal(125, breach.Actual);
        Assert.Equal(100, breach.Limit);
        Assert.Equal("ms", breach.Unit);
    }

    [Fact]
    public void CheckFirstRender_ReturnsNullWhenElapsedIsWithinBudget()
    {
        var budget = new PerformanceBudget { FirstRenderWarningMs = 100 };

        var breach = PerformanceBudgetEvaluator.CheckFirstRender(99, budget);

        Assert.Null(breach);
    }

    [Fact]
    public void CheckDesktopRefresh_ReturnsNullWhenElapsedEqualsBudget()
    {
        var budget = new PerformanceBudget { RefreshWarningMs = 100 };

        var breach = PerformanceBudgetEvaluator.CheckDesktopRefresh(100, budget);

        Assert.Null(breach);
    }

    [Fact]
    public void CheckPortalRefresh_ReturnsBreachWhenElapsedExceedsBudget()
    {
        var budget = new PerformanceBudget { RefreshWarningMs = 100 };

        var breach = PerformanceBudgetEvaluator.CheckPortalRefresh(101, budget);

        Assert.NotNull(breach);
        Assert.Equal("PortalRefresh", breach.Metric);
    }

    [Fact]
    public void CheckSample_ReturnsCpuAndWorkingSetBreaches()
    {
        var budget = new PerformanceBudget
        {
            CpuWarningPercent = 5,
            WorkingSetWarningBytes = 100 * 1024 * 1024
        };
        var sample = new PerformanceSample
        {
            CpuPercent = 6.5,
            WorkingSetBytes = 125 * 1024 * 1024
        };

        var breaches = PerformanceBudgetEvaluator.CheckSample(sample, budget);

        Assert.Contains(breaches, breach => breach.Metric == "Cpu");
        Assert.Contains(breaches, breach => breach.Metric == "WorkingSet");
    }
}
