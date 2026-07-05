using System.Text.Json;

namespace DesktopShell.Core;

public enum BoxKind
{
    Standard = 0,
    Portal = 1,
    Text = 2
}

public enum BoxState
{
    Expanded = 0,
    Collapsed = 1
}

public enum SortMode
{
    Manual = 0,
    Name = 1,
    Type = 2,
    ModifiedTime = 3
}

public enum BoxViewMode
{
    IconGrid = 0,
    CompactList = 1,
    SmallIconGrid = 2
}

public enum ItemKind
{
    File = 0,
    Directory = 1,
    Shortcut = 2,
    Note = 3
}

public enum RuleDecisionKind
{
    NoMatch = 0,
    Match = 1,
    DelayedTemporaryFile = 2,
    Conflict = 3
}

public enum FileOperationKind
{
    Move = 0,
    Skip = 1
}

public enum FileOperationResult
{
    Planned = 0,
    DryRun = 1,
    Executed = 2,
    Skipped = 3,
    Failed = 4
}

public enum PortalStatus
{
    Ready = 0,
    Missing = 1,
    AccessDenied = 2,
    Unavailable = 3
}

[Flags]
public enum HotkeyModifiers
{
    None = 0,
    Alt = 0x0001,
    Control = 0x0002,
    Shift = 0x0004,
    Windows = 0x0008,
    NoRepeat = 0x4000
}

public sealed record WorkspaceDefinition
{
    public string Id { get; init; } = Ids.NewId("workspace");
    public string Name { get; init; } = "Default";
    public bool IsDefault { get; init; } = true;
}

public readonly record struct BoxBounds(double X, double Y, double Width, double Height)
{
    public BoxBounds ClampMinimum(double minWidth, double minHeight)
    {
        return this with
        {
            Width = Math.Max(Width, minWidth),
            Height = Math.Max(Height, minHeight)
        };
    }

    public bool Intersects(BoxBounds other)
    {
        return X < other.X + other.Width &&
            X + Width > other.X &&
            Y < other.Y + other.Height &&
            Y + Height > other.Y;
    }
}

public sealed record BoxStyle
{
    public string AccentColor { get; init; } = "#2F6B5F";
    public string HeaderColor { get; init; } = "#1F2933";
    public string BackgroundColor { get; init; } = "#F7FAFC";
    public string? BackgroundImagePath { get; init; }
    public double Opacity { get; init; } = 0.42;
}

public sealed record BoxDefinition
{
    public string Id { get; init; } = Ids.NewId("box");
    public string WorkspaceId { get; init; } = WorkspaceDefaults.DefaultWorkspaceId;
    public string Title { get; init; } = "New Box";
    public BoxKind Kind { get; init; } = BoxKind.Standard;
    public BoxBounds Bounds { get; init; } = new(80, 80, 320, 260);
    public BoxState State { get; init; } = BoxState.Expanded;
    public SortMode SortMode { get; init; } = SortMode.Manual;
    public BoxViewMode ViewMode { get; init; } = BoxViewMode.IconGrid;
    public bool IsLocked { get; init; }
    public BoxStyle Style { get; init; } = new();
    public string? PortalPath { get; init; }
    public int ZIndex { get; init; }
}

public sealed record NoteItem
{
    public string Id { get; init; } = Ids.NewId("note");
    public string BoxId { get; init; } = "";
    public string Text { get; init; } = "";
    public bool IsChecked { get; init; }
    public int OrderIndex { get; init; }
    public DateTimeOffset CreatedUtc { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedUtc { get; init; } = DateTimeOffset.UtcNow;
}

public sealed record RuleMatcher
{
    public IReadOnlyList<string> Extensions { get; init; } = Array.Empty<string>();
    public string? NamePattern { get; init; }
    public bool? IsShortcut { get; init; }
    public bool? IsDirectory { get; init; }
}

public sealed record RuleDefinition
{
    public string Id { get; init; } = Ids.NewId("rule");
    public string WorkspaceId { get; init; } = WorkspaceDefaults.DefaultWorkspaceId;
    public string Name { get; init; } = "Rule";
    public int Priority { get; init; }
    public bool Enabled { get; init; } = true;
    public RuleMatcher Matcher { get; init; } = new();
    public string TargetBoxId { get; init; } = "";
}

public sealed record RuleDecision
{
    public RuleDecisionKind Kind { get; init; }
    public string? RuleId { get; init; }
    public string? RuleName { get; init; }
    public string? TargetBoxId { get; init; }
    public string Reason { get; init; } = "";

    public static RuleDecision NoMatch(string reason) => new()
    {
        Kind = RuleDecisionKind.NoMatch,
        Reason = reason
    };
}

public sealed record RuleConflict
{
    public string FirstRuleId { get; init; } = "";
    public string SecondRuleId { get; init; } = "";
    public int Priority { get; init; }
    public string Reason { get; init; } = "";
}

public sealed record ItemDescriptor
{
    public string CanonicalPath { get; init; } = "";
    public string DisplayName { get; init; } = "";
    public ItemKind Kind { get; init; }
    public long SizeBytes { get; init; }
    public DateTimeOffset CreatedUtc { get; init; }
    public DateTimeOffset ModifiedUtc { get; init; }
    public string SourceRoot { get; init; } = "";

    public string Extension => Path.GetExtension(DisplayName).ToLowerInvariant();
    public bool IsShortcut => Kind == ItemKind.Shortcut || Extension == ".lnk";
    public bool IsDirectory => Kind == ItemKind.Directory;
}

public sealed record SafetyPolicy
{
    public IReadOnlyList<string> AllowedRoots { get; init; } = Array.Empty<string>();
    public bool AllowExecution { get; init; }
    public bool AllowDesktopExecution { get; init; }
    public bool RenameOnTargetConflict { get; init; } = true;
}

public sealed record FileOperationAction
{
    public string Id { get; init; } = Ids.NewId("op");
    public FileOperationKind Kind { get; init; }
    public string SourcePath { get; init; } = "";
    public string? TargetPath { get; init; }
    public string? RuleId { get; init; }
    public string? RuleName { get; init; }
    public string Reason { get; init; } = "";
    public bool IsDryRun { get; init; } = true;
    public FileOperationResult Result { get; init; } = FileOperationResult.Planned;
    public string? FailureReason { get; init; }
}

public sealed record FileOperationPlan
{
    public string Id { get; init; } = Ids.NewId("plan");
    public DateTimeOffset CreatedUtc { get; init; } = DateTimeOffset.UtcNow;
    public string TriggerReason { get; init; } = "manual";
    public bool IsDryRun { get; init; } = true;
    public IReadOnlyList<FileOperationAction> Actions { get; init; } = Array.Empty<FileOperationAction>();
}

public sealed record AuditEvent
{
    public string Id { get; init; } = Ids.NewId("audit");
    public DateTimeOffset TimestampUtc { get; init; } = DateTimeOffset.UtcNow;
    public string Category { get; init; } = "Audit";
    public string Action { get; init; } = "";
    public string Result { get; init; } = "";
    public string? RuleId { get; init; }
    public string? OldPath { get; init; }
    public string? NewPath { get; init; }
    public string? FailureReason { get; init; }
    public string Reason { get; init; } = "";
}

public sealed record MonitorProfile
{
    public string Id { get; init; } = Ids.NewId("monitor");
    public string DeviceName { get; init; } = "";
    public string Signature { get; init; } = "";
    public BoxBounds Bounds { get; init; }
    public BoxBounds WorkArea { get; init; }
    public double DpiX { get; init; } = 96;
    public double DpiY { get; init; } = 96;
    public bool IsPrimary { get; init; }
}

public sealed record LayoutSnapshot
{
    public string Id { get; init; } = Ids.NewId("snapshot");
    public string WorkspaceId { get; init; } = WorkspaceDefaults.DefaultWorkspaceId;
    public string MonitorSignature { get; init; } = "";
    public DateTimeOffset CreatedUtc { get; init; } = DateTimeOffset.UtcNow;
    public IReadOnlyList<BoxDefinition> Boxes { get; init; } = Array.Empty<BoxDefinition>();
}

public sealed record HotkeyDefinition
{
    public string Name { get; init; } = "";
    public HotkeyModifiers Modifiers { get; init; }
    public int VirtualKey { get; init; }
}

public sealed record PerformanceSample
{
    public DateTimeOffset TimestampUtc { get; init; } = DateTimeOffset.UtcNow;
    public double CpuPercent { get; init; }
    public long WorkingSetBytes { get; init; }
    public TimeSpan ProcessTotalCpu { get; init; }
}

public sealed record AppSettings
{
    public bool StartWithWindows { get; init; }
    public bool StartMinimizedToTray { get; init; }
    public bool AutoOrganizeOnCreate { get; init; } = true;
    public bool ReclassifyOnRename { get; init; } = true;
    public int WatcherDebounceMs { get; init; } = 150;
    public int FullResyncIntervalMinutes { get; init; } = 30;
    public string OrganizeHotkey { get; init; } = "Ctrl+Alt+D";
    public string ToggleOverlayHotkey { get; init; } = "Ctrl+Alt+H";
    public string PeekOverlayHotkey { get; init; } = "Ctrl+Alt+Space";
    public string QuickAccessHotkey { get; init; } = "Ctrl+Alt+F";
    public int AutoSnapshotMinutes { get; init; } = 15;
    public int AutoSnapshotRetention { get; init; } = 24;
    public bool LowPresenceMode { get; init; } = true;
    public string UpdateManifestUrl { get; init; } = "";
    public JsonElement? AdditionalSettings { get; init; }
}

public static class WorkspaceDefaults
{
    public const string DefaultWorkspaceId = "workspace-default";
}

public static class Ids
{
    public static string NewId(string prefix) => $"{prefix}-{Guid.NewGuid():N}";
}
