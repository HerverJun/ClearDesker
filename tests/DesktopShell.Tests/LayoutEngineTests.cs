using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class LayoutEngineTests
{
    [Fact]
    public void EnsureVisible_PullsLostBoxBackToPrimaryWorkArea()
    {
        var engine = new LayoutEngine();
        var box = new BoxDefinition
        {
            Bounds = new BoxBounds(-5000, -4000, 300, 200)
        };
        var monitor = new MonitorProfile
        {
            DeviceName = "DISPLAY1",
            Signature = "primary",
            IsPrimary = true,
            Bounds = new BoxBounds(0, 0, 1920, 1080),
            WorkArea = new BoxBounds(0, 0, 1920, 1040)
        };

        var result = engine.EnsureVisible(box, [monitor]);

        Assert.True(result.Bounds.X >= 0);
        Assert.True(result.Bounds.Y >= 0);
        Assert.True(result.Bounds.X + result.Bounds.Width <= 1920);
    }

    [Fact]
    public void ScaleForDpi_ResizesBounds()
    {
        var box = new BoxDefinition
        {
            Bounds = new BoxBounds(10, 20, 200, 120)
        };

        var result = new LayoutEngine().ScaleForDpi(box, oldDpi: 96, newDpi: 144);

        Assert.Equal(15, result.Bounds.X);
        Assert.Equal(30, result.Bounds.Y);
        Assert.Equal(300, result.Bounds.Width);
        Assert.Equal(180, result.Bounds.Height);
    }

    [Fact]
    public void MatchSnapshot_PrefersExactMonitorSignature()
    {
        var engine = new LayoutEngine();
        var monitor = new MonitorProfile
        {
            DeviceName = "DISPLAY1",
            IsPrimary = true,
            Bounds = new BoxBounds(0, 0, 100, 100),
            WorkArea = new BoxBounds(0, 0, 100, 100),
            DpiX = 96
        };
        var exact = engine.CreateSnapshot(WorkspaceDefaults.DefaultWorkspaceId, [monitor], []);
        var older = exact with
        {
            Id = "older",
            MonitorSignature = "other",
            CreatedUtc = exact.CreatedUtc.AddMinutes(1)
        };

        var result = engine.MatchSnapshot([older, exact], [monitor]);

        Assert.Equal(exact.Id, result?.Id);
    }
}
