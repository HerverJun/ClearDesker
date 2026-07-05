namespace DesktopShell.Core;

public sealed record PerformanceBudget
{
    public static PerformanceBudget Default { get; } = new();

    public double StartupWarningMs { get; init; } = 8000;
    public double FirstRenderWarningMs { get; init; } = 5000;
    public double RefreshWarningMs { get; init; } = 2000;
    public double CpuWarningPercent { get; init; } = 10;
    public long WorkingSetWarningBytes { get; init; } = 256L * 1024 * 1024;
}

public sealed record PerformanceBudgetBreach(string Metric, double Actual, double Limit, string Unit);

public static class PerformanceBudgetEvaluator
{
    public static PerformanceBudgetBreach? CheckStartup(double elapsedMs, PerformanceBudget budget) =>
        Check("Startup", elapsedMs, budget.StartupWarningMs, "ms");

    public static PerformanceBudgetBreach? CheckFirstRender(double elapsedMs, PerformanceBudget budget) =>
        Check("FirstRender", elapsedMs, budget.FirstRenderWarningMs, "ms");

    public static PerformanceBudgetBreach? CheckDesktopRefresh(double elapsedMs, PerformanceBudget budget) =>
        Check("DesktopRefresh", elapsedMs, budget.RefreshWarningMs, "ms");

    public static PerformanceBudgetBreach? CheckPortalRefresh(double elapsedMs, PerformanceBudget budget) =>
        Check("PortalRefresh", elapsedMs, budget.RefreshWarningMs, "ms");

    public static IReadOnlyList<PerformanceBudgetBreach> CheckSample(PerformanceSample sample, PerformanceBudget budget)
    {
        var breaches = new List<PerformanceBudgetBreach>();
        if (sample.CpuPercent > budget.CpuWarningPercent)
        {
            breaches.Add(new PerformanceBudgetBreach("Cpu", sample.CpuPercent, budget.CpuWarningPercent, "%"));
        }

        if (sample.WorkingSetBytes > budget.WorkingSetWarningBytes)
        {
            breaches.Add(new PerformanceBudgetBreach(
                "WorkingSet",
                sample.WorkingSetBytes / 1024d / 1024d,
                budget.WorkingSetWarningBytes / 1024d / 1024d,
                "MB"));
        }

        return breaches;
    }

    private static PerformanceBudgetBreach? Check(string metric, double actual, double limit, string unit)
    {
        return actual > limit
            ? new PerformanceBudgetBreach(metric, actual, limit, unit)
            : null;
    }
}
