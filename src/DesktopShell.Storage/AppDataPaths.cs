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

        var root = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            productName);

        return Create(root);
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
