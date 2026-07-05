param(
  [string]$Runtime = "win-x64",
  [int]$DurationSeconds = 60,
  [int]$SampleIntervalSeconds = 2,
  [double]$MaxAverageCpuPercent = 15,
  [double]$MaxPeakWorkingSetMb = 2048,
  [double]$MaxPeakPrivateMemoryMb = 900,
  [switch]$HiddenLowPresence,
  [switch]$NoFailOnResourceThreshold
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$publishDir = Join-Path $root "artifacts\publish\$Runtime"
$exe = Join-Path $publishDir "DesktopShell.App.exe"
if (-not (Test-Path $exe)) {
  throw "Published executable not found at '$exe'. Run tools\release.ps1 first."
}

$reportDir = Join-Path $root "artifacts\diagnostics"
New-Item -ItemType Directory -Force -Path $reportDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $reportDir "soak-$timestamp.json"
$scenario = if ($HiddenLowPresence) { "hidden-low-presence" } else { "default" }
$appDataRoot = $null
$settingsOverridePath = $null
if ($HiddenLowPresence) {
  $appDataRoot = Join-Path $reportDir "soak-appdata-$timestamp"
  $configDir = Join-Path $appDataRoot "config"
  New-Item -ItemType Directory -Force -Path $configDir | Out-Null
  $settingsOverridePath = Join-Path $configDir "settings.json"
  [pscustomobject]@{
    startMinimizedToTray = $true
    lowPresenceMode = $true
  } | ConvertTo-Json -Depth 4 | Out-File -FilePath $settingsOverridePath -Encoding utf8
}

$crashLog = if ($appDataRoot) {
  Join-Path $appDataRoot "logs\crash.log"
} else {
  Join-Path $env:LOCALAPPDATA "HerverDesk\logs\crash.log"
}
$beforeCrashLength = if (Test-Path $crashLog) { (Get-Item $crashLog).Length } else { 0 }
$samples = [System.Collections.Generic.List[object]]::new()
$startedUtc = (Get-Date).ToUniversalTime()
$previousAppDataRoot = [Environment]::GetEnvironmentVariable("HERVERDESK_APPDATA_ROOT", "Process")
if ($appDataRoot) {
  [Environment]::SetEnvironmentVariable("HERVERDESK_APPDATA_ROOT", $appDataRoot, "Process")
}

$process = $null
$lastSampleUtc = Get-Date
$lastCpu = [TimeSpan]::Zero
$exitCode = $null
$aliveUntilEnd = $false

try {
  $process = Start-Process -FilePath $exe -PassThru -WindowStyle Hidden
  $lastCpu = (Get-Process -Id $process.Id).TotalProcessorTime
  $deadline = (Get-Date).AddSeconds($DurationSeconds)
  while ((Get-Date) -lt $deadline) {
    Start-Sleep -Seconds $SampleIntervalSeconds
    if ($process.HasExited) {
      $exitCode = $process.ExitCode
      break
    }

    $current = Get-Process -Id $process.Id
    $now = Get-Date
    $elapsedMs = ($now - $lastSampleUtc).TotalMilliseconds
    $cpuDeltaMs = ($current.TotalProcessorTime - $lastCpu).TotalMilliseconds
    $cpuPercent = if ($elapsedMs -le 0) { 0 } else { $cpuDeltaMs / ($elapsedMs * [Environment]::ProcessorCount) * 100 }
    $workingSetMb = $current.WorkingSet64 / 1MB
    $privateMemoryMb = $current.PrivateMemorySize64 / 1MB
    $samples.Add([pscustomobject]@{
      timestampUtc = $now.ToUniversalTime().ToString("o")
      cpuPercent = [Math]::Round([Math]::Max(0, $cpuPercent), 3)
      workingSetMb = [Math]::Round($workingSetMb, 3)
      privateMemoryMb = [Math]::Round($privateMemoryMb, 3)
    })

    $lastSampleUtc = $now
    $lastCpu = $current.TotalProcessorTime
  }
}
finally {
  if ($null -ne $process) {
    $aliveUntilEnd = -not $process.HasExited
    if ($aliveUntilEnd) {
      Stop-Process -Id $process.Id -Force
      $process.WaitForExit()
    }
    elseif ($null -eq $exitCode) {
      $exitCode = $process.ExitCode
    }
  }

  [Environment]::SetEnvironmentVariable("HERVERDESK_APPDATA_ROOT", $previousAppDataRoot, "Process")
}

$endedUtc = (Get-Date).ToUniversalTime()
$afterCrashLength = if (Test-Path $crashLog) { (Get-Item $crashLog).Length } else { 0 }
$avgCpu = if ($samples.Count -eq 0) { 0 } else { ($samples | Measure-Object -Property cpuPercent -Average).Average }
$peakWorkingSet = if ($samples.Count -eq 0) { 0 } else { ($samples | Measure-Object -Property workingSetMb -Maximum).Maximum }
$avgWorkingSet = if ($samples.Count -eq 0) { 0 } else { ($samples | Measure-Object -Property workingSetMb -Average).Average }
$peakPrivateMemory = if ($samples.Count -eq 0) { 0 } else { ($samples | Measure-Object -Property privateMemoryMb -Maximum).Maximum }
$avgPrivateMemory = if ($samples.Count -eq 0) { 0 } else { ($samples | Measure-Object -Property privateMemoryMb -Average).Average }
$crashLogGrew = $afterCrashLength -gt $beforeCrashLength
$resourceThresholdExceeded = ($avgCpu -gt $MaxAverageCpuPercent) -or ($peakWorkingSet -gt $MaxPeakWorkingSetMb) -or ($peakPrivateMemory -gt $MaxPeakPrivateMemoryMb)
$passed = $aliveUntilEnd -and -not $crashLogGrew -and ($NoFailOnResourceThreshold -or -not $resourceThresholdExceeded)

$report = [pscustomobject]@{
  startedUtc = $startedUtc.ToString("o")
  endedUtc = $endedUtc.ToString("o")
  executable = $exe
  processId = if ($null -ne $process) { $process.Id } else { $null }
  scenario = $scenario
  appDataRoot = $appDataRoot
  settingsOverridePath = $settingsOverridePath
  targetDurationSeconds = $DurationSeconds
  sampleIntervalSeconds = $SampleIntervalSeconds
  sampleCount = $samples.Count
  aliveUntilEnd = $aliveUntilEnd
  exitCode = $exitCode
  crashLogPath = $crashLog
  crashLogLengthBefore = $beforeCrashLength
  crashLogLengthAfter = $afterCrashLength
  crashLogGrew = $crashLogGrew
  averageCpuPercent = [Math]::Round($avgCpu, 3)
  maxAverageCpuPercent = $MaxAverageCpuPercent
  averageWorkingSetMb = [Math]::Round($avgWorkingSet, 3)
  peakWorkingSetMb = [Math]::Round($peakWorkingSet, 3)
  maxPeakWorkingSetMb = $MaxPeakWorkingSetMb
  averagePrivateMemoryMb = [Math]::Round($avgPrivateMemory, 3)
  peakPrivateMemoryMb = [Math]::Round($peakPrivateMemory, 3)
  maxPeakPrivateMemoryMb = $MaxPeakPrivateMemoryMb
  resourceThresholdExceeded = $resourceThresholdExceeded
  passed = $passed
  samples = $samples
}

$report | ConvertTo-Json -Depth 5 | Out-File -FilePath $reportPath -Encoding utf8
$report | Format-List startedUtc, endedUtc, scenario, targetDurationSeconds, sampleCount, aliveUntilEnd, crashLogGrew, averageCpuPercent, peakWorkingSetMb, peakPrivateMemoryMb, resourceThresholdExceeded, passed
Write-Host "Report: $reportPath"

if (-not $passed) {
  throw "Soak validation failed. See '$reportPath'."
}
