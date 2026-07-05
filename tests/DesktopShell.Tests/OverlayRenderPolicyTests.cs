using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class OverlayRenderPolicyTests
{
    [Fact]
    public void HiddenOverlay_DefersNormalVisualTreeRender()
    {
        Assert.False(OverlayRenderPolicy.ShouldRenderVisualTree(isVisible: false, force: false));
    }

    [Fact]
    public void VisibleOverlay_AllowsNormalVisualTreeRender()
    {
        Assert.True(OverlayRenderPolicy.ShouldRenderVisualTree(isVisible: true, force: false));
    }

    [Fact]
    public void ForceRender_AllowsRenderWhileHidden()
    {
        Assert.True(OverlayRenderPolicy.ShouldRenderVisualTree(isVisible: false, force: true));
    }

    [Fact]
    public void HiddenOverlay_DefersShellIconLoading()
    {
        Assert.False(BoxItemIconLoadPolicy.ShouldLoadIcons(isOverlayVisible: false, forceRender: false));
    }

    [Fact]
    public void VisibleOverlay_AllowsShellIconLoading()
    {
        Assert.True(BoxItemIconLoadPolicy.ShouldLoadIcons(isOverlayVisible: true, forceRender: false));
    }

    [Fact]
    public void ForceRender_LoadsShellIconsBeforeShowing()
    {
        Assert.True(BoxItemIconLoadPolicy.ShouldLoadIcons(isOverlayVisible: false, forceRender: true));
    }
}
