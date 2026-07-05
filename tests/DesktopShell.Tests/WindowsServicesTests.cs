using DesktopShell.Core;
using DesktopShell.Windows;

namespace DesktopShell.Tests;

public sealed class WindowsServicesTests
{
    [Fact]
    public void HotkeyParser_ParsesPeekSpaceHotkey()
    {
        var hotkey = HotkeyParser.Parse("peek", "Ctrl+Alt+Space");

        Assert.Equal("peek", hotkey.Name);
        Assert.Equal(HotkeyModifiers.Control | HotkeyModifiers.Alt, hotkey.Modifiers);
        Assert.Equal(0x20, hotkey.VirtualKey);
    }

    [Fact]
    public void HotkeyParser_ParsesQuickAccessHotkey()
    {
        var hotkey = HotkeyParser.Parse("quickAccess", "Ctrl+Alt+F");

        Assert.Equal("quickAccess", hotkey.Name);
        Assert.Equal(HotkeyModifiers.Control | HotkeyModifiers.Alt, hotkey.Modifiers);
        Assert.Equal('F', hotkey.VirtualKey);
    }

    [Fact]
    public void DesktopLifecycleService_FiltersRelevantWindowsEvents()
    {
        Assert.True(DesktopLifecycleService.IsRelevantPowerMode(Microsoft.Win32.PowerModes.Resume));
        Assert.False(DesktopLifecycleService.IsRelevantPowerMode(Microsoft.Win32.PowerModes.Suspend));
        Assert.True(DesktopLifecycleService.IsRelevantSessionSwitch(Microsoft.Win32.SessionSwitchReason.SessionUnlock));
        Assert.True(DesktopLifecycleService.IsRelevantSessionSwitch(Microsoft.Win32.SessionSwitchReason.RemoteConnect));
        Assert.False(DesktopLifecycleService.IsRelevantSessionSwitch(Microsoft.Win32.SessionSwitchReason.SessionLock));
    }

    [Fact]
    public void ShellIconService_CachesDocumentIconsByExtension()
    {
        var first = ShellIconService.BuildCacheKey(@"C:\Docs\one.docx", ItemKind.File, ShellIconSize.Large);
        var second = ShellIconService.BuildCacheKey(@"D:\Other\two.DOCX", ItemKind.File, ShellIconSize.Large);

        Assert.Equal(first, second);
        Assert.Contains(".docx", first, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void ShellIconService_KeepsExecutableAndShortcutIconsPathSpecific()
    {
        var firstExe = ShellIconService.BuildCacheKey(@"C:\Apps\Alpha\app.exe", ItemKind.File, ShellIconSize.Large);
        var secondExe = ShellIconService.BuildCacheKey(@"C:\Apps\Beta\app.exe", ItemKind.File, ShellIconSize.Large);
        var firstShortcut = ShellIconService.BuildCacheKey(@"C:\Users\A\Desktop\Alpha.lnk", ItemKind.Shortcut, ShellIconSize.Large);
        var secondShortcut = ShellIconService.BuildCacheKey(@"C:\Users\A\Desktop\Beta.lnk", ItemKind.Shortcut, ShellIconSize.Large);

        Assert.NotEqual(firstExe, secondExe);
        Assert.NotEqual(firstShortcut, secondShortcut);
        Assert.True(ShellIconService.UsesPathSpecificIcon(".exe"));
        Assert.True(ShellIconService.UsesPathSpecificIcon(".lnk"));
    }

    [Fact]
    public void ShellIconService_UsesSharedDirectoryIconCache()
    {
        var first = ShellIconService.BuildCacheKey(@"C:\Users\A\Desktop\FolderA", ItemKind.Directory, ShellIconSize.Small);
        var second = ShellIconService.BuildCacheKey(@"D:\Projects\FolderB", ItemKind.Directory, ShellIconSize.Small);

        Assert.Equal("dir:16", first);
        Assert.Equal(first, second);
    }

    [Fact]
    public void ShellIconService_IgnoresNotePseudoPaths()
    {
        var key = ShellIconService.BuildCacheKey("note:123", ItemKind.Note, ShellIconSize.Small);

        Assert.Equal("note:16", key);
        Assert.Null(new ShellIconService().GetIcon("note:123", ItemKind.Note));
    }

    [Fact]
    public void ShellIconService_LoadsFrozenShellIconForDocumentFile()
    {
        var path = Path.Combine(Path.GetTempPath(), $"{Guid.NewGuid():N}.docx");
        File.WriteAllText(path, "temporary document icon probe");

        try
        {
            var icon = new ShellIconService().GetIcon(path, ItemKind.File, ShellIconSize.Large);

            Assert.NotNull(icon);
            Assert.True(icon.IsFrozen);
        }
        finally
        {
            File.Delete(path);
        }
    }

    [Fact]
    public void ShellIconService_BoundsPathSpecificIconCache()
    {
        var icons = new ShellIconService(maxCachedIcons: 2, maxCachedMisses: 2);

        for (var i = 0; i < 5; i++)
        {
            var path = $@"C:\Apps\Tool{i}\Tool.exe";
            var icon = icons.GetIcon(path, ItemKind.File, ShellIconSize.Small);

            Assert.NotNull(icon);
            Assert.True(icons.CachedIconCount <= icons.MaxCachedIcons);
        }

        Assert.Equal(2, icons.MaxCachedIcons);
        Assert.Equal(2, icons.CachedIconCount);
    }

    [Fact]
    public void TrayController_MapsDoubleClickCallbackToShowRequest()
    {
        var tray = new TrayController();
        var requested = false;
        tray.ShowRequested += (_, _) => requested = true;

        var handled = tray.HandleWindowMessage(TrayController.CallbackMessage, new IntPtr(0x0203));

        Assert.True(handled);
        Assert.True(requested);
        Assert.False(tray.HandleWindowMessage(0x1234, IntPtr.Zero));
    }
}
