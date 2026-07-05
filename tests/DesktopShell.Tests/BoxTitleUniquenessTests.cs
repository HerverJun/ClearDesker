using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class BoxTitleUniquenessTests
{
    [Fact]
    public void MakeUniqueStandardBoxTitle_AppendsSuffixForDuplicateStandardBoxTitle()
    {
        var boxes = new[]
        {
            new BoxDefinition { Id = "box-inbox", Title = "Inbox", Kind = BoxKind.Standard }
        };

        var title = BoxTitleUniqueness.MakeUniqueStandardBoxTitle("Inbox", boxes);

        Assert.Equal("Inbox 2", title);
    }

    [Fact]
    public void MakeUniqueStandardBoxTitle_UsesDirectoryNameCollisionRules()
    {
        var boxes = new[]
        {
            new BoxDefinition { Id = "box-existing", Title = "A_B", Kind = BoxKind.Standard }
        };

        var title = BoxTitleUniqueness.MakeUniqueStandardBoxTitle("A:B", boxes);

        Assert.Equal("A:B 2", title);
    }

    [Fact]
    public void MakeUniqueStandardBoxTitle_IgnoresCurrentStandardBoxWhenRenaming()
    {
        var boxes = new[]
        {
            new BoxDefinition { Id = "box-current", Title = "Projects", Kind = BoxKind.Standard }
        };

        var title = BoxTitleUniqueness.MakeUniqueStandardBoxTitle("Projects", boxes, "box-current");

        Assert.Equal("Projects", title);
    }

    [Fact]
    public void MakeUniqueStandardBoxTitle_IgnoresNonStandardBoxTitles()
    {
        var boxes = new[]
        {
            new BoxDefinition { Id = "box-portal", Title = "Projects", Kind = BoxKind.Portal },
            new BoxDefinition { Id = "box-notes", Title = "Projects", Kind = BoxKind.Text }
        };

        var title = BoxTitleUniqueness.MakeUniqueStandardBoxTitle("Projects", boxes);

        Assert.Equal("Projects", title);
    }

    [Fact]
    public void EnsureUniqueStandardBoxTitles_RenamesOnlyCollidingStandardBoxesInOrder()
    {
        var boxes = new[]
        {
            new BoxDefinition { Id = "box-first", Title = "Inbox", Kind = BoxKind.Standard },
            new BoxDefinition { Id = "box-second", Title = "Inbox", Kind = BoxKind.Standard },
            new BoxDefinition { Id = "box-portal", Title = "Inbox", Kind = BoxKind.Portal }
        };

        var normalized = BoxTitleUniqueness.EnsureUniqueStandardBoxTitles(boxes);

        Assert.Equal("Inbox", normalized[0].Title);
        Assert.Equal("Inbox 2", normalized[1].Title);
        Assert.Equal("Inbox", normalized[2].Title);
    }
}
