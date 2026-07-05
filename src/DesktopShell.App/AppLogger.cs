using System.Diagnostics;

namespace DesktopShell.App;

public sealed class AppLogger
{
    public void LogInformation(string message, params object?[] args)
    {
        Write("INFO", null, message, args);
    }

    public void LogWarning(string message, params object?[] args)
    {
        Write("WARN", null, message, args);
    }

    public void LogWarning(Exception exception, string message, params object?[] args)
    {
        Write("WARN", exception, message, args);
    }

    private static void Write(string level, Exception? exception, string message, params object?[] args)
    {
        var rendered = args.Length == 0
            ? message
            : string.Concat(message, " | ", string.Join(", ", args.Select(arg => arg?.ToString() ?? "<null>")));
        Debug.WriteLine(exception is null
            ? $"[{level}] {rendered}"
            : $"[{level}] {rendered}{Environment.NewLine}{exception}");
    }
}
