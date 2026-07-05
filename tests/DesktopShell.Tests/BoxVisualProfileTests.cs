using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class BoxVisualProfileTests
{
    [Fact]
    public void LowPresenceProfile_RemovesBoxChrome()
    {
        var profile = BoxVisualProfile.From(new BoxStyle { Opacity = 0.42 }, lowPresenceMode: true);

        Assert.True(profile.IsLowPresence);
        Assert.True(profile.IsBorderless);
        Assert.Equal(0, profile.BodyOpacity);
        Assert.Equal(0, profile.HeaderOpacity);
        Assert.Equal(0, profile.TileOpacity);
        Assert.Equal(0, profile.BorderOpacity);
        Assert.Equal(0, profile.ShadowOpacity);
        Assert.True(profile.CommandBarIdleOpacity < profile.CommandBarHoverOpacity);
        Assert.Equal(0, profile.HeaderActionsIdleOpacity);
        Assert.Equal(1, profile.HeaderActionsHoverOpacity);
        Assert.Equal(0, profile.ResizeGripIdleOpacity);
        Assert.Equal(1, profile.ResizeGripHoverOpacity);
        Assert.True(profile.HeaderTitleIdleOpacity < profile.HeaderTitleHoverOpacity);
        Assert.True(profile.ItemLabelIdleOpacity < profile.ItemLabelHoverOpacity);
        Assert.True(profile.SecondaryTextIdleOpacity < profile.SecondaryTextHoverOpacity);
        Assert.True(profile.ItemLabelIdleOpacity <= 0.2);
        Assert.Equal(0, profile.SecondaryTextIdleOpacity);
    }

    [Fact]
    public void NormalProfile_KeepsVisibleChrome()
    {
        var profile = BoxVisualProfile.From(new BoxStyle { Opacity = 0.42 }, lowPresenceMode: false);

        Assert.False(profile.IsLowPresence);
        Assert.False(profile.IsBorderless);
        Assert.True(profile.BodyOpacity > 0);
        Assert.True(profile.BorderOpacity > 0);
        Assert.True(profile.ShadowOpacity > 0);
        Assert.Equal(1, profile.HeaderActionsIdleOpacity);
        Assert.Equal(1, profile.HeaderActionsHoverOpacity);
        Assert.Equal(1, profile.ResizeGripIdleOpacity);
        Assert.Equal(1, profile.ResizeGripHoverOpacity);
        Assert.Equal(1, profile.HeaderTitleIdleOpacity);
        Assert.Equal(1, profile.HeaderTitleHoverOpacity);
        Assert.Equal(1, profile.ItemLabelIdleOpacity);
        Assert.Equal(1, profile.ItemLabelHoverOpacity);
        Assert.Equal(1, profile.SecondaryTextIdleOpacity);
        Assert.Equal(1, profile.SecondaryTextHoverOpacity);
    }
}
