using System.IO;
using System.Globalization;
using System.Diagnostics;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Threading;
using DesktopShell.Core;
using DesktopShell.FileSystem;
using DesktopShell.Storage;
using DesktopShell.UI;
using DesktopShell.Windows;
using Application = System.Windows.Application;
using MessageBox = System.Windows.MessageBox;
using OpenFileDialog = Microsoft.Win32.OpenFileDialog;
using OpenFolderDialog = Microsoft.Win32.OpenFolderDialog;
using SaveFileDialog = Microsoft.Win32.SaveFileDialog;

namespace DesktopShell.App;

public partial class MainWindow : Window
{
    private const int WmNcHitTest = 0x0084;
    private const double GlassOpacity = 0.42;
    private const double BalancedOpacity = 0.62;
    private const double SolidOpacity = 0.86;
    private const double LegacyOpaqueThreshold = 0.78;
    private static readonly IntPtr HtTransparent = new(-1);

    private readonly AppDataPaths _paths;
    private readonly JsonSettingsStore _settingsStore;
    private readonly SqliteStateStore _store;
    private readonly DesktopInventory _inventory;
    private readonly PortalService _portalService;
    private readonly UpdateCheckService _updateCheckService;
    private readonly FileOperationPlanner _planner;
    private readonly FileOperationExecutor _executor;
    private readonly RuleEngine _ruleEngine;
    private readonly LayoutEngine _layoutEngine;
    private readonly MonitorService _monitorService;
    private readonly ShellIconService _shellIcons;
    private readonly GlobalHotkeyService _hotkeys;
    private readonly TrayController _tray;
    private readonly ShellRecoveryService _shellRecovery;
    private readonly DesktopLifecycleService _desktopLifecycle;
    private readonly StartupTaskService _startupTask;
    private readonly PerformanceSampler _performanceSampler;
    private readonly PerformanceBudget _performanceBudget = PerformanceBudget.Default;
    private readonly AppLogger _logger;
    private readonly DispatcherTimer _saveTimer;
    private readonly DispatcherTimer _performanceTimer;
    private readonly DispatcherTimer _autoSnapshotTimer;
    private readonly DateTimeOffset _processStartedUtc = DateTimeOffset.UtcNow;
    private readonly long _startupStartedTimestamp;
    private readonly Dictionary<string, IReadOnlyList<BoxItemView>> _boxItems = new(StringComparer.Ordinal);
    private readonly Dictionary<string, IReadOnlyList<BoxItemView>> _portalItems = new(StringComparer.Ordinal);
    private readonly Dictionary<string, IReadOnlyList<BoxItemView>> _noteItems = new(StringComparer.Ordinal);
    private readonly Dictionary<string, BoxStatusView> _boxStatuses = new(StringComparer.Ordinal);
    private readonly Dictionary<string, BoxStatusView> _portalStatuses = new(StringComparer.Ordinal);
    private readonly Dictionary<string, string> _portalCurrentPaths = new(StringComparer.Ordinal);
    private readonly Dictionary<string, int> _boxVisibleItemLimits = new(StringComparer.Ordinal);
    private readonly Dictionary<string, int> _portalVisibleItemLimits = new(StringComparer.Ordinal);
    private List<BoxDefinition> _boxes = [];
    private AppSettings _settings = new();
    private FolderWatcher? _watcher;
    private bool _allowExit;
    private bool _layoutDirty;
    private bool _peekMode;
    private bool _wasVisibleBeforePeek;
    private bool _renderPendingWhileHidden;
    private double? _firstRenderElapsedMs;
    private IntPtr _windowHandle;

    public MainWindow(
        AppDataPaths paths,
        JsonSettingsStore settingsStore,
        SqliteStateStore store,
        DesktopInventory inventory,
        PortalService portalService,
        UpdateCheckService updateCheckService,
        FileOperationPlanner planner,
        FileOperationExecutor executor,
        RuleEngine ruleEngine,
        LayoutEngine layoutEngine,
        MonitorService monitorService,
        ShellIconService shellIcons,
        GlobalHotkeyService hotkeys,
        TrayController tray,
        ShellRecoveryService shellRecovery,
        DesktopLifecycleService desktopLifecycle,
        StartupTaskService startupTask,
        PerformanceSampler performanceSampler,
        long startupStartedTimestamp,
        AppLogger logger)
    {
        _paths = paths;
        _settingsStore = settingsStore;
        _store = store;
        _inventory = inventory;
        _portalService = portalService;
        _updateCheckService = updateCheckService;
        _planner = planner;
        _executor = executor;
        _ruleEngine = ruleEngine;
        _layoutEngine = layoutEngine;
        _monitorService = monitorService;
        _shellIcons = shellIcons;
        _hotkeys = hotkeys;
        _tray = tray;
        _shellRecovery = shellRecovery;
        _desktopLifecycle = desktopLifecycle;
        _startupTask = startupTask;
        _performanceSampler = performanceSampler;
        _startupStartedTimestamp = startupStartedTimestamp;
        _logger = logger;

        InitializeComponent();

        _saveTimer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(400) };
        _saveTimer.Tick += async (_, _) => await FlushBoxesAsync().ConfigureAwait(true);

        _performanceTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(30) };
        _performanceTimer.Tick += (_, _) => LogPerformanceSample();

        _autoSnapshotTimer = new DispatcherTimer { Interval = TimeSpan.FromMinutes(15) };
        _autoSnapshotTimer.Tick += async (_, _) => await SaveAutoSnapshotIfNeededAsync().ConfigureAwait(true);

        Loaded += async (_, _) => await InitializeAsync().ConfigureAwait(true);
        SourceInitialized += OnSourceInitialized;
        Closing += OnClosing;
    }

    private async Task InitializeAsync()
    {
        _settings = await _settingsStore.LoadAsync().ConfigureAwait(true);
        if (_settings.StartMinimizedToTray)
        {
            HideOverlay();
        }

        _boxes = (await _store.GetBoxesAsync(WorkspaceDefaults.DefaultWorkspaceId).ConfigureAwait(true)).ToList();
        if (_boxes.Count == 0)
        {
            _boxes = CreateDefaultBoxes();
            foreach (var box in _boxes)
            {
                await _store.UpsertBoxAsync(box).ConfigureAwait(true);
            }

            await EnsureDefaultRulesAsync().ConfigureAwait(true);
        }

        await RepairStandardBoxTitleCollisionsAsync("startup").ConfigureAwait(true);
        PositionDesktopSurface();
        await ApplyTransparentDefaultAsync().ConfigureAwait(true);
        _boxes = _layoutEngine.EnsureAllVisible(_boxes, _monitorService.GetMonitors()).ToList();
        ApplyRuntimePowerProfile();
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        await RefreshAllPortalsAsync().ConfigureAwait(true);
        await RefreshAllNotesAsync().ConfigureAwait(true);
        Render();
        _autoSnapshotTimer.Interval = TimeSpan.FromMinutes(Math.Max(1, _settings.AutoSnapshotMinutes));

        AddBoxButton.Click += async (_, _) => await AddBoxAsync().ConfigureAwait(true);
        AddPortalButton.Click += async (_, _) => await AddPortalAsync().ConfigureAwait(true);
        AddTextBoxButton.Click += async (_, _) => await AddTextBoxAsync().ConfigureAwait(true);
        DryRunButton.Click += async (_, _) => await RunDryRunAsync("toolbar").ConfigureAwait(true);
        ApplyButton.Click += async (_, _) => await RunApplyOrganizeAsync("toolbar").ConfigureAwait(true);
        RulesButton.Click += async (_, _) => await ShowRulesAsync().ConfigureAwait(true);
        SnapshotButton.Click += async (_, _) => await SaveSnapshotAsync().ConfigureAwait(true);
        RestoreButton.Click += async (_, _) => await RestoreSnapshotAsync().ConfigureAwait(true);
        ExportButton.Click += async (_, _) => await ExportLayoutAsync().ConfigureAwait(true);
        ImportButton.Click += async (_, _) => await ImportLayoutAsync().ConfigureAwait(true);
        FindButton.Click += async (_, _) => await ShowQuickAccessAsync("toolbar").ConfigureAwait(true);
        PeekButton.Click += (_, _) => TogglePeekMode();
        GlassButton.Click += async (_, _) => await CycleAllBoxOpacityAsync().ConfigureAwait(true);
        ThemeButton.Click += async (_, _) => await CycleAllBoxThemeAsync().ConfigureAwait(true);
        QuietButton.Click += async (_, _) => await ToggleLowPresenceModeAsync().ConfigureAwait(true);
        UpdateButton.Click += async (_, _) => await CheckForUpdatesAsync("toolbar").ConfigureAwait(true);
        SettingsButton.Click += async (_, _) => await ShowSettingsAsync().ConfigureAwait(true);
        HideButton.Click += (_, _) => HideOverlay();
        CommandBar.MouseEnter += (_, _) => ApplyCommandBarPresence(pointerInside: true);
        CommandBar.MouseLeave += (_, _) => ApplyCommandBarPresence(pointerInside: false);
        Surface.BoxChanged += (_, args) => QueueBoxSave(args.Box);
        Surface.CommandRequested += async (_, args) => await HandleBoxCommandAsync(args).ConfigureAwait(true);
        Surface.ItemActivated += async (_, args) => await OpenItemAsync(args.Item).ConfigureAwait(true);
        Surface.ItemCommandRequested += async (_, args) => await HandleItemCommandAsync(args).ConfigureAwait(true);
        Surface.FilesDropped += async (_, args) => await MoveDroppedFilesToBoxAsync(args).ConfigureAwait(true);

        ConfigureTray();
        ConfigureShellRecovery();
        ConfigureDesktopLifecycle();
        var watcherSummary = ConfigureWatcher();
        ApplyCommandBarPresence(pointerInside: false);
        _performanceTimer.Start();
        _autoSnapshotTimer.Start();
        await EnsureInitialAutoSnapshotAsync().ConfigureAwait(true);
        var startupElapsedMs = ElapsedMilliseconds(_startupStartedTimestamp);
        await TryAppendLifecycleAuditAsync(
            "Startup",
            "Succeeded",
            $"StartupMs={startupElapsedMs:F0}; firstRenderMs={FormatElapsedMetric(_firstRenderElapsedMs)}; boxes={_boxes.Count}; portals={_boxes.Count(box => box.Kind == BoxKind.Portal)}; lowPresence={_settings.LowPresenceMode}; hidden={!IsVisible}; watcherActive={watcherSummary.ActiveRootCount}; watcherSkipped={watcherSummary.SkippedRootCount}").ConfigureAwait(true);
        _logger.LogInformation($"Startup completed in {startupElapsedMs:F0} ms; firstRender={FormatElapsedMetric(_firstRenderElapsedMs)}.");
        LogPerformanceBudgetBreach(
            PerformanceBudgetEvaluator.CheckStartup(startupElapsedMs, _performanceBudget),
            $"boxes={_boxes.Count}; portals={_boxes.Count(box => box.Kind == BoxKind.Portal)}; hidden={!IsVisible}");

        UpdateStatus("Ready");
    }

    private void ConfigureTray()
    {
        _tray.OrganizeRequested += async (_, _) => await Dispatcher.InvokeAsync(async () => await RunDryRunAsync("tray").ConfigureAwait(true));
        _tray.ApplyRequested += async (_, _) => await Dispatcher.InvokeAsync(async () => await RunApplyOrganizeAsync("tray").ConfigureAwait(true));
        _tray.QuickAccessRequested += async (_, _) => await Dispatcher.InvokeAsync(async () => await ShowQuickAccessAsync("tray").ConfigureAwait(true));
        _tray.PeekRequested += (_, _) => Dispatcher.Invoke(TogglePeekMode);
        _tray.ToggleRequested += (_, _) => Dispatcher.Invoke(ToggleVisibility);
        _tray.SettingsRequested += async (_, _) => await Dispatcher.InvokeAsync(async () => await ShowSettingsAsync().ConfigureAwait(true));
        _tray.ShowRequested += (_, _) => Dispatcher.Invoke(ShowWindow);
        _tray.ExitRequested += (_, _) => Dispatcher.Invoke(ExitApplication);
        _tray.Show(_windowHandle);
    }

    private void ConfigureShellRecovery()
    {
        _shellRecovery.ExplorerRestartDetected += (_, _) =>
        {
            _ = Dispatcher.InvokeAsync(async () => await RecoverDesktopSurfaceAsync("ExplorerRestart", "Explorer restarted.", showAfterRecovery: true).ConfigureAwait(true));
        };
        _shellRecovery.Start();
    }

    private void ConfigureDesktopLifecycle()
    {
        _desktopLifecycle.LifecycleChanged += (_, args) =>
        {
            _ = Dispatcher.InvokeAsync(async () =>
                await RecoverDesktopSurfaceAsync(args.Kind.ToString(), args.Reason, showAfterRecovery: false).ConfigureAwait(true));
        };
        _desktopLifecycle.Start();
    }

    private async Task RecoverDesktopSurfaceAsync(string action, string reason, bool showAfterRecovery)
    {
        _logger.LogWarning("Desktop recovery triggered: {Reason}", reason);
        var monitors = _monitorService.GetMonitors();
        var recoveredBoxes = _layoutEngine.EnsureAllVisible(_boxes, monitors).ToList();
        var layoutChanged = !_boxes.SequenceEqual(recoveredBoxes);
        _boxes = recoveredBoxes;
        PositionDesktopSurface();
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        await RefreshAllPortalsAsync().ConfigureAwait(true);
        await RefreshAllNotesAsync().ConfigureAwait(true);
        ConfigureWatcher();
        Render();
        _tray.Refresh();

        if (layoutChanged)
        {
            MarkLayoutDirty();
            await FlushBoxesAsync().ConfigureAwait(true);
        }

        if (showAfterRecovery)
        {
            ShowWindow();
        }
        else if (IsVisible)
        {
            PositionDesktopSurface();
        }

        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Recovery",
            Action = action,
            Result = "Succeeded",
            Reason = reason
        }).ConfigureAwait(true);
        UpdateStatus($"{reason} recovered.");
    }

    private FolderWatcherStartSummary ConfigureWatcher()
    {
        _watcher?.Dispose();
        var roots = GetWatchedRoots();
        _watcher = new FolderWatcher(
            roots,
            TimeSpan.FromMilliseconds(_settings.WatcherDebounceMs),
            RuntimePowerProfile.From(_settings).FullResyncInterval);
        _watcher.ChangesReady += async (_, changes) =>
        {
            _logger.LogInformation("File watcher emitted {Count} changes.", changes.Count);
            await Dispatcher.InvokeAsync(async () =>
            {
                await RefreshDesktopItemsAsync().ConfigureAwait(true);
                await RefreshAllPortalsAsync().ConfigureAwait(true);
                if (_settings.AutoOrganizeOnCreate ||
                    (_settings.ReclassifyOnRename && changes.Any(change => change.Kind is FileChangeKind.Renamed or FileChangeKind.ResyncRequested)))
                {
                    await RunDryRunAsync("watcher", showReport: false).ConfigureAwait(true);
                }
                else
                {
                    Render();
                }
            });
        };
        var startSummary = _watcher.Start();
        _logger.LogInformation(
            "File watcher configured: requested {RequestedRootCount}, canonical {CanonicalRootCount}, active {ActiveRootCount}, skipped {SkippedRootCount}.",
            startSummary.RequestedRootCount,
            startSummary.CanonicalRootCount,
            startSummary.ActiveRootCount,
            startSummary.SkippedRootCount);
        return startSummary;
    }

    private IReadOnlyList<string> GetWatchedRoots()
    {
        var roots = _inventory.GetDefaultDesktopRoots().ToList();
        roots.AddRange(_boxes
            .Where(box => box.Kind == BoxKind.Standard)
            .Select(GetBoxTargetDirectory)
            .Where(Directory.Exists));
        roots.AddRange(_boxes
            .Where(box => box.Kind == BoxKind.Portal)
            .Select(GetPortalCurrentPath)
            .Where(Directory.Exists));
        return roots.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }

    private void OnSourceInitialized(object? sender, EventArgs e)
    {
        _windowHandle = new WindowInteropHelper(this).Handle;
        HwndSource.FromHwnd(_windowHandle)?.AddHook(WndProc);

        RegisterConfiguredHotkeys();
    }

    private void RegisterConfiguredHotkeys()
    {
        TryRegisterHotkey("organize", _settings.OrganizeHotkey);
        TryRegisterHotkey("toggle", _settings.ToggleOverlayHotkey);
        TryRegisterHotkey("peek", _settings.PeekOverlayHotkey);
        TryRegisterHotkey("quickAccess", _settings.QuickAccessHotkey);
    }

    private void TryRegisterHotkey(string name, string hotkeyText)
    {
        try
        {
            _hotkeys.Register(_windowHandle, HotkeyParser.Parse(name, hotkeyText));
        }
        catch (Exception ex) when (ex is InvalidOperationException or FormatException or System.ComponentModel.Win32Exception)
        {
            _logger.LogWarning(ex, "Hotkey {Name} registration failed.", name);
            _ = _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Hotkey",
                Action = "Register",
                Result = "Failed",
                FailureReason = ex.Message,
                Reason = $"Hotkey '{name}' conflict or invalid setting: {hotkeyText}"
            });
            UpdateStatus($"Hotkey conflict: {name}.");
        }
    }

    private IntPtr WndProc(IntPtr hwnd, int msg, IntPtr wParam, IntPtr lParam, ref bool handled)
    {
        if (_tray.HandleWindowMessage(msg, lParam))
        {
            handled = true;
        }
        else if (msg == GlobalHotkeyService.WmHotkey)
        {
            var hotkey = _hotkeys.ResolveMessage(wParam);
            if (hotkey?.Name == "organize")
            {
                _ = RunDryRunAsync("hotkey");
                handled = true;
            }
            else if (hotkey?.Name == "toggle")
            {
                ToggleVisibility();
                handled = true;
            }
            else if (hotkey?.Name == "peek")
            {
                TogglePeekMode();
                handled = true;
            }
            else if (hotkey?.Name == "quickAccess")
            {
                _ = ShowQuickAccessAsync("hotkey");
                handled = true;
            }
        }
        else if (msg == WmNcHitTest && IsClickThroughHit(lParam))
        {
            handled = true;
            return HtTransparent;
        }

        return IntPtr.Zero;
    }

    private async Task AddBoxAsync()
    {
        var title = PromptDialog.Ask(this, "New Box", "Box name", "New Box");
        if (string.IsNullOrWhiteSpace(title))
        {
            return;
        }

        var uniqueTitle = BoxTitleUniqueness.MakeUniqueStandardBoxTitle(title, _boxes);
        var box = new BoxDefinition
        {
            Title = uniqueTitle,
            Bounds = new BoxBounds(90 + _boxes.Count * 22, 90 + _boxes.Count * 18, 320, 260),
            Style = new BoxStyle { Opacity = GlassOpacity },
            ZIndex = _boxes.Count
        };
        _boxes.Add(box);
        await _store.UpsertBoxAsync(box).ConfigureAwait(true);
        MarkLayoutDirty();
        ConfigureWatcher();
        Render();
    }

    private async Task AddPortalAsync()
    {
        var dialog = new OpenFolderDialog
        {
            Title = "Select a folder to show as a Portal"
        };

        if (dialog.ShowDialog(this) != true)
        {
            return;
        }

        var path = dialog.FolderName;
        var box = new BoxDefinition
        {
            Title = Path.GetFileName(path.TrimEnd(Path.DirectorySeparatorChar)) is { Length: > 0 } name ? name : "Portal",
            Kind = BoxKind.Portal,
            PortalPath = path,
            Bounds = new BoxBounds(120 + _boxes.Count * 22, 120 + _boxes.Count * 18, 380, 320),
            Style = new BoxStyle { AccentColor = "#3F7CAC", HeaderColor = "#153B50", BackgroundColor = "#F4F8FB", Opacity = GlassOpacity },
            ZIndex = _boxes.Count
        };

        _boxes.Add(box);
        _portalCurrentPaths[box.Id] = PathNormalizer.Canonicalize(path);
        await _store.UpsertBoxAsync(box).ConfigureAwait(true);
        await RefreshPortalAsync(box).ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
    }

    private async Task AddTextBoxAsync()
    {
        var title = PromptDialog.Ask(this, "New Text Box", "Box name", "Notes");
        if (string.IsNullOrWhiteSpace(title))
        {
            return;
        }

        var box = new BoxDefinition
        {
            Title = title.Trim(),
            Kind = BoxKind.Text,
            Bounds = new BoxBounds(140 + _boxes.Count * 22, 140 + _boxes.Count * 18, 360, 300),
            Style = new BoxStyle { AccentColor = "#7A5A2E", HeaderColor = "#3C2B16", BackgroundColor = "#FFF9EA", Opacity = GlassOpacity },
            ViewMode = BoxViewMode.CompactList,
            ZIndex = _boxes.Count
        };

        _boxes.Add(box);
        _noteItems[box.Id] = [];
        await _store.UpsertBoxAsync(box).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Note",
            Action = "CreateTextBox",
            Result = "Succeeded",
            Reason = box.Title
        }).ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
    }

    private async Task HandleBoxCommandAsync(BoxCommandEventArgs args)
    {
        switch (args.Command)
        {
            case BoxCommandKind.Rename:
                await RenameBoxAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.Delete:
                await DeleteBoxAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.ToggleCollapse:
                await ToggleBoxAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.RefreshPortal:
                await RefreshPortalAsync(args.Box).ConfigureAwait(true);
                Render();
                break;
            case BoxCommandKind.NavigatePortalUp:
                await NavigatePortalUpAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.NavigatePortalRoot:
                await NavigatePortalRootAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.AddNote:
                await AddNoteAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.CycleOpacity:
                await CycleBoxOpacityAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.CycleTheme:
                await CycleBoxThemeAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.ChangeBackgroundImage:
                await ChangeBoxBackgroundImageAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.CycleSortMode:
                await CycleSortModeAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.CycleViewMode:
                await CycleViewModeAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.ToggleLock:
                await ToggleBoxLockAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.OpenBackingFolder:
                await OpenBoxBackingFolderAsync(args.Box).ConfigureAwait(true);
                break;
            case BoxCommandKind.LoadMoreItems:
                await LoadMoreItemsAsync(args.Box).ConfigureAwait(true);
                break;
        }
    }

    private async Task RenameBoxAsync(BoxDefinition box)
    {
        var title = PromptDialog.Ask(this, "Rename Box", "Box name", box.Title);
        if (string.IsNullOrWhiteSpace(title))
        {
            return;
        }

        var nextTitle = box.Kind == BoxKind.Standard
            ? BoxTitleUniqueness.MakeUniqueStandardBoxTitle(title, _boxes, box.Id)
            : title.Trim();
        var nextBox = box with { Title = nextTitle };
        await RenameManagedBoxDirectoryAsync(box, nextBox).ConfigureAwait(true);
        ReplaceBox(nextBox);
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        ConfigureWatcher();
        Render();
    }

    private async Task DeleteBoxAsync(BoxDefinition box)
    {
        var restoreManagedItems = false;
        if (box.Kind == BoxKind.Standard && TryGetNonEmptyManagedBoxDirectory(box, out var managedDirectory))
        {
            var choice = MessageBox.Show(
                this,
                $"Delete '{box.Title}'?{Environment.NewLine}{Environment.NewLine}Choose Yes to move its managed items back to the desktop first. Choose No to remove only the box and leave the folder in place.",
                AppIdentity.Product,
                MessageBoxButton.YesNoCancel,
                MessageBoxImage.Question);
            if (choice == MessageBoxResult.Cancel)
            {
                return;
            }

            restoreManagedItems = choice == MessageBoxResult.Yes;
            if (restoreManagedItems && !await RestoreManagedBoxItemsToDesktopAsync(box, managedDirectory).ConfigureAwait(true))
            {
                return;
            }
        }
        else if (MessageBox.Show(this, $"Delete '{box.Title}'?", AppIdentity.Product, MessageBoxButton.YesNo, MessageBoxImage.Question) != MessageBoxResult.Yes)
        {
            return;
        }

        _boxes.RemoveAll(candidate => candidate.Id == box.Id);
        _boxItems.Remove(box.Id);
        _boxStatuses.Remove(box.Id);
        _portalItems.Remove(box.Id);
        _portalStatuses.Remove(box.Id);
        _portalCurrentPaths.Remove(box.Id);
        _boxVisibleItemLimits.Remove(box.Id);
        _portalVisibleItemLimits.Remove(box.Id);
        _noteItems.Remove(box.Id);
        await _store.DeleteBoxAsync(box.Id).ConfigureAwait(true);
        if (box.Kind == BoxKind.Standard)
        {
            await RefreshDesktopItemsAsync().ConfigureAwait(true);
        }

        MarkLayoutDirty();
        ConfigureWatcher();
        Render();
        UpdateStatus(restoreManagedItems ? "Box deleted; items restored." : "Box deleted.");
    }

    private bool TryGetNonEmptyManagedBoxDirectory(BoxDefinition box, out string managedDirectory)
    {
        managedDirectory = GetBoxTargetDirectory(box);
        if (!Directory.Exists(managedDirectory))
        {
            return false;
        }

        try
        {
            return Directory.EnumerateFileSystemEntries(managedDirectory).Any();
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            _logger.LogWarning(ex, "Unable to inspect managed box directory {Directory}.", managedDirectory);
            return false;
        }
    }

    private async Task<bool> RestoreManagedBoxItemsToDesktopAsync(BoxDefinition box, string managedDirectory)
    {
        var desktopRoot = GetDesktopRoot(_inventory.GetDefaultDesktopRoots());
        var policy = new SafetyPolicy
        {
            AllowedRoots = [desktopRoot],
            AllowExecution = true
        };
        var plan = new ManagedBoxDisbandPlanner().Plan(
            managedDirectory,
            desktopRoot,
            policy,
            dryRun: false,
            triggerReason: "delete-box-restore");
        var moveCount = plan.Actions.Count(action => action.Kind == FileOperationKind.Move);
        if (moveCount == 0)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "DisbandBox",
                Result = "Skipped",
                OldPath = managedDirectory,
                Reason = $"No restorable items found for '{box.Title}'."
            }).ConfigureAwait(true);
            return true;
        }

        var results = await _executor.ExecuteAsync(plan, policy, _store.AppendAuditAsync).ConfigureAwait(true);
        var failed = results.Count(action => action.Result == FileOperationResult.Failed);
        var executed = results.Count(action => action.Result == FileOperationResult.Executed);
        if (failed > 0)
        {
            MessageBox.Show(
                this,
                BuildApplyResult(results),
                "Restore box items failed",
                MessageBoxButton.OK,
                MessageBoxImage.Warning);
            UpdateStatus($"Restore failed: {failed} item(s).");
            return false;
        }

        await TryDeleteEmptyManagedDirectoryAsync(managedDirectory, box.Title).ConfigureAwait(true);
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "FileOperation",
            Action = "DisbandBox",
            Result = "Executed",
            OldPath = managedDirectory,
            NewPath = desktopRoot,
            Reason = $"Restored {executed} item(s) from '{box.Title}' to desktop."
        }).ConfigureAwait(true);
        return true;
    }

    private async Task TryDeleteEmptyManagedDirectoryAsync(string managedDirectory, string boxTitle)
    {
        try
        {
            if (Directory.Exists(managedDirectory) && !Directory.EnumerateFileSystemEntries(managedDirectory).Any())
            {
                Directory.Delete(managedDirectory);
                await _store.AppendAuditAsync(new AuditEvent
                {
                    Category = "FileOperation",
                    Action = "RemoveEmptyBoxDirectory",
                    Result = "Executed",
                    OldPath = managedDirectory,
                    Reason = $"Managed directory for '{boxTitle}' was empty after restore."
                }).ConfigureAwait(true);
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "RemoveEmptyBoxDirectory",
                Result = "Failed",
                OldPath = managedDirectory,
                FailureReason = ex.Message,
                Reason = $"Managed directory for '{boxTitle}' could not be removed after restore."
            }).ConfigureAwait(true);
        }
    }

    private async Task ToggleBoxAsync(BoxDefinition box)
    {
        ReplaceBox(box with { State = box.State == BoxState.Collapsed ? BoxState.Expanded : BoxState.Collapsed });
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
    }

    private async Task CycleBoxOpacityAsync(BoxDefinition box)
    {
        var nextOpacity = NextOpacity(box.Style.Opacity);
        ReplaceBox(box with { Style = box.Style with { Opacity = nextOpacity } });
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus($"Box opacity {nextOpacity:P0}.");
    }

    private async Task CycleAllBoxOpacityAsync()
    {
        var averageOpacity = _boxes.Count == 0 ? GlassOpacity : _boxes.Average(box => box.Style.Opacity);
        var nextOpacity = NextOpacity(averageOpacity);
        _boxes = _boxes
            .Select(box => box with { Style = box.Style with { Opacity = nextOpacity } })
            .ToList();

        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus($"All boxes opacity {nextOpacity:P0}.");
    }

    private async Task CycleBoxThemeAsync(BoxDefinition box)
    {
        ReplaceBox(box with { Style = BoxThemes.Next(box.Style) });
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus("Box theme updated.");
    }

    private async Task CycleAllBoxThemeAsync()
    {
        _boxes = _boxes
            .Select(box => box with { Style = BoxThemes.Next(box.Style) })
            .ToList();

        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus("All box themes updated.");
    }

    private async Task ChangeBoxBackgroundImageAsync(BoxDefinition box)
    {
        if (!string.IsNullOrWhiteSpace(box.Style.BackgroundImagePath))
        {
            var choice = MessageBox.Show(
                this,
                $"'{box.Title}' already has a background image.{Environment.NewLine}{Environment.NewLine}Choose Yes to select a new image. Choose No to clear the current image.",
                AppIdentity.Product,
                MessageBoxButton.YesNoCancel,
                MessageBoxImage.Question);

            if (choice == MessageBoxResult.Cancel)
            {
                return;
            }

            if (choice == MessageBoxResult.No)
            {
                await SetBoxBackgroundImageAsync(box, null, "ClearBoxBackground").ConfigureAwait(true);
                return;
            }
        }

        var dialog = new OpenFileDialog
        {
            CheckFileExists = true,
            Filter = "Image files (*.png;*.jpg;*.jpeg;*.bmp;*.gif;*.tif;*.tiff)|*.png;*.jpg;*.jpeg;*.bmp;*.gif;*.tif;*.tiff|All files (*.*)|*.*",
            Multiselect = false,
            Title = "Choose box background image"
        };

        if (dialog.ShowDialog(this) != true)
        {
            return;
        }

        var imagePath = Path.GetFullPath(dialog.FileName);
        await SetBoxBackgroundImageAsync(box, imagePath, "SetBoxBackground").ConfigureAwait(true);
    }

    private async Task SetBoxBackgroundImageAsync(BoxDefinition box, string? imagePath, string auditAction)
    {
        var next = box with
        {
            Style = box.Style with { BackgroundImagePath = imagePath }
        };

        ReplaceBox(next);
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();

        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Layout",
            Action = auditAction,
            Result = "Succeeded",
            OldPath = box.Style.BackgroundImagePath,
            NewPath = imagePath,
            Reason = box.Title
        }).ConfigureAwait(true);
        UpdateStatus(imagePath is null ? "Box background cleared." : "Box background updated.");
    }

    private async Task CycleSortModeAsync(BoxDefinition box)
    {
        var next = box.SortMode switch
        {
            SortMode.Manual => SortMode.Name,
            SortMode.Name => SortMode.Type,
            SortMode.Type => SortMode.ModifiedTime,
            _ => SortMode.Manual
        };
        ReplaceBox(box with { SortMode = next });
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        if (box.Kind == BoxKind.Portal)
        {
            await RefreshPortalAsync(box with { SortMode = next }).ConfigureAwait(true);
        }

        Render();
        UpdateStatus($"Sort: {next}.");
    }

    private async Task CycleViewModeAsync(BoxDefinition box)
    {
        var next = box.ViewMode switch
        {
            BoxViewMode.IconGrid => BoxViewMode.SmallIconGrid,
            BoxViewMode.SmallIconGrid => BoxViewMode.CompactList,
            _ => BoxViewMode.IconGrid
        };
        ReplaceBox(box with { ViewMode = next });
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus($"View: {next}.");
    }

    private async Task ToggleBoxLockAsync(BoxDefinition box)
    {
        var next = box with { IsLocked = !box.IsLocked };
        ReplaceBox(next);
        await FlushBoxesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus(next.IsLocked ? "Box layout locked." : "Box layout unlocked.");
    }

    private async Task LoadMoreItemsAsync(BoxDefinition box)
    {
        if (box.Kind == BoxKind.Portal)
        {
            var nextLimit = ExpandVisibleItemLimit(_portalVisibleItemLimits, box.Id);
            await RefreshPortalAsync(box).ConfigureAwait(true);
            Render();
            UpdateStatus($"Portal shows up to {nextLimit} items.");
            return;
        }

        if (box.Kind != BoxKind.Standard)
        {
            return;
        }

        var limit = ExpandVisibleItemLimit(_boxVisibleItemLimits, box.Id);
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        Render();
        UpdateStatus($"Box shows up to {limit} items.");
    }

    private async Task RenameManagedBoxDirectoryAsync(BoxDefinition oldBox, BoxDefinition nextBox)
    {
        if (oldBox.Kind != BoxKind.Standard || nextBox.Kind != BoxKind.Standard)
        {
            return;
        }

        var oldDirectory = GetBoxTargetDirectory(oldBox);
        var nextDirectory = GetBoxTargetDirectory(nextBox);
        if (string.Equals(oldDirectory, nextDirectory, StringComparison.OrdinalIgnoreCase) || !Directory.Exists(oldDirectory))
        {
            return;
        }

        if (Directory.Exists(nextDirectory) || File.Exists(nextDirectory))
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "RenameBoxDirectory",
                Result = "Skipped",
                OldPath = oldDirectory,
                NewPath = nextDirectory,
                Reason = "Target box directory already exists."
            }).ConfigureAwait(true);
            return;
        }

        try
        {
            Directory.Move(oldDirectory, nextDirectory);
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "RenameBoxDirectory",
                Result = "Executed",
                OldPath = oldDirectory,
                NewPath = nextDirectory,
                Reason = "User renamed a standard box."
            }).ConfigureAwait(true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "RenameBoxDirectory",
                Result = "Failed",
                OldPath = oldDirectory,
                NewPath = nextDirectory,
                FailureReason = ex.Message,
                Reason = "User renamed a standard box."
            }).ConfigureAwait(true);
        }
    }

    private async Task<int> RepairStandardBoxTitleCollisionsAsync(string trigger)
    {
        var normalized = BoxTitleUniqueness.EnsureUniqueStandardBoxTitles(_boxes).ToList();
        var changedCount = _boxes
            .Zip(normalized)
            .Count(pair => !string.Equals(pair.First.Title, pair.Second.Title, StringComparison.Ordinal));
        if (changedCount == 0)
        {
            return 0;
        }

        _boxes = normalized;
        foreach (var box in _boxes)
        {
            await _store.UpsertBoxAsync(box).ConfigureAwait(true);
        }

        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Layout",
            Action = "NormalizeStandardBoxTitles",
            Result = "Succeeded",
            Reason = $"{trigger}: {changedCount} standard box title(s) made unique by backing-folder name."
        }).ConfigureAwait(true);
        MarkLayoutDirty();
        return changedCount;
    }

    private async Task ApplyTransparentDefaultAsync()
    {
        var changed = false;
        for (var i = 0; i < _boxes.Count; i++)
        {
            var box = _boxes[i];
            if (box.Style.Opacity <= LegacyOpaqueThreshold)
            {
                continue;
            }

            _boxes[i] = box with { Style = box.Style with { Opacity = GlassOpacity } };
            changed = true;
        }

        if (changed)
        {
            await FlushBoxesAsync().ConfigureAwait(true);
        }
    }

    private static double NextOpacity(double current)
    {
        if (current < 0.52)
        {
            return BalancedOpacity;
        }

        if (current < 0.74)
        {
            return SolidOpacity;
        }

        return GlassOpacity;
    }

    private async Task RunDryRunAsync(string trigger, bool showReport = true)
    {
        var context = await CreateOrganizePlanAsync(dryRun: true, trigger).ConfigureAwait(true);
        await _executor.ExecuteAsync(context.Plan, context.Policy, _store.AppendAuditAsync).ConfigureAwait(true);

        var moves = context.Plan.Actions.Count(action => action.Kind == FileOperationKind.Move);
        var delayed = context.Plan.Actions.Count(action => action.Reason.Contains("Temporary file", StringComparison.OrdinalIgnoreCase));
        UpdateStatus($"Preview: {moves} move(s), {delayed} delayed, {context.Plan.Actions.Count} total.");
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        Render();
        if (showReport)
        {
            MessageBox.Show(this, BuildDryRunReport(context.Plan), "Organize preview", MessageBoxButton.OK, MessageBoxImage.Information);
        }
    }

    private async Task RunApplyOrganizeAsync(string trigger)
    {
        var preview = await CreateOrganizePlanAsync(dryRun: true, $"{trigger}-preview").ConfigureAwait(true);
        var plannedMoves = preview.Plan.Actions.Where(action => action.Kind == FileOperationKind.Move).ToList();
        if (plannedMoves.Count == 0)
        {
            UpdateStatus("Apply: no moves.");
            MessageBox.Show(this, BuildDryRunReport(preview.Plan), "Apply organize", MessageBoxButton.OK, MessageBoxImage.Information);
            return;
        }

        var confirmation = MessageBox.Show(
            this,
            BuildApplyConfirmation(preview.Plan, preview.DesktopRoot),
            "Apply organize",
            MessageBoxButton.YesNo,
            MessageBoxImage.Warning);

        if (confirmation != MessageBoxResult.Yes)
        {
            UpdateStatus("Apply cancelled.");
            return;
        }

        var context = await CreateOrganizePlanAsync(dryRun: false, trigger).ConfigureAwait(true);
        var results = await _executor.ExecuteAsync(context.Plan, context.Policy, _store.AppendAuditAsync).ConfigureAwait(true);
        var executed = results.Count(action => action.Result == FileOperationResult.Executed);
        var failed = results.Count(action => action.Result == FileOperationResult.Failed);
        var skipped = results.Count(action => action.Result == FileOperationResult.Skipped);

        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        Render();
        ConfigureWatcher();
        UpdateStatus($"Applied: {executed} moved, {failed} failed, {skipped} skipped.");
        MessageBox.Show(this, BuildApplyResult(results), "Apply organize result", MessageBoxButton.OK, failed > 0 ? MessageBoxImage.Warning : MessageBoxImage.Information);
    }

    private async Task<OrganizePlanContext> CreateOrganizePlanAsync(bool dryRun, string trigger)
    {
        var roots = _inventory.GetDefaultDesktopRoots();
        var items = await _inventory.ScanAsync(roots).ConfigureAwait(true);
        var rules = await EnsureDefaultRulesAsync().ConfigureAwait(true);
        var desktopRoot = GetDesktopRoot(roots);
        var targets = _boxes
            .Where(box => box.Kind == BoxKind.Standard)
            .ToDictionary(
                box => box.Id,
                GetBoxTargetDirectory,
                StringComparer.Ordinal);
        var policy = new SafetyPolicy
        {
            AllowedRoots = roots.Append(_paths.DataDirectory).ToList(),
            AllowExecution = !dryRun
        };

        var plan = _planner.Plan(items, rules, targets, policy, dryRun, trigger);
        return new OrganizePlanContext(plan, policy, desktopRoot);
    }

    private async Task<IReadOnlyList<RuleDefinition>> EnsureDefaultRulesAsync()
    {
        var rules = (await _store.GetRulesAsync(WorkspaceDefaults.DefaultWorkspaceId).ConfigureAwait(true)).ToList();
        if (rules.Count > 0)
        {
            return rules;
        }

        var documents = _boxes.FirstOrDefault(box => box.Title.Equals("Documents", StringComparison.OrdinalIgnoreCase)) ?? _boxes.First();
        var media = _boxes.FirstOrDefault(box => box.Title.Equals("Media", StringComparison.OrdinalIgnoreCase)) ?? documents;
        var installers = _boxes.FirstOrDefault(box => box.Title.Equals("Installers", StringComparison.OrdinalIgnoreCase)) ?? documents;
        var inbox = _boxes.FirstOrDefault(box => box.Title.Equals("Inbox", StringComparison.OrdinalIgnoreCase)) ?? documents;

        rules =
        [
            new RuleDefinition
            {
                Name = "Documents",
                Priority = 50,
                Matcher = new RuleMatcher { Extensions = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt"] },
                TargetBoxId = documents.Id
            },
            new RuleDefinition
            {
                Name = "Media",
                Priority = 40,
                Matcher = new RuleMatcher { Extensions = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".mp4", ".mov"] },
                TargetBoxId = media.Id
            },
            new RuleDefinition
            {
                Name = "Installers",
                Priority = 45,
                Matcher = new RuleMatcher { Extensions = [".exe", ".msi", ".zip", ".7z"] },
                TargetBoxId = installers.Id
            },
            new RuleDefinition
            {
                Name = "Shortcuts",
                Priority = 35,
                Matcher = new RuleMatcher { IsShortcut = true },
                TargetBoxId = inbox.Id
            }
        ];

        foreach (var rule in rules)
        {
            await _store.UpsertRuleAsync(rule).ConfigureAwait(true);
        }

        var conflicts = _ruleEngine.DetectConflicts(rules);
        foreach (var conflict in conflicts)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Rule",
                Action = "DetectConflict",
                Result = "Warning",
                Reason = conflict.Reason
            }).ConfigureAwait(true);
        }

        return rules;
    }

    private async Task SaveSnapshotAsync()
    {
        await SaveSnapshotCoreAsync("Manual", updateStatus: true).ConfigureAwait(true);
    }

    private async Task SaveSnapshotCoreAsync(string reason, bool updateStatus)
    {
        await FlushBoxesAsync().ConfigureAwait(true);
        var snapshot = _layoutEngine.CreateSnapshot(WorkspaceDefaults.DefaultWorkspaceId, _monitorService.GetMonitors(), _boxes);
        await _store.SaveSnapshotAsync(snapshot).ConfigureAwait(true);
        await _store.PruneSnapshotsAsync(WorkspaceDefaults.DefaultWorkspaceId, Math.Max(3, _settings.AutoSnapshotRetention)).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Layout",
            Action = reason.Equals("Automatic", StringComparison.OrdinalIgnoreCase) ? "AutoSaveSnapshot" : "SaveSnapshot",
            Result = "Succeeded",
            Reason = snapshot.MonitorSignature
        }).ConfigureAwait(true);
        _layoutDirty = false;
        if (updateStatus)
        {
            UpdateStatus("Snapshot saved.");
        }
    }

    private async Task EnsureInitialAutoSnapshotAsync()
    {
        var snapshots = await _store.GetSnapshotsAsync(WorkspaceDefaults.DefaultWorkspaceId).ConfigureAwait(true);
        if (snapshots.Count == 0)
        {
            await SaveSnapshotCoreAsync("Automatic", updateStatus: false).ConfigureAwait(true);
        }
    }

    private async Task SaveAutoSnapshotIfNeededAsync()
    {
        if (!_layoutDirty || _boxes.Count == 0)
        {
            return;
        }

        await SaveSnapshotCoreAsync("Automatic", updateStatus: false).ConfigureAwait(true);
    }

    private async Task RestoreSnapshotAsync()
    {
        var snapshots = await _store.GetSnapshotsAsync(WorkspaceDefaults.DefaultWorkspaceId).ConfigureAwait(true);
        var match = _layoutEngine.MatchSnapshot(snapshots, _monitorService.GetMonitors());
        if (match is null)
        {
            UpdateStatus("No snapshot found.");
            return;
        }

        _boxes = _layoutEngine.EnsureAllVisible(match.Boxes, _monitorService.GetMonitors()).ToList();
        var repairedTitles = await RepairStandardBoxTitleCollisionsAsync("restore-snapshot").ConfigureAwait(true);
        foreach (var box in _boxes)
        {
            await _store.UpsertBoxAsync(box).ConfigureAwait(true);
        }

        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        await RefreshAllPortalsAsync().ConfigureAwait(true);
        await RefreshAllNotesAsync().ConfigureAwait(true);
        MarkLayoutDirty();
        Render();
        UpdateStatus(repairedTitles > 0 ? "Snapshot restored; box folder names made unique." : "Snapshot restored.");
    }

    private async Task ExportLayoutAsync()
    {
        await FlushBoxesAsync().ConfigureAwait(true);
        await RefreshAllNotesAsync().ConfigureAwait(true);
        var snapshot = _layoutEngine.CreateSnapshot(WorkspaceDefaults.DefaultWorkspaceId, _monitorService.GetMonitors(), _boxes);
        var notes = await GetAllTextBoxNotesAsync().ConfigureAwait(true);
        var backup = LayoutBackupCodec.Create(snapshot.WorkspaceId, snapshot.MonitorSignature, snapshot.Boxes, notes);
        var dialog = new SaveFileDialog
        {
            AddExtension = true,
            DefaultExt = ".json",
            FileName = $"cleardesker-layout-{DateTime.Now:yyyyMMdd-HHmmss}.json",
            Filter = "ClearDesker layout (*.json)|*.json|All files (*.*)|*.*",
            OverwritePrompt = true,
            Title = "Export ClearDesker layout"
        };

        if (dialog.ShowDialog(this) != true)
        {
            return;
        }

        var path = dialog.FileName;
        try
        {
            path = Path.GetFullPath(dialog.FileName);
            await File.WriteAllTextAsync(path, LayoutBackupCodec.Serialize(backup)).ConfigureAwait(true);
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Layout",
                Action = "ExportLayout",
                Result = "Succeeded",
                NewPath = path,
                Reason = backup.MonitorSignature
            }).ConfigureAwait(true);
            UpdateStatus("Layout exported.");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException or InvalidDataException or ArgumentException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Layout",
                Action = "ExportLayout",
                Result = "Failed",
                NewPath = path,
                FailureReason = ex.Message,
                Reason = "Unable to export layout backup."
            }).ConfigureAwait(true);
            MessageBox.Show(this, ex.Message, "Export layout failed", MessageBoxButton.OK, MessageBoxImage.Error);
            UpdateStatus("Layout export failed.");
        }
    }

    private async Task ImportLayoutAsync()
    {
        var dialog = new OpenFileDialog
        {
            CheckFileExists = true,
            DefaultExt = ".json",
            Filter = "ClearDesker layout (*.json)|*.json|JSON files (*.json)|*.json|All files (*.*)|*.*",
            Multiselect = false,
            Title = "Import ClearDesker layout"
        };

        if (dialog.ShowDialog(this) != true)
        {
            return;
        }

        var path = dialog.FileName;
        try
        {
            path = Path.GetFullPath(dialog.FileName);
            var json = await File.ReadAllTextAsync(path).ConfigureAwait(true);
            var backup = LayoutBackupCodec.Deserialize(json);
            if (!ConfirmLayoutImport(backup))
            {
                return;
            }

            var imported = LayoutBackupCodec.NormalizeImportedBoxes(backup, WorkspaceDefaults.DefaultWorkspaceId);
            var visibleBoxes = _layoutEngine.EnsureAllVisible(imported, _monitorService.GetMonitors()).ToList();
            var nextIds = visibleBoxes.Select(box => box.Id).ToHashSet(StringComparer.Ordinal);
            foreach (var removed in _boxes.Where(box => !nextIds.Contains(box.Id)).ToList())
            {
                await _store.DeleteBoxAsync(removed.Id).ConfigureAwait(true);
            }

            _boxes = visibleBoxes;
            foreach (var box in _boxes)
            {
                await _store.UpsertBoxAsync(box).ConfigureAwait(true);
            }

            await ReplaceImportedNotesAsync(backup, _boxes).ConfigureAwait(true);
            await RefreshDesktopItemsAsync().ConfigureAwait(true);
            await RefreshAllPortalsAsync().ConfigureAwait(true);
            await RefreshAllNotesAsync().ConfigureAwait(true);
            ConfigureWatcher();
            MarkLayoutDirty();
            Render();
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Layout",
                Action = "ImportLayout",
                Result = "Succeeded",
                OldPath = path,
                Reason = backup.MonitorSignature
            }).ConfigureAwait(true);
            UpdateStatus($"Imported {visibleBoxes.Count} box(es).");
        }
        catch (Exception ex) when (ex is JsonException or InvalidDataException or IOException or UnauthorizedAccessException or NotSupportedException or ArgumentException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Layout",
                Action = "ImportLayout",
                Result = "Failed",
                OldPath = path,
                FailureReason = ex.Message,
                Reason = "Unable to import layout backup."
            }).ConfigureAwait(true);
            MessageBox.Show(this, ex.Message, "Import layout failed", MessageBoxButton.OK, MessageBoxImage.Error);
            UpdateStatus("Layout import failed.");
        }
    }

    private bool ConfirmLayoutImport(LayoutBackup backup)
    {
        var currentSignature = LayoutEngine.BuildMonitorSetSignature(_monitorService.GetMonitors());
        var monitorNote = string.Equals(backup.MonitorSignature, currentSignature, StringComparison.Ordinal)
            ? ""
            : $"{Environment.NewLine}{Environment.NewLine}The saved monitor layout differs from the current display setup; boxes will be brought back on screen.";
        var exportedAt = backup.ExportedUtc.ToLocalTime().ToString("g", CultureInfo.CurrentCulture);
        var noteSummary = backup.Notes.Count == 0 ? "" : $"{Environment.NewLine}Text box notes restored: {backup.Notes.Count}.";
        var message = $"Import {backup.Boxes.Count} box(es) exported {exportedAt}?{Environment.NewLine}{Environment.NewLine}The current box layout will be replaced. Text box notes in imported text boxes will match the backup. Files are not deleted or moved.{noteSummary}{monitorNote}";

        return MessageBox.Show(this, message, "Import layout", MessageBoxButton.YesNo, MessageBoxImage.Question) == MessageBoxResult.Yes;
    }

    private async Task<IReadOnlyList<NoteItem>> GetAllTextBoxNotesAsync()
    {
        var notes = new List<NoteItem>();
        foreach (var box in _boxes.Where(box => box.Kind == BoxKind.Text))
        {
            notes.AddRange(await _store.GetNotesAsync(box.Id).ConfigureAwait(true));
        }

        return notes;
    }

    private async Task ReplaceImportedNotesAsync(LayoutBackup backup, IReadOnlyList<BoxDefinition> importedBoxes)
    {
        var textBoxes = importedBoxes.Where(box => box.Kind == BoxKind.Text).ToList();
        var textBoxIds = textBoxes.Select(box => box.Id).ToHashSet(StringComparer.Ordinal);
        foreach (var box in textBoxes)
        {
            await _store.DeleteNotesForBoxAsync(box.Id).ConfigureAwait(true);
        }

        foreach (var note in backup.Notes.Where(note => textBoxIds.Contains(note.BoxId)))
        {
            await _store.UpsertNoteAsync(note).ConfigureAwait(true);
        }
    }

    private async Task ShowQuickAccessAsync(string trigger)
    {
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        await RefreshAllPortalsAsync().ConfigureAwait(true);
        await RefreshAllNotesAsync().ConfigureAwait(true);
        Render();

        var entries = await BuildQuickAccessEntriesAsync().ConfigureAwait(true);
        if (entries.Count == 0)
        {
            UpdateStatus("Quick access: no items.");
            return;
        }

        ShowWindow();
        var dialog = new QuickAccessDialog(this, entries);
        if (dialog.ShowDialog() == true && dialog.SelectedEntry is { } entry)
        {
            var item = new BoxItemView(entry.DisplayName, entry.Path, entry.Kind, entry.Detail, entry.ModifiedUtc, SourceBoxId: entry.SourceBoxId);
            var quickAccessResult = "Requested";
            if (dialog.SelectedAction == QuickAccessAction.CopyPath)
            {
                if (entry.Kind == ItemKind.Note)
                {
                    UpdateStatus("Notes do not have file paths.");
                    quickAccessResult = "Skipped";
                }
                else
                {
                    await CopyItemPathAsync(item, "QuickAccess").ConfigureAwait(true);
                }
            }
            else if (entry.Kind == ItemKind.Note)
            {
                await EditNoteAsync(item).ConfigureAwait(true);
            }
            else if (entry.TargetKind is QuickAccessTargetKind.StandardBoxFolder or QuickAccessTargetKind.PortalCurrentFolder)
            {
                await HandleQuickAccessFolderEntryAsync(entry, item, dialog.SelectedAction).ConfigureAwait(true);
            }
            else if (dialog.SelectedAction == QuickAccessAction.RevealInExplorer)
            {
                RevealInExplorer(item);
            }
            else
            {
                await OpenItemAsync(item).ConfigureAwait(true);
            }

            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "QuickAccess",
                Action = dialog.SelectedAction switch
                {
                    QuickAccessAction.RevealInExplorer => "Reveal",
                    QuickAccessAction.CopyPath => "CopyPath",
                    _ => "Open"
                },
                Result = quickAccessResult,
                OldPath = entry.Path,
                Reason = trigger
            }).ConfigureAwait(true);
        }
        else
        {
            UpdateStatus("Quick access closed.");
        }
    }

    private async Task HandleQuickAccessFolderEntryAsync(QuickAccessEntry entry, BoxItemView item, QuickAccessAction action)
    {
        if (action == QuickAccessAction.Open && TryGetQuickAccessSourceBox(entry, out var box))
        {
            await OpenBoxBackingFolderAsync(box).ConfigureAwait(true);
            return;
        }

        if (action == QuickAccessAction.Open)
        {
            await OpenItemAsync(item).ConfigureAwait(true);
            return;
        }

        if (action == QuickAccessAction.RevealInExplorer &&
            entry.TargetKind == QuickAccessTargetKind.StandardBoxFolder &&
            !Directory.Exists(entry.Path))
        {
            await TryCreateQuickAccessStandardFolderAsync(entry).ConfigureAwait(true);
        }

        RevealInExplorer(item);
    }

    private bool TryGetQuickAccessSourceBox(QuickAccessEntry entry, out BoxDefinition box)
    {
        box = new BoxDefinition();
        if (string.IsNullOrWhiteSpace(entry.SourceBoxId))
        {
            return false;
        }

        var found = _boxes.FirstOrDefault(candidate => string.Equals(candidate.Id, entry.SourceBoxId, StringComparison.Ordinal));
        if (found is null || (found.Kind != BoxKind.Standard && found.Kind != BoxKind.Portal))
        {
            return false;
        }

        box = found;
        return true;
    }

    private async Task TryCreateQuickAccessStandardFolderAsync(QuickAccessEntry entry)
    {
        if (string.IsNullOrWhiteSpace(entry.Path))
        {
            return;
        }

        try
        {
            Directory.CreateDirectory(entry.Path);
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Box",
                Action = "RevealBackingFolder",
                Result = "Created",
                OldPath = entry.Path,
                Reason = entry.SourceName
            }).ConfigureAwait(true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Box",
                Action = "RevealBackingFolder",
                Result = "Failed",
                OldPath = entry.Path,
                FailureReason = ex.Message,
                Reason = entry.SourceName
            }).ConfigureAwait(true);
            _logger.LogWarning(ex, "Failed to create standard box folder for Quick Access reveal {Directory}.", entry.Path);
        }
    }

    private async Task<IReadOnlyList<QuickAccessEntry>> BuildQuickAccessEntriesAsync()
    {
        var entries = new List<QuickAccessEntry>();
        var boxesById = _boxes.ToDictionary(box => box.Id, StringComparer.Ordinal);
        var standardBoxes = _boxes
            .Where(box => box.Kind == BoxKind.Standard)
            .OrderBy(box => box.Title, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var targetDirectories = standardBoxes.ToDictionary(box => box.Id, GetBoxTargetDirectory, StringComparer.Ordinal);
        foreach (var box in standardBoxes)
        {
            if (!targetDirectories.TryGetValue(box.Id, out var targetDirectory))
            {
                continue;
            }

            entries.Add(QuickAccessEntryFactory.FromStandardBoxFolder(
                box.Id,
                box.Title,
                targetDirectory,
                GetDirectoryModifiedUtc(targetDirectory)));

            var managedItems = SortItemDescriptors(await ScanDirectoryItemsAsync(targetDirectory).ConfigureAwait(true), box.SortMode);
            entries.AddRange(managedItems.Select(item => ToQuickAccessEntry(item, box.Title)));
        }

        var roots = _inventory.GetDefaultDesktopRoots();
        var desktopItems = await _inventory.ScanAsync(roots).ConfigureAwait(true);
        var rules = await EnsureDefaultRulesAsync().ConfigureAwait(true);
        var inbox = standardBoxes.FirstOrDefault(box => box.Title.Equals("Inbox", StringComparison.OrdinalIgnoreCase)) ??
            standardBoxes.FirstOrDefault();
        foreach (var item in desktopItems)
        {
            if (targetDirectories.Values.Any(targetDirectory => string.Equals(item.CanonicalPath, targetDirectory, StringComparison.OrdinalIgnoreCase) ||
                PathNormalizer.IsUnderRoot(item.CanonicalPath, targetDirectory)))
            {
                continue;
            }

            var decision = _ruleEngine.Evaluate(item, rules);
            var sourceBox = decision.Kind == RuleDecisionKind.Match &&
                !string.IsNullOrWhiteSpace(decision.TargetBoxId) &&
                boxesById.TryGetValue(decision.TargetBoxId, out var targetBox)
                    ? targetBox
                    : inbox;
            if (sourceBox is null)
            {
                continue;
            }

            entries.Add(ToQuickAccessEntry(
                item,
                sourceBox.Title,
                decision.Kind == RuleDecisionKind.DelayedTemporaryFile ? "pending" : null));
        }

        foreach (var box in _boxes.Where(box => box.Kind == BoxKind.Portal).OrderBy(box => box.Title, StringComparer.OrdinalIgnoreCase))
        {
            var currentPath = GetPortalCurrentPath(box);
            if (Directory.Exists(currentPath))
            {
                entries.Add(QuickAccessEntryFactory.FromPortalCurrentFolder(
                    box.Id,
                    box.Title,
                    currentPath,
                    PortalNavigation.FormatDisplayPath(box.PortalPath ?? currentPath, currentPath),
                    GetDirectoryModifiedUtc(currentPath)));
            }

            var portalItems = SortItemDescriptors(await ScanDirectoryItemsAsync(currentPath).ConfigureAwait(true), box.SortMode);
            entries.AddRange(portalItems.Select(item => ToQuickAccessEntry(item, box.Title)));
        }

        foreach (var box in _boxes.Where(box => box.Kind == BoxKind.Text).OrderBy(box => box.Title, StringComparer.OrdinalIgnoreCase))
        {
            var items = _noteItems.TryGetValue(box.Id, out var noteItems) ? noteItems : [];
            entries.AddRange(items.Select(item => new QuickAccessEntry(
                item.DisplayName,
                item.Path,
                box.Title,
                item.Kind,
                item.Detail,
                item.ModifiedUtc,
                item.SearchText)));
        }

        return QuickAccessIndex.Normalize(entries);
    }

    private static DateTimeOffset GetDirectoryModifiedUtc(string directory)
    {
        try
        {
            return Directory.Exists(directory)
                ? new DateTimeOffset(Directory.GetLastWriteTimeUtc(directory), TimeSpan.Zero)
                : DateTimeOffset.MinValue;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            return DateTimeOffset.MinValue;
        }
    }

    private async Task ShowSettingsAsync()
    {
        var startupEnabled = _startupTask.IsEnabled();
        var dialog = new SettingsDialog(this, _paths.RootDirectory, _settings, startupEnabled);
        if (dialog.ShowDialog() != true)
        {
            return;
        }

        _settings = dialog.Settings;
        await _settingsStore.SaveAsync(_settings).ConfigureAwait(true);
        _startupTask.SetEnabled(dialog.StartWithWindows);
        _autoSnapshotTimer.Interval = TimeSpan.FromMinutes(Math.Max(1, _settings.AutoSnapshotMinutes));
        ApplyRuntimePowerProfile();
        ConfigureWatcher();
        if (_windowHandle != IntPtr.Zero)
        {
            _hotkeys.UnregisterAll(_windowHandle);
            RegisterConfiguredHotkeys();
        }

        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Settings",
            Action = "Save",
            Result = "Succeeded",
            Reason = $"Startup enabled={dialog.StartWithWindows}; auto snapshot={_settings.AutoSnapshotMinutes}m; retention={_settings.AutoSnapshotRetention}"
        }).ConfigureAwait(true);
        ApplyCommandBarPresence(pointerInside: false);
        Render();
        UpdateStatus("Settings saved.");
    }

    private async Task ToggleLowPresenceModeAsync()
    {
        _settings = _settings with { LowPresenceMode = !_settings.LowPresenceMode };
        await _settingsStore.SaveAsync(_settings).ConfigureAwait(true);
        ApplyRuntimePowerProfile();
        ConfigureWatcher();
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Visual",
            Action = "LowPresenceMode",
            Result = _settings.LowPresenceMode ? "Enabled" : "Disabled",
            Reason = "User toggled low-presence transparent desktop mode."
        }).ConfigureAwait(true);
        ApplyCommandBarPresence(pointerInside: false);
        Render();
        UpdateStatus(_settings.LowPresenceMode ? "Quiet transparent mode." : "Visible box chrome mode.");
    }

    private void ApplyCommandBarPresence(bool pointerInside)
    {
        var profile = BoxVisualProfile.From(new BoxStyle { Opacity = GlassOpacity }, _settings.LowPresenceMode);
        CommandBar.Opacity = pointerInside ? profile.CommandBarHoverOpacity : profile.CommandBarIdleOpacity;
    }

    private void ApplyRuntimePowerProfile()
    {
        var profile = RuntimePowerProfile.From(_settings);
        _performanceTimer.Interval = profile.PerformanceSampleInterval;
    }

    private async Task CheckForUpdatesAsync(string trigger)
    {
        var result = await _updateCheckService.CheckAsync(_settings.UpdateManifestUrl).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Update",
            Action = "Check",
            Result = result.Status.ToString(),
            NewPath = result.DownloadUrl,
            Reason = $"{trigger}: {result.Message}"
        }).ConfigureAwait(true);

        switch (result.Status)
        {
            case UpdateCheckStatus.NotConfigured:
                MessageBox.Show(
                    this,
                    "Set an update manifest URL in Settings before checking for updates.",
                    $"{AppIdentity.Product} Updates",
                    MessageBoxButton.OK,
                    MessageBoxImage.Information);
                UpdateStatus("Update URL not configured.");
                break;

            case UpdateCheckStatus.UpToDate:
                MessageBox.Show(this, result.Message, $"{AppIdentity.Product} Updates", MessageBoxButton.OK, MessageBoxImage.Information);
                UpdateStatus($"{AppIdentity.Product} is up to date.");
                break;

            case UpdateCheckStatus.UpdateAvailable:
                await ShowUpdateAvailableAsync(result).ConfigureAwait(true);
                break;

            default:
                MessageBox.Show(this, result.Message, $"{AppIdentity.Product} Updates", MessageBoxButton.OK, MessageBoxImage.Warning);
                UpdateStatus("Update check failed.");
                break;
        }
    }

    private async Task ShowUpdateAvailableAsync(UpdateCheckResult result)
    {
        var lines = new List<string>
        {
            result.Message,
            $"Current: {result.CurrentVersion}",
            $"Latest: {result.LatestVersion}",
            $"Signed: {(result.IsSigned == true ? "yes" : result.IsSigned == false ? "no" : "unknown")}"
        };

        if (!string.IsNullOrWhiteSpace(result.InstallerSha256))
        {
            lines.Add($"Installer SHA256: {result.InstallerSha256}");
        }

        if (string.IsNullOrWhiteSpace(result.DownloadUrl))
        {
            lines.Add("");
            lines.Add("No download URL was provided in the manifest.");
            MessageBox.Show(this, string.Join(Environment.NewLine, lines), $"{AppIdentity.Product} Updates", MessageBoxButton.OK, MessageBoxImage.Information);
            UpdateStatus($"Update available: {result.LatestVersion}.");
            return;
        }

        lines.Add("");
        lines.Add($"Open the download link now? {AppIdentity.Product} will not install updates automatically.");
        if (MessageBox.Show(
                this,
                string.Join(Environment.NewLine, lines),
                $"{AppIdentity.Product} Updates",
                MessageBoxButton.YesNo,
                MessageBoxImage.Information) == MessageBoxResult.Yes)
        {
            OpenExternalLink(result.DownloadUrl);
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Update",
                Action = "OpenDownload",
                Result = "Requested",
                NewPath = result.DownloadUrl,
                Reason = $"Manual update download for {result.LatestVersion}."
            }).ConfigureAwait(true);
            UpdateStatus($"Update download opened: {result.LatestVersion}.");
        }
        else
        {
            UpdateStatus($"Update available: {result.LatestVersion}.");
        }
    }

    private void OpenExternalLink(string url)
    {
        try
        {
            var process = Process.Start(new ProcessStartInfo
            {
                FileName = url,
                UseShellExecute = true
            });
            process?.Dispose();
        }
        catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException)
        {
            _logger.LogWarning(ex, "Failed to open external link.");
            UpdateStatus($"Open link failed: {ex.Message}");
        }
    }

    private async Task ShowRulesAsync()
    {
        var rules = await EnsureDefaultRulesAsync().ConfigureAwait(true);
        var dialog = new RuleManagerDialog(this, _boxes, rules);
        if (dialog.ShowDialog() != true)
        {
            return;
        }

        var nextRules = dialog.Rules.ToList();
        var nextRuleIds = nextRules.Select(rule => rule.Id).ToHashSet(StringComparer.Ordinal);
        foreach (var deleted in rules.Where(rule => !nextRuleIds.Contains(rule.Id)))
        {
            await _store.DeleteRuleAsync(deleted.Id).ConfigureAwait(true);
        }

        foreach (var rule in nextRules)
        {
            await _store.UpsertRuleAsync(rule).ConfigureAwait(true);
        }

        var conflicts = _ruleEngine.DetectConflicts(nextRules);
        foreach (var conflict in conflicts)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Rule",
                Action = "DetectConflict",
                Result = "Warning",
                RuleId = conflict.FirstRuleId,
                Reason = conflict.Reason
            }).ConfigureAwait(true);
        }

        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        Render();
        UpdateStatus($"Rules saved: {nextRules.Count}, conflicts {conflicts.Count}.");
    }

    private async Task RefreshAllPortalsAsync()
    {
        foreach (var box in _boxes.Where(box => box.Kind == BoxKind.Portal))
        {
            await RefreshPortalAsync(box).ConfigureAwait(true);
        }
    }

    private async Task RefreshPortalAsync(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Portal || string.IsNullOrWhiteSpace(box.PortalPath))
        {
            return;
        }

        var started = Stopwatch.GetTimestamp();
        var currentPath = GetPortalCurrentPath(box);
        var visibleLimit = GetVisibleItemLimit(_portalVisibleItemLimits, box.Id);
        var listing = await _portalService.ListAsync(currentPath, pageSize: visibleLimit, sortMode: box.SortMode).ConfigureAwait(true);
        _portalItems[box.Id] = listing.Items
            .Select(item => ToBoxItemView(item, BoxKind.Portal, box.Id, loadIcon: ShouldLoadItemIcons()))
            .ToList();
        if (listing.Status == PortalStatus.Ready)
        {
            _portalCurrentPaths[box.Id] = listing.Path;
            var pathMessage = $"Portal: {PortalNavigation.FormatDisplayPath(box.PortalPath, listing.Path)}";
            if (listing.HasMore)
            {
                _portalStatuses[box.Id] = new BoxStatusView(
                    $"{pathMessage}{Environment.NewLine}Showing first {listing.Items.Count} item(s); more kept in the folder.",
                    BoxCommandKind.LoadMoreItems);
            }
            else
            {
                _portalStatuses[box.Id] = new BoxStatusView(pathMessage);
            }
        }
        else
        {
            _portalStatuses[box.Id] = new BoxStatusView(listing.ErrorMessage ?? listing.Status.ToString(), IsWarning: true);
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Portal",
                Action = "Refresh",
                Result = listing.Status.ToString(),
                OldPath = currentPath,
                Reason = listing.ErrorMessage ?? "Portal path is unavailable."
            }).ConfigureAwait(true);
        }

        var elapsedMs = ElapsedMilliseconds(started);
        _logger.LogInformation(
            $"Portal refresh '{box.Title}' completed in {elapsedMs:F0} ms; status={listing.Status}; visible={listing.Items.Count}; hasMore={listing.HasMore}.");
        LogPerformanceBudgetBreach(
            PerformanceBudgetEvaluator.CheckPortalRefresh(elapsedMs, _performanceBudget),
            $"portal='{box.Title}'; status={listing.Status}; visible={listing.Items.Count}; hasMore={listing.HasMore}");
    }

    private string GetPortalCurrentPath(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Portal || string.IsNullOrWhiteSpace(box.PortalPath))
        {
            return "";
        }

        _portalCurrentPaths.TryGetValue(box.Id, out var currentPath);
        return PortalNavigation.ResolveCurrentPath(box.PortalPath, currentPath);
    }

    private async Task NavigatePortalUpAsync(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Portal || string.IsNullOrWhiteSpace(box.PortalPath))
        {
            return;
        }

        var currentPath = GetPortalCurrentPath(box);
        var parentPath = PortalNavigation.GetParentPath(box.PortalPath, currentPath);
        if (string.Equals(parentPath, currentPath, StringComparison.OrdinalIgnoreCase))
        {
            UpdateStatus("Portal already at root.");
            return;
        }

        _portalCurrentPaths[box.Id] = parentPath;
        _portalVisibleItemLimits.Remove(box.Id);
        await RefreshPortalAsync(box).ConfigureAwait(true);
        ConfigureWatcher();
        Render();
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Portal",
            Action = "NavigateUp",
            Result = "Succeeded",
            OldPath = currentPath,
            NewPath = parentPath,
            Reason = box.Title
        }).ConfigureAwait(true);
        UpdateStatus($"Portal: {Path.GetFileName(parentPath)}");
    }

    private async Task NavigatePortalRootAsync(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Portal || string.IsNullOrWhiteSpace(box.PortalPath))
        {
            return;
        }

        var currentPath = GetPortalCurrentPath(box);
        var rootPath = PortalNavigation.GetRootPath(box.PortalPath);
        if (string.Equals(rootPath, currentPath, StringComparison.OrdinalIgnoreCase))
        {
            UpdateStatus("Portal already at root.");
            return;
        }

        _portalCurrentPaths[box.Id] = rootPath;
        _portalVisibleItemLimits.Remove(box.Id);
        await RefreshPortalAsync(box).ConfigureAwait(true);
        ConfigureWatcher();
        Render();
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Portal",
            Action = "NavigateRoot",
            Result = "Succeeded",
            OldPath = currentPath,
            NewPath = rootPath,
            Reason = box.Title
        }).ConfigureAwait(true);
        UpdateStatus($"Portal root: {Path.GetFileName(rootPath)}");
    }

    private async Task<bool> TryNavigatePortalDirectoryAsync(BoxItemView item)
    {
        if (item.Kind != ItemKind.Directory ||
            string.IsNullOrWhiteSpace(item.SourceBoxId) ||
            string.IsNullOrWhiteSpace(item.Path))
        {
            return false;
        }

        var box = _boxes.FirstOrDefault(candidate => candidate.Id == item.SourceBoxId && candidate.Kind == BoxKind.Portal);
        if (box is null || string.IsNullOrWhiteSpace(box.PortalPath))
        {
            return false;
        }

        if (!PortalNavigation.TryEnterDirectory(box.PortalPath, item.Path, out var nextPath))
        {
            UpdateStatus("Portal navigation blocked.");
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Portal",
                Action = "Navigate",
                Result = "Blocked",
                OldPath = item.Path,
                Reason = "Target directory is outside the portal root or unavailable."
            }).ConfigureAwait(true);
            return true;
        }

        var currentPath = GetPortalCurrentPath(box);
        _portalCurrentPaths[box.Id] = nextPath;
        _portalVisibleItemLimits.Remove(box.Id);
        await RefreshPortalAsync(box).ConfigureAwait(true);
        ConfigureWatcher();
        Render();
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Portal",
            Action = "Navigate",
            Result = "Succeeded",
            OldPath = currentPath,
            NewPath = nextPath,
            Reason = item.DisplayName
        }).ConfigureAwait(true);
        UpdateStatus($"Portal: {item.DisplayName}");
        return true;
    }

    private async Task RefreshAllNotesAsync()
    {
        foreach (var box in _boxes.Where(box => box.Kind == BoxKind.Text))
        {
            await RefreshNotesAsync(box).ConfigureAwait(true);
        }
    }

    private async Task RefreshNotesAsync(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Text)
        {
            return;
        }

        var notes = await _store.GetNotesAsync(box.Id).ConfigureAwait(true);
        _noteItems[box.Id] = SortItems(notes.Select(ToBoxItemView), box.SortMode);
    }

    private async Task AddNoteAsync(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Text)
        {
            return;
        }

        var text = PromptDialog.AskMultiline(this, "New Note", "Note text", "");
        if (string.IsNullOrWhiteSpace(text))
        {
            return;
        }

        var existing = await _store.GetNotesAsync(box.Id).ConfigureAwait(true);
        var now = DateTimeOffset.UtcNow;
        var note = new NoteItem
        {
            BoxId = box.Id,
            Text = text.Trim(),
            OrderIndex = existing.Count == 0 ? 0 : existing.Max(item => item.OrderIndex) + 1,
            CreatedUtc = now,
            UpdatedUtc = now
        };

        await _store.UpsertNoteAsync(note).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Note",
            Action = "Create",
            Result = "Succeeded",
            RuleId = note.Id,
            Reason = box.Title
        }).ConfigureAwait(true);
        await RefreshNotesAsync(box).ConfigureAwait(true);
        Render();
        UpdateStatus("Note added.");
    }

    private async Task EditNoteAsync(BoxItemView item)
    {
        var note = await LoadNoteAsync(item).ConfigureAwait(true);
        if (note is null)
        {
            UpdateStatus("Note missing.");
            return;
        }

        var nextText = PromptDialog.AskMultiline(this, "Edit Note", "Note text", note.Text);
        if (string.IsNullOrWhiteSpace(nextText))
        {
            return;
        }

        var next = note with { Text = nextText.Trim(), UpdatedUtc = DateTimeOffset.UtcNow };
        await _store.UpsertNoteAsync(next).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Note",
            Action = "Edit",
            Result = "Succeeded",
            RuleId = note.Id,
            Reason = "User edited a note."
        }).ConfigureAwait(true);
        await RefreshTextBoxForNoteAsync(next).ConfigureAwait(true);
        Render();
        UpdateStatus("Note edited.");
    }

    private async Task ToggleNoteAsync(BoxItemView item)
    {
        var note = await LoadNoteAsync(item).ConfigureAwait(true);
        if (note is null)
        {
            UpdateStatus("Note missing.");
            return;
        }

        var next = note with { IsChecked = !note.IsChecked, UpdatedUtc = DateTimeOffset.UtcNow };
        await _store.UpsertNoteAsync(next).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Note",
            Action = "Toggle",
            Result = next.IsChecked ? "Done" : "Open",
            RuleId = note.Id,
            Reason = "User toggled a note."
        }).ConfigureAwait(true);
        await RefreshTextBoxForNoteAsync(next).ConfigureAwait(true);
        Render();
        UpdateStatus(next.IsChecked ? "Note done." : "Note open.");
    }

    private async Task DeleteNoteAsync(BoxItemView item)
    {
        var note = await LoadNoteAsync(item).ConfigureAwait(true);
        if (note is null)
        {
            UpdateStatus("Note missing.");
            return;
        }

        if (MessageBox.Show(this, "Delete this note?", AppIdentity.Product, MessageBoxButton.YesNo, MessageBoxImage.Question) != MessageBoxResult.Yes)
        {
            return;
        }

        await _store.DeleteNoteAsync(note.Id).ConfigureAwait(true);
        await _store.AppendAuditAsync(new AuditEvent
        {
            Category = "Note",
            Action = "Delete",
            Result = "Succeeded",
            RuleId = note.Id,
            Reason = "User deleted a note."
        }).ConfigureAwait(true);
        await RefreshTextBoxForNoteAsync(note).ConfigureAwait(true);
        Render();
        UpdateStatus("Note deleted.");
    }

    private async Task RefreshTextBoxForNoteAsync(NoteItem note)
    {
        var box = _boxes.FirstOrDefault(candidate => candidate.Id == note.BoxId && candidate.Kind == BoxKind.Text);
        if (box is not null)
        {
            await RefreshNotesAsync(box).ConfigureAwait(true);
        }
    }

    private async Task<NoteItem?> LoadNoteAsync(BoxItemView item)
    {
        var noteId = item.Id ?? NoteIdFromPath(item.Path);
        return string.IsNullOrWhiteSpace(noteId)
            ? null
            : await _store.GetNoteAsync(noteId).ConfigureAwait(true);
    }

    private void QueueBoxSave(BoxDefinition box)
    {
        ReplaceBox(box);
        MarkLayoutDirty();
        _saveTimer.Stop();
        _saveTimer.Start();
    }

    private void MarkLayoutDirty()
    {
        _layoutDirty = true;
    }

    private async Task FlushBoxesAsync()
    {
        _saveTimer.Stop();
        foreach (var box in _boxes)
        {
            await _store.UpsertBoxAsync(box).ConfigureAwait(true);
        }
    }

    private void ReplaceBox(BoxDefinition box)
    {
        var index = _boxes.FindIndex(candidate => candidate.Id == box.Id);
        if (index >= 0)
        {
            _boxes[index] = box;
        }
    }

    private static int GetVisibleItemLimit(IReadOnlyDictionary<string, int> limits, string boxId)
    {
        return limits.TryGetValue(boxId, out var limit) && limit >= BoxItemRenderBudget.DefaultMaxVisibleItems
            ? limit
            : BoxItemRenderBudget.DefaultMaxVisibleItems;
    }

    private static int ExpandVisibleItemLimit(Dictionary<string, int> limits, string boxId)
    {
        var nextLimit = BoxItemRenderBudget.ExpandVisibleLimit(GetVisibleItemLimit(limits, boxId));
        limits[boxId] = nextLimit;
        return nextLimit;
    }

    private void Render()
    {
        Render(force: false);
    }

    private void Render(bool force)
    {
        if (!OverlayRenderPolicy.ShouldRenderVisualTree(IsVisible, force))
        {
            Surface.ClearBoxes();
            _renderPendingWhileHidden = true;
            return;
        }

        if (ShouldLoadItemIcons(force))
        {
            HydrateVisibleItemIcons();
        }

        Surface.RenderBoxes(
            _boxes,
            box =>
            {
                if (box.Kind == BoxKind.Portal)
                {
                    return _portalItems.TryGetValue(box.Id, out var items) ? items : [];
                }

                if (box.Kind == BoxKind.Text)
                {
                    return _noteItems.TryGetValue(box.Id, out var items) ? items : [];
                }

                return _boxItems.TryGetValue(box.Id, out var desktopItems) ? desktopItems : [];
            },
            box =>
            {
                if (_portalStatuses.TryGetValue(box.Id, out var portalStatus))
                {
                    return portalStatus;
                }

                return _boxStatuses.TryGetValue(box.Id, out var boxStatus) ? boxStatus : null;
            },
            _settings.LowPresenceMode);
        _renderPendingWhileHidden = false;
        if (_firstRenderElapsedMs is null)
        {
            _firstRenderElapsedMs = ElapsedMilliseconds(_startupStartedTimestamp);
            _logger.LogInformation($"First render completed in {_firstRenderElapsedMs.Value:F0} ms.");
            LogPerformanceBudgetBreach(
                PerformanceBudgetEvaluator.CheckFirstRender(_firstRenderElapsedMs.Value, _performanceBudget),
                $"boxes={_boxes.Count}; portals={_boxes.Count(box => box.Kind == BoxKind.Portal)}");
        }
    }

    private void ToggleVisibility()
    {
        if (IsVisible)
        {
            HideOverlay();
        }
        else
        {
            ShowWindow();
        }
    }

    private void TogglePeekMode()
    {
        if (_peekMode)
        {
            ExitPeekMode();
        }
        else
        {
            EnterPeekMode();
        }
    }

    private void EnterPeekMode()
    {
        _wasVisibleBeforePeek = IsVisible;
        _peekMode = true;
        PositionDesktopSurface();
        if (_renderPendingWhileHidden)
        {
            Render(force: true);
        }

        Topmost = true;
        Show();
        WindowState = WindowState.Normal;
        Activate();
        UpdateStatus($"Peek: {_settings.PeekOverlayHotkey}");
    }

    private void ExitPeekMode()
    {
        _peekMode = false;
        Topmost = false;
        if (!_wasVisibleBeforePeek)
        {
            Surface.ClearBoxes();
            _renderPendingWhileHidden = true;
            Hide();
        }

        UpdateStatus("Peek off.");
    }

    private void HideOverlay()
    {
        _peekMode = false;
        Topmost = false;
        Surface.ClearBoxes();
        _renderPendingWhileHidden = true;
        Hide();
    }

    private void ShowWindow()
    {
        PositionDesktopSurface();
        if (_renderPendingWhileHidden)
        {
            Render(force: true);
        }

        if (!_peekMode)
        {
            Topmost = false;
        }

        Show();
        WindowState = WindowState.Normal;
    }

    private void HydrateVisibleItemIcons()
    {
        HydrateItems(_boxItems);
        HydrateItems(_portalItems);
    }

    private void HydrateItems(Dictionary<string, IReadOnlyList<BoxItemView>> itemSets)
    {
        foreach (var (boxId, items) in itemSets.ToList())
        {
            var changed = false;
            var hydrated = new List<BoxItemView>(items.Count);
            foreach (var item in items)
            {
                if (item.IconSource is not null || item.Kind == ItemKind.Note)
                {
                    hydrated.Add(item);
                    continue;
                }

                var icon = _shellIcons.GetIcon(item.Path, item.Kind);
                hydrated.Add(icon is null ? item : item with { IconSource = icon });
                changed = changed || icon is not null;
            }

            if (changed)
            {
                itemSets[boxId] = hydrated;
            }
        }
    }

    private async void ExitApplication()
    {
        _allowExit = true;
        _autoSnapshotTimer.Stop();
        _performanceTimer.Stop();
        await SaveAutoSnapshotIfNeededAsync().ConfigureAwait(true);
        var uptime = DateTimeOffset.UtcNow - _processStartedUtc;
        await TryAppendLifecycleAuditAsync(
            "Exit",
            "Requested",
            $"Uptime={FormatDuration(uptime)}; boxes={_boxes.Count}; hidden={!IsVisible}; pendingRender={_renderPendingWhileHidden}").ConfigureAwait(true);
        _hotkeys.UnregisterAll(_windowHandle);
        _tray.Dispose();
        _watcher?.Dispose();
        _desktopLifecycle.Dispose();
        Application.Current.Shutdown(0);
    }

    private void OnClosing(object? sender, System.ComponentModel.CancelEventArgs e)
    {
        if (_allowExit)
        {
            return;
        }

        e.Cancel = true;
        HideOverlay();
        _tray.Notify(AppIdentity.Product, "Still running in the notification area.");
        _ = TryAppendLifecycleAuditAsync(
            "HideToTray",
            "Succeeded",
            "Window close requested; overlay hidden while the app kept running.");
    }

    private async Task TryAppendLifecycleAuditAsync(string action, string result, string reason)
    {
        try
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Lifecycle",
                Action = action,
                Result = result,
                Reason = reason
            }).ConfigureAwait(true);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to append lifecycle audit event {Action}.", action);
        }
    }

    private static string FormatDuration(TimeSpan duration)
    {
        return duration.TotalHours >= 1
            ? $"{duration.TotalHours:F1}h"
            : duration.TotalMinutes >= 1
                ? $"{duration.TotalMinutes:F1}m"
                : $"{Math.Max(0, duration.TotalSeconds):F0}s";
    }

    private static double ElapsedMilliseconds(long startedTimestamp)
    {
        return (Stopwatch.GetTimestamp() - startedTimestamp) * 1000d / Stopwatch.Frequency;
    }

    private static string FormatElapsedMetric(double? elapsedMs)
    {
        return elapsedMs is null ? "deferred" : elapsedMs.Value.ToString("F0", CultureInfo.InvariantCulture);
    }

    private void LogPerformanceSample()
    {
        var sample = _performanceSampler.Sample();
        _logger.LogInformation(
            "Performance sample: CPU {CpuPercent:F2}% WorkingSet {WorkingSetMb:F1} MB",
            sample.CpuPercent,
            sample.WorkingSetBytes / 1024d / 1024d);
        foreach (var breach in PerformanceBudgetEvaluator.CheckSample(sample, _performanceBudget))
        {
            LogPerformanceBudgetBreach(breach, "periodic sample");
        }
    }

    private void LogPerformanceBudgetBreach(PerformanceBudgetBreach? breach, string context)
    {
        if (breach is null)
        {
            return;
        }

        _logger.LogWarning(
            $"Performance budget exceeded: {breach.Metric} {FormatBudgetValue(breach.Actual)}{breach.Unit} > {FormatBudgetValue(breach.Limit)}{breach.Unit}; {context}.");
    }

    private static string FormatBudgetValue(double value) =>
        value.ToString("F1", CultureInfo.InvariantCulture);

    private void UpdateStatus(string status)
    {
        var monitors = _monitorService.GetMonitors();
        StatusText.Text = $"{status}  M:{monitors.Count}";
    }

    private async Task OpenItemAsync(BoxItemView item)
    {
        if (item.Kind == ItemKind.Note)
        {
            await EditNoteAsync(item).ConfigureAwait(true);
            return;
        }

        if (await TryNavigatePortalDirectoryAsync(item).ConfigureAwait(true))
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(item.Path) || (!File.Exists(item.Path) && !Directory.Exists(item.Path)))
        {
            UpdateStatus("Item missing");
            return;
        }

        try
        {
            var process = Process.Start(new ProcessStartInfo
            {
                FileName = item.Path,
                UseShellExecute = true
            });
            process?.Dispose();
            UpdateStatus($"Opened: {item.DisplayName}");
        }
        catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException or IOException)
        {
            _logger.LogWarning(ex, "Failed to open desktop item.");
            UpdateStatus($"Open failed: {ex.Message}");
        }
    }

    private async Task OpenBoxBackingFolderAsync(BoxDefinition box)
    {
        if (box.Kind != BoxKind.Standard && box.Kind != BoxKind.Portal)
        {
            return;
        }

        var path = box.Kind == BoxKind.Portal ? GetPortalCurrentPath(box) : GetBoxTargetDirectory(box);
        if (string.IsNullOrWhiteSpace(path))
        {
            UpdateStatus("Folder unavailable.");
            return;
        }

        var created = false;
        try
        {
            if (box.Kind == BoxKind.Standard && !Directory.Exists(path))
            {
                Directory.CreateDirectory(path);
                created = true;
            }

            if (!Directory.Exists(path))
            {
                await _store.AppendAuditAsync(new AuditEvent
                {
                    Category = box.Kind == BoxKind.Portal ? "Portal" : "Box",
                    Action = "OpenBackingFolder",
                    Result = "Failed",
                    OldPath = path,
                    FailureReason = "Folder is unavailable.",
                    Reason = box.Title
                }).ConfigureAwait(true);
                UpdateStatus("Folder unavailable.");
                return;
            }

            var process = Process.Start(new ProcessStartInfo
            {
                FileName = path,
                UseShellExecute = true
            });
            process?.Dispose();
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = box.Kind == BoxKind.Portal ? "Portal" : "Box",
                Action = "OpenBackingFolder",
                Result = created ? "CreatedAndOpened" : "Succeeded",
                OldPath = path,
                Reason = box.Title
            }).ConfigureAwait(true);
            UpdateStatus($"Folder: {box.Title}");
        }
        catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException or IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = box.Kind == BoxKind.Portal ? "Portal" : "Box",
                Action = "OpenBackingFolder",
                Result = "Failed",
                OldPath = path,
                FailureReason = ex.Message,
                Reason = box.Title
            }).ConfigureAwait(true);
            _logger.LogWarning(ex, "Failed to open backing folder {Directory}.", path);
            UpdateStatus($"Open folder failed: {ex.Message}");
        }
    }

    private async Task HandleItemCommandAsync(BoxItemCommandEventArgs args)
    {
        switch (args.Command)
        {
            case BoxItemCommandKind.Open:
                await OpenItemAsync(args.Item).ConfigureAwait(true);
                break;
            case BoxItemCommandKind.RevealInExplorer:
                RevealInExplorer(args.Item);
                break;
            case BoxItemCommandKind.CopyPath:
                await CopyItemPathAsync(args.Item, "BoxItem").ConfigureAwait(true);
                break;
            case BoxItemCommandKind.Rename:
                await RenameItemAsync(args.Item).ConfigureAwait(true);
                break;
            case BoxItemCommandKind.ToggleComplete:
                await ToggleNoteAsync(args.Item).ConfigureAwait(true);
                break;
            case BoxItemCommandKind.EditNote:
                await EditNoteAsync(args.Item).ConfigureAwait(true);
                break;
            case BoxItemCommandKind.DeleteNote:
                await DeleteNoteAsync(args.Item).ConfigureAwait(true);
                break;
        }
    }

    private async Task CopyItemPathAsync(BoxItemView item, string source)
    {
        if (string.IsNullOrWhiteSpace(item.Path))
        {
            UpdateStatus("Copy path failed: no path.");
            return;
        }

        try
        {
            Clipboard.SetText(item.Path);
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Clipboard",
                Action = "CopyPath",
                Result = "Succeeded",
                OldPath = item.Path,
                Reason = source
            }).ConfigureAwait(true);
            UpdateStatus($"Copied path: {item.DisplayName}");
        }
        catch (Exception ex) when (ex is InvalidOperationException or ArgumentException or System.Runtime.InteropServices.ExternalException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "Clipboard",
                Action = "CopyPath",
                Result = "Failed",
                OldPath = item.Path,
                FailureReason = ex.Message,
                Reason = source
            }).ConfigureAwait(true);
            _logger.LogWarning(ex, "Failed to copy item path.");
            UpdateStatus($"Copy path failed: {ex.Message}");
        }
    }

    private void RevealInExplorer(BoxItemView item)
    {
        if (string.IsNullOrWhiteSpace(item.Path) || (!File.Exists(item.Path) && !Directory.Exists(item.Path)))
        {
            UpdateStatus("Item missing");
            return;
        }

        try
        {
            var process = Process.Start(new ProcessStartInfo
            {
                FileName = "explorer.exe",
                Arguments = $"/select,\"{item.Path}\"",
                UseShellExecute = true
            });
            process?.Dispose();
            UpdateStatus($"Location: {item.DisplayName}");
        }
        catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException)
        {
            _logger.LogWarning(ex, "Failed to reveal item in Explorer.");
            UpdateStatus($"Reveal failed: {ex.Message}");
        }
    }

    private async Task RenameItemAsync(BoxItemView item)
    {
        if (!item.CanRename)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "Rename",
                Result = "Blocked",
                OldPath = item.Path,
                Reason = "Rename is disabled for read-only box items."
            }).ConfigureAwait(true);
            UpdateStatus("Rename blocked: read-only item.");
            return;
        }

        if (string.IsNullOrWhiteSpace(item.Path) || (!File.Exists(item.Path) && !Directory.Exists(item.Path)))
        {
            UpdateStatus("Item missing");
            return;
        }

        var nextName = PromptDialog.Ask(this, "Rename Item", "Name", item.DisplayName);
        if (string.IsNullOrWhiteSpace(nextName) || string.Equals(nextName.Trim(), item.DisplayName, StringComparison.Ordinal))
        {
            return;
        }

        var directory = Path.GetDirectoryName(item.Path);
        if (string.IsNullOrWhiteSpace(directory))
        {
            UpdateStatus("Rename failed: no parent directory.");
            return;
        }

        var targetPath = Path.Combine(directory, SafeDirectoryName(nextName.Trim()));
        if (File.Exists(targetPath) || Directory.Exists(targetPath))
        {
            MessageBox.Show(this, "An item with that name already exists.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        try
        {
            if (Directory.Exists(item.Path))
            {
                Directory.Move(item.Path, targetPath);
            }
            else
            {
                File.Move(item.Path, targetPath);
            }

            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "Rename",
                Result = "Executed",
                OldPath = item.Path,
                NewPath = targetPath,
                Reason = "User renamed item from box context menu."
            }).ConfigureAwait(true);
            await RefreshDesktopItemsAsync().ConfigureAwait(true);
            await RefreshAllPortalsAsync().ConfigureAwait(true);
            Render();
            UpdateStatus($"Renamed: {Path.GetFileName(targetPath)}");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            await _store.AppendAuditAsync(new AuditEvent
            {
                Category = "FileOperation",
                Action = "Rename",
                Result = "Failed",
                OldPath = item.Path,
                NewPath = targetPath,
                FailureReason = ex.Message,
                Reason = "User renamed item from box context menu."
            }).ConfigureAwait(true);
            _logger.LogWarning(ex, "Failed to rename item.");
            UpdateStatus($"Rename failed: {ex.Message}");
        }
    }

    private async Task MoveDroppedFilesToBoxAsync(BoxFilesDroppedEventArgs args)
    {
        if (args.Box.Kind != BoxKind.Standard || args.Paths.Count == 0)
        {
            return;
        }

        var targetDirectory = GetBoxTargetDirectory(args.Box);
        var actions = args.Paths
            .Where(path => File.Exists(path) || Directory.Exists(path))
            .Select(path => new FileOperationAction
            {
                Kind = FileOperationKind.Move,
                SourcePath = path,
                TargetPath = Path.Combine(targetDirectory, Path.GetFileName(PathNormalizer.Canonicalize(path))),
                IsDryRun = false,
                Reason = $"User dropped item into '{args.Box.Title}'."
            })
            .ToList();

        if (actions.Count == 0)
        {
            UpdateStatus("Drop: no valid files.");
            return;
        }

        var roots = _inventory.GetDefaultDesktopRoots();
        var allowedRoots = roots
            .Concat(actions.Select(action => Path.GetDirectoryName(action.SourcePath) ?? action.SourcePath))
            .Append(targetDirectory)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        var plan = new FileOperationPlan
        {
            IsDryRun = false,
            TriggerReason = "drop",
            Actions = actions
        };
        var policy = new SafetyPolicy
        {
            AllowedRoots = allowedRoots,
            AllowExecution = true
        };

        var results = await _executor.ExecuteAsync(plan, policy, _store.AppendAuditAsync).ConfigureAwait(true);
        await RefreshDesktopItemsAsync().ConfigureAwait(true);
        Render();
        ConfigureWatcher();
        var executed = results.Count(action => action.Result == FileOperationResult.Executed);
        var failed = results.Count(action => action.Result == FileOperationResult.Failed);
        UpdateStatus($"Drop: {executed} moved, {failed} failed.");
    }

    private async Task RefreshDesktopItemsAsync()
    {
        var started = Stopwatch.GetTimestamp();
        _boxItems.Clear();
        _boxStatuses.Clear();
        var standardBoxes = _boxes.Where(box => box.Kind == BoxKind.Standard).ToList();
        foreach (var box in standardBoxes)
        {
            _boxItems[box.Id] = [];
        }

        var roots = _inventory.GetDefaultDesktopRoots();
        var targetDirectories = standardBoxes.ToDictionary(box => box.Id, GetBoxTargetDirectory, StringComparer.Ordinal);
        var items = await _inventory.ScanAsync(roots).ConfigureAwait(true);
        var rules = await EnsureDefaultRulesAsync().ConfigureAwait(true);
        var inbox = standardBoxes.FirstOrDefault(box => box.Title.Equals("Inbox", StringComparison.OrdinalIgnoreCase)) ??
            standardBoxes.FirstOrDefault();
        if (inbox is null)
        {
            var skippedElapsedMs = ElapsedMilliseconds(started);
            _logger.LogInformation($"Desktop refresh skipped after {skippedElapsedMs:F0} ms; no standard boxes available.");
            LogPerformanceBudgetBreach(
                PerformanceBudgetEvaluator.CheckDesktopRefresh(skippedElapsedMs, _performanceBudget),
                "no standard boxes available");
            return;
        }

        var grouped = standardBoxes
            .ToDictionary(box => box.Id, _ => new List<BoxItemSeed>(), StringComparer.Ordinal);

        var managedItemCount = 0;
        foreach (var box in standardBoxes)
        {
            if (!targetDirectories.TryGetValue(box.Id, out var targetDirectory) || !Directory.Exists(targetDirectory))
            {
                continue;
            }

            var managedItems = await ScanDirectoryItemsAsync(targetDirectory).ConfigureAwait(true);
            managedItemCount += managedItems.Count;
            foreach (var item in managedItems)
            {
                grouped[box.Id].Add(new BoxItemSeed(item));
            }
        }

        foreach (var item in items)
        {
            if (targetDirectories.Values.Any(targetDirectory => string.Equals(item.CanonicalPath, targetDirectory, StringComparison.OrdinalIgnoreCase) ||
                PathNormalizer.IsUnderRoot(item.CanonicalPath, targetDirectory)))
            {
                continue;
            }

            var decision = _ruleEngine.Evaluate(item, rules);
            var targetBoxId = decision.Kind == RuleDecisionKind.Match && !string.IsNullOrWhiteSpace(decision.TargetBoxId)
                ? decision.TargetBoxId
                : inbox.Id;

            if (!grouped.TryGetValue(targetBoxId, out var list))
            {
                list = grouped[inbox.Id];
            }

            list.Add(new BoxItemSeed(item, decision.Kind == RuleDecisionKind.DelayedTemporaryFile ? "pending" : null));
        }

        foreach (var box in _boxes.Where(box => box.Kind == BoxKind.Standard))
        {
            var list = grouped.TryGetValue(box.Id, out var value) ? value : [];
            var sorted = SortItemSeeds(list, box.SortMode);
            var visibleLimit = GetVisibleItemLimit(_boxVisibleItemLimits, box.Id);
            var budgeted = BoxItemRenderBudget.Apply(sorted, visibleLimit);
            _boxItems[box.Id] = budgeted.VisibleItems
                .Select(seed => ToBoxItemView(seed.Item, detailOverride: seed.DetailOverride, loadIcon: ShouldLoadItemIcons()))
                .ToList();
            if (budgeted.HiddenCount > 0)
            {
                _boxStatuses[box.Id] = new BoxStatusView(
                    $"Showing first {budgeted.VisibleItems.Count} item(s); {budgeted.HiddenCount} more kept in the folder.",
                    BoxCommandKind.LoadMoreItems);
            }
        }

        var visibleItemCount = _boxItems.Values.Sum(items => items.Count);
        var hiddenItemCount = _boxStatuses.Count(status => status.Value.Command == BoxCommandKind.LoadMoreItems);
        var elapsedMs = ElapsedMilliseconds(started);
        _logger.LogInformation(
            $"Desktop refresh completed in {elapsedMs:F0} ms; roots={roots.Count}; desktopItems={items.Count}; managedItems={managedItemCount}; visibleItems={visibleItemCount}; overflowBoxes={hiddenItemCount}.");
        LogPerformanceBudgetBreach(
            PerformanceBudgetEvaluator.CheckDesktopRefresh(elapsedMs, _performanceBudget),
            $"roots={roots.Count}; desktopItems={items.Count}; managedItems={managedItemCount}; visibleItems={visibleItemCount}; overflowBoxes={hiddenItemCount}");
    }

    private Task<IReadOnlyList<ItemDescriptor>> ScanDirectoryItemsAsync(string directory)
    {
        if (!Directory.Exists(directory))
        {
            return Task.FromResult<IReadOnlyList<ItemDescriptor>>([]);
        }

        try
        {
            var items = Directory.EnumerateFileSystemEntries(directory)
                .Select(entry => DesktopInventory.Describe(entry, directory))
                .ToList();
            return Task.FromResult<IReadOnlyList<ItemDescriptor>>(items);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            _logger.LogWarning(ex, "Failed to scan managed box directory {Directory}.", directory);
            return Task.FromResult<IReadOnlyList<ItemDescriptor>>([]);
        }
    }

    private static IReadOnlyList<BoxItemView> SortItems(IEnumerable<BoxItemView> items, SortMode sortMode)
    {
        return sortMode switch
        {
            SortMode.Type => items.OrderBy(item => item.Kind).ThenBy(item => Path.GetExtension(item.DisplayName), StringComparer.OrdinalIgnoreCase).ThenBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList(),
            SortMode.ModifiedTime => items.OrderByDescending(item => item.ModifiedUtc).ThenBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList(),
            _ => items.OrderBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList()
        };
    }

    private static IReadOnlyList<BoxItemSeed> SortItemSeeds(IEnumerable<BoxItemSeed> items, SortMode sortMode)
    {
        return sortMode switch
        {
            SortMode.Type => items.OrderBy(seed => seed.Item.Kind).ThenBy(seed => Path.GetExtension(seed.Item.DisplayName), StringComparer.OrdinalIgnoreCase).ThenBy(seed => seed.Item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList(),
            SortMode.ModifiedTime => items.OrderByDescending(seed => seed.Item.ModifiedUtc).ThenBy(seed => seed.Item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList(),
            _ => items.OrderBy(seed => seed.Item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList()
        };
    }

    private static IReadOnlyList<ItemDescriptor> SortItemDescriptors(IEnumerable<ItemDescriptor> items, SortMode sortMode)
    {
        return sortMode switch
        {
            SortMode.Type => items.OrderBy(item => item.Kind).ThenBy(item => Path.GetExtension(item.DisplayName), StringComparer.OrdinalIgnoreCase).ThenBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList(),
            SortMode.ModifiedTime => items.OrderByDescending(item => item.ModifiedUtc).ThenBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList(),
            _ => items.OrderBy(item => item.DisplayName, StringComparer.OrdinalIgnoreCase).ToList()
        };
    }

    private static QuickAccessEntry ToQuickAccessEntry(ItemDescriptor item, string sourceName, string? detailOverride = null) =>
        QuickAccessEntryFactory.FromItemDescriptor(item, sourceName, detailOverride);

    private bool ShouldLoadItemIcons(bool forceRender = false) =>
        BoxItemIconLoadPolicy.ShouldLoadIcons(IsVisible, forceRender);

    private BoxItemView ToBoxItemView(ItemDescriptor item, BoxKind sourceBoxKind = BoxKind.Standard, string? sourceBoxId = null, string? detailOverride = null, bool loadIcon = true)
    {
        var detail = item.Kind switch
        {
            ItemKind.Directory => "folder",
            ItemKind.Shortcut => "shortcut",
            _ => FormatSize(item.SizeBytes)
        };
        detail = detailOverride ?? detail;

        return new BoxItemView(
            item.DisplayName,
            item.CanonicalPath,
            item.Kind,
            detail,
            item.ModifiedUtc,
            SourceBoxId: sourceBoxId,
            IconSource: loadIcon ? _shellIcons.GetIcon(item.CanonicalPath, item.Kind) : null,
            CanRename: BoxItemFileOperationPolicy.CanRename(sourceBoxKind, item.Kind));
    }

    private static BoxItemView ToBoxItemView(NoteItem note)
    {
        var display = FirstNoteLine(note.Text);
        var detail = note.IsChecked ? "done" : "open";
        return new BoxItemView(display, NotePath(note.Id), ItemKind.Note, detail, note.UpdatedUtc, note.Id, note.IsChecked, note.Text);
    }

    private static string FirstNoteLine(string text)
    {
        var normalized = text.ReplaceLineEndings("\n").Split('\n', 2)[0].Trim();
        if (string.IsNullOrWhiteSpace(normalized))
        {
            return "Untitled note";
        }

        return normalized.Length <= 80 ? normalized : normalized[..77] + "...";
    }

    private static string NotePath(string noteId) => $"note:{noteId}";

    private sealed record BoxItemSeed(ItemDescriptor Item, string? DetailOverride = null);

    private static string? NoteIdFromPath(string path)
    {
        const string prefix = "note:";
        return path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) ? path[prefix.Length..] : null;
    }

    private void PositionDesktopSurface()
    {
        var monitors = _monitorService.GetMonitors();
        if (monitors.Count == 0)
        {
            return;
        }

        CommandBar.Measure(new System.Windows.Size(double.PositiveInfinity, double.PositiveInfinity));
        var bounds = OverlaySurfaceBounds.Calculate(
            monitors,
            _boxes,
            CommandBar.DesiredSize.Width,
            CommandBar.DesiredSize.Height,
            MinWidth,
            MinHeight);

        Left = bounds.X;
        Top = bounds.Y;
        Width = bounds.Width;
        Height = bounds.Height;
        Surface.CoordinateOffsetX = bounds.X;
        Surface.CoordinateOffsetY = bounds.Y;
    }

    private bool IsClickThroughHit(IntPtr lParam)
    {
        if (!IsLoaded)
        {
            return false;
        }

        var packed = lParam.ToInt64();
        var screenPoint = new System.Windows.Point((short)(packed & 0xFFFF), (short)((packed >> 16) & 0xFFFF));

        try
        {
            var hit = InputHitTest(PointFromScreen(screenPoint));
            return !IsInteractiveHit(hit as DependencyObject);
        }
        catch (InvalidOperationException)
        {
            return false;
        }
    }

    private bool IsInteractiveHit(DependencyObject? hit)
    {
        if (hit is null)
        {
            return false;
        }

        return IsDescendantOf(hit, CommandBar) || IsInsideSurfaceChild(hit);
    }

    private static bool IsDescendantOf(DependencyObject candidate, DependencyObject ancestor)
    {
        for (var current = candidate; current is not null; current = VisualTreeHelper.GetParent(current))
        {
            if (ReferenceEquals(current, ancestor))
            {
                return true;
            }
        }

        return false;
    }

    private bool IsInsideSurfaceChild(DependencyObject candidate)
    {
        for (var current = candidate; current is not null && !ReferenceEquals(current, Surface); current = VisualTreeHelper.GetParent(current))
        {
            if (current is UIElement element && Surface.Children.Contains(element))
            {
                return true;
            }
        }

        return false;
    }

    private static string FormatSize(long bytes)
    {
        if (bytes <= 0)
        {
            return "";
        }

        string[] units = ["B", "KB", "MB", "GB"];
        var value = (double)bytes;
        var unit = 0;
        while (value >= 1024 && unit < units.Length - 1)
        {
            value /= 1024;
            unit++;
        }

        return unit == 0 ? $"{bytes} B" : $"{value:0.#} {units[unit]}";
    }

    private static string SafeDirectoryName(string title)
    {
        return BoxTitleUniqueness.SafeDirectoryName(title);
    }

    private string GetBoxTargetDirectory(BoxDefinition box)
    {
        return Path.Combine(GetDesktopRoot(_inventory.GetDefaultDesktopRoots()), SafeDirectoryName(box.Title));
    }

    private string GetDesktopRoot(IReadOnlyList<string>? roots = null)
    {
        roots ??= _inventory.GetDefaultDesktopRoots();
        return roots.Count > 0 ? roots[0] : _paths.DataDirectory;
    }

    private static List<BoxDefinition> CreateDefaultBoxes()
    {
        return
        [
            new BoxDefinition
            {
                Title = "Inbox",
                Bounds = new BoxBounds(80, 90, 320, 260),
                Style = new BoxStyle { AccentColor = "#2F6B5F", HeaderColor = "#193D36", BackgroundColor = "#F5FBF8", Opacity = GlassOpacity },
                ZIndex = 0
            },
            new BoxDefinition
            {
                Title = "Documents",
                Bounds = new BoxBounds(430, 90, 330, 260),
                Style = new BoxStyle { AccentColor = "#3F7CAC", HeaderColor = "#153B50", BackgroundColor = "#F4F8FB", Opacity = GlassOpacity },
                ZIndex = 1
            },
            new BoxDefinition
            {
                Title = "Media",
                Bounds = new BoxBounds(80, 380, 320, 250),
                Style = new BoxStyle { AccentColor = "#A05A3B", HeaderColor = "#59321F", BackgroundColor = "#FFF8F3", Opacity = GlassOpacity },
                ZIndex = 2
            },
            new BoxDefinition
            {
                Title = "Installers",
                Bounds = new BoxBounds(430, 380, 330, 250),
                Style = new BoxStyle { AccentColor = "#6C5B7B", HeaderColor = "#3A2E45", BackgroundColor = "#F8F6FA", Opacity = GlassOpacity },
                ZIndex = 3
            }
        ];
    }

    private static string BuildDryRunReport(FileOperationPlan plan)
    {
        var lines = new List<string>
        {
            $"Plan: {plan.Id}",
            $"Trigger: {plan.TriggerReason}",
            $"Preview: {plan.IsDryRun}",
            ""
        };

        lines.AddRange(plan.Actions.Take(30).Select(action =>
            $"{action.Result}: {Path.GetFileName(action.SourcePath)} -> {action.TargetPath ?? "(none)"} [{action.Reason}]"));

        if (plan.Actions.Count > 30)
        {
            lines.Add($"... {plan.Actions.Count - 30} more action(s)");
        }

        return string.Join(Environment.NewLine, lines);
    }

    private static string BuildApplyConfirmation(FileOperationPlan plan, string desktopRoot)
    {
        var moves = plan.Actions.Where(action => action.Kind == FileOperationKind.Move).ToList();
        var lines = new List<string>
        {
            $"Move {moves.Count} desktop item(s) into managed box folders under:",
            desktopRoot,
            "",
            "Existing targets are renamed; files are not deleted or overwritten.",
            "",
            "Preview:"
        };

        lines.AddRange(moves.Take(12).Select(action =>
            $"{Path.GetFileName(action.SourcePath)} -> {action.TargetPath}"));

        if (moves.Count > 12)
        {
            lines.Add($"... {moves.Count - 12} more move(s)");
        }

        lines.Add("");
        lines.Add("Continue?");
        return string.Join(Environment.NewLine, lines);
    }

    private static string BuildApplyResult(IReadOnlyList<FileOperationAction> results)
    {
        var lines = new List<string>
        {
            $"Executed: {results.Count(action => action.Result == FileOperationResult.Executed)}",
            $"Failed: {results.Count(action => action.Result == FileOperationResult.Failed)}",
            $"Skipped: {results.Count(action => action.Result == FileOperationResult.Skipped)}",
            ""
        };

        lines.AddRange(results.Take(30).Select(action =>
            $"{action.Result}: {Path.GetFileName(action.SourcePath)} -> {action.TargetPath ?? "(none)"} {action.FailureReason ?? action.Reason}"));

        if (results.Count > 30)
        {
            lines.Add($"... {results.Count - 30} more action(s)");
        }

        return string.Join(Environment.NewLine, lines);
    }

    private sealed record OrganizePlanContext(FileOperationPlan Plan, SafetyPolicy Policy, string DesktopRoot);
}
