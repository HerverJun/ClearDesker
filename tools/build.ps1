param(
  [string]$Configuration = "Release"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

dotnet restore DesktopShell.sln
dotnet build DesktopShell.sln -c $Configuration --no-restore
