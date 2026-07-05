namespace DesktopShell.Core;

public static class BoxItemIconLoadPolicy
{
    public static bool ShouldLoadIcons(bool isOverlayVisible, bool forceRender)
    {
        return isOverlayVisible || forceRender;
    }
}
