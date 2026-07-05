using System.Collections.Concurrent;
using DesktopShell.Core;

namespace DesktopShell.FileSystem;

public enum FileChangeKind
{
    Created,
    Changed,
    Deleted,
    Renamed,
    ResyncRequested
}

public sealed record FileChange
{
    public FileChangeKind Kind { get; init; }
    public string Path { get; init; } = "";
    public string? OldPath { get; init; }
    public DateTimeOffset ObservedUtc { get; init; } = DateTimeOffset.UtcNow;
}

public sealed record PortalListing
{
    public string Path { get; init; } = "";
    public PortalStatus Status { get; init; }
    public string? ErrorMessage { get; init; }
    public IReadOnlyList<ItemDescriptor> Items { get; init; } = Array.Empty<ItemDescriptor>();
    public int Page { get; init; }
    public int PageSize { get; init; }
    public bool HasMore { get; init; }
}

public static class PathNormalizer
{
    public static string Canonicalize(string path)
    {
        if (string.IsNullOrWhiteSpace(path))
        {
            return "";
        }

        var fullPath = Path.GetFullPath(Environment.ExpandEnvironmentVariables(path));
        return fullPath.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
    }

    public static bool TryCanonicalize(string path, out string canonical)
    {
        try
        {
            canonical = Canonicalize(path);
            return !string.IsNullOrWhiteSpace(canonical);
        }
        catch (Exception ex) when (ex is ArgumentException or IOException or NotSupportedException)
        {
            canonical = "";
            return false;
        }
    }

    public static bool IsUnderRoot(string candidatePath, string rootPath)
    {
        var candidate = Canonicalize(candidatePath);
        var root = Canonicalize(rootPath);

        if (!root.EndsWith(Path.DirectorySeparatorChar))
        {
            root += Path.DirectorySeparatorChar;
        }

        return candidate.Equals(root.TrimEnd(Path.DirectorySeparatorChar), StringComparison.OrdinalIgnoreCase) ||
            candidate.StartsWith(root, StringComparison.OrdinalIgnoreCase);
    }

    public static bool IsUnderAnyRoot(string candidatePath, IEnumerable<string> roots)
    {
        return roots.Any(root => IsUnderRoot(candidatePath, root));
    }
}

public sealed class DesktopInventory
{
    public IReadOnlyList<string> GetDefaultDesktopRoots()
    {
        var roots = new[]
        {
            Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
            Environment.GetFolderPath(Environment.SpecialFolder.CommonDesktopDirectory)
        };

        return roots
            .Where(path => !string.IsNullOrWhiteSpace(path))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    public Task<IReadOnlyList<ItemDescriptor>> ScanAsync(IEnumerable<string> roots, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(roots);

        var items = new List<ItemDescriptor>();
        foreach (var root in roots.Select(PathNormalizer.Canonicalize).Distinct(StringComparer.OrdinalIgnoreCase))
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (!Directory.Exists(root))
            {
                continue;
            }

            foreach (var entry in Directory.EnumerateFileSystemEntries(root))
            {
                cancellationToken.ThrowIfCancellationRequested();
                items.Add(Describe(entry, root));
            }
        }

        return Task.FromResult<IReadOnlyList<ItemDescriptor>>(items);
    }

    public static ItemDescriptor Describe(string path, string sourceRoot)
    {
        var canonical = PathNormalizer.Canonicalize(path);
        var attributes = File.GetAttributes(canonical);
        var isDirectory = attributes.HasFlag(FileAttributes.Directory);
        var displayName = System.IO.Path.GetFileName(canonical);
        var kind = isDirectory
            ? ItemKind.Directory
            : displayName.EndsWith(".lnk", StringComparison.OrdinalIgnoreCase)
                ? ItemKind.Shortcut
                : ItemKind.File;

        var fileInfo = isDirectory ? null : new FileInfo(canonical);
        var directoryInfo = isDirectory ? new DirectoryInfo(canonical) : null;

        return new ItemDescriptor
        {
            CanonicalPath = canonical,
            DisplayName = displayName,
            Kind = kind,
            SizeBytes = fileInfo?.Length ?? 0,
            CreatedUtc = fileInfo?.CreationTimeUtc ?? directoryInfo?.CreationTimeUtc ?? DateTimeOffset.UtcNow,
            ModifiedUtc = fileInfo?.LastWriteTimeUtc ?? directoryInfo?.LastWriteTimeUtc ?? DateTimeOffset.UtcNow,
            SourceRoot = PathNormalizer.Canonicalize(sourceRoot)
        };
    }
}

public sealed class PortalService
{
    public Task<PortalListing> ListAsync(
        string path,
        int page = 0,
        int pageSize = BoxItemRenderBudget.DefaultMaxVisibleItems,
        SortMode sortMode = SortMode.Name,
        CancellationToken cancellationToken = default)
    {
        if (!PathNormalizer.TryCanonicalize(path, out var canonical))
        {
            return Task.FromResult(new PortalListing
            {
                Status = PortalStatus.Unavailable,
                ErrorMessage = "Portal path is invalid.",
                Page = page,
                PageSize = pageSize
            });
        }

        if (!Directory.Exists(canonical))
        {
            return Task.FromResult(new PortalListing
            {
                Path = canonical,
                Status = PortalStatus.Missing,
                ErrorMessage = "Portal path does not exist.",
                Page = page,
                PageSize = pageSize
            });
        }

        try
        {
            var entries = Directory.EnumerateFileSystemEntries(canonical)
                .Select(entry => DesktopInventory.Describe(entry, canonical));

            entries = sortMode switch
            {
                SortMode.Type => entries.OrderBy(item => item.Kind).ThenBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase),
                SortMode.ModifiedTime => entries.OrderByDescending(item => item.ModifiedUtc),
                _ => entries.OrderBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase)
            };

            var materialized = entries.Skip(page * pageSize).Take(pageSize + 1).ToList();
            cancellationToken.ThrowIfCancellationRequested();

            return Task.FromResult(new PortalListing
            {
                Path = canonical,
                Status = PortalStatus.Ready,
                Items = materialized.Take(pageSize).ToList(),
                Page = page,
                PageSize = pageSize,
                HasMore = materialized.Count > pageSize
            });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Task.FromResult(new PortalListing
            {
                Path = canonical,
                Status = PortalStatus.AccessDenied,
                ErrorMessage = ex.Message,
                Page = page,
                PageSize = pageSize
            });
        }
        catch (IOException ex)
        {
            return Task.FromResult(new PortalListing
            {
                Path = canonical,
                Status = PortalStatus.Unavailable,
                ErrorMessage = ex.Message,
                Page = page,
                PageSize = pageSize
            });
        }
    }
}

public static class PortalNavigation
{
    public static string GetRootPath(string rootPath)
    {
        return PathNormalizer.TryCanonicalize(rootPath, out var root) ? root : "";
    }

    public static string ResolveCurrentPath(string rootPath, string? requestedPath)
    {
        var root = GetRootPath(rootPath);
        if (string.IsNullOrWhiteSpace(root) || !Directory.Exists(root) || string.IsNullOrWhiteSpace(requestedPath))
        {
            return root;
        }

        if (!PathNormalizer.TryCanonicalize(requestedPath, out var requested))
        {
            return root;
        }

        return Directory.Exists(requested) && PathNormalizer.IsUnderRoot(requested, root)
            ? requested
            : root;
    }

    public static bool TryEnterDirectory(string rootPath, string targetPath, out string nextPath)
    {
        var root = GetRootPath(rootPath);
        if (string.IsNullOrWhiteSpace(root) || !PathNormalizer.TryCanonicalize(targetPath, out var target))
        {
            nextPath = root;
            return false;
        }

        if (Directory.Exists(root) &&
            Directory.Exists(target) &&
            PathNormalizer.IsUnderRoot(target, root))
        {
            nextPath = target;
            return true;
        }

        nextPath = root;
        return false;
    }

    public static string GetParentPath(string rootPath, string currentPath)
    {
        var root = GetRootPath(rootPath);
        var current = ResolveCurrentPath(root, currentPath);
        if (string.Equals(current, root, StringComparison.OrdinalIgnoreCase))
        {
            return root;
        }

        var parent = Directory.GetParent(current)?.FullName;
        if (string.IsNullOrWhiteSpace(parent))
        {
            return root;
        }

        var canonicalParent = PathNormalizer.Canonicalize(parent);
        return PathNormalizer.IsUnderRoot(canonicalParent, root) ? canonicalParent : root;
    }

    public static string FormatDisplayPath(string rootPath, string currentPath)
    {
        var root = GetRootPath(rootPath);
        if (string.IsNullOrWhiteSpace(root))
        {
            return "Unavailable";
        }

        var current = ResolveCurrentPath(root, currentPath);
        var rootName = Path.GetFileName(root.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar));
        if (string.IsNullOrWhiteSpace(rootName))
        {
            rootName = root;
        }

        if (string.Equals(current, root, StringComparison.OrdinalIgnoreCase))
        {
            return rootName;
        }

        var relative = Path.GetRelativePath(root, current);
        return string.IsNullOrWhiteSpace(relative) || relative == "."
            ? rootName
            : Path.Combine(rootName, relative);
    }
}

public sealed class FileOperationPlanner
{
    private readonly RuleEngine _ruleEngine;

    public FileOperationPlanner(RuleEngine ruleEngine)
    {
        _ruleEngine = ruleEngine;
    }

    public FileOperationPlan Plan(
        IEnumerable<ItemDescriptor> items,
        IEnumerable<RuleDefinition> rules,
        IReadOnlyDictionary<string, string> targetDirectoriesByBoxId,
        SafetyPolicy safetyPolicy,
        bool dryRun,
        string triggerReason)
    {
        ArgumentNullException.ThrowIfNull(items);
        ArgumentNullException.ThrowIfNull(rules);
        ArgumentNullException.ThrowIfNull(targetDirectoriesByBoxId);
        ArgumentNullException.ThrowIfNull(safetyPolicy);

        var ruleList = rules.ToList();
        var targetDirectories = targetDirectoriesByBoxId.Values
            .Select(PathNormalizer.Canonicalize)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        var actions = new List<FileOperationAction>();

        foreach (var item in items)
        {
            if (targetDirectories.Any(targetDirectory => PathNormalizer.IsUnderRoot(item.CanonicalPath, targetDirectory)))
            {
                actions.Add(new FileOperationAction
                {
                    Kind = FileOperationKind.Skip,
                    SourcePath = item.CanonicalPath,
                    Reason = "Item is already inside a managed box target directory.",
                    IsDryRun = dryRun,
                    Result = FileOperationResult.Skipped
                });
                continue;
            }

            var decision = _ruleEngine.Evaluate(item, ruleList);
            if (decision.Kind != RuleDecisionKind.Match || string.IsNullOrWhiteSpace(decision.TargetBoxId))
            {
                actions.Add(new FileOperationAction
                {
                    Kind = FileOperationKind.Skip,
                    SourcePath = item.CanonicalPath,
                    RuleId = decision.RuleId,
                    RuleName = decision.RuleName,
                    Reason = decision.Reason,
                    IsDryRun = dryRun,
                    Result = FileOperationResult.Skipped
                });
                continue;
            }

            if (!targetDirectoriesByBoxId.TryGetValue(decision.TargetBoxId, out var targetDirectory))
            {
                actions.Add(new FileOperationAction
                {
                    Kind = FileOperationKind.Skip,
                    SourcePath = item.CanonicalPath,
                    RuleId = decision.RuleId,
                    RuleName = decision.RuleName,
                    Reason = $"Rule matched but target box '{decision.TargetBoxId}' has no safe target directory.",
                    IsDryRun = dryRun,
                    Result = FileOperationResult.Skipped
                });
                continue;
            }

            var targetPath = Path.Combine(PathNormalizer.Canonicalize(targetDirectory), item.DisplayName);
            var isWhitelisted = PathNormalizer.IsUnderAnyRoot(item.CanonicalPath, safetyPolicy.AllowedRoots) &&
                PathNormalizer.IsUnderAnyRoot(targetPath, safetyPolicy.AllowedRoots);

            if (!isWhitelisted)
            {
                actions.Add(new FileOperationAction
                {
                    Kind = FileOperationKind.Skip,
                    SourcePath = item.CanonicalPath,
                    TargetPath = targetPath,
                    RuleId = decision.RuleId,
                    RuleName = decision.RuleName,
                    Reason = "Source or target is outside configured file-operation whitelist.",
                    IsDryRun = dryRun,
                    Result = FileOperationResult.Skipped
                });
                continue;
            }

            if (string.Equals(item.CanonicalPath, PathNormalizer.Canonicalize(targetPath), StringComparison.OrdinalIgnoreCase))
            {
                actions.Add(new FileOperationAction
                {
                    Kind = FileOperationKind.Skip,
                    SourcePath = item.CanonicalPath,
                    TargetPath = targetPath,
                    RuleId = decision.RuleId,
                    RuleName = decision.RuleName,
                    Reason = "Source is already in the target location.",
                    IsDryRun = dryRun,
                    Result = FileOperationResult.Skipped
                });
                continue;
            }

            actions.Add(new FileOperationAction
            {
                Kind = FileOperationKind.Move,
                SourcePath = item.CanonicalPath,
                TargetPath = targetPath,
                RuleId = decision.RuleId,
                RuleName = decision.RuleName,
                Reason = decision.Reason,
                IsDryRun = dryRun,
                Result = dryRun ? FileOperationResult.DryRun : FileOperationResult.Planned
            });
        }

        return new FileOperationPlan
        {
            TriggerReason = triggerReason,
            IsDryRun = dryRun,
            Actions = actions
        };
    }
}

public sealed class ManagedBoxDisbandPlanner
{
    public FileOperationPlan Plan(
        string managedBoxDirectory,
        string desktopRoot,
        SafetyPolicy safetyPolicy,
        bool dryRun,
        string triggerReason)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(managedBoxDirectory);
        ArgumentException.ThrowIfNullOrWhiteSpace(desktopRoot);
        ArgumentNullException.ThrowIfNull(safetyPolicy);

        var sourceDirectory = PathNormalizer.Canonicalize(managedBoxDirectory);
        var targetDirectory = PathNormalizer.Canonicalize(desktopRoot);
        var actions = new List<FileOperationAction>();

        if (!Directory.Exists(sourceDirectory))
        {
            return new FileOperationPlan
            {
                TriggerReason = triggerReason,
                IsDryRun = dryRun,
                Actions = actions
            };
        }

        if (string.Equals(sourceDirectory, targetDirectory, StringComparison.OrdinalIgnoreCase) ||
            !PathNormalizer.IsUnderRoot(sourceDirectory, targetDirectory))
        {
            actions.Add(new FileOperationAction
            {
                Kind = FileOperationKind.Skip,
                SourcePath = sourceDirectory,
                Reason = "Managed box directory is not a child of the desktop root.",
                IsDryRun = dryRun,
                Result = FileOperationResult.Skipped
            });
            return new FileOperationPlan
            {
                TriggerReason = triggerReason,
                IsDryRun = dryRun,
                Actions = actions
            };
        }

        foreach (var entry in Directory.EnumerateFileSystemEntries(sourceDirectory))
        {
            var sourcePath = PathNormalizer.Canonicalize(entry);
            var targetPath = Path.Combine(targetDirectory, Path.GetFileName(sourcePath));
            var isWhitelisted = PathNormalizer.IsUnderAnyRoot(sourcePath, safetyPolicy.AllowedRoots) &&
                PathNormalizer.IsUnderAnyRoot(targetPath, safetyPolicy.AllowedRoots);

            actions.Add(new FileOperationAction
            {
                Kind = isWhitelisted ? FileOperationKind.Move : FileOperationKind.Skip,
                SourcePath = sourcePath,
                TargetPath = targetPath,
                Reason = isWhitelisted
                    ? "Restore item from managed box folder to desktop."
                    : "Source or target is outside configured file-operation whitelist.",
                IsDryRun = dryRun,
                Result = isWhitelisted
                    ? dryRun ? FileOperationResult.DryRun : FileOperationResult.Planned
                    : FileOperationResult.Skipped
            });
        }

        return new FileOperationPlan
        {
            TriggerReason = triggerReason,
            IsDryRun = dryRun,
            Actions = actions
        };
    }
}

public sealed class FileOperationExecutor
{
    public async Task<IReadOnlyList<FileOperationAction>> ExecuteAsync(
        FileOperationPlan plan,
        SafetyPolicy safetyPolicy,
        Func<AuditEvent, CancellationToken, Task> auditSink,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(plan);
        ArgumentNullException.ThrowIfNull(safetyPolicy);
        ArgumentNullException.ThrowIfNull(auditSink);

        var completed = new List<FileOperationAction>();

        foreach (var action in plan.Actions)
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (plan.IsDryRun || action.IsDryRun || !safetyPolicy.AllowExecution || action.Kind != FileOperationKind.Move)
            {
                var dryAction = action with
                {
                    Result = action.Kind == FileOperationKind.Move ? FileOperationResult.DryRun : action.Result
                };
                completed.Add(dryAction);
                await auditSink(ToAuditEvent(dryAction), cancellationToken).ConfigureAwait(false);
                continue;
            }

            if (string.IsNullOrWhiteSpace(action.TargetPath))
            {
                var failed = action with
                {
                    Result = FileOperationResult.Failed,
                    FailureReason = "Move action has no target path."
                };
                completed.Add(failed);
                await auditSink(ToAuditEvent(failed), cancellationToken).ConfigureAwait(false);
                continue;
            }

            try
            {
                if (!PathNormalizer.IsUnderAnyRoot(action.SourcePath, safetyPolicy.AllowedRoots) ||
                    !PathNormalizer.IsUnderAnyRoot(action.TargetPath, safetyPolicy.AllowedRoots))
                {
                    var unsafeAction = action with
                    {
                        Result = FileOperationResult.Failed,
                        FailureReason = "Source or target is outside configured file-operation whitelist."
                    };
                    completed.Add(unsafeAction);
                    await auditSink(ToAuditEvent(unsafeAction), cancellationToken).ConfigureAwait(false);
                    continue;
                }

                var targetPath = ResolveTargetConflict(action.TargetPath, safetyPolicy.RenameOnTargetConflict);
                Directory.CreateDirectory(Path.GetDirectoryName(targetPath) ?? ".");
                if (Directory.Exists(action.SourcePath))
                {
                    Directory.Move(action.SourcePath, targetPath);
                }
                else
                {
                    File.Move(action.SourcePath, targetPath);
                }

                var executed = action with
                {
                    TargetPath = targetPath,
                    Result = FileOperationResult.Executed
                };
                completed.Add(executed);
                await auditSink(ToAuditEvent(executed), cancellationToken).ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
            {
                var failed = action with
                {
                    Result = FileOperationResult.Failed,
                    FailureReason = ex.Message
                };
                completed.Add(failed);
                await auditSink(ToAuditEvent(failed), cancellationToken).ConfigureAwait(false);
            }
        }

        return completed;
    }

    public static AuditEvent ToAuditEvent(FileOperationAction action)
    {
        return new AuditEvent
        {
            Category = "FileOperation",
            Action = action.Kind.ToString(),
            Result = action.Result.ToString(),
            RuleId = action.RuleId,
            OldPath = action.SourcePath,
            NewPath = action.TargetPath,
            FailureReason = action.FailureReason,
            Reason = action.Reason
        };
    }

    private static string ResolveTargetConflict(string targetPath, bool renameOnConflict)
    {
        if (!File.Exists(targetPath) && !Directory.Exists(targetPath))
        {
            return targetPath;
        }

        if (!renameOnConflict)
        {
            throw new IOException($"Target already exists: {targetPath}");
        }

        var directory = Path.GetDirectoryName(targetPath) ?? ".";
        var name = Path.GetFileNameWithoutExtension(targetPath);
        var extension = Path.GetExtension(targetPath);

        for (var i = 1; i < 1000; i++)
        {
            var candidate = Path.Combine(directory, $"{name} ({i}){extension}");
            if (!File.Exists(candidate) && !Directory.Exists(candidate))
            {
                return candidate;
            }
        }

        throw new IOException($"Unable to resolve target conflict for {targetPath}");
    }
}

public sealed record FolderWatcherStartSummary
{
    public int RequestedRootCount { get; init; }
    public int CanonicalRootCount { get; init; }
    public int ActiveRootCount { get; init; }
    public int SkippedRootCount { get; init; }
}

public sealed class FolderWatcher : IDisposable
{
    private readonly IReadOnlyList<string> _roots;
    private readonly int _requestedRootCount;
    private readonly int _invalidRootCount;
    private readonly TimeSpan _debounce;
    private readonly TimeSpan _fullResyncInterval;
    private readonly List<FileSystemWatcher> _watchers = [];
    private readonly ConcurrentDictionary<string, FileChange> _pending = new(StringComparer.OrdinalIgnoreCase);
    private readonly Timer _debounceTimer;
    private readonly Timer _resyncTimer;
    private FolderWatcherStartSummary? _lastStartSummary;
    private bool _started;
    private bool _disposed;

    public FolderWatcher(IEnumerable<string> roots, TimeSpan debounce, TimeSpan fullResyncInterval)
    {
        ArgumentNullException.ThrowIfNull(roots);

        var requestedRoots = roots.ToList();
        var canonicalRoots = new List<string>();
        var invalidRootCount = 0;
        foreach (var root in requestedRoots)
        {
            if (TryCanonicalizeRoot(root) is { Length: > 0 } canonicalRoot)
            {
                canonicalRoots.Add(canonicalRoot);
            }
            else
            {
                invalidRootCount++;
            }
        }

        _requestedRootCount = requestedRoots.Count;
        _invalidRootCount = invalidRootCount;
        _roots = canonicalRoots
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        _debounce = debounce;
        _fullResyncInterval = fullResyncInterval;
        _debounceTimer = new Timer(FlushPending, null, Timeout.InfiniteTimeSpan, Timeout.InfiniteTimeSpan);
        _resyncTimer = new Timer(_ => RaiseChanges([new FileChange { Kind = FileChangeKind.ResyncRequested }]), null, Timeout.InfiniteTimeSpan, Timeout.InfiniteTimeSpan);
    }

    public event EventHandler<IReadOnlyList<FileChange>>? ChangesReady;

    public FolderWatcherStartSummary Start()
    {
        ThrowIfDisposed();

        if (_started && _lastStartSummary is not null)
        {
            return _lastStartSummary;
        }

        _started = true;
        var skippedRoots = _invalidRootCount;
        foreach (var root in _roots)
        {
            if (!Directory.Exists(root))
            {
                skippedRoots++;
                continue;
            }

            try
            {
                var watcher = new FileSystemWatcher(root)
                {
                    EnableRaisingEvents = true,
                    IncludeSubdirectories = false,
                    NotifyFilter = NotifyFilters.FileName | NotifyFilters.DirectoryName | NotifyFilters.LastWrite | NotifyFilters.Size
                };

                watcher.Created += (_, args) => Enqueue(FileChangeKind.Created, args.FullPath);
                watcher.Changed += (_, args) => Enqueue(FileChangeKind.Changed, args.FullPath);
                watcher.Deleted += (_, args) => Enqueue(FileChangeKind.Deleted, args.FullPath);
                watcher.Renamed += (_, args) => Enqueue(FileChangeKind.Renamed, args.FullPath, args.OldFullPath);
                watcher.Error += (_, _) => RaiseChanges([new FileChange { Kind = FileChangeKind.ResyncRequested }]);

                _watchers.Add(watcher);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
            {
                skippedRoots++;
            }
        }

        _resyncTimer.Change(_fullResyncInterval, _fullResyncInterval);
        _lastStartSummary = new FolderWatcherStartSummary
        {
            RequestedRootCount = _requestedRootCount,
            CanonicalRootCount = _roots.Count,
            ActiveRootCount = _watchers.Count,
            SkippedRootCount = skippedRoots
        };

        if (skippedRoots > 0)
        {
            RaiseChanges([new FileChange { Kind = FileChangeKind.ResyncRequested }]);
        }

        return _lastStartSummary;
    }

    public void Dispose()
    {
        if (_disposed)
        {
            return;
        }

        _disposed = true;
        foreach (var watcher in _watchers)
        {
            watcher.Dispose();
        }

        _debounceTimer.Dispose();
        _resyncTimer.Dispose();
    }

    private void Enqueue(FileChangeKind kind, string path, string? oldPath = null)
    {
        if (_disposed)
        {
            return;
        }

        var change = new FileChange
        {
            Kind = kind,
            Path = PathNormalizer.Canonicalize(path),
            OldPath = string.IsNullOrWhiteSpace(oldPath) ? null : PathNormalizer.Canonicalize(oldPath)
        };
        _pending.AddOrUpdate(change.Path, change, (_, _) => change);
        _debounceTimer.Change(_debounce, Timeout.InfiniteTimeSpan);
    }

    private void FlushPending(object? state)
    {
        if (_disposed)
        {
            return;
        }

        var changes = _pending.ToArray().Select(pair => pair.Value).ToList();
        _pending.Clear();
        if (changes.Count > 0)
        {
            RaiseChanges(changes);
        }
    }

    private void RaiseChanges(IReadOnlyList<FileChange> changes)
    {
        ChangesReady?.Invoke(this, changes);
    }

    private void ThrowIfDisposed()
    {
        ObjectDisposedException.ThrowIf(_disposed, this);
    }

    private static string? TryCanonicalizeRoot(string root)
    {
        return PathNormalizer.TryCanonicalize(root, out var canonical) ? canonical : null;
    }
}
