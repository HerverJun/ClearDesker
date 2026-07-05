namespace DesktopShell.Core;

public static class BoxThemes
{
    private static readonly BoxStyle[] Palette =
    [
        new() { AccentColor = "#2F6B5F", HeaderColor = "#193D36", BackgroundColor = "#F5FBF8" },
        new() { AccentColor = "#3F7CAC", HeaderColor = "#153B50", BackgroundColor = "#F4F8FB" },
        new() { AccentColor = "#A05A3B", HeaderColor = "#59321F", BackgroundColor = "#FFF8F3" },
        new() { AccentColor = "#6C5B7B", HeaderColor = "#3A2E45", BackgroundColor = "#F8F6FA" },
        new() { AccentColor = "#8A5A44", HeaderColor = "#4B3328", BackgroundColor = "#FBF7F4" },
        new() { AccentColor = "#586B8F", HeaderColor = "#27334A", BackgroundColor = "#F6F8FC" }
    ];

    public static IReadOnlyList<BoxStyle> Presets => Palette;

    public static BoxStyle Next(BoxStyle current)
    {
        ArgumentNullException.ThrowIfNull(current);

        var index = Array.FindIndex(Palette, preset => SameColors(preset, current));
        var next = Palette[(index + 1 + Palette.Length) % Palette.Length];
        return next with
        {
            BackgroundImagePath = current.BackgroundImagePath,
            Opacity = current.Opacity
        };
    }

    private static bool SameColors(BoxStyle left, BoxStyle right)
    {
        return string.Equals(left.AccentColor, right.AccentColor, StringComparison.OrdinalIgnoreCase) &&
            string.Equals(left.HeaderColor, right.HeaderColor, StringComparison.OrdinalIgnoreCase) &&
            string.Equals(left.BackgroundColor, right.BackgroundColor, StringComparison.OrdinalIgnoreCase);
    }
}
