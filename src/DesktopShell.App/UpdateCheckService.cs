using System.IO;
using System.Net.Http;
using DesktopShell.Core;

namespace DesktopShell.App;

public sealed class UpdateCheckService
{
    private static readonly TimeSpan RequestTimeout = TimeSpan.FromSeconds(12);

    public async Task<UpdateCheckResult> CheckAsync(string? manifestLocation, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(manifestLocation))
        {
            return UpdateCheckResult.NotConfigured();
        }

        var location = manifestLocation.Trim();
        try
        {
            if (Uri.TryCreate(location, UriKind.Absolute, out var uri) &&
                uri.Scheme is "http" or "https")
            {
                using var client = new HttpClient { Timeout = RequestTimeout };
                var json = await client.GetStringAsync(uri, cancellationToken).ConfigureAwait(false);
                return UpdateManifestEvaluator.Evaluate(json, manifestUri: uri);
            }

            if (Uri.TryCreate(location, UriKind.Absolute, out uri) && uri.Scheme == Uri.UriSchemeFile)
            {
                var json = await File.ReadAllTextAsync(uri.LocalPath, cancellationToken).ConfigureAwait(false);
                return UpdateManifestEvaluator.Evaluate(json, manifestUri: uri);
            }

            if (File.Exists(location))
            {
                var fullPath = Path.GetFullPath(location);
                var json = await File.ReadAllTextAsync(fullPath, cancellationToken).ConfigureAwait(false);
                return UpdateManifestEvaluator.Evaluate(json, manifestUri: new Uri(fullPath));
            }

            return new UpdateCheckResult
            {
                Status = UpdateCheckStatus.InvalidManifest,
                Message = $"Update manifest was not found: {location}"
            };
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or IOException or UnauthorizedAccessException or UriFormatException)
        {
            return new UpdateCheckResult
            {
                Status = UpdateCheckStatus.InvalidManifest,
                Message = $"Update check failed: {ex.Message}"
            };
        }
    }
}
