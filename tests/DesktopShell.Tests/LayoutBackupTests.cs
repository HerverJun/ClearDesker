using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class LayoutBackupTests
{
    [Fact]
    public void LayoutBackupCodec_RoundTripsPortableJson()
    {
        var box = new BoxDefinition
        {
            Id = "box-portal",
            Title = "Portal",
            Kind = BoxKind.Portal,
            PortalPath = @"C:\Temp",
            Bounds = new BoxBounds(10, 20, 300, 220),
            SortMode = SortMode.ModifiedTime,
            ViewMode = BoxViewMode.CompactList,
            IsLocked = true,
            Style = new BoxStyle
            {
                AccentColor = "#123456",
                HeaderColor = "#234567",
                BackgroundColor = "#F8F8F8",
                BackgroundImagePath = @"C:\Images\portal.jpg",
                Opacity = 0.61
            }
        };
        var backup = LayoutBackupCodec.Create(WorkspaceDefaults.DefaultWorkspaceId, "primary:DISPLAY1", [box]);

        var json = LayoutBackupCodec.Serialize(backup);
        var loaded = LayoutBackupCodec.Deserialize(json);
        var normalized = LayoutBackupCodec.NormalizeImportedBoxes(loaded, "workspace-imported");

        Assert.Contains("\"format\": \"ClearDesker.LayoutBackup\"", json);
        Assert.Contains("\"exportedBy\": \"ClearDesker\"", json);
        Assert.Contains("\"kind\": \"portal\"", json);
        Assert.Contains("\"viewMode\": \"compactList\"", json);
        Assert.Contains("\"isLocked\": true", json);
        Assert.Contains("\"backgroundImagePath\": \"C:\\\\Images\\\\portal.jpg\"", json);
        Assert.Equal(BoxKind.Portal, loaded.Boxes[0].Kind);
        Assert.Equal(BoxViewMode.CompactList, loaded.Boxes[0].ViewMode);
        Assert.True(loaded.Boxes[0].IsLocked);
        Assert.Equal(@"C:\Images\portal.jpg", loaded.Boxes[0].Style.BackgroundImagePath);
        Assert.Equal("workspace-imported", normalized[0].WorkspaceId);
        Assert.True(normalized[0].IsLocked);
        Assert.Equal(@"C:\Images\portal.jpg", normalized[0].Style.BackgroundImagePath);
        Assert.Equal(0, normalized[0].ZIndex);
        Assert.Equal(0.61, normalized[0].Style.Opacity);
    }

    [Fact]
    public void LayoutBackupCodec_RoundTripsTextBoxNotes()
    {
        var box = new BoxDefinition
        {
            Id = "box-notes",
            Title = "Notes",
            Kind = BoxKind.Text,
            Bounds = new BoxBounds(10, 20, 320, 240)
        };
        var note = new NoteItem
        {
            Id = "note-one",
            BoxId = box.Id,
            Text = "Ship the reversible backup",
            IsChecked = true,
            OrderIndex = 2
        };
        var backup = LayoutBackupCodec.Create(WorkspaceDefaults.DefaultWorkspaceId, "primary:DISPLAY1", [box], [note]);

        var json = LayoutBackupCodec.Serialize(backup);
        var loaded = LayoutBackupCodec.Deserialize(json);

        Assert.Equal(2, loaded.Version);
        Assert.Contains("\"notes\"", json);
        var loadedNote = Assert.Single(loaded.Notes);
        Assert.Equal("note-one", loadedNote.Id);
        Assert.True(loadedNote.IsChecked);
        Assert.Equal("Ship the reversible backup", loadedNote.Text);
    }

    [Fact]
    public void LayoutBackupCodec_RoundTripsSmallIconViewMode()
    {
        var box = new BoxDefinition
        {
            Id = "box-dense",
            Title = "Dense",
            ViewMode = BoxViewMode.SmallIconGrid,
            Bounds = new BoxBounds(10, 20, 320, 240)
        };

        var json = LayoutBackupCodec.Serialize(LayoutBackupCodec.Create(WorkspaceDefaults.DefaultWorkspaceId, "primary:DISPLAY1", [box]));
        var loaded = LayoutBackupCodec.Deserialize(json);

        Assert.Contains("\"viewMode\": \"smallIconGrid\"", json);
        Assert.Equal(BoxViewMode.SmallIconGrid, loaded.Boxes[0].ViewMode);
    }

    [Fact]
    public void LayoutBackupCodec_ReadsVersion1BackupWithoutNotes()
    {
        var json = """
            {
              "format": "HerverDesk.LayoutBackup",
              "version": 1,
              "exportedBy": "HerverDesk",
              "exportedUtc": "2026-07-05T00:00:00Z",
              "workspaceId": "workspace-default",
              "monitorSignature": "primary:DISPLAY1",
              "boxes": [
                {
                  "id": "box-one",
                  "workspaceId": "workspace-default",
                  "title": "Inbox",
                  "kind": "standard",
                  "bounds": { "x": 10, "y": 20, "width": 320, "height": 240 },
                  "state": "expanded",
                  "sortMode": "manual",
                  "viewMode": "iconGrid",
                  "style": { "accentColor": "#2F6B5F", "headerColor": "#1F2933", "backgroundColor": "#F7FAFC", "opacity": 0.42 },
                  "portalPath": null,
                  "zIndex": 0
                }
              ]
            }
            """;

        var loaded = LayoutBackupCodec.Deserialize(json);

        Assert.Equal(1, loaded.Version);
        Assert.Empty(loaded.Notes);
    }

    [Fact]
    public void LayoutBackupCodec_RejectsDuplicateBoxIds()
    {
        var backup = new LayoutBackup
        {
            Boxes =
            [
                new BoxDefinition { Id = "box-same", Title = "One" },
                new BoxDefinition { Id = "box-same", Title = "Two" }
            ]
        };

        Assert.Throws<InvalidDataException>(() => LayoutBackupCodec.Serialize(backup));
    }

    [Fact]
    public void LayoutBackupCodec_NormalizeImportedBoxes_MakesStandardBackingFolderNamesUnique()
    {
        var backup = new LayoutBackup
        {
            Boxes =
            [
                new BoxDefinition { Id = "box-one", Title = "A_B", Kind = BoxKind.Standard },
                new BoxDefinition { Id = "box-two", Title = "A:B", Kind = BoxKind.Standard },
                new BoxDefinition { Id = "box-portal", Title = "A_B", Kind = BoxKind.Portal }
            ]
        };

        var normalized = LayoutBackupCodec.NormalizeImportedBoxes(backup, WorkspaceDefaults.DefaultWorkspaceId);

        Assert.Equal("A_B", normalized[0].Title);
        Assert.Equal("A:B 2", normalized[1].Title);
        Assert.Equal("A_B", normalized[2].Title);
    }

    [Fact]
    public void LayoutBackupCodec_RejectsDuplicateNoteIds()
    {
        var box = new BoxDefinition { Id = "box-notes", Title = "Notes", Kind = BoxKind.Text };
        var backup = new LayoutBackup
        {
            Boxes = [box],
            Notes =
            [
                new NoteItem { Id = "note-same", BoxId = box.Id, Text = "One" },
                new NoteItem { Id = "note-same", BoxId = box.Id, Text = "Two" }
            ]
        };

        Assert.Throws<InvalidDataException>(() => LayoutBackupCodec.Serialize(backup));
    }

    [Fact]
    public void LayoutBackupCodec_RejectsNotesForNonTextBoxes()
    {
        var backup = new LayoutBackup
        {
            Boxes = [new BoxDefinition { Id = "box-standard", Title = "Inbox", Kind = BoxKind.Standard }],
            Notes = [new NoteItem { Id = "note-one", BoxId = "box-standard", Text = "Not allowed" }]
        };

        Assert.Throws<InvalidDataException>(() => LayoutBackupCodec.Serialize(backup));
    }
}
