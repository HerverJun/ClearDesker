#define MyAppName "HerverDesk"
#define MyAppVersion "0.1.0-beta"
#define MyAppPublisher "HerverDesk"
#define MyAppExeName "DesktopShell.App.exe"

[Setup]
AppId={{3A0D9929-BF1B-4D7D-AFB7-8799D4D27D7B}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={autopf}\HerverDesk
DefaultGroupName=HerverDesk
DisableProgramGroupPage=yes
OutputDir=..\artifacts\installer
OutputBaseFilename=HerverDesk-Setup-{#MyAppVersion}
Compression=lzma
SolidCompression=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Files]
Source: "..\artifacts\publish\win-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\HerverDesk"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\HerverDesk"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Shortcuts"; Flags: unchecked

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Launch HerverDesk"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"
