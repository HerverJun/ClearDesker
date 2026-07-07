using DesktopShell.Core;

namespace DesktopShell.Storage;

public sealed record AppDataPaths
{
    public const string RootOverrideEnvironmentVariable = "CLEARDESKER_APPDATA_ROOT";
    public const string LegacyRootOverrideEnvironmentVariable = "HERVERDESK_APPDATA_ROOT";

    public string RootDirectory { get; init; } = "";
    public string ConfigDirectory { get; init; } = "";
    public string DataDirectory { get; init; } = "";
    public string LogDirectory { get; init; } = "";
    public string BackupDirectory { get; init; } = "";
    public string SettingsPath { get; init; } = "";
    public string DatabasePath { get; init; } = "";

    public static AppDataPaths CreateDefault(string productName = AppIdentity.Product)
    {
        var rootOverride =
            Environment.GetEnvironmentVariable(RootOverrideEnvironmentVariable) ??
            Environment.GetEnvironmentVariable(LegacyRootOverrideEnvironmentVariable);
        if (!string.IsNullOrWhiteSpace(rootOverride))
        {
            return Create(rootOverride);
        }

        return CreateLocalAppData(productName);
    }

    public static AppDataPaths CreateLocalAppData(string productName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(productName);

        return Create(Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            productName));
    }

    public static AppDataPaths Create(string root)
    {
        var config = Path.Combine(root, "config");
        var data = Path.Combine(root, "data");
        var logs = Path.Combine(root, "logs");
        var backups = Path.Combine(root, "backups");

        return new AppDataPaths
        {
            RootDirectory = root,
            ConfigDirectory = config,
            DataDirectory = data,
            LogDirectory = logs,
            BackupDirectory = backups,
            SettingsPath = Path.Combine(config, "settings.json"),
            DatabasePath = Path.Combine(data, "state.db")
        };
    }

    public void EnsureCreated()
    {
        Directory.CreateDirectory(RootDirectory);
        Directory.CreateDirectory(ConfigDirectory);
        Directory.CreateDirectory(DataDirectory);
        Directory.CreateDirectory(LogDirectory);
        Directory.CreateDirectory(BackupDirectory);
    }

    public string NewBackupPath(string fileName, string suffix)
    {
        var timestamp = DateTimeOffset.UtcNow.ToString("yyyyMMdd-HHmmss", System.Globalization.CultureInfo.InvariantCulture);
        return Path.Combine(BackupDirectory, $"{fileName}.{timestamp}.{suffix}");
    }
}

public sealed record AppDataMigrationCandidate(
    AppDataPaths Current,
    AppDataPaths Legacy,
    bool HasCurrentData,
    bool HasLegacyData)
{
    public bool ShouldOfferMigration =>
        HasLegacyData &&
        !HasCurrentData &&
        !string.Equals(
            Path.GetFullPath(Current.RootDirectory).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar),
            Path.GetFullPath(Legacy.RootDirectory).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar),
            StringComparison.OrdinalIgnoreCase);
}

public static class AppDataMigration
{
    public static AppDataMigrationCandidate Evaluate(AppDataPaths current, AppDataPaths legacy)
    {
        ArgumentNullException.ThrowIfNull(current);
        ArgumentNullException.ThrowIfNull(legacy);

        return new AppDataMigrationCandidate(
            current,
            legacy,
            HasUserData(current),
            HasUserData(legacy));
    }

    public static void CopyLegacyData(AppDataMigrationCandidate candidate)
    {
        ArgumentNullException.ThrowIfNull(candidate);
        if (!candidate.ShouldOfferMigration)
        {
            return;
        }

        CopyDirectory(candidate.Legacy.RootDirectory, candidate.Current.RootDirectory);
    }

    private static bool HasUserData(AppDataPaths paths)
    {
        if (File.Exists(paths.SettingsPath) || File.Exists(paths.DatabasePath))
        {
            return true;
        }

        return Directory.Exists(paths.BackupDirectory) &&
            Directory.EnumerateFileSystemEntries(paths.BackupDirectory).Any();
    }

    private static void CopyDirectory(string sourceDirectory, string targetDirectory)
    {
        Directory.CreateDirectory(targetDirectory);

        foreach (var directory in Directory.EnumerateDirectories(sourceDirectory, "*", SearchOption.AllDirectories))
        {
            var relativePath = Path.GetRelativePath(sourceDirectory, directory);
            Directory.CreateDirectory(Path.Combine(targetDirectory, relativePath));
        }

        foreach (var file in Directory.EnumerateFiles(sourceDirectory, "*", SearchOption.AllDirectories))
        {
            var relativePath = Path.GetRelativePath(sourceDirectory, file);
            var targetPath = Path.Combine(targetDirectory, relativePath);
            Directory.CreateDirectory(Path.GetDirectoryName(targetPath) ?? targetDirectory);
            File.Copy(file, targetPath, overwrite: false);
        }
    }
}

public sealed class JsonSettingsStore
{
    private static readonly System.Text.Json.JsonSerializerOptions SerializerOptions = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase
    };

    private readonly AppDataPaths _paths;

    public JsonSettingsStore(AppDataPaths paths)
    {
        _paths = paths;
    }

    public async Task<AppSettings> LoadAsync(CancellationToken cancellationToken = default)
    {
        _paths.EnsureCreated();

        if (!File.Exists(_paths.SettingsPath))
        {
            var defaults = new AppSettings();
            await SaveAsync(defaults, cancellationToken).ConfigureAwait(false);
            return defaults;
        }

        try
        {
            await using var stream = File.OpenRead(_paths.SettingsPath);
            var settings = await System.Text.Json.JsonSerializer.DeserializeAsync<AppSettings>(
                stream,
                SerializerOptions,
                cancellationToken).ConfigureAwait(false);

            return settings ?? new AppSettings();
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or System.Text.Json.JsonException)
        {
            var backup = _paths.NewBackupPath("settings.json", "bad");
            File.Copy(_paths.SettingsPath, backup, overwrite: true);
            var defaults = new AppSettings();
            await SaveAsync(defaults, cancellationToken).ConfigureAwait(false);
            return defaults;
        }
    }

    public async Task SaveAsync(AppSettings settings, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(settings);
        _paths.EnsureCreated();

        var tempPath = _paths.SettingsPath + ".tmp";
        await using (var stream = File.Create(tempPath))
        {
            await System.Text.Json.JsonSerializer.SerializeAsync(
                stream,
                settings,
                SerializerOptions,
                cancellationToken).ConfigureAwait(false);
        }

        if (File.Exists(_paths.SettingsPath))
        {
            File.Copy(_paths.SettingsPath, _paths.SettingsPath + ".bak", overwrite: true);
        }

        File.Move(tempPath, _paths.SettingsPath, overwrite: true);
    }
}
