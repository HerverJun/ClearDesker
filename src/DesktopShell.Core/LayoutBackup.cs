using System.Text.Json;
using System.Text.Json.Serialization;

namespace DesktopShell.Core;

public sealed record LayoutBackup
{
    public string Format { get; init; } = LayoutBackupCodec.FormatName;
    public int Version { get; init; } = LayoutBackupCodec.CurrentVersion;
    public string ExportedBy { get; init; } = AppIdentity.Product;
    public DateTimeOffset ExportedUtc { get; init; } = DateTimeOffset.UtcNow;
    public string WorkspaceId { get; init; } = WorkspaceDefaults.DefaultWorkspaceId;
    public string MonitorSignature { get; init; } = "";
    public IReadOnlyList<BoxDefinition> Boxes { get; init; } = Array.Empty<BoxDefinition>();
    public IReadOnlyList<NoteItem> Notes { get; init; } = Array.Empty<NoteItem>();
}

public static class LayoutBackupCodec
{
    public const string FormatName = "ClearDesker.LayoutBackup";
    public const string LegacyFormatName = "HerverDesk.LayoutBackup";
    public const int CurrentVersion = 2;

    private static readonly JsonSerializerOptions SerializerOptions = CreateSerializerOptions();

    public static LayoutBackup Create(
        string workspaceId,
        string monitorSignature,
        IEnumerable<BoxDefinition> boxes,
        IEnumerable<NoteItem>? notes = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(workspaceId);
        ArgumentNullException.ThrowIfNull(boxes);

        var backup = new LayoutBackup
        {
            WorkspaceId = workspaceId,
            MonitorSignature = monitorSignature,
            Boxes = boxes.ToList(),
            Notes = notes?.ToList() ?? []
        };

        Validate(backup);
        return backup;
    }

    public static string Serialize(LayoutBackup backup)
    {
        Validate(backup);
        return JsonSerializer.Serialize(backup, SerializerOptions);
    }

    public static LayoutBackup Deserialize(string json)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(json);

        var backup = JsonSerializer.Deserialize<LayoutBackup>(json, SerializerOptions) ??
            throw new InvalidDataException("Layout backup is empty or invalid.");
        backup = backup with { Notes = backup.Notes ?? Array.Empty<NoteItem>() };
        Validate(backup);
        return backup;
    }

    public static IReadOnlyList<BoxDefinition> NormalizeImportedBoxes(LayoutBackup backup, string workspaceId)
    {
        Validate(backup);
        ArgumentException.ThrowIfNullOrWhiteSpace(workspaceId);

        var boxes = backup.Boxes
            .Select((box, index) => box with
            {
                WorkspaceId = workspaceId,
                Title = box.Title.Trim(),
                Bounds = box.Bounds.ClampMinimum(LayoutEngine.MinimumBoxWidth, LayoutEngine.MinimumBoxHeight),
                Style = NormalizeStyle(box.Style),
                ZIndex = index
            })
            .ToList();
        return BoxTitleUniqueness.EnsureUniqueStandardBoxTitles(boxes);
    }

    public static void Validate(LayoutBackup? backup)
    {
        if (backup is null)
        {
            throw new InvalidDataException("Layout backup is empty or invalid.");
        }

        if (!string.Equals(backup.Format, FormatName, StringComparison.Ordinal) &&
            !string.Equals(backup.Format, LegacyFormatName, StringComparison.Ordinal))
        {
            throw new InvalidDataException("Layout backup format is not supported.");
        }

        if (backup.Version is < 1 or > CurrentVersion)
        {
            throw new InvalidDataException("Layout backup version is not supported.");
        }

        if (string.IsNullOrWhiteSpace(backup.WorkspaceId))
        {
            throw new InvalidDataException("Layout backup is missing a workspace id.");
        }

        if (backup.Boxes is null || backup.Boxes.Count == 0)
        {
            throw new InvalidDataException("Layout backup does not contain any boxes.");
        }

        var ids = new HashSet<string>(StringComparer.Ordinal);
        var textBoxIds = new HashSet<string>(StringComparer.Ordinal);
        foreach (var box in backup.Boxes)
        {
            ValidateBox(box, ids);
            if (box.Kind == BoxKind.Text)
            {
                textBoxIds.Add(box.Id);
            }
        }

        ValidateNotes(backup.Notes ?? [], textBoxIds);
    }

    private static void ValidateBox(BoxDefinition? box, HashSet<string> ids)
    {
        if (box is null)
        {
            throw new InvalidDataException("Layout backup contains an empty box entry.");
        }

        if (string.IsNullOrWhiteSpace(box.Id))
        {
            throw new InvalidDataException("Layout backup contains a box without an id.");
        }

        if (!ids.Add(box.Id))
        {
            throw new InvalidDataException("Layout backup contains duplicate box ids.");
        }

        if (string.IsNullOrWhiteSpace(box.Title))
        {
            throw new InvalidDataException("Layout backup contains a box without a title.");
        }

        if (!IsFinitePositive(box.Bounds.Width) || !IsFinitePositive(box.Bounds.Height) ||
            !double.IsFinite(box.Bounds.X) || !double.IsFinite(box.Bounds.Y))
        {
            throw new InvalidDataException("Layout backup contains invalid box bounds.");
        }

        if (box.Style is null || !double.IsFinite(box.Style.Opacity))
        {
            throw new InvalidDataException("Layout backup contains invalid opacity.");
        }
    }

    private static void ValidateNotes(IReadOnlyList<NoteItem> notes, HashSet<string> textBoxIds)
    {
        var noteIds = new HashSet<string>(StringComparer.Ordinal);
        foreach (var note in notes)
        {
            if (note is null)
            {
                throw new InvalidDataException("Layout backup contains an empty note entry.");
            }

            if (string.IsNullOrWhiteSpace(note.Id))
            {
                throw new InvalidDataException("Layout backup contains a note without an id.");
            }

            if (!noteIds.Add(note.Id))
            {
                throw new InvalidDataException("Layout backup contains duplicate note ids.");
            }

            if (string.IsNullOrWhiteSpace(note.BoxId) || !textBoxIds.Contains(note.BoxId))
            {
                throw new InvalidDataException("Layout backup contains a note for an unknown text box.");
            }

            if (note.OrderIndex < 0)
            {
                throw new InvalidDataException("Layout backup contains a note with invalid order.");
            }
        }
    }

    private static BoxStyle NormalizeStyle(BoxStyle? style)
    {
        style ??= new BoxStyle();
        return style with
        {
            BackgroundImagePath = string.IsNullOrWhiteSpace(style.BackgroundImagePath) ? null : style.BackgroundImagePath.Trim(),
            Opacity = Math.Clamp(style.Opacity, 0.2, 1.0)
        };
    }

    private static bool IsFinitePositive(double value)
    {
        return double.IsFinite(value) && value > 0;
    }

    private static JsonSerializerOptions CreateSerializerOptions()
    {
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true,
            ReadCommentHandling = JsonCommentHandling.Skip,
            AllowTrailingCommas = true
        };
        options.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
        return options;
    }
}
