using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class UpdateManifestTests
{
    [Fact]
    public void Evaluate_ReturnsUpdateAvailableWithDownloadMetadata()
    {
        const string manifest = """
            {
              "product": "ClearDesker",
              "version": "0.2.0",
              "signed": true,
              "installerUrl": "ClearDesker-Setup-0.2.0.exe",
              "installerSha256": "abc123",
              "releaseNotesUrl": "notes.html"
            }
            """;

        var result = UpdateManifestEvaluator.Evaluate(
            manifest,
            currentVersion: "0.1.0-beta",
            manifestUri: new Uri("https://example.test/releases/manifest.json"));

        Assert.Equal(UpdateCheckStatus.UpdateAvailable, result.Status);
        Assert.Equal("0.2.0", result.LatestVersion);
        Assert.Equal("https://example.test/releases/ClearDesker-Setup-0.2.0.exe", result.DownloadUrl);
        Assert.Equal("https://example.test/releases/notes.html", result.ReleaseNotesUrl);
        Assert.Equal("abc123", result.InstallerSha256);
        Assert.True(result.IsSigned);
    }

    [Fact]
    public void Evaluate_ReturnsUpToDateForCurrentVersion()
    {
        const string manifest = """
            {
              "product": "ClearDesker",
              "version": "0.1.0-beta"
            }
            """;

        var result = UpdateManifestEvaluator.Evaluate(manifest, currentVersion: "0.1.0-beta");

        Assert.Equal(UpdateCheckStatus.UpToDate, result.Status);
    }

    [Fact]
    public void Evaluate_ReadsNestedInstallerSignatureWhenTopLevelSignedIsMissing()
    {
        const string manifest = """
            {
              "product": "ClearDesker",
              "version": "0.2.0",
              "installerUrl": "ClearDesker-Setup-0.2.0.exe",
              "signing": {
                "installer": {
                  "isValid": true,
                  "status": "Valid"
                }
              }
            }
            """;

        var result = UpdateManifestEvaluator.Evaluate(manifest, currentVersion: "0.1.0-beta");

        Assert.Equal(UpdateCheckStatus.UpdateAvailable, result.Status);
        Assert.True(result.IsSigned);
    }

    [Fact]
    public void Evaluate_RejectsDifferentProduct()
    {
        const string manifest = """
            {
              "product": "OtherDesk",
              "version": "9.9.9"
            }
            """;

        var result = UpdateManifestEvaluator.Evaluate(manifest);

        Assert.Equal(UpdateCheckStatus.ProductMismatch, result.Status);
    }
}
