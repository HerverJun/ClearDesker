using System.Text.Json;
using DesktopShell.Core;
using Microsoft.Data.Sqlite;

namespace DesktopShell.Storage;

public sealed class SqliteStateStore
{
    private const int CurrentSchemaVersion = 4;
    public const int DefaultAuditRetention = 5000;

    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    private readonly string _databasePath;
    private readonly int _auditRetention;
    private readonly SemaphoreSlim _writeLock = new(1, 1);

    public SqliteStateStore(AppDataPaths paths)
        : this(paths.DatabasePath)
    {
        paths.EnsureCreated();
    }

    public SqliteStateStore(string databasePath, int auditRetention = DefaultAuditRetention)
    {
        if (auditRetention < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(auditRetention), "At least one audit event must be retained.");
        }

        _databasePath = databasePath;
        _auditRetention = auditRetention;
    }

    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(_databasePath) ?? ".");

        try
        {
            await InitializeDatabaseAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (SqliteException)
        {
            BackupCorruptDatabase();
            await InitializeDatabaseAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (InvalidDataException)
        {
            BackupCorruptDatabase();
            await InitializeDatabaseAsync(cancellationToken).ConfigureAwait(false);
        }
    }

    public async Task<IReadOnlyList<BoxDefinition>> GetBoxesAsync(string workspaceId, CancellationToken cancellationToken = default)
    {
        await using var connection = OpenConnection();
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT id, workspace_id, title, kind, x, y, width, height, state, sort_mode, view_mode, is_locked, style_json, portal_path, z_index
            FROM box
            WHERE workspace_id = $workspaceId
            ORDER BY z_index, title COLLATE NOCASE;
            """;
        command.Parameters.AddWithValue("$workspaceId", workspaceId);

        var boxes = new List<BoxDefinition>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            var styleJson = reader.GetString(12);
            var style = JsonSerializer.Deserialize<BoxStyle>(styleJson, SerializerOptions) ?? new BoxStyle();
            boxes.Add(new BoxDefinition
            {
                Id = reader.GetString(0),
                WorkspaceId = reader.GetString(1),
                Title = reader.GetString(2),
                Kind = (BoxKind)reader.GetInt32(3),
                Bounds = new BoxBounds(reader.GetDouble(4), reader.GetDouble(5), reader.GetDouble(6), reader.GetDouble(7)),
                State = (BoxState)reader.GetInt32(8),
                SortMode = (SortMode)reader.GetInt32(9),
                ViewMode = (BoxViewMode)reader.GetInt32(10),
                IsLocked = reader.GetInt32(11) == 1,
                Style = style,
                PortalPath = reader.IsDBNull(13) ? null : reader.GetString(13),
                ZIndex = reader.GetInt32(14)
            });
        }

        return boxes;
    }

    public async Task UpsertBoxAsync(BoxDefinition box, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(box);

        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = """
                INSERT INTO box (id, workspace_id, title, kind, x, y, width, height, state, sort_mode, view_mode, is_locked, style_json, portal_path, z_index, updated_utc)
                VALUES ($id, $workspaceId, $title, $kind, $x, $y, $width, $height, $state, $sortMode, $viewMode, $isLocked, $styleJson, $portalPath, $zIndex, $updatedUtc)
                ON CONFLICT(id) DO UPDATE SET
                    workspace_id = excluded.workspace_id,
                    title = excluded.title,
                    kind = excluded.kind,
                    x = excluded.x,
                    y = excluded.y,
                    width = excluded.width,
                    height = excluded.height,
                    state = excluded.state,
                    sort_mode = excluded.sort_mode,
                    view_mode = excluded.view_mode,
                    is_locked = excluded.is_locked,
                    style_json = excluded.style_json,
                    portal_path = excluded.portal_path,
                    z_index = excluded.z_index,
                    updated_utc = excluded.updated_utc;
                """;
            Add(command, "$id", box.Id);
            Add(command, "$workspaceId", box.WorkspaceId);
            Add(command, "$title", box.Title);
            Add(command, "$kind", (int)box.Kind);
            Add(command, "$x", box.Bounds.X);
            Add(command, "$y", box.Bounds.Y);
            Add(command, "$width", box.Bounds.Width);
            Add(command, "$height", box.Bounds.Height);
            Add(command, "$state", (int)box.State);
            Add(command, "$sortMode", (int)box.SortMode);
            Add(command, "$viewMode", (int)box.ViewMode);
            Add(command, "$isLocked", box.IsLocked ? 1 : 0);
            Add(command, "$styleJson", JsonSerializer.Serialize(box.Style, SerializerOptions));
            Add(command, "$portalPath", box.PortalPath);
            Add(command, "$zIndex", box.ZIndex);
            Add(command, "$updatedUtc", DateTimeOffset.UtcNow.ToString("O"));
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task DeleteBoxAsync(string boxId, CancellationToken cancellationToken = default)
    {
        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = """
                DELETE FROM note_item WHERE box_id = $id;
                DELETE FROM box WHERE id = $id;
                """;
            Add(command, "$id", boxId);
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<NoteItem>> GetNotesAsync(string boxId, CancellationToken cancellationToken = default)
    {
        await using var connection = OpenConnection();
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT id, box_id, text, is_checked, order_index, created_utc, updated_utc
            FROM note_item
            WHERE box_id = $boxId
            ORDER BY order_index, updated_utc DESC;
            """;
        Add(command, "$boxId", boxId);

        var notes = new List<NoteItem>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            notes.Add(ReadNote(reader));
        }

        return notes;
    }

    public async Task<NoteItem?> GetNoteAsync(string noteId, CancellationToken cancellationToken = default)
    {
        await using var connection = OpenConnection();
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT id, box_id, text, is_checked, order_index, created_utc, updated_utc
            FROM note_item
            WHERE id = $id;
            """;
        Add(command, "$id", noteId);

        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        return await reader.ReadAsync(cancellationToken).ConfigureAwait(false) ? ReadNote(reader) : null;
    }

    public async Task UpsertNoteAsync(NoteItem note, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(note);

        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = """
                INSERT INTO note_item (id, box_id, text, is_checked, order_index, created_utc, updated_utc)
                VALUES ($id, $boxId, $text, $isChecked, $orderIndex, $createdUtc, $updatedUtc)
                ON CONFLICT(id) DO UPDATE SET
                    box_id = excluded.box_id,
                    text = excluded.text,
                    is_checked = excluded.is_checked,
                    order_index = excluded.order_index,
                    updated_utc = excluded.updated_utc;
                """;
            Add(command, "$id", note.Id);
            Add(command, "$boxId", note.BoxId);
            Add(command, "$text", note.Text);
            Add(command, "$isChecked", note.IsChecked ? 1 : 0);
            Add(command, "$orderIndex", note.OrderIndex);
            Add(command, "$createdUtc", note.CreatedUtc.ToString("O"));
            Add(command, "$updatedUtc", note.UpdatedUtc.ToString("O"));
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task DeleteNoteAsync(string noteId, CancellationToken cancellationToken = default)
    {
        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = "DELETE FROM note_item WHERE id = $id;";
            Add(command, "$id", noteId);
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task DeleteNotesForBoxAsync(string boxId, CancellationToken cancellationToken = default)
    {
        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = "DELETE FROM note_item WHERE box_id = $boxId;";
            Add(command, "$boxId", boxId);
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<RuleDefinition>> GetRulesAsync(string workspaceId, CancellationToken cancellationToken = default)
    {
        await using var connection = OpenConnection();
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT id, workspace_id, name, priority, enabled, matcher_json, target_box_id
            FROM rule
            WHERE workspace_id = $workspaceId
            ORDER BY priority DESC, name COLLATE NOCASE;
            """;
        Add(command, "$workspaceId", workspaceId);

        var rules = new List<RuleDefinition>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            rules.Add(new RuleDefinition
            {
                Id = reader.GetString(0),
                WorkspaceId = reader.GetString(1),
                Name = reader.GetString(2),
                Priority = reader.GetInt32(3),
                Enabled = reader.GetInt32(4) == 1,
                Matcher = JsonSerializer.Deserialize<RuleMatcher>(reader.GetString(5), SerializerOptions) ?? new RuleMatcher(),
                TargetBoxId = reader.GetString(6)
            });
        }

        return rules;
    }

    public async Task UpsertRuleAsync(RuleDefinition rule, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(rule);

        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = """
                INSERT INTO rule (id, workspace_id, name, priority, enabled, matcher_json, target_box_id, updated_utc)
                VALUES ($id, $workspaceId, $name, $priority, $enabled, $matcherJson, $targetBoxId, $updatedUtc)
                ON CONFLICT(id) DO UPDATE SET
                    workspace_id = excluded.workspace_id,
                    name = excluded.name,
                    priority = excluded.priority,
                    enabled = excluded.enabled,
                    matcher_json = excluded.matcher_json,
                    target_box_id = excluded.target_box_id,
                    updated_utc = excluded.updated_utc;
                """;
            Add(command, "$id", rule.Id);
            Add(command, "$workspaceId", rule.WorkspaceId);
            Add(command, "$name", rule.Name);
            Add(command, "$priority", rule.Priority);
            Add(command, "$enabled", rule.Enabled ? 1 : 0);
            Add(command, "$matcherJson", JsonSerializer.Serialize(rule.Matcher, SerializerOptions));
            Add(command, "$targetBoxId", rule.TargetBoxId);
            Add(command, "$updatedUtc", DateTimeOffset.UtcNow.ToString("O"));
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task DeleteRuleAsync(string ruleId, CancellationToken cancellationToken = default)
    {
        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = "DELETE FROM rule WHERE id = $id;";
            Add(command, "$id", ruleId);
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<LayoutSnapshot>> GetSnapshotsAsync(string workspaceId, CancellationToken cancellationToken = default)
    {
        await using var connection = OpenConnection();
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT id, workspace_id, monitor_signature, created_utc, snapshot_json
            FROM layout_snapshot
            WHERE workspace_id = $workspaceId
            ORDER BY created_utc DESC;
            """;
        Add(command, "$workspaceId", workspaceId);

        var snapshots = new List<LayoutSnapshot>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            var boxes = JsonSerializer.Deserialize<List<BoxDefinition>>(reader.GetString(4), SerializerOptions) ?? [];
            snapshots.Add(new LayoutSnapshot
            {
                Id = reader.GetString(0),
                WorkspaceId = reader.GetString(1),
                MonitorSignature = reader.GetString(2),
                CreatedUtc = DateTimeOffset.Parse(reader.GetString(3), System.Globalization.CultureInfo.InvariantCulture),
                Boxes = boxes
            });
        }

        return snapshots;
    }

    public async Task SaveSnapshotAsync(LayoutSnapshot snapshot, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(snapshot);

        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = """
                INSERT INTO layout_snapshot (id, workspace_id, monitor_signature, created_utc, snapshot_json)
                VALUES ($id, $workspaceId, $monitorSignature, $createdUtc, $snapshotJson);
                """;
            Add(command, "$id", snapshot.Id);
            Add(command, "$workspaceId", snapshot.WorkspaceId);
            Add(command, "$monitorSignature", snapshot.MonitorSignature);
            Add(command, "$createdUtc", snapshot.CreatedUtc.ToString("O"));
            Add(command, "$snapshotJson", JsonSerializer.Serialize(snapshot.Boxes, SerializerOptions));
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task PruneSnapshotsAsync(string workspaceId, int keepLatest, CancellationToken cancellationToken = default)
    {
        if (keepLatest < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(keepLatest), "At least one snapshot must be retained.");
        }

        var snapshots = await GetSnapshotsAsync(workspaceId, cancellationToken).ConfigureAwait(false);
        var deleteIds = snapshots.Skip(keepLatest).Select(snapshot => snapshot.Id).ToList();
        if (deleteIds.Count == 0)
        {
            return;
        }

        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            var parameterNames = new List<string>();
            for (var i = 0; i < deleteIds.Count; i++)
            {
                var parameterName = "$id" + i.ToString(System.Globalization.CultureInfo.InvariantCulture);
                parameterNames.Add(parameterName);
                Add(command, parameterName, deleteIds[i]);
            }

            command.CommandText = $"DELETE FROM layout_snapshot WHERE id IN ({string.Join(", ", parameterNames)});";
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task AppendAuditAsync(AuditEvent auditEvent, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(auditEvent);

        await ExecuteWriteAsync(async connection =>
        {
            await using var command = connection.CreateCommand();
            command.CommandText = """
                INSERT INTO audit_log (id, timestamp_utc, category, action, result, rule_id, old_path, new_path, failure_reason, reason)
                VALUES ($id, $timestampUtc, $category, $action, $result, $ruleId, $oldPath, $newPath, $failureReason, $reason);
                """;
            Add(command, "$id", auditEvent.Id);
            Add(command, "$timestampUtc", auditEvent.TimestampUtc.ToString("O"));
            Add(command, "$category", auditEvent.Category);
            Add(command, "$action", auditEvent.Action);
            Add(command, "$result", auditEvent.Result);
            Add(command, "$ruleId", auditEvent.RuleId);
            Add(command, "$oldPath", auditEvent.OldPath);
            Add(command, "$newPath", auditEvent.NewPath);
            Add(command, "$failureReason", auditEvent.FailureReason);
            Add(command, "$reason", auditEvent.Reason);
            await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
            await PruneAuditEventsAsync(connection, _auditRetention, cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<AuditEvent>> GetAuditEventsAsync(int limit = 200, CancellationToken cancellationToken = default)
    {
        await using var connection = OpenConnection();
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT id, timestamp_utc, category, action, result, rule_id, old_path, new_path, failure_reason, reason
            FROM audit_log
            ORDER BY timestamp_utc DESC
            LIMIT $limit;
            """;
        Add(command, "$limit", limit);

        var events = new List<AuditEvent>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            events.Add(new AuditEvent
            {
                Id = reader.GetString(0),
                TimestampUtc = DateTimeOffset.Parse(reader.GetString(1), System.Globalization.CultureInfo.InvariantCulture),
                Category = reader.GetString(2),
                Action = reader.GetString(3),
                Result = reader.GetString(4),
                RuleId = reader.IsDBNull(5) ? null : reader.GetString(5),
                OldPath = reader.IsDBNull(6) ? null : reader.GetString(6),
                NewPath = reader.IsDBNull(7) ? null : reader.GetString(7),
                FailureReason = reader.IsDBNull(8) ? null : reader.GetString(8),
                Reason = reader.GetString(9)
            });
        }

        return events;
    }

    public async Task PruneAuditEventsAsync(int keepLatest, CancellationToken cancellationToken = default)
    {
        if (keepLatest < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(keepLatest), "At least one audit event must be retained.");
        }

        await ExecuteWriteAsync(async connection =>
        {
            await PruneAuditEventsAsync(connection, keepLatest, cancellationToken).ConfigureAwait(false);
        }).ConfigureAwait(false);
    }

    private async Task InitializeDatabaseAsync(CancellationToken cancellationToken)
    {
        await using var connection = OpenConnection();
        var integrity = await ExecuteScalarAsync(connection, "PRAGMA integrity_check;", cancellationToken).ConfigureAwait(false);
        if (!string.Equals(integrity, "ok", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidDataException($"SQLite integrity check failed: {integrity}");
        }

        var versionText = await ExecuteScalarAsync(connection, "PRAGMA user_version;", cancellationToken).ConfigureAwait(false);
        var version = int.TryParse(versionText, out var parsedVersion) ? parsedVersion : 0;
        if (version > CurrentSchemaVersion)
        {
            throw new InvalidDataException($"Database schema version {version} is newer than application schema {CurrentSchemaVersion}.");
        }

        if (version == 0)
        {
            await ApplyVersion1Async(connection, cancellationToken).ConfigureAwait(false);
            version = CurrentSchemaVersion;
        }

        if (version < 2)
        {
            await ApplyVersion2Async(connection, cancellationToken).ConfigureAwait(false);
            version = 2;
        }

        if (version < 3)
        {
            await ApplyVersion3Async(connection, cancellationToken).ConfigureAwait(false);
            version = 3;
        }

        if (version < 4)
        {
            await ApplyVersion4Async(connection, cancellationToken).ConfigureAwait(false);
        }
    }

    private static async Task ApplyVersion1Async(SqliteConnection connection, CancellationToken cancellationToken)
    {
        var schema = """
            PRAGMA journal_mode = WAL;
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS workspace (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                is_default INTEGER NOT NULL DEFAULT 0,
                created_utc TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS box (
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
                is_locked INTEGER NOT NULL DEFAULT 0,
                style_json TEXT NOT NULL,
                portal_path TEXT NULL,
                z_index INTEGER NOT NULL DEFAULT 0,
                updated_utc TEXT NOT NULL,
                FOREIGN KEY(workspace_id) REFERENCES workspace(id)
            );

            CREATE TABLE IF NOT EXISTS rule (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                name TEXT NOT NULL,
                priority INTEGER NOT NULL,
                enabled INTEGER NOT NULL,
                matcher_json TEXT NOT NULL,
                target_box_id TEXT NOT NULL,
                updated_utc TEXT NOT NULL,
                FOREIGN KEY(workspace_id) REFERENCES workspace(id)
            );

            CREATE TABLE IF NOT EXISTS item (
                id TEXT PRIMARY KEY,
                canonical_path TEXT NOT NULL UNIQUE,
                kind INTEGER NOT NULL,
                display_name TEXT NOT NULL,
                extension TEXT NOT NULL,
                meta_json TEXT NOT NULL,
                updated_utc TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS placement (
                item_id TEXT NOT NULL,
                box_id TEXT NOT NULL,
                order_index INTEGER NOT NULL,
                last_decision TEXT NOT NULL,
                PRIMARY KEY(item_id, box_id),
                FOREIGN KEY(item_id) REFERENCES item(id),
                FOREIGN KEY(box_id) REFERENCES box(id)
            );

            CREATE TABLE IF NOT EXISTS note_item (
                id TEXT PRIMARY KEY,
                box_id TEXT NOT NULL,
                text TEXT NOT NULL,
                is_checked INTEGER NOT NULL DEFAULT 0,
                order_index INTEGER NOT NULL DEFAULT 0,
                created_utc TEXT NOT NULL,
                updated_utc TEXT NOT NULL,
                FOREIGN KEY(box_id) REFERENCES box(id)
            );

            CREATE TABLE IF NOT EXISTS layout_snapshot (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                monitor_signature TEXT NOT NULL,
                created_utc TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                FOREIGN KEY(workspace_id) REFERENCES workspace(id)
            );

            CREATE TABLE IF NOT EXISTS setting (
                key TEXT PRIMARY KEY,
                value_json TEXT NOT NULL,
                updated_utc TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_log (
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

            INSERT OR IGNORE INTO workspace (id, name, is_default, created_utc)
            VALUES ('workspace-default', 'Default', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

            PRAGMA user_version = 4;
            """;

        await using var command = connection.CreateCommand();
        command.CommandText = schema;
        await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task ApplyVersion2Async(SqliteConnection connection, CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText = """
            ALTER TABLE box ADD COLUMN view_mode INTEGER NOT NULL DEFAULT 0;
            PRAGMA user_version = 2;
            """;
        await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task ApplyVersion3Async(SqliteConnection connection, CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText = """
            CREATE TABLE IF NOT EXISTS note_item (
                id TEXT PRIMARY KEY,
                box_id TEXT NOT NULL,
                text TEXT NOT NULL,
                is_checked INTEGER NOT NULL DEFAULT 0,
                order_index INTEGER NOT NULL DEFAULT 0,
                created_utc TEXT NOT NULL,
                updated_utc TEXT NOT NULL,
                FOREIGN KEY(box_id) REFERENCES box(id)
            );
            PRAGMA user_version = 3;
            """;
        await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task ApplyVersion4Async(SqliteConnection connection, CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText = """
            ALTER TABLE box ADD COLUMN is_locked INTEGER NOT NULL DEFAULT 0;
            PRAGMA user_version = 4;
        """;
        await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task PruneAuditEventsAsync(SqliteConnection connection, int keepLatest, CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText = """
            DELETE FROM audit_log
            WHERE rowid NOT IN (
                SELECT rowid
                FROM audit_log
                ORDER BY timestamp_utc DESC, rowid DESC
                LIMIT $keepLatest
            );
            """;
        Add(command, "$keepLatest", keepLatest);
        await command.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static NoteItem ReadNote(SqliteDataReader reader)
    {
        return new NoteItem
        {
            Id = reader.GetString(0),
            BoxId = reader.GetString(1),
            Text = reader.GetString(2),
            IsChecked = reader.GetInt32(3) == 1,
            OrderIndex = reader.GetInt32(4),
            CreatedUtc = DateTimeOffset.Parse(reader.GetString(5), System.Globalization.CultureInfo.InvariantCulture),
            UpdatedUtc = DateTimeOffset.Parse(reader.GetString(6), System.Globalization.CultureInfo.InvariantCulture)
        };
    }

    private async Task ExecuteWriteAsync(Func<SqliteConnection, Task> action)
    {
        await _writeLock.WaitAsync().ConfigureAwait(false);
        try
        {
            await using var connection = OpenConnection();
            await using var transaction = await connection.BeginTransactionAsync().ConfigureAwait(false);
            await action(connection).ConfigureAwait(false);
            await transaction.CommitAsync().ConfigureAwait(false);
        }
        finally
        {
            _writeLock.Release();
        }
    }

    private SqliteConnection OpenConnection()
    {
        var connection = new SqliteConnection($"Data Source={_databasePath};Cache=Shared;Pooling=False");
        connection.Open();
        return connection;
    }

    private void BackupCorruptDatabase()
    {
        if (!File.Exists(_databasePath))
        {
            return;
        }

        var directory = Path.GetDirectoryName(_databasePath) ?? ".";
        var backupDirectory = Path.Combine(directory, "backups");
        Directory.CreateDirectory(backupDirectory);
        var timestamp = DateTimeOffset.UtcNow.ToString("yyyyMMdd-HHmmss", System.Globalization.CultureInfo.InvariantCulture);
        var backupPath = Path.Combine(backupDirectory, $"state.db.{timestamp}.bad");
        File.Move(_databasePath, backupPath, overwrite: true);
    }

    private static async Task<string?> ExecuteScalarAsync(SqliteConnection connection, string commandText, CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText = commandText;
        var value = await command.ExecuteScalarAsync(cancellationToken).ConfigureAwait(false);
        return value?.ToString();
    }

    private static void Add(SqliteCommand command, string name, object? value)
    {
        command.Parameters.AddWithValue(name, value ?? DBNull.Value);
    }
}
