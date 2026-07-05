namespace DesktopShell.Core;

public sealed record RuntimePowerProfile
{
    public TimeSpan PerformanceSampleInterval { get; init; }
    public TimeSpan FullResyncInterval { get; init; }

    public static RuntimePowerProfile From(AppSettings settings)
    {
        ArgumentNullException.ThrowIfNull(settings);

        var configuredResync = TimeSpan.FromMinutes(Math.Max(1, settings.FullResyncIntervalMinutes));
        if (settings.LowPresenceMode)
        {
            return new RuntimePowerProfile
            {
                PerformanceSampleInterval = TimeSpan.FromMinutes(5),
                FullResyncInterval = configuredResync < TimeSpan.FromMinutes(60)
                    ? TimeSpan.FromMinutes(60)
                    : configuredResync
            };
        }

        return new RuntimePowerProfile
        {
            PerformanceSampleInterval = TimeSpan.FromSeconds(30),
            FullResyncInterval = configuredResync
        };
    }
}
