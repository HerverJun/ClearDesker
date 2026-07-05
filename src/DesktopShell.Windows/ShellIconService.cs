using System.IO;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using DesktopShell.Core;

namespace DesktopShell.Windows;

public enum ShellIconSize
{
    Small = 16,
    Large = 32
}

public sealed class ShellIconService
{
    private readonly Dictionary<string, LinkedListNode<IconCacheEntry>> _icons = new(StringComparer.OrdinalIgnoreCase);
    private readonly Dictionary<string, LinkedListNode<string>> _misses = new(StringComparer.OrdinalIgnoreCase);
    private readonly LinkedList<IconCacheEntry> _iconLru = [];
    private readonly LinkedList<string> _missLru = [];
    private readonly object _gate = new();

    public ShellIconService(int maxCachedIcons = 384, int maxCachedMisses = 128)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(maxCachedIcons, 1);
        ArgumentOutOfRangeException.ThrowIfLessThan(maxCachedMisses, 1);
        MaxCachedIcons = maxCachedIcons;
        MaxCachedMisses = maxCachedMisses;
    }

    public int MaxCachedIcons { get; }

    public int MaxCachedMisses { get; }

    public int CachedIconCount
    {
        get
        {
            lock (_gate)
            {
                return _icons.Count;
            }
        }
    }

    public int CachedMissCount
    {
        get
        {
            lock (_gate)
            {
                return _misses.Count;
            }
        }
    }

    public ImageSource? GetIcon(string path, ItemKind kind, ShellIconSize size = ShellIconSize.Small)
    {
        if (kind == ItemKind.Note || string.IsNullOrWhiteSpace(path) || path.StartsWith("note:", StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var key = BuildCacheKey(path, kind, size);
        lock (_gate)
        {
            if (TryGetCachedIcon(key, out var cached))
            {
                return cached;
            }

            if (TryGetMiss(key))
            {
                return null;
            }
        }

        var loaded = LoadIcon(path, kind, size);
        lock (_gate)
        {
            if (TryGetCachedIcon(key, out var cached))
            {
                return cached;
            }

            if (loaded is null)
            {
                RememberMiss(key);
                return null;
            }

            RememberIcon(key, loaded);
            return loaded;
        }
    }

    public static string BuildCacheKey(string path, ItemKind kind, ShellIconSize size)
    {
        var sizeKey = ((int)size).ToString(System.Globalization.CultureInfo.InvariantCulture);
        if (kind == ItemKind.Note || path.StartsWith("note:", StringComparison.OrdinalIgnoreCase))
        {
            return $"note:{sizeKey}";
        }

        if (kind == ItemKind.Directory)
        {
            return $"dir:{sizeKey}";
        }

        var extension = Path.GetExtension(path).ToLowerInvariant();
        if (UsesPathSpecificIcon(extension))
        {
            return $"path:{sizeKey}:{NormalizePathForKey(path)}";
        }

        return string.IsNullOrWhiteSpace(extension)
            ? $"file:{sizeKey}"
            : $"ext:{sizeKey}:{extension}";
    }

    public static bool UsesPathSpecificIcon(string extension)
    {
        return extension.Equals(".exe", StringComparison.OrdinalIgnoreCase) ||
            extension.Equals(".lnk", StringComparison.OrdinalIgnoreCase) ||
            extension.Equals(".url", StringComparison.OrdinalIgnoreCase) ||
            extension.Equals(".ico", StringComparison.OrdinalIgnoreCase);
    }

    private static ImageSource? LoadIcon(string path, ItemKind kind, ShellIconSize size)
    {
        var flags = NativeMethods.ShgfiIcon | (size == ShellIconSize.Small ? NativeMethods.ShgfiSmallIcon : NativeMethods.ShgfiLargeIcon);
        var attributes = 0u;
        var shellPath = path;

        if (!File.Exists(path) && !Directory.Exists(path))
        {
            flags |= NativeMethods.ShgfiUseFileAttributes;
            attributes = kind == ItemKind.Directory ? NativeMethods.FileAttributeDirectory : NativeMethods.FileAttributeNormal;
            shellPath = kind == ItemKind.Directory ? "folder" : Path.GetExtension(path);
            if (string.IsNullOrWhiteSpace(shellPath))
            {
                shellPath = "file";
            }
        }

        var result = NativeMethods.SHGetFileInfo(
            shellPath,
            attributes,
            out var info,
            (uint)Marshal.SizeOf<NativeMethods.SHFILEINFO>(),
            flags);
        if (result == IntPtr.Zero || info.hIcon == IntPtr.Zero)
        {
            return null;
        }

        try
        {
            var pixels = (int)size;
            var source = Imaging.CreateBitmapSourceFromHIcon(
                info.hIcon,
                Int32Rect.Empty,
                BitmapSizeOptions.FromWidthAndHeight(pixels, pixels));
            source.Freeze();
            return source;
        }
        finally
        {
            NativeMethods.DestroyIcon(info.hIcon);
        }
    }

    private static string NormalizePathForKey(string path)
    {
        try
        {
            return Path.GetFullPath(path).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        }
        catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException)
        {
            return path.Trim();
        }
    }

    private bool TryGetCachedIcon(string key, out ImageSource? icon)
    {
        if (_icons.TryGetValue(key, out var node))
        {
            _iconLru.Remove(node);
            _iconLru.AddFirst(node);
            icon = node.Value.Icon;
            return true;
        }

        icon = null;
        return false;
    }

    private bool TryGetMiss(string key)
    {
        if (!_misses.TryGetValue(key, out var node))
        {
            return false;
        }

        _missLru.Remove(node);
        _missLru.AddFirst(node);
        return true;
    }

    private void RememberIcon(string key, ImageSource icon)
    {
        RemoveMiss(key);

        if (_icons.TryGetValue(key, out var existing))
        {
            _iconLru.Remove(existing);
        }

        var node = new LinkedListNode<IconCacheEntry>(new IconCacheEntry(key, icon));
        _iconLru.AddFirst(node);
        _icons[key] = node;

        while (_icons.Count > MaxCachedIcons && _iconLru.Last is not null)
        {
            var last = _iconLru.Last;
            _iconLru.RemoveLast();
            _icons.Remove(last.Value.Key);
        }
    }

    private void RememberMiss(string key)
    {
        if (_misses.TryGetValue(key, out var existing))
        {
            _missLru.Remove(existing);
        }

        var node = new LinkedListNode<string>(key);
        _missLru.AddFirst(node);
        _misses[key] = node;

        while (_misses.Count > MaxCachedMisses && _missLru.Last is not null)
        {
            var last = _missLru.Last;
            _missLru.RemoveLast();
            _misses.Remove(last.Value);
        }
    }

    private void RemoveMiss(string key)
    {
        if (!_misses.TryGetValue(key, out var miss))
        {
            return;
        }

        _missLru.Remove(miss);
        _misses.Remove(key);
    }

    private sealed record IconCacheEntry(string Key, ImageSource Icon);
}

internal static partial class NativeMethods
{
    internal const uint FileAttributeDirectory = 0x10;
    internal const uint FileAttributeNormal = 0x80;
    internal const uint ShgfiIcon = 0x000000100;
    internal const uint ShgfiLargeIcon = 0x000000000;
    internal const uint ShgfiSmallIcon = 0x000000001;
    internal const uint ShgfiUseFileAttributes = 0x000000010;

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    internal struct SHFILEINFO
    {
        public IntPtr hIcon;
        public int iIcon;
        public uint dwAttributes;

        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
        public string szDisplayName;

        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 80)]
        public string szTypeName;
    }

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    internal static extern IntPtr SHGetFileInfo(
        string pszPath,
        uint dwFileAttributes,
        out SHFILEINFO psfi,
        uint cbFileInfo,
        uint uFlags);

    [DllImport("user32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static extern bool DestroyIcon(IntPtr hIcon);
}
