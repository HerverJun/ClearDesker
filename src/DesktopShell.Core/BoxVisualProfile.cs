namespace DesktopShell.Core;

public sealed record BoxVisualProfile
{
    public double BodyOpacity { get; init; }
    public double HeaderOpacity { get; init; }
    public double TileOpacity { get; init; }
    public double BorderOpacity { get; init; }
    public double ShadowOpacity { get; init; }
    public double CommandBarIdleOpacity { get; init; }
    public double CommandBarHoverOpacity { get; init; }
    public double HeaderActionsIdleOpacity { get; init; }
    public double HeaderActionsHoverOpacity { get; init; }
    public double ResizeGripIdleOpacity { get; init; }
    public double ResizeGripHoverOpacity { get; init; }
    public double HeaderTitleIdleOpacity { get; init; }
    public double HeaderTitleHoverOpacity { get; init; }
    public double ItemLabelIdleOpacity { get; init; }
    public double ItemLabelHoverOpacity { get; init; }
    public double SecondaryTextIdleOpacity { get; init; }
    public double SecondaryTextHoverOpacity { get; init; }
    public bool IsBorderless { get; init; }
    public bool IsLowPresence { get; init; }

    public static BoxVisualProfile From(BoxStyle style, bool lowPresenceMode)
    {
        if (lowPresenceMode)
        {
            return new BoxVisualProfile
            {
                BodyOpacity = 0,
                HeaderOpacity = 0,
                TileOpacity = 0,
                BorderOpacity = 0,
                ShadowOpacity = 0,
                CommandBarIdleOpacity = 0.08,
                CommandBarHoverOpacity = 0.92,
                HeaderActionsIdleOpacity = 0,
                HeaderActionsHoverOpacity = 1,
                ResizeGripIdleOpacity = 0,
                ResizeGripHoverOpacity = 1,
                HeaderTitleIdleOpacity = 0.28,
                HeaderTitleHoverOpacity = 0.92,
                ItemLabelIdleOpacity = 0.18,
                ItemLabelHoverOpacity = 1,
                SecondaryTextIdleOpacity = 0,
                SecondaryTextHoverOpacity = 0.82,
                IsBorderless = true,
                IsLowPresence = true
            };
        }

        return new BoxVisualProfile
        {
            BodyOpacity = Math.Clamp(style.Opacity, 0.28, 0.88),
            HeaderOpacity = Math.Clamp(style.Opacity + 0.18, 0.46, 0.9),
            TileOpacity = Math.Clamp(style.Opacity + 0.2, 0.42, 0.78),
            BorderOpacity = Math.Clamp(style.Opacity + 0.05, 0.28, 0.58),
            ShadowOpacity = Math.Clamp(style.Opacity * 0.22, 0.08, 0.22),
            CommandBarIdleOpacity = 1,
            CommandBarHoverOpacity = 1,
            HeaderActionsIdleOpacity = 1,
            HeaderActionsHoverOpacity = 1,
            ResizeGripIdleOpacity = 1,
            ResizeGripHoverOpacity = 1,
            HeaderTitleIdleOpacity = 1,
            HeaderTitleHoverOpacity = 1,
            ItemLabelIdleOpacity = 1,
            ItemLabelHoverOpacity = 1,
            SecondaryTextIdleOpacity = 1,
            SecondaryTextHoverOpacity = 1,
            IsBorderless = false,
            IsLowPresence = false
        };
    }
}
