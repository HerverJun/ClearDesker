namespace DesktopShell.Core;

public static class OverlayRenderPolicy
{
    public static bool ShouldRenderVisualTree(bool isVisible, bool force)
    {
        return force || isVisible;
    }
}
