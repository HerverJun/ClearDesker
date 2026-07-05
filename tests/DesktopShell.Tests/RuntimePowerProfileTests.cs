using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class RuntimePowerProfileTests
{
    [Fact]
    public void LowPresenceMode_UsesQuietBackgroundIntervals()
    {
        var profile = RuntimePowerProfile.From(new AppSettings
        {
            LowPresenceMode = true,
            FullResyncIntervalMinutes = 5
        });

        Assert.Equal(TimeSpan.FromMinutes(5), profile.PerformanceSampleInterval);
        Assert.Equal(TimeSpan.FromMinutes(60), profile.FullResyncInterval);
    }

    [Fact]
    public void VisibleMode_UsesConfiguredIntervals()
    {
        var profile = RuntimePowerProfile.From(new AppSettings
        {
            LowPresenceMode = false,
            FullResyncIntervalMinutes = 12
        });

        Assert.Equal(TimeSpan.FromSeconds(30), profile.PerformanceSampleInterval);
        Assert.Equal(TimeSpan.FromMinutes(12), profile.FullResyncInterval);
    }

    [Fact]
    public void LowPresenceMode_RespectsLongerConfiguredResync()
    {
        var profile = RuntimePowerProfile.From(new AppSettings
        {
            LowPresenceMode = true,
            FullResyncIntervalMinutes = 90
        });

        Assert.Equal(TimeSpan.FromMinutes(90), profile.FullResyncInterval);
    }
}
