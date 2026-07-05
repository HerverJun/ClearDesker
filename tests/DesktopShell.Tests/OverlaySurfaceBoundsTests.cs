using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class OverlaySurfaceBoundsTests
{
    [Fact]
    public void Calculate_ShrinksToBoxesAndCommandBar()
    {
        var monitor = new MonitorProfile
        {
            DeviceName = "DISPLAY1",
            IsPrimary = true,
            Bounds = new BoxBounds(0, 0, 1920, 1080),
            WorkArea = new BoxBounds(0, 0, 1920, 1040)
        };
        var boxes = new[]
        {
            new BoxDefinition { Bounds = new BoxBounds(80, 90, 320, 260) },
            new BoxDefinition { Bounds = new BoxBounds(430, 380, 330, 250) }
        };

        var bounds = OverlaySurfaceBounds.Calculate([monitor], boxes, commandWidth: 900, commandHeight: 48, minWidth: 860, minHeight: 520);

        Assert.True(bounds.Height < monitor.Bounds.Height);
        Assert.True(bounds.Width * bounds.Height < monitor.Bounds.Width * monitor.Bounds.Height);
        Assert.True(bounds.X <= 80);
        Assert.True(bounds.Y <= 90);
        Assert.True(bounds.X + bounds.Width >= 1920 - 14);
    }

    [Fact]
    public void Calculate_ClampsToVirtualDesktop()
    {
        var monitor = new MonitorProfile
        {
            DeviceName = "DISPLAY1",
            IsPrimary = true,
            Bounds = new BoxBounds(0, 0, 1000, 700),
            WorkArea = new BoxBounds(0, 0, 1000, 660)
        };
        var boxes = new[]
        {
            new BoxDefinition { Bounds = new BoxBounds(900, 620, 300, 220) }
        };

        var bounds = OverlaySurfaceBounds.Calculate([monitor], boxes, commandWidth: 200, commandHeight: 40, minWidth: 300, minHeight: 200);

        Assert.True(bounds.X >= 0);
        Assert.True(bounds.Y >= 0);
        Assert.True(bounds.X + bounds.Width <= 1000);
        Assert.True(bounds.Y + bounds.Height <= 700);
    }
}
