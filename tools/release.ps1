param(
  [string]$Configuration = "Release",
  [string]$Runtime = "win-x64"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$version = "0.1.0-beta"
$productName = "ClearDesker"
$installerPath = Join-Path $root "artifacts\installer\$productName-Setup-$version.exe"
$manifestPath = Join-Path $root "artifacts\$productName-$version-$Runtime-manifest.json"

function Get-SignTool {
  $signToolPath = if ($env:CLEARDESKER_SIGNTOOL) { $env:CLEARDESKER_SIGNTOOL } else { $env:HERVERDESK_SIGNTOOL }
  if ($signToolPath -and (Test-Path $signToolPath)) {
    return (Get-Item $signToolPath)
  }

  $fromPath = Get-Command signtool.exe -ErrorAction SilentlyContinue
  if ($fromPath) {
    return (Get-Item $fromPath.Source)
  }

  $kitsRoot = "${env:ProgramFiles(x86)}\Windows Kits\10\bin"
  if (Test-Path $kitsRoot) {
    $candidate = Get-ChildItem -Path $kitsRoot -Recurse -Filter signtool.exe -ErrorAction SilentlyContinue |
      Where-Object { $_.FullName -match "\\x64\\signtool\.exe$" } |
      Sort-Object FullName -Descending |
      Select-Object -First 1
    if ($candidate) {
      return $candidate
    }
  }

  return $null
}

function Invoke-OptionalSign {
  param([string]$Path)

  if (-not (Test-Path $Path)) {
    return
  }

  $signtool = Get-SignTool
  if (-not $signtool) {
    Write-Host "signtool.exe not found; skipping signing for $Path"
    return
  }

  $timestampUrl = if ($env:CLEARDESKER_TIMESTAMP_URL) { $env:CLEARDESKER_TIMESTAMP_URL } elseif ($env:HERVERDESK_TIMESTAMP_URL) { $env:HERVERDESK_TIMESTAMP_URL } else { "http://timestamp.digicert.com" }
  $signCertSha1 = if ($env:CLEARDESKER_SIGN_CERT_SHA1) { $env:CLEARDESKER_SIGN_CERT_SHA1 } else { $env:HERVERDESK_SIGN_CERT_SHA1 }
  if ($signCertSha1) {
    & $signtool.FullName sign /fd SHA256 /td SHA256 /tr $timestampUrl /sha1 $signCertSha1 $Path
    if ($LASTEXITCODE -ne 0) {
      throw "signtool.exe failed with exit code $LASTEXITCODE for $Path"
    }
    return
  }

  $signPfx = if ($env:CLEARDESKER_SIGN_PFX) { $env:CLEARDESKER_SIGN_PFX } else { $env:HERVERDESK_SIGN_PFX }
  if ($signPfx -and (Test-Path $signPfx)) {
    $signPfxPassword = if ($env:CLEARDESKER_SIGN_PFX_PASSWORD) { $env:CLEARDESKER_SIGN_PFX_PASSWORD } else { $env:HERVERDESK_SIGN_PFX_PASSWORD }
    if (-not $signPfxPassword) {
      throw "CLEARDESKER_SIGN_PFX_PASSWORD is required when CLEARDESKER_SIGN_PFX is set."
    }

    & $signtool.FullName sign /fd SHA256 /td SHA256 /tr $timestampUrl /f $signPfx /p $signPfxPassword $Path
    if ($LASTEXITCODE -ne 0) {
      throw "signtool.exe failed with exit code $LASTEXITCODE for $Path"
    }
    return
  }

  Write-Host "Signing certificate not configured; skipping signing for $Path"
}

function Get-AuthenticodeSummary {
  param([string]$Path)

  if (-not (Test-Path $Path)) {
    return [pscustomobject]@{
      path = $Path
      exists = $false
      status = "Missing"
      statusMessage = "File does not exist."
      isValid = $false
      signerSubject = $null
      signerIssuer = $null
      signerThumbprint = $null
      signerNotBeforeUtc = $null
      signerNotAfterUtc = $null
    }
  }

  $signature = Get-AuthenticodeSignature -FilePath $Path
  $certificate = $signature.SignerCertificate
  [pscustomobject]@{
    path = (Resolve-Path -Path $Path -Relative).Replace('\', '/')
    exists = $true
    status = $signature.Status.ToString()
    statusMessage = $signature.StatusMessage
    isValid = $signature.Status.ToString() -eq "Valid"
    signerSubject = if ($certificate) { $certificate.Subject } else { $null }
    signerIssuer = if ($certificate) { $certificate.Issuer } else { $null }
    signerThumbprint = if ($certificate) { $certificate.Thumbprint } else { $null }
    signerNotBeforeUtc = if ($certificate) { $certificate.NotBefore.ToUniversalTime().ToString("o") } else { $null }
    signerNotAfterUtc = if ($certificate) { $certificate.NotAfter.ToUniversalTime().ToString("o") } else { $null }
  }
}

function New-ReleaseManifest {
  param(
    [string]$PublishDir,
    [string]$InstallerPath,
    [string]$OutputPath
  )

  $files = @()
  if (Test-Path $PublishDir) {
    $files += Get-ChildItem -Path $PublishDir -File -Recurse | Sort-Object FullName
  }
  if (Test-Path $InstallerPath) {
    $files += Get-Item $InstallerPath
  }

  $entries = foreach ($file in $files) {
    $hash = Get-FileHash -Path $file.FullName -Algorithm SHA256
    [pscustomobject]@{
      path = (Resolve-Path -Path $file.FullName -Relative).Replace('\', '/')
      length = $file.Length
      sha256 = $hash.Hash.ToLowerInvariant()
      lastWriteTimeUtc = $file.LastWriteTimeUtc.ToString("o")
    }
  }

  $installerSha256 = $null
  if (Test-Path $InstallerPath) {
    $installerSha256 = (Get-FileHash -Path $InstallerPath -Algorithm SHA256).Hash.ToLowerInvariant()
  }

  $appExecutablePath = Join-Path $PublishDir "DesktopShell.App.exe"
  $appSignature = Get-AuthenticodeSummary $appExecutablePath
  $installerSignature = Get-AuthenticodeSummary $InstallerPath
  $installerSigned = [bool]($installerSignature.exists -and $installerSignature.isValid)
  $signingRequested = [bool]($env:CLEARDESKER_SIGN_CERT_SHA1 -or $env:CLEARDESKER_SIGN_PFX -or $env:HERVERDESK_SIGN_CERT_SHA1 -or $env:HERVERDESK_SIGN_PFX)

  $manifest = [pscustomobject]@{
    product = $productName
    version = $version
    runtime = $Runtime
    generatedUtc = (Get-Date).ToUniversalTime().ToString("o")
    signed = $installerSigned
    installerUrl = if ($env:CLEARDESKER_UPDATE_INSTALLER_URL) { $env:CLEARDESKER_UPDATE_INSTALLER_URL } elseif ($env:HERVERDESK_UPDATE_INSTALLER_URL) { $env:HERVERDESK_UPDATE_INSTALLER_URL } else { $null }
    installerSha256 = $installerSha256
    releaseNotesUrl = if ($env:CLEARDESKER_RELEASE_NOTES_URL) { $env:CLEARDESKER_RELEASE_NOTES_URL } elseif ($env:HERVERDESK_RELEASE_NOTES_URL) { $env:HERVERDESK_RELEASE_NOTES_URL } else { $null }
    signing = [pscustomobject]@{
      requested = $signingRequested
      appExecutable = $appSignature
      installer = $installerSignature
    }
    files = $entries
  }

  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $OutputPath) | Out-Null
  $manifest | ConvertTo-Json -Depth 4 | Out-File -FilePath $OutputPath -Encoding utf8
  Write-Host "Release manifest: $OutputPath"
}

dotnet restore DesktopShell.sln
dotnet build DesktopShell.sln -c $Configuration --no-restore
dotnet test DesktopShell.sln -c $Configuration --no-build --logger "trx;LogFileName=desktop-shell-tests.trx"

$publishDir = Join-Path $root "artifacts\publish\$Runtime"
$publishRoot = Join-Path $root "artifacts\publish"
if (Test-Path $publishDir) {
  $resolvedPublishRoot = [System.IO.Path]::GetFullPath($publishRoot)
  $resolvedPublishDir = [System.IO.Path]::GetFullPath($publishDir)
  if (-not $resolvedPublishDir.StartsWith($resolvedPublishRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to clean publish directory outside '$resolvedPublishRoot': '$resolvedPublishDir'"
  }

  Remove-Item -LiteralPath $publishDir -Recurse -Force
}
dotnet publish src\DesktopShell.App\DesktopShell.App.csproj -c $Configuration -r $Runtime --self-contained true -o $publishDir
Invoke-OptionalSign (Join-Path $publishDir "DesktopShell.App.exe")

if (Test-Path $installerPath) {
  $resolvedInstallerRoot = [System.IO.Path]::GetFullPath((Join-Path $root "artifacts\installer"))
  $resolvedInstallerPath = [System.IO.Path]::GetFullPath($installerPath)
  if (-not $resolvedInstallerPath.StartsWith($resolvedInstallerRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to remove installer outside '$resolvedInstallerRoot': '$resolvedInstallerPath'"
  }

  Remove-Item -LiteralPath $installerPath -Force
}

$iscc = Get-Command ISCC.exe -ErrorAction SilentlyContinue
if (-not $iscc) {
  $candidatePaths = @(
    "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe",
    "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
    "$env:ProgramFiles\Inno Setup 6\ISCC.exe"
  )
  foreach ($candidate in $candidatePaths) {
    if (Test-Path $candidate) {
      $iscc = Get-Item $candidate
      break
    }
  }
}

if ($iscc) {
  & $iscc.FullName (Join-Path $root "installer\ClearDesker.iss")
  if ($LASTEXITCODE -ne 0) {
    throw "ISCC.exe failed with exit code $LASTEXITCODE."
  }
  Invoke-OptionalSign $installerPath
}
else {
  Write-Host "ISCC.exe not found; publish output is available at $publishDir"
}

New-ReleaseManifest -PublishDir $publishDir -InstallerPath $installerPath -OutputPath $manifestPath
