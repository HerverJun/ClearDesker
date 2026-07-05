using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class BoxItemFileOperationPolicyTests
{
    [Theory]
    [InlineData(ItemKind.File)]
    [InlineData(ItemKind.Directory)]
    [InlineData(ItemKind.Shortcut)]
    public void CanRename_AllowsStandardFilesystemItems(ItemKind itemKind)
    {
        Assert.True(BoxItemFileOperationPolicy.CanRename(BoxKind.Standard, itemKind));
    }

    [Theory]
    [InlineData(BoxKind.Portal)]
    [InlineData(BoxKind.Text)]
    public void CanRename_BlocksReadOnlyBoxItems(BoxKind boxKind)
    {
        Assert.False(BoxItemFileOperationPolicy.CanRename(boxKind, ItemKind.File));
        Assert.False(BoxItemFileOperationPolicy.CanRename(boxKind, ItemKind.Directory));
        Assert.False(BoxItemFileOperationPolicy.CanRename(boxKind, ItemKind.Shortcut));
    }

    [Fact]
    public void CanRename_BlocksNotes()
    {
        Assert.False(BoxItemFileOperationPolicy.CanRename(BoxKind.Standard, ItemKind.Note));
    }
}
