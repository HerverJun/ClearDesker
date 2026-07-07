using System.Text.Json;

namespace DesktopShell.Core;

public enum UpdateCheckStatus
{
    NotConfigured = 0,
    UpToDate = 1,
    UpdateAvailable = 2,
    InvalidManifest = 3,
    ProductMismatch = 4
}

public sealed record UpdateCheckResult
{
    public UpdateCheckStatus Status { get; init; }
    public string CurrentVersion { get; init; } = AppIdentity.Version;
    public string? LatestVersion { get; init; }
    public string? DownloadUrl { get; init; }
    public string? ReleaseNotesUrl { get; init; }
    public string? InstallerSha256 { get; init; }
    public bool? IsSigned { get; init; }
    public string Message { get; init; } = "";

    public static UpdateCheckResult NotConfigured() => new()
    {
        Status = UpdateCheckStatus.NotConfigured,
        Message = "Update manifest URL is not configured."
    };
}

public static class UpdateManifestEvaluator
{
    public static UpdateCheckResult Evaluate(
        string manifestJson,
        string currentVersion = AppIdentity.Version,
        string expectedProduct = AppIdentity.Product,
        Uri? manifestUri = null)
    {
        if (string.IsNullOrWhiteSpace(manifestJson))
        {
            return Invalid("Update manifest is empty.", currentVersion);
        }

        try
        {
            using var document = JsonDocument.Parse(manifestJson);
            var root = document.RootElement;
            var product = ReadString(root, "product");
            if (!string.Equals(product, expectedProduct, StringComparison.OrdinalIgnoreCase))
            {
                return new UpdateCheckResult
                {
                    Status = UpdateCheckStatus.ProductMismatch,
                    CurrentVersion = currentVersion,
                    Message = $"Manifest product '{product ?? "(missing)"}' does not match {expectedProduct}."
                };
            }

            var latestVersion = ReadString(root, "version");
            if (string.IsNullOrWhiteSpace(latestVersion))
            {
                return Invalid("Update manifest has no version.", currentVersion);
            }

            var downloadUrl = ResolveUrl(ReadString(root, "installerUrl") ?? ReadString(root, "downloadUrl"), manifestUri);
            var releaseNotesUrl = ResolveUrl(ReadString(root, "releaseNotesUrl"), manifestUri);
            var installerSha256 = ReadString(root, "installerSha256") ?? ReadInstallerHash(root);
            var isSigned = ReadBool(root, "signed") ?? ReadNestedBool(root, "signing", "installer", "isValid");

            if (CompareVersions(latestVersion, currentVersion) <= 0)
            {
                return new UpdateCheckResult
                {
                    Status = UpdateCheckStatus.UpToDate,
                    CurrentVersion = currentVersion,
                    LatestVersion = latestVersion,
                    DownloadUrl = downloadUrl,
                    ReleaseNotesUrl = releaseNotesUrl,
                    InstallerSha256 = installerSha256,
                    IsSigned = isSigned,
                    Message = $"{expectedProduct} is up to date ({currentVersion})."
                };
            }

            return new UpdateCheckResult
            {
                Status = UpdateCheckStatus.UpdateAvailable,
                CurrentVersion = currentVersion,
                LatestVersion = latestVersion,
                DownloadUrl = downloadUrl,
                ReleaseNotesUrl = releaseNotesUrl,
                InstallerSha256 = installerSha256,
                IsSigned = isSigned,
                Message = $"{expectedProduct} {latestVersion} is available."
            };
        }
        catch (JsonException ex)
        {
            return Invalid($"Update manifest is not valid JSON: {ex.Message}", currentVersion);
        }
    }

    public static int CompareVersions(string left, string right)
    {
        var first = ParsedVersion.Parse(left);
        var second = ParsedVersion.Parse(right);
        return first.CompareTo(second);
    }

    private static UpdateCheckResult Invalid(string message, string currentVersion) => new()
    {
        Status = UpdateCheckStatus.InvalidManifest,
        CurrentVersion = currentVersion,
        Message = message
    };

    private static string? ReadString(JsonElement root, string propertyName)
    {
        return root.TryGetProperty(propertyName, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
    }

    private static bool? ReadBool(JsonElement root, string propertyName)
    {
        return root.TryGetProperty(propertyName, out var value) && value.ValueKind is JsonValueKind.True or JsonValueKind.False
            ? value.GetBoolean()
            : null;
    }

    private static bool? ReadNestedBool(JsonElement root, params string[] propertyPath)
    {
        var current = root;
        foreach (var propertyName in propertyPath)
        {
            if (!current.TryGetProperty(propertyName, out current))
            {
                return null;
            }
        }

        return current.ValueKind is JsonValueKind.True or JsonValueKind.False
            ? current.GetBoolean()
            : null;
    }

    private static string? ReadInstallerHash(JsonElement root)
    {
        if (!root.TryGetProperty("files", out var files) || files.ValueKind != JsonValueKind.Array)
        {
            return null;
        }

        foreach (var file in files.EnumerateArray())
        {
            var path = ReadString(file, "path");
            if (path?.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) == true)
            {
                return ReadString(file, "sha256");
            }
        }

        return null;
    }

    private static string? ResolveUrl(string? url, Uri? manifestUri)
    {
        if (string.IsNullOrWhiteSpace(url))
        {
            return null;
        }

        if (Uri.TryCreate(url, UriKind.Absolute, out var absolute))
        {
            return absolute.ToString();
        }

        return manifestUri is not null && Uri.TryCreate(manifestUri, url, out var resolved)
            ? resolved.ToString()
            : url;
    }

    private readonly record struct ParsedVersion(int Major, int Minor, int Patch, string? Prerelease) : IComparable<ParsedVersion>
    {
        public static ParsedVersion Parse(string value)
        {
            var parts = value.Split('-', 2, StringSplitOptions.TrimEntries);
            var numbers = parts[0].Split('.', StringSplitOptions.TrimEntries);
            return new ParsedVersion(
                ReadPart(numbers, 0),
                ReadPart(numbers, 1),
                ReadPart(numbers, 2),
                parts.Length > 1 && !string.IsNullOrWhiteSpace(parts[1]) ? parts[1] : null);
        }

        public int CompareTo(ParsedVersion other)
        {
            var numberCompare = Major.CompareTo(other.Major);
            if (numberCompare != 0)
            {
                return numberCompare;
            }

            numberCompare = Minor.CompareTo(other.Minor);
            if (numberCompare != 0)
            {
                return numberCompare;
            }

            numberCompare = Patch.CompareTo(other.Patch);
            if (numberCompare != 0)
            {
                return numberCompare;
            }

            if (string.Equals(Prerelease, other.Prerelease, StringComparison.OrdinalIgnoreCase))
            {
                return 0;
            }

            if (Prerelease is null)
            {
                return 1;
            }

            if (other.Prerelease is null)
            {
                return -1;
            }

            return string.Compare(Prerelease, other.Prerelease, StringComparison.OrdinalIgnoreCase);
        }

        private static int ReadPart(string[] numbers, int index)
        {
            return index < numbers.Length && int.TryParse(numbers[index], out var parsed) ? parsed : 0;
        }
    }
}
