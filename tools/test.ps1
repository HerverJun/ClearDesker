param(
  [string]$Configuration = "Release"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

dotnet test DesktopShell.sln -c $Configuration --logger "trx;LogFileName=desktop-shell-tests.trx"
