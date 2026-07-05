using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class BoxThemesTests
{
    [Fact]
    public void Next_PreservesOpacityAndAdvancesPalette()
    {
        var current = BoxThemes.Presets[0] with
        {
            BackgroundImagePath = @"C:\Images\box.png",
            Opacity = 0.73
        };

        var next = BoxThemes.Next(current);

        Assert.Equal(0.73, next.Opacity);
        Assert.Equal(@"C:\Images\box.png", next.BackgroundImagePath);
        Assert.Equal(BoxThemes.Presets[1].AccentColor, next.AccentColor);
    }

    [Fact]
    public void Next_UnknownThemeStartsAtFirstPreset()
    {
        var current = new BoxStyle
        {
            AccentColor = "#111111",
            HeaderColor = "#222222",
            BackgroundColor = "#333333",
            Opacity = 0.55
        };

        var next = BoxThemes.Next(current);

        Assert.Equal(0.55, next.Opacity);
        Assert.Equal(BoxThemes.Presets[0].AccentColor, next.AccentColor);
    }
}
