using System.Text;

namespace DesktopShell.Storage;

public static class BoundedTextLog
{
    public const long DefaultMaxBytes = 1024 * 1024;

    public static void AppendLine(string path, string line, long maxBytes = DefaultMaxBytes)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(path);
        ArgumentNullException.ThrowIfNull(line);
        if (maxBytes < 1024)
        {
            throw new ArgumentOutOfRangeException(nameof(maxBytes), "Log retention must be at least 1 KB.");
        }

        Directory.CreateDirectory(Path.GetDirectoryName(path) ?? ".");
        File.AppendAllText(path, line.EndsWith(Environment.NewLine, StringComparison.Ordinal) ? line : line + Environment.NewLine, Encoding.UTF8);
        TrimToMaxBytes(path, maxBytes);
    }

    private static void TrimToMaxBytes(string path, long maxBytes)
    {
        var info = new FileInfo(path);
        if (!info.Exists || info.Length <= maxBytes)
        {
            return;
        }

        var keepBytes = (int)Math.Min(maxBytes, int.MaxValue);
        var buffer = new byte[keepBytes];
        using (var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
        {
            stream.Seek(-keepBytes, SeekOrigin.End);
            var offset = 0;
            while (offset < buffer.Length)
            {
                var read = stream.Read(buffer, offset, buffer.Length - offset);
                if (read == 0)
                {
                    break;
                }

                offset += read;
            }
        }

        var start = FirstFullLineOffset(buffer);
        var retainedBytes = buffer.Length - start;
        using var output = new FileStream(path, FileMode.Create, FileAccess.Write, FileShare.Read);
        output.Write(buffer, start, retainedBytes);
    }

    private static int FirstFullLineOffset(byte[] buffer)
    {
        for (var index = 0; index < buffer.Length; index++)
        {
            if (buffer[index] == (byte)'\n')
            {
                return Math.Min(index + 1, buffer.Length);
            }
        }

        return 0;
    }
}
