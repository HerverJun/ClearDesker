using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class QuickAccessIndexTests
{
    [Fact]
    public void Search_PrefersDisplayNameMatchesOverPathMatches()
    {
        var older = DateTimeOffset.UtcNow.AddHours(-1);
        var entries = new[]
        {
            new QuickAccessEntry("Report.xlsx", @"C:\Users\A\Desktop\Reports\Report.xlsx", "Documents", ItemKind.File, "12 KB", older),
            new QuickAccessEntry("Notes.txt", @"C:\Users\A\Desktop\Reports\Notes.txt", "Inbox", ItemKind.File, "1 KB", DateTimeOffset.UtcNow)
        };

        var results = QuickAccessIndex.Search(entries, "report");

        Assert.Equal("Report.xlsx", results[0].DisplayName);
    }

    [Fact]
    public void Search_EmptyQueryReturnsRecentItems()
    {
        var entries = new[]
        {
            new QuickAccessEntry("Old.txt", @"C:\Temp\Old.txt", "Inbox", ItemKind.File, "1 KB", DateTimeOffset.UtcNow.AddDays(-3)),
            new QuickAccessEntry("New.txt", @"C:\Temp\New.txt", "Inbox", ItemKind.File, "1 KB", DateTimeOffset.UtcNow)
        };

        var results = QuickAccessIndex.Search(entries, "");

        Assert.Equal("New.txt", results[0].DisplayName);
    }

    [Fact]
    public void Normalize_DeduplicatesByPathAndKeepsNewest()
    {
        var entries = new[]
        {
            new QuickAccessEntry("File.txt", @"C:\Temp\File.txt", "Inbox", ItemKind.File, "old", DateTimeOffset.UtcNow.AddDays(-2)),
            new QuickAccessEntry("File.txt", @"C:\Temp\File.txt", "Portal", ItemKind.File, "new", DateTimeOffset.UtcNow)
        };

        var normalized = QuickAccessIndex.Normalize(entries);

        var entry = Assert.Single(normalized);
        Assert.Equal("new", entry.Detail);
    }

    [Fact]
    public void Search_MatchesHiddenNoteBody()
    {
        var entries = new[]
        {
            new QuickAccessEntry("Call supplier", "note:one", "Notes", ItemKind.Note, "open", DateTimeOffset.UtcNow, "Call supplier about the replacement keyboard"),
            new QuickAccessEntry("Budget.xlsx", @"C:\Temp\Budget.xlsx", "Documents", ItemKind.File, "12 KB", DateTimeOffset.UtcNow)
        };

        var results = QuickAccessIndex.Search(entries, "keyboard");

        var result = Assert.Single(results);
        Assert.Equal(ItemKind.Note, result.Kind);
        Assert.Equal("note:one", result.Path);
    }

    [Fact]
    public void Factory_BuildsSearchableEntriesFromFileDescriptors()
    {
        var descriptor = new ItemDescriptor
        {
            CanonicalPath = @"C:\Users\A\Desktop\Projects\archive.zip",
            DisplayName = "archive.zip",
            Kind = ItemKind.File,
            SizeBytes = 2048,
            ModifiedUtc = DateTimeOffset.UtcNow,
            SourceRoot = @"C:\Users\A\Desktop\Projects"
        };

        var entry = QuickAccessEntryFactory.FromItemDescriptor(descriptor, "Projects");
        var results = QuickAccessIndex.Search([entry], "archive");

        var result = Assert.Single(results);
        Assert.Equal("archive.zip", result.DisplayName);
        Assert.Equal("Projects", result.SourceName);
        Assert.Equal("2 KB", result.Detail);
    }

    [Fact]
    public void Factory_PreservesPendingDetailOverride()
    {
        var descriptor = new ItemDescriptor
        {
            CanonicalPath = @"C:\Users\A\Desktop\download.crdownload",
            DisplayName = "download.crdownload",
            Kind = ItemKind.File,
            SizeBytes = 4096,
            ModifiedUtc = DateTimeOffset.UtcNow,
            SourceRoot = @"C:\Users\A\Desktop"
        };

        var entry = QuickAccessEntryFactory.FromItemDescriptor(descriptor, "Inbox", "pending");

        Assert.Equal("pending", entry.Detail);
    }

    [Fact]
    public void Factory_BuildsSearchableStandardBoxFolderEntry()
    {
        var entry = QuickAccessEntryFactory.FromStandardBoxFolder(
            "box-projects",
            "Projects",
            @"C:\Users\A\Desktop\Projects",
            DateTimeOffset.UtcNow);

        Assert.Equal("Projects folder", entry.DisplayName);
        Assert.Equal("box folder", entry.Detail);
        Assert.Equal(ItemKind.Directory, entry.Kind);
        Assert.Equal(QuickAccessTargetKind.StandardBoxFolder, entry.TargetKind);
        Assert.Equal("box-projects", entry.SourceBoxId);

        var result = Assert.Single(QuickAccessIndex.Search([entry], "backing"));
        Assert.Equal(entry, result);
    }

    [Fact]
    public void Factory_BuildsSearchablePortalCurrentFolderEntry()
    {
        var entry = QuickAccessEntryFactory.FromPortalCurrentFolder(
            "box-assets",
            "Assets",
            @"D:\Assets\Icons",
            @"Assets\Icons",
            DateTimeOffset.UtcNow);

        Assert.Equal("Assets current folder", entry.DisplayName);
        Assert.Equal("portal folder", entry.Detail);
        Assert.Equal(ItemKind.Directory, entry.Kind);
        Assert.Equal(QuickAccessTargetKind.PortalCurrentFolder, entry.TargetKind);
        Assert.Equal("box-assets", entry.SourceBoxId);

        var result = Assert.Single(QuickAccessIndex.Search([entry], "icons"));
        Assert.Equal(entry, result);
    }
}
