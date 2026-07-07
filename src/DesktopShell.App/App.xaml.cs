using System.IO;
using System.Diagnostics;
using System.Windows;
using DesktopShell.Core;
using DesktopShell.FileSystem;
using DesktopShell.Storage;
using DesktopShell.Windows;
using MessageBox = System.Windows.MessageBox;

namespace DesktopShell.App;

public partial class App : System.Windows.Application
{
    private Mutex? _singleInstance;
    private AppComposition? _composition;
    private bool _ownsSingleInstance;

    protected override async void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        var startupStartedTimestamp = Stopwatch.GetTimestamp();

        _singleInstance = new Mutex(initiallyOwned: true, $"Global\\{AppIdentity.Product}.DesktopShell.SingleInstance", out var isFirstInstance);
        _ownsSingleInstance = isFirstInstance;
        if (!isFirstInstance)
        {
            MessageBox.Show($"{AppIdentity.Product} is already running.", AppIdentity.Product, MessageBoxButton.OK, MessageBoxImage.Information);
            Shutdown(0);
            return;
        }

        var paths = AppDataPaths.CreateDefault();
        TryMigrateLegacyAppData(paths);
        paths.EnsureCreated();
        RegisterCrashHandlers(paths);

        _composition = new AppComposition(paths, startupStartedTimestamp);
        await _composition.StateStore.InitializeAsync().ConfigureAwait(true);

        var window = _composition.MainWindow;
        MainWindow = window;
        window.Show();
    }

    private static void TryMigrateLegacyAppData(AppDataPaths paths)
    {
        if (!string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable(AppDataPaths.RootOverrideEnvironmentVariable)) ||
            !string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable(AppDataPaths.LegacyRootOverrideEnvironmentVariable)))
        {
            return;
        }

        var legacyPaths = AppDataPaths.CreateLocalAppData(AppIdentity.LegacyProduct);
        var candidate = AppDataMigration.Evaluate(paths, legacyPaths);
        if (!candidate.ShouldOfferMigration)
        {
            return;
        }

        var choice = MessageBox.Show(
            $"{AppIdentity.Product} found existing {AppIdentity.LegacyProduct} data.{Environment.NewLine}{Environment.NewLine}Copy it into the new {AppIdentity.Product} data folder now? The old data will be left in place.",
            AppIdentity.Product,
            MessageBoxButton.YesNo,
            MessageBoxImage.Question);

        if (choice != MessageBoxResult.Yes)
        {
            return;
        }

        try
        {
            AppDataMigration.CopyLegacyData(candidate);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            MessageBox.Show(
                $"The {AppIdentity.LegacyProduct} data could not be copied: {ex.Message}",
                AppIdentity.Product,
                MessageBoxButton.OK,
                MessageBoxImage.Warning);
        }
    }

    protected override void OnExit(ExitEventArgs e)
    {
        _composition?.Dispose();

        if (_ownsSingleInstance)
        {
            _singleInstance?.ReleaseMutex();
        }
        _singleInstance?.Dispose();
        base.OnExit(e);
    }

    private void RegisterCrashHandlers(AppDataPaths paths)
    {
        DispatcherUnhandledException += (_, args) =>
        {
            WriteCrash(paths, args.Exception);
            args.Handled = true;
            MessageBox.Show(
                $"{AppIdentity.Product} caught an unexpected UI error. Details were written to the log directory.",
                AppIdentity.Product,
                MessageBoxButton.OK,
                MessageBoxImage.Error);
        };

        AppDomain.CurrentDomain.UnhandledException += (_, args) =>
        {
            if (args.ExceptionObject is Exception exception)
            {
                WriteCrash(paths, exception);
            }
        };

        TaskScheduler.UnobservedTaskException += (_, args) =>
        {
            WriteCrash(paths, args.Exception);
            args.SetObserved();
        };
    }

    private static void WriteCrash(AppDataPaths paths, Exception exception)
    {
        paths.EnsureCreated();
        var logPath = Path.Combine(paths.LogDirectory, "crash.log");
        var line = $"{DateTimeOffset.UtcNow:O} {exception}{Environment.NewLine}";
        BoundedTextLog.AppendLine(logPath, line);
    }

    private sealed class AppComposition : IDisposable
    {
        private readonly GlobalHotkeyService _hotkeys;
        private readonly TrayController _tray;
        private readonly ShellRecoveryService _shellRecovery;
        private readonly DesktopLifecycleService _desktopLifecycle;
        private bool _disposed;

        public AppComposition(AppDataPaths paths, long startupStartedTimestamp)
        {
            var logger = new AppLogger();
            var settingsStore = new JsonSettingsStore(paths);
            StateStore = new SqliteStateStore(paths);
            var ruleEngine = new RuleEngine();
            var layoutEngine = new LayoutEngine();
            var inventory = new DesktopInventory();
            var portalService = new PortalService();
            var updateCheckService = new UpdateCheckService();
            var planner = new FileOperationPlanner(ruleEngine);
            var executor = new FileOperationExecutor();
            var monitorService = new MonitorService();
            var shellIcons = new ShellIconService();
            _hotkeys = new GlobalHotkeyService();
            _tray = new TrayController();
            _shellRecovery = new ShellRecoveryService();
            _desktopLifecycle = new DesktopLifecycleService();
            var performanceSampler = new PerformanceSampler();
            var startupTask = new StartupTaskService(AppIdentity.Product, Environment.ProcessPath ?? Environment.GetCommandLineArgs()[0]);

            MainWindow = new MainWindow(
                paths,
                settingsStore,
                StateStore,
                inventory,
                portalService,
                updateCheckService,
                planner,
                executor,
                ruleEngine,
                layoutEngine,
                monitorService,
                shellIcons,
                _hotkeys,
                _tray,
                _shellRecovery,
                _desktopLifecycle,
                startupTask,
                performanceSampler,
                startupStartedTimestamp,
                logger);
        }

        public SqliteStateStore StateStore { get; }

        public MainWindow MainWindow { get; }

        public void Dispose()
        {
            if (_disposed)
            {
                return;
            }

            _shellRecovery.Dispose();
            _desktopLifecycle.Dispose();
            _tray.Dispose();
            _hotkeys.Dispose();
            _disposed = true;
        }
    }
}
