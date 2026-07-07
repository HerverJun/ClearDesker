#define MyAppName "ClearDesker"
#define MyAppVersion "0.1.0-beta"
#define MyAppPublisher "ClearDesker"
#define MyAppExeName "DesktopShell.App.exe"

[Setup]
AppId={{3A0D9929-BF1B-4D7D-AFB7-8799D4D27D7B}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={autopf}\ClearDesker
DefaultGroupName=ClearDesker
DisableProgramGroupPage=yes
OutputDir=..\artifacts\installer
OutputBaseFilename=ClearDesker-Setup-{#MyAppVersion}
Compression=lzma
SolidCompression=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Files]
Source: "..\artifacts\publish\win-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\ClearDesker"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\ClearDesker"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Shortcuts"; Flags: unchecked

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Launch ClearDesker"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"
