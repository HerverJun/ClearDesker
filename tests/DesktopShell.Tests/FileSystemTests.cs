using DesktopShell.Core;
using DesktopShell.FileSystem;

namespace DesktopShell.Tests;

public sealed class FileSystemTests
{
    [Fact]
    public void Planner_ProducesDryRunMoveInsideWhitelist()
    {
        using var temp = new TempDirectory();
        var source = Path.Combine(temp.Path, "report.pdf");
        File.WriteAllText(source, "test");
        var item = DesktopInventory.Describe(source, temp.Path);
        var targetBox = "box-docs";
        var rule = new RuleDefinition
        {
            Name = "Docs",
            Priority = 10,
            Matcher = new RuleMatcher { Extensions = [".pdf"] },
            TargetBoxId = targetBox
        };
        var planner = new FileOperationPlanner(new RuleEngine());

        var plan = planner.Plan(
            [item],
            [rule],
            new Dictionary<string, string> { [targetBox] = Path.Combine(temp.Path, "Documents") },
            new SafetyPolicy { AllowedRoots = [temp.Path] },
            dryRun: true,
            triggerReason: "test");

        var action = Assert.Single(plan.Actions);
        Assert.Equal(FileOperationKind.Move, action.Kind);
        Assert.Equal(FileOperationResult.DryRun, action.Result);
        Assert.True(action.IsDryRun);
    }

    [Fact]
    public void Planner_SkipsMoveOutsideWhitelist()
    {
        using var sourceRoot = new TempDirectory();
        using var targetRoot = new TempDirectory();
        var source = Path.Combine(sourceRoot.Path, "report.pdf");
        File.WriteAllText(source, "test");
        var item = DesktopInventory.Describe(source, sourceRoot.Path);
        var planner = new FileOperationPlanner(new RuleEngine());

        var plan = planner.Plan(
            [item],
            [new RuleDefinition
            {
                Matcher = new RuleMatcher { Extensions = [".pdf"] },
                Priority = 1,
                TargetBoxId = "box"
            }],
            new Dictionary<string, string> { ["box"] = targetRoot.Path },
            new SafetyPolicy { AllowedRoots = [sourceRoot.Path] },
            dryRun: true,
            triggerReason: "test");

        var action = Assert.Single(plan.Actions);
        Assert.Equal(FileOperationKind.Skip, action.Kind);
        Assert.Contains("whitelist", action.Reason, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Planner_SkipsManagedTargetDirectory()
    {
        using var temp = new TempDirectory();
        var targetDirectory = Path.Combine(temp.Path, "Documents");
        Directory.CreateDirectory(targetDirectory);
        var item = DesktopInventory.Describe(targetDirectory, temp.Path);
        var planner = new FileOperationPlanner(new RuleEngine());

        var plan = planner.Plan(
            [item],
            [new RuleDefinition
            {
                Matcher = new RuleMatcher { IsDirectory = true },
                Priority = 1,
                TargetBoxId = "box-docs"
            }],
            new Dictionary<string, string> { ["box-docs"] = targetDirectory },
            new SafetyPolicy { AllowedRoots = [temp.Path] },
            dryRun: true,
            triggerReason: "test");

        var action = Assert.Single(plan.Actions);
        Assert.Equal(FileOperationKind.Skip, action.Kind);
        Assert.Contains("managed box", action.Reason, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Executor_RenamesOnTargetConflict()
    {
        using var temp = new TempDirectory();
        var source = Path.Combine(temp.Path, "report.pdf");
        var target = Path.Combine(temp.Path, "target", "report.pdf");
        Directory.CreateDirectory(Path.GetDirectoryName(target)!);
        File.WriteAllText(source, "new");
        File.WriteAllText(target, "old");
        var plan = new FileOperationPlan
        {
            IsDryRun = false,
            Actions =
            [
                new FileOperationAction
                {
                    Kind = FileOperationKind.Move,
                    SourcePath = source,
                    TargetPath = target,
                    IsDryRun = false
                }
            ]
        };
        var audits = new List<AuditEvent>();

        var results = await new FileOperationExecutor().ExecuteAsync(
            plan,
            new SafetyPolicy { AllowedRoots = [temp.Path], AllowExecution = true },
            (audit, _) =>
            {
                audits.Add(audit);
                return Task.CompletedTask;
            });

        var result = Assert.Single(results);
        Assert.Equal(FileOperationResult.Executed, result.Result);
        Assert.EndsWith("report (1).pdf", result.TargetPath, StringComparison.OrdinalIgnoreCase);
        Assert.Single(audits);
    }

    [Fact]
    public async Task Executor_MovesDirectoryInsideWhitelist()
    {
        using var temp = new TempDirectory();
        var source = Path.Combine(temp.Path, "source-folder");
        var target = Path.Combine(temp.Path, "target", "source-folder");
        Directory.CreateDirectory(source);
        File.WriteAllText(Path.Combine(source, "item.txt"), "test");
        var plan = new FileOperationPlan
        {
            IsDryRun = false,
            Actions =
            [
                new FileOperationAction
                {
                    Kind = FileOperationKind.Move,
                    SourcePath = source,
                    TargetPath = target,
                    IsDryRun = false
                }
            ]
        };

        var results = await new FileOperationExecutor().ExecuteAsync(
            plan,
            new SafetyPolicy { AllowedRoots = [temp.Path], AllowExecution = true },
            (_, _) => Task.CompletedTask);

        Assert.Equal(FileOperationResult.Executed, Assert.Single(results).Result);
        Assert.True(Directory.Exists(target));
        Assert.False(Directory.Exists(source));
    }

    [Fact]
    public async Task DisbandPlanner_RestoresManagedBoxItemsToDesktop()
    {
        using var temp = new TempDirectory();
        var managedBox = Path.Combine(temp.Path, "Documents");
        Directory.CreateDirectory(managedBox);
        var file = Path.Combine(managedBox, "report.pdf");
        var folder = Path.Combine(managedBox, "Project");
        await File.WriteAllTextAsync(file, "test");
        Directory.CreateDirectory(folder);
        await File.WriteAllTextAsync(Path.Combine(folder, "notes.txt"), "test");
        var plan = new ManagedBoxDisbandPlanner().Plan(
            managedBox,
            temp.Path,
            new SafetyPolicy { AllowedRoots = [temp.Path] },
            dryRun: false,
            triggerReason: "test-disband");

        var results = await new FileOperationExecutor().ExecuteAsync(
            plan,
            new SafetyPolicy { AllowedRoots = [temp.Path], AllowExecution = true },
            (_, _) => Task.CompletedTask);

        Assert.All(results, action => Assert.Equal(FileOperationResult.Executed, action.Result));
        Assert.True(File.Exists(Path.Combine(temp.Path, "report.pdf")));
        Assert.True(Directory.Exists(Path.Combine(temp.Path, "Project")));
        Assert.Empty(Directory.EnumerateFileSystemEntries(managedBox));
    }

    [Fact]
    public void DisbandPlanner_SkipsDirectoryOutsideDesktopRoot()
    {
        using var desktop = new TempDirectory();
        using var other = new TempDirectory();
        var plan = new ManagedBoxDisbandPlanner().Plan(
            other.Path,
            desktop.Path,
            new SafetyPolicy { AllowedRoots = [desktop.Path] },
            dryRun: true,
            triggerReason: "test-disband");

        var action = Assert.Single(plan.Actions);
        Assert.Equal(FileOperationKind.Skip, action.Kind);
        Assert.Contains("desktop root", action.Reason, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Executor_RejectsUnsafePlanOutsideWhitelist()
    {
        using var sourceRoot = new TempDirectory();
        using var targetRoot = new TempDirectory();
        var source = Path.Combine(sourceRoot.Path, "report.pdf");
        var target = Path.Combine(targetRoot.Path, "report.pdf");
        File.WriteAllText(source, "test");
        var plan = new FileOperationPlan
        {
            IsDryRun = false,
            Actions =
            [
                new FileOperationAction
                {
                    Kind = FileOperationKind.Move,
                    SourcePath = source,
                    TargetPath = target,
                    IsDryRun = false
                }
            ]
        };

        var results = await new FileOperationExecutor().ExecuteAsync(
            plan,
            new SafetyPolicy { AllowedRoots = [sourceRoot.Path], AllowExecution = true },
            (_, _) => Task.CompletedTask);

        var result = Assert.Single(results);
        Assert.Equal(FileOperationResult.Failed, result.Result);
        Assert.True(File.Exists(source));
        Assert.False(File.Exists(target));
    }

    [Fact]
    public async Task PortalService_ReturnsMissingForInvalidPath()
    {
        using var temp = new TempDirectory();
        var missing = Path.Combine(temp.Path, "missing");

        var listing = await new PortalService().ListAsync(missing);

        Assert.Equal(PortalStatus.Missing, listing.Status);
    }

    [Fact]
    public async Task PortalService_DefaultPageSizeMatchesRenderBudget()
    {
        using var temp = new TempDirectory();
        for (var index = 0; index < BoxItemRenderBudget.DefaultMaxVisibleItems + 2; index++)
        {
            await File.WriteAllTextAsync(Path.Combine(temp.Path, $"file-{index:D3}.txt"), "test");
        }

        var listing = await new PortalService().ListAsync(temp.Path);

        Assert.Equal(PortalStatus.Ready, listing.Status);
        Assert.Equal(BoxItemRenderBudget.DefaultMaxVisibleItems, listing.PageSize);
        Assert.Equal(BoxItemRenderBudget.DefaultMaxVisibleItems, listing.Items.Count);
        Assert.True(listing.HasMore);
    }

    [Fact]
    public async Task PortalService_ExpandedPageSizeReturnsMoreVisibleItems()
    {
        using var temp = new TempDirectory();
        var expandedLimit = BoxItemRenderBudget.ExpandVisibleLimit(BoxItemRenderBudget.DefaultMaxVisibleItems);
        for (var index = 0; index < expandedLimit + 2; index++)
        {
            await File.WriteAllTextAsync(Path.Combine(temp.Path, $"file-{index:D3}.txt"), "test");
        }

        var listing = await new PortalService().ListAsync(temp.Path, pageSize: expandedLimit);

        Assert.Equal(PortalStatus.Ready, listing.Status);
        Assert.Equal(expandedLimit, listing.PageSize);
        Assert.Equal(expandedLimit, listing.Items.Count);
        Assert.True(listing.HasMore);
    }

    [Fact]
    public void PortalNavigation_AllowsChildDirectoryInsideRoot()
    {
        using var temp = new TempDirectory();
        var child = Path.Combine(temp.Path, "Projects");
        Directory.CreateDirectory(child);

        var entered = PortalNavigation.TryEnterDirectory(temp.Path, child, out var nextPath);

        Assert.True(entered);
        Assert.Equal(PathNormalizer.Canonicalize(child), nextPath);
    }

    [Fact]
    public void PortalNavigation_RejectsDirectoryOutsideRoot()
    {
        using var root = new TempDirectory();
        using var outside = new TempDirectory();

        var entered = PortalNavigation.TryEnterDirectory(root.Path, outside.Path, out var nextPath);

        Assert.False(entered);
        Assert.Equal(PathNormalizer.Canonicalize(root.Path), nextPath);
    }

    [Fact]
    public void PortalNavigation_ParentStopsAtRoot()
    {
        using var temp = new TempDirectory();
        var child = Path.Combine(temp.Path, "Projects");
        var nested = Path.Combine(child, "Specs");
        Directory.CreateDirectory(nested);

        var parent = PortalNavigation.GetParentPath(temp.Path, nested);
        var rootParent = PortalNavigation.GetParentPath(temp.Path, temp.Path);

        Assert.Equal(PathNormalizer.Canonicalize(child), parent);
        Assert.Equal(PathNormalizer.Canonicalize(temp.Path), rootParent);
    }

    [Fact]
    public async Task FolderWatcher_EmitsDebouncedCreateEvent()
    {
        using var temp = new TempDirectory();
        using var watcher = new FolderWatcher([temp.Path], TimeSpan.FromMilliseconds(100), TimeSpan.FromMinutes(10));
        var completion = new TaskCompletionSource<IReadOnlyList<FileChange>>(TaskCreationOptions.RunContinuationsAsynchronously);
        watcher.ChangesReady += (_, changes) => completion.TrySetResult(changes);
        watcher.Start();

        await File.WriteAllTextAsync(Path.Combine(temp.Path, "created.txt"), "test");
        var result = await completion.Task.WaitAsync(TimeSpan.FromSeconds(5));

        Assert.Contains(result, change => change.Kind is FileChangeKind.Created or FileChangeKind.Changed);
    }
}
