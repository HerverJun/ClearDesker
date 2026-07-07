param(
  [string]$InstallerPath = "",
  [string]$InstallDir = "",
  [int]$SmokeSeconds = 8
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if ([string]::IsNullOrWhiteSpace($InstallerPath)) {
  $InstallerPath = Join-Path $root "artifacts\installer\ClearDesker-Setup-0.1.0-beta.exe"
}

if ([string]::IsNullOrWhiteSpace($InstallDir)) {
  $InstallDir = Join-Path $root "artifacts\install-test\ClearDesker Beta"
}

if (-not (Test-Path $InstallerPath)) {
  throw "Installer not found at '$InstallerPath'. Run tools\release.ps1 first."
}

$InstallDir = [System.IO.Path]::GetFullPath($InstallDir)
$logDir = Join-Path $root "artifacts\diagnostics"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$installLog = Join-Path $logDir "installer-install.log"
$uninstallLog = Join-Path $logDir "installer-uninstall.log"
$reportPath = Join-Path $logDir ("installer-verify-{0}.json" -f (Get-Date -Format "yyyyMMdd-HHmmss"))

if (Test-Path $InstallDir) {
  throw "Install directory already exists: '$InstallDir'. Remove it or pass a different -InstallDir."
}

$installArgs = @(
  "/VERYSILENT",
  "/SUPPRESSMSGBOXES",
  "/NORESTART",
  "/DIR=""$InstallDir""",
  "/LOG=""$installLog"""
)
$install = Start-Process -FilePath $InstallerPath -ArgumentList $installArgs -Wait -PassThru
if ($install.ExitCode -ne 0) {
  throw "Installer failed with exit code $($install.ExitCode). See '$installLog'."
}

$exe = Join-Path $InstallDir "DesktopShell.App.exe"
if (-not (Test-Path $exe)) {
  throw "Installed executable not found at '$exe'."
}

$crashLog = Join-Path $env:LOCALAPPDATA "ClearDesker\logs\crash.log"
$beforeCrashLength = if (Test-Path $crashLog) { (Get-Item $crashLog).Length } else { 0 }
$process = Start-Process -FilePath $exe -PassThru -WindowStyle Hidden
Start-Sleep -Seconds $SmokeSeconds
$aliveAfterSmoke = -not $process.HasExited
if ($aliveAfterSmoke) {
  Stop-Process -Id $process.Id -Force
  $process.WaitForExit()
}
$afterCrashLength = if (Test-Path $crashLog) { (Get-Item $crashLog).Length } else { 0 }
$crashLogGrew = $afterCrashLength -gt $beforeCrashLength

$uninstaller = Get-ChildItem -Path $InstallDir -Filter "unins*.exe" -File | Select-Object -First 1
if (-not $uninstaller) {
  throw "Uninstaller not found in '$InstallDir'."
}

$uninstallArgs = @(
  "/VERYSILENT",
  "/SUPPRESSMSGBOXES",
  "/NORESTART",
  "/LOG=""$uninstallLog"""
)
$uninstall = Start-Process -FilePath $uninstaller.FullName -ArgumentList $uninstallArgs -Wait -PassThru
if ($uninstall.ExitCode -ne 0) {
  throw "Uninstaller failed with exit code $($uninstall.ExitCode). See '$uninstallLog'."
}

$installDirExistsAfter = Test-Path $InstallDir
$startupValue = $null
$runKey = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
if (Test-Path $runKey) {
  $startupValue = (Get-ItemProperty -Path $runKey -Name "ClearDesker" -ErrorAction SilentlyContinue).ClearDesker
}

$passed = $aliveAfterSmoke -and -not $crashLogGrew -and -not $installDirExistsAfter -and [string]::IsNullOrWhiteSpace($startupValue)
$report = [pscustomobject]@{
  installerPath = (Resolve-Path $InstallerPath).Path
  installDir = $InstallDir
  installExitCode = $install.ExitCode
  smokeSeconds = $SmokeSeconds
  aliveAfterSmoke = $aliveAfterSmoke
  crashLogPath = $crashLog
  crashLogLengthBefore = $beforeCrashLength
  crashLogLengthAfter = $afterCrashLength
  crashLogGrew = $crashLogGrew
  uninstallExitCode = $uninstall.ExitCode
  installDirExistsAfter = $installDirExistsAfter
  startupRunValueAfter = $startupValue
  passed = $passed
}

$report | ConvertTo-Json -Depth 3 | Out-File -FilePath $reportPath -Encoding utf8
$report | Format-List
Write-Host "Report: $reportPath"

if (-not $passed) {
  throw "Installer verification failed. See '$reportPath'."
}
