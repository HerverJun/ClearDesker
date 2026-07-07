using DesktopShell.Core;
using DesktopShell.Storage;

namespace DesktopShell.Tests;

public sealed class StorageTests
{
    [Fact]
    public void AppDataPaths_CreateDefaultHonorsRootOverrideEnvironment()
    {
        using var temp = new TempDirectory();
        var previous = Environment.GetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable);
        var previousLegacy = Environment.GetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable);
        try
        {
            Environment.SetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable, temp.Path);
            Environment.SetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable, null);

            var paths = AppDataPaths.CreateDefault();

            Assert.Equal(Path.GetFullPath(temp.Path).TrimEnd(Path.DirectorySeparatorChar), Path.GetFullPath(paths.RootDirectory).TrimEnd(Path.DirectorySeparatorChar));
            Assert.EndsWith(Path.Combine("config", "settings.json"), paths.SettingsPath);
        }
        finally
        {
            Environment.SetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable, previous);
            Environment.SetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable, previousLegacy);
        }
    }

    [Fact]
    public void AppDataPaths_CreateDefaultHonorsLegacyRootOverrideEnvironment()
    {
        using var temp = new TempDirectory();
        var previous = Environment.GetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable);
        var previousLegacy = Environment.GetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable);
        try
        {
            Environment.SetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable, null);
            Environment.SetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable, temp.Path);

            var paths = AppDataPaths.CreateDefault();

            Assert.Equal(Path.GetFullPath(temp.Path).TrimEnd(Path.DirectorySeparatorChar), Path.GetFullPath(paths.RootDirectory).TrimEnd(Path.DirectorySeparatorChar));
        }
        finally
        {
            Environment.SetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable, previous);
            Environment.SetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable, previousLegacy);
        }
    }

    [Fact]
    public void AppDataPaths_CreateIgnoresRootOverrideEnvironment()
    {
        using var temp = new TempDirectory();
        using var explicitRoot = new TempDirectory();
        var previous = Environment.GetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable);
        var previousLegacy = Environment.GetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable);
        try
        {
            Environment.SetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable, temp.Path);
            Environment.SetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable, temp.Path);

            var paths = AppDataPaths.Create(explicitRoot.Path);

            Assert.Equal(Path.GetFullPath(explicitRoot.Path).TrimEnd(Path.DirectorySeparatorChar), Path.GetFullPath(paths.RootDirectory).TrimEnd(Path.DirectorySeparatorChar));
        }
        finally
        {
            Environment.SetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable, previous);
            Environment.SetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable, previousLegacy);
        }
    }

    [Fact]
    public async Task AppDataMigration_OffersLegacyCopyOnlyWhenCurrentHasNoData()
    {
        using var currentRoot = new TempDirectory();
        using var legacyRoot = new TempDirectory();
        var current = AppDataPaths.Create(Path.Combine(currentRoot.Path, "ClearDesker"));
        var legacy = AppDataPaths.Create(Path.Combine(legacyRoot.Path, "HerverDesk"));
        legacy.EnsureCreated();
        await File.WriteAllTextAsync(legacy.SettingsPath, "{}");

        var candidate = AppDataMigration.Evaluate(current, legacy);

        Assert.True(candidate.ShouldOfferMigration);

        current.EnsureCreated();
        await File.WriteAllTextAsync(current.SettingsPath, "{}");
        var blocked = AppDataMigration.Evaluate(current, legacy);

        Assert.False(blocked.ShouldOfferMigration);
    }

    [Fact]
    public async Task AppDataMigration_CopiesLegacyDataWithoutDeletingSource()
    {
        using var currentRoot = new TempDirectory();
        using var legacyRoot = new TempDirectory();
        var current = AppDataPaths.Create(Path.Combine(currentRoot.Path, "ClearDesker"));
        var legacy = AppDataPaths.Create(Path.Combine(legacyRoot.Path, "HerverDesk"));
        legacy.EnsureCreated();
        await File.WriteAllTextAsync(legacy.SettingsPath, "{\"startWithWindows\":false}");
        await File.WriteAllTextAsync(legacy.DatabasePath, "legacy db");
        var nestedBackup = Path.Combine(legacy.BackupDirectory, "settings.json.legacy.bad");
        await File.WriteAllTextAsync(nestedBackup, "bad settings");

        AppDataMigration.CopyLegacyData(AppDataMigration.Evaluate(current, legacy));

        Assert.True(File.Exists(current.SettingsPath));
        Assert.True(File.Exists(current.DatabasePath));
        Assert.True(File.Exists(Path.Combine(current.BackupDirectory, "settings.json.legacy.bad")));
        Assert.True(File.Exists(legacy.SettingsPath));
        Assert.True(File.Exists(legacy.DatabasePath));
    }

    [Fact]
    public async Task SqliteStore_CreatesSchemaAndPersistsBoxes()
    {
        using var temp = new TempDirectory();
        var paths = AppDataPaths.Create(temp.Path);
        var store = new SqliteStateStore(paths);
        await store.InitializeAsync();
        var box = new BoxDefinition { Title = "Persisted", Bounds = new BoxBounds(1, 2, 300, 200) };

        await store.UpsertBoxAsync(box);
        var boxes = await store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId);

        var loaded = Assert.Single(boxes);
        Assert.Equal("Persisted", loaded.Title);
        Assert.Equal(300, loaded.Bounds.Width);
        Assert.False(loaded.IsLocked);
    }

    [Fact]
    public async Task SqliteStore_BacksUpCorruptDatabaseAndRecreates()
    {
        using var temp = new TempDirectory();
        var paths = AppDataPaths.Create(temp.Path);
        paths.EnsureCreated();
        await File.WriteAllTextAsync(paths.DatabasePath, "not sqlite");
        var store = new SqliteStateStore(paths);

        await store.InitializeAsync();

        Assert.True(File.Exists(paths.DatabasePath));
        var backupRoot = Path.Combine(paths.DataDirectory, "backups");
        Assert.True(Directory.EnumerateFiles(backupRoot, "*.bad").Any());
    }

    [Fact]
    public async Task SqliteStore_MigratesVersion1BoxesToViewMode()
    {
        using var temp = new TempDirectory();
        var paths = AppDataPaths.Create(temp.Path);
        paths.EnsureCreated();
        await using (var connection = new Microsoft.Data.Sqlite.SqliteConnection($"Data Source={paths.DatabasePath};Pooling=False"))
        {
            await connection.OpenAsync();
            await using var command = connection.CreateCommand();
            command.CommandText = """
                CREATE TABLE workspace (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    is_default INTEGER NOT NULL DEFAULT 0,
                    created_utc TEXT NOT NULL
                );
                CREATE TABLE box (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    kind INTEGER NOT NULL,
                    x REAL NOT NULL,
                    y REAL NOT NULL,
                    width REAL NOT NULL,
                    height REAL NOT NULL,
                    state INTEGER NOT NULL,
                    sort_mode INTEGER NOT NULL,
                    style_json TEXT NOT NULL,
                    portal_path TEXT NULL,
                    z_index INTEGER NOT NULL DEFAULT 0,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE rule (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    priority INTEGER NOT NULL,
                    enabled INTEGER NOT NULL,
                    matcher_json TEXT NOT NULL,
                    target_box_id TEXT NOT NULL,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE layout_snapshot (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    monitor_signature TEXT NOT NULL,
                    created_utc TEXT NOT NULL,
                    snapshot_json TEXT NOT NULL
                );
                CREATE TABLE audit_log (
                    id TEXT PRIMARY KEY,
                    timestamp_utc TEXT NOT NULL,
                    category TEXT NOT NULL,
                    action TEXT NOT NULL,
                    result TEXT NOT NULL,
                    rule_id TEXT NULL,
                    old_path TEXT NULL,
                    new_path TEXT NULL,
                    failure_reason TEXT NULL,
                    reason TEXT NOT NULL
                );
                INSERT INTO workspace (id, name, is_default, created_utc)
                VALUES ('workspace-default', 'Default', 1, '2026-01-01T00:00:00Z');
                INSERT INTO box (id, workspace_id, title, kind, x, y, width, height, state, sort_mode, style_json, portal_path, z_index, updated_utc)
                VALUES ('box-old', 'workspace-default', 'Old', 0, 1, 2, 300, 200, 0, 1, '{"accentColor":"#2F6B5F","headerColor":"#1F2933","backgroundColor":"#F7FAFC","opacity":0.42}', NULL, 0, '2026-01-01T00:00:00Z');
                PRAGMA user_version = 1;
                """;
            await command.ExecuteNonQueryAsync();
        }

        var store = new SqliteStateStore(paths);
        await store.InitializeAsync();

        var loaded = Assert.Single(await store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId));
        Assert.Equal("Old", loaded.Title);
        Assert.Equal(BoxViewMode.IconGrid, loaded.ViewMode);
    }

    [Fact]
    public async Task SqliteStore_MigratesVersion2DatabaseToNotes()
    {
        using var temp = new TempDirectory();
        var paths = AppDataPaths.Create(temp.Path);
        paths.EnsureCreated();
        await using (var connection = new Microsoft.Data.Sqlite.SqliteConnection($"Data Source={paths.DatabasePath};Pooling=False"))
        {
            await connection.OpenAsync();
            await using var command = connection.CreateCommand();
            command.CommandText = """
                CREATE TABLE workspace (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    is_default INTEGER NOT NULL DEFAULT 0,
                    created_utc TEXT NOT NULL
                );
                CREATE TABLE box (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    kind INTEGER NOT NULL,
                    x REAL NOT NULL,
                    y REAL NOT NULL,
                    width REAL NOT NULL,
                    height REAL NOT NULL,
                    state INTEGER NOT NULL,
                    sort_mode INTEGER NOT NULL,
                    view_mode INTEGER NOT NULL DEFAULT 0,
                    style_json TEXT NOT NULL,
                    portal_path TEXT NULL,
                    z_index INTEGER NOT NULL DEFAULT 0,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE rule (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    priority INTEGER NOT NULL,
                    enabled INTEGER NOT NULL,
                    matcher_json TEXT NOT NULL,
                    target_box_id TEXT NOT NULL,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE layout_snapshot (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    monitor_signature TEXT NOT NULL,
                    created_utc TEXT NOT NULL,
                    snapshot_json TEXT NOT NULL
                );
                CREATE TABLE audit_log (
                    id TEXT PRIMARY KEY,
                    timestamp_utc TEXT NOT NULL,
                    category TEXT NOT NULL,
                    action TEXT NOT NULL,
                    result TEXT NOT NULL,
                    rule_id TEXT NULL,
                    old_path TEXT NULL,
                    new_path TEXT NULL,
                    failure_reason TEXT NULL,
                    reason TEXT NOT NULL
                );
                INSERT INTO workspace (id, name, is_default, created_utc)
                VALUES ('workspace-default', 'Default', 1, '2026-01-01T00:00:00Z');
                INSERT INTO box (id, workspace_id, title, kind, x, y, width, height, state, sort_mode, view_mode, style_json, portal_path, z_index, updated_utc)
                VALUES ('box-text', 'workspace-default', 'Notes', 2, 1, 2, 300, 220, 0, 1, 1, '{"accentColor":"#2F6B5F","headerColor":"#1F2933","backgroundColor":"#F7FAFC","opacity":0.42}', NULL, 0, '2026-01-01T00:00:00Z');
                PRAGMA user_version = 2;
                """;
            await command.ExecuteNonQueryAsync();
        }

        var store = new SqliteStateStore(paths);
        await store.InitializeAsync();
        await store.UpsertNoteAsync(new NoteItem { BoxId = "box-text", Text = "Migrated note" });

        var note = Assert.Single(await store.GetNotesAsync("box-text"));
        Assert.Equal("Migrated note", note.Text);
    }

    [Fact]
    public async Task SqliteStore_MigratesVersion3DatabaseToBoxLockState()
    {
        using var temp = new TempDirectory();
        var paths = AppDataPaths.Create(temp.Path);
        paths.EnsureCreated();
        await using (var connection = new Microsoft.Data.Sqlite.SqliteConnection($"Data Source={paths.DatabasePath};Pooling=False"))
        {
            await connection.OpenAsync();
            await using var command = connection.CreateCommand();
            command.CommandText = """
                CREATE TABLE workspace (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    is_default INTEGER NOT NULL DEFAULT 0,
                    created_utc TEXT NOT NULL
                );
                CREATE TABLE box (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    kind INTEGER NOT NULL,
                    x REAL NOT NULL,
                    y REAL NOT NULL,
                    width REAL NOT NULL,
                    height REAL NOT NULL,
                    state INTEGER NOT NULL,
                    sort_mode INTEGER NOT NULL,
                    view_mode INTEGER NOT NULL DEFAULT 0,
                    style_json TEXT NOT NULL,
                    portal_path TEXT NULL,
                    z_index INTEGER NOT NULL DEFAULT 0,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE note_item (
                    id TEXT PRIMARY KEY,
                    box_id TEXT NOT NULL,
                    text TEXT NOT NULL,
                    is_checked INTEGER NOT NULL DEFAULT 0,
                    order_index INTEGER NOT NULL DEFAULT 0,
                    created_utc TEXT NOT NULL,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE rule (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    priority INTEGER NOT NULL,
                    enabled INTEGER NOT NULL,
                    matcher_json TEXT NOT NULL,
                    target_box_id TEXT NOT NULL,
                    updated_utc TEXT NOT NULL
                );
                CREATE TABLE layout_snapshot (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    monitor_signature TEXT NOT NULL,
                    created_utc TEXT NOT NULL,
                    snapshot_json TEXT NOT NULL
                );
                CREATE TABLE audit_log (
                    id TEXT PRIMARY KEY,
                    timestamp_utc TEXT NOT NULL,
                    category TEXT NOT NULL,
                    action TEXT NOT NULL,
                    result TEXT NOT NULL,
                    rule_id TEXT NULL,
                    old_path TEXT NULL,
                    new_path TEXT NULL,
                    failure_reason TEXT NULL,
                    reason TEXT NOT NULL
                );
                INSERT INTO workspace (id, name, is_default, created_utc)
                VALUES ('workspace-default', 'Default', 1, '2026-01-01T00:00:00Z');
                INSERT INTO box (id, workspace_id, title, kind, x, y, width, height, state, sort_mode, view_mode, style_json, portal_path, z_index, updated_utc)
                VALUES ('box-v3', 'workspace-default', 'Unlocked', 0, 1, 2, 300, 200, 0, 1, 2, '{"accentColor":"#2F6B5F","headerColor":"#1F2933","backgroundColor":"#F7FAFC","opacity":0.42}', NULL, 0, '2026-01-01T00:00:00Z');
                PRAGMA user_version = 3;
                """;
            await command.ExecuteNonQueryAsync();
        }

        var store = new SqliteStateStore(paths);
        await store.InitializeAsync();

        var loaded = Assert.Single(await store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId));
        Assert.Equal("Unlocked", loaded.Title);
        Assert.False(loaded.IsLocked);
    }

    [Fact]
    public async Task SqliteStore_PersistsBoxLockState()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var box = new BoxDefinition
        {
            Title = "Pinned",
            IsLocked = true
        };

        await store.UpsertBoxAsync(box);

        var loaded = Assert.Single(await store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId));
        Assert.True(loaded.IsLocked);
    }

    [Fact]
    public async Task SqliteStore_PersistsBoxBackgroundImagePath()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var box = new BoxDefinition
        {
            Title = "Visual",
            Style = new BoxStyle
            {
                BackgroundImagePath = @"C:\Images\visual.png",
                Opacity = 0.58
            }
        };

        await store.UpsertBoxAsync(box);

        var loaded = Assert.Single(await store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId));
        Assert.Equal(@"C:\Images\visual.png", loaded.Style.BackgroundImagePath);
        Assert.Equal(0.58, loaded.Style.Opacity);
    }

    [Fact]
    public async Task SqliteStore_PersistsTextBoxNotes()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var box = new BoxDefinition { Id = "box-notes", Title = "Notes", Kind = BoxKind.Text };
        var created = DateTimeOffset.UtcNow.AddMinutes(-5);
        var note = new NoteItem
        {
            Id = "note-one",
            BoxId = box.Id,
            Text = "Call supplier",
            IsChecked = true,
            OrderIndex = 3,
            CreatedUtc = created,
            UpdatedUtc = created.AddMinutes(1)
        };

        await store.UpsertBoxAsync(box);
        await store.UpsertNoteAsync(note);

        var loaded = Assert.Single(await store.GetNotesAsync(box.Id));
        Assert.Equal("Call supplier", loaded.Text);
        Assert.True(loaded.IsChecked);
        Assert.Equal(3, loaded.OrderIndex);
    }

    [Fact]
    public async Task SqliteStore_PersistsSmallIconViewMode()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var box = new BoxDefinition
        {
            Title = "Dense",
            ViewMode = BoxViewMode.SmallIconGrid
        };

        await store.UpsertBoxAsync(box);

        var loaded = Assert.Single(await store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId));
        Assert.Equal(BoxViewMode.SmallIconGrid, loaded.ViewMode);
    }

    [Fact]
    public async Task SqliteStore_DeletingBoxRemovesNotes()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var box = new BoxDefinition { Id = "box-notes", Title = "Notes", Kind = BoxKind.Text };

        await store.UpsertBoxAsync(box);
        await store.UpsertNoteAsync(new NoteItem { Id = "note-one", BoxId = box.Id, Text = "Remove me" });
        await store.DeleteBoxAsync(box.Id);

        Assert.Empty(await store.GetNotesAsync(box.Id));
    }

    [Fact]
    public async Task SqliteStore_DeletesNotesForSingleBox()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var first = new BoxDefinition { Id = "box-first", Title = "First", Kind = BoxKind.Text };
        var second = new BoxDefinition { Id = "box-second", Title = "Second", Kind = BoxKind.Text };

        await store.UpsertBoxAsync(first);
        await store.UpsertBoxAsync(second);
        await store.UpsertNoteAsync(new NoteItem { Id = "note-first", BoxId = first.Id, Text = "Delete" });
        await store.UpsertNoteAsync(new NoteItem { Id = "note-second", BoxId = second.Id, Text = "Keep" });
        await store.DeleteNotesForBoxAsync(first.Id);

        Assert.Empty(await store.GetNotesAsync(first.Id));
        Assert.Single(await store.GetNotesAsync(second.Id));
    }

    [Fact]
    public async Task JsonSettingsStore_BacksUpCorruptSettings()
    {
        using var temp = new TempDirectory();
        var paths = AppDataPaths.Create(temp.Path);
        paths.EnsureCreated();
        await File.WriteAllTextAsync(paths.SettingsPath, "{ invalid json");
        var store = new JsonSettingsStore(paths);

        var settings = await store.LoadAsync();

        Assert.True(settings.AutoOrganizeOnCreate);
        Assert.True(Directory.EnumerateFiles(paths.BackupDirectory, "settings.json.*.bad").Any());
    }

    [Fact]
    public async Task JsonSettingsStore_PersistsEditableSettings()
    {
        using var temp = new TempDirectory();
        var store = new JsonSettingsStore(AppDataPaths.Create(temp.Path));
        var settings = new AppSettings
        {
            StartWithWindows = true,
            StartMinimizedToTray = true,
            AutoOrganizeOnCreate = false,
            ReclassifyOnRename = false,
            WatcherDebounceMs = 250,
            FullResyncIntervalMinutes = 15,
            OrganizeHotkey = "Ctrl+Alt+O",
            ToggleOverlayHotkey = "Ctrl+Alt+T",
            PeekOverlayHotkey = "Ctrl+Alt+P",
            QuickAccessHotkey = "Ctrl+Alt+F",
            AutoSnapshotMinutes = 10,
            AutoSnapshotRetention = 12,
            LowPresenceMode = false,
            UpdateManifestUrl = "https://example.test/herverdesk/manifest.json"
        };

        await store.SaveAsync(settings);
        var loaded = await store.LoadAsync();

        Assert.True(loaded.StartWithWindows);
        Assert.True(loaded.StartMinimizedToTray);
        Assert.False(loaded.AutoOrganizeOnCreate);
        Assert.False(loaded.ReclassifyOnRename);
        Assert.Equal(250, loaded.WatcherDebounceMs);
        Assert.Equal("Ctrl+Alt+O", loaded.OrganizeHotkey);
        Assert.Equal("Ctrl+Alt+F", loaded.QuickAccessHotkey);
        Assert.Equal(12, loaded.AutoSnapshotRetention);
        Assert.False(loaded.LowPresenceMode);
        Assert.Equal("https://example.test/herverdesk/manifest.json", loaded.UpdateManifestUrl);
    }

    [Fact]
    public async Task SqliteStore_PersistsAuditEvents()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();

        await store.AppendAuditAsync(new AuditEvent
        {
            Category = "Test",
            Action = "Append",
            Result = "Succeeded",
            Reason = "unit test"
        });
        var events = await store.GetAuditEventsAsync();

        var audit = Assert.Single(events);
        Assert.Equal("Test", audit.Category);
    }

    [Fact]
    public async Task SqliteStore_PrunesAuditEventsToRetentionAfterAppend()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path).DatabasePath, auditRetention: 2);
        await store.InitializeAsync();

        for (var index = 0; index < 4; index++)
        {
            await store.AppendAuditAsync(new AuditEvent
            {
                Id = $"audit-{index}",
                TimestampUtc = DateTimeOffset.UtcNow.AddMinutes(index),
                Category = "Test",
                Action = "Append",
                Result = "Succeeded",
                Reason = $"unit test {index}"
            });
        }

        var events = await store.GetAuditEventsAsync(limit: 10);

        Assert.Equal(2, events.Count);
        Assert.Equal(["audit-3", "audit-2"], events.Select(audit => audit.Id));
    }

    [Fact]
    public async Task SqliteStore_PruneAuditEventsRejectsZeroRetention()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();

        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => store.PruneAuditEventsAsync(0));
    }

    [Fact]
    public void BoundedTextLog_TrimsCrashLogToMaxBytesAndKeepsNewestContent()
    {
        using var temp = new TempDirectory();
        var logPath = Path.Combine(temp.Path, "logs", "crash.log");

        for (var index = 0; index < 40; index++)
        {
            BoundedTextLog.AppendLine(logPath, $"crash-{index:D2} {new string('x', 80)}", maxBytes: 1024);
        }

        var content = File.ReadAllText(logPath);
        var length = new FileInfo(logPath).Length;

        Assert.True(length <= 1024, $"Expected log <= 1024 bytes, got {length}.");
        Assert.Contains("crash-39", content);
        Assert.DoesNotContain("crash-00", content);
    }

    [Fact]
    public void BoundedTextLog_RejectsTinyRetention()
    {
        using var temp = new TempDirectory();
        var logPath = Path.Combine(temp.Path, "crash.log");

        Assert.Throws<ArgumentOutOfRangeException>(() => BoundedTextLog.AppendLine(logPath, "crash", maxBytes: 10));
    }

    [Fact]
    public async Task SqliteStore_DeletesRules()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();
        var rule = new RuleDefinition
        {
            Name = "Temporary",
            TargetBoxId = "box",
            Matcher = new RuleMatcher { Extensions = [".tmp"] }
        };

        await store.UpsertRuleAsync(rule);
        await store.DeleteRuleAsync(rule.Id);

        Assert.Empty(await store.GetRulesAsync(WorkspaceDefaults.DefaultWorkspaceId));
    }

    [Fact]
    public async Task SqliteStore_PrunesOldSnapshots()
    {
        using var temp = new TempDirectory();
        var store = new SqliteStateStore(AppDataPaths.Create(temp.Path));
        await store.InitializeAsync();

        for (var i = 0; i < 5; i++)
        {
            await store.SaveSnapshotAsync(new LayoutSnapshot
            {
                Id = $"snapshot-{i}",
                CreatedUtc = DateTimeOffset.UtcNow.AddMinutes(-i),
                Boxes = [new BoxDefinition { Title = $"Box {i}" }]
            });
        }

        await store.PruneSnapshotsAsync(WorkspaceDefaults.DefaultWorkspaceId, keepLatest: 2);

        var snapshots = await store.GetSnapshotsAsync(WorkspaceDefaults.DefaultWorkspaceId);
        Assert.Equal(2, snapshots.Count);
        Assert.Contains(snapshots, snapshot => snapshot.Id == "snapshot-0");
        Assert.Contains(snapshots, snapshot => snapshot.Id == "snapshot-1");
    }
}
