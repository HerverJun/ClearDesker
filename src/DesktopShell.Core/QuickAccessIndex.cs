namespace DesktopShell.Core;

public enum QuickAccessTargetKind
{
    Item,
    StandardBoxFolder,
    PortalCurrentFolder
}

public sealed record QuickAccessEntry(
    string DisplayName,
    string Path,
    string SourceName,
    ItemKind Kind,
    string Detail,
    DateTimeOffset ModifiedUtc,
    string SearchText = "",
    QuickAccessTargetKind TargetKind = QuickAccessTargetKind.Item,
    string? SourceBoxId = null);

public static class QuickAccessEntryFactory
{
    public static QuickAccessEntry FromItemDescriptor(ItemDescriptor item, string sourceName, string? detailOverride = null)
    {
        ArgumentNullException.ThrowIfNull(item);

        var detail = item.Kind switch
        {
            ItemKind.Directory => "folder",
            ItemKind.Shortcut => "shortcut",
            _ => FormatSize(item.SizeBytes)
        };

        return new QuickAccessEntry(
            item.DisplayName,
            item.CanonicalPath,
            sourceName,
            item.Kind,
            detailOverride ?? detail,
            item.ModifiedUtc);
    }

    public static QuickAccessEntry FromStandardBoxFolder(string boxId, string boxTitle, string path, DateTimeOffset modifiedUtc)
    {
        return new QuickAccessEntry(
            $"{boxTitle} folder",
            path,
            boxTitle,
            ItemKind.Directory,
            "box folder",
            modifiedUtc,
            $"box folder managed backing {boxTitle} {path}",
            QuickAccessTargetKind.StandardBoxFolder,
            boxId);
    }

    public static QuickAccessEntry FromPortalCurrentFolder(string boxId, string boxTitle, string currentPath, string displayPath, DateTimeOffset modifiedUtc)
    {
        return new QuickAccessEntry(
            $"{boxTitle} current folder",
            currentPath,
            boxTitle,
            ItemKind.Directory,
            "portal folder",
            modifiedUtc,
            $"portal current folder {boxTitle} {displayPath} {currentPath}",
            QuickAccessTargetKind.PortalCurrentFolder,
            boxId);
    }

    private static string FormatSize(long bytes)
    {
        if (bytes <= 0)
        {
            return "";
        }

        string[] units = ["B", "KB", "MB", "GB"];
        var value = (double)bytes;
        var unit = 0;
        while (value >= 1024 && unit < units.Length - 1)
        {
            value /= 1024;
            unit++;
        }

        return unit == 0 ? $"{bytes} B" : $"{value:0.#} {units[unit]}";
    }
}

public static class QuickAccessIndex
{
    public static IReadOnlyList<QuickAccessEntry> Search(IEnumerable<QuickAccessEntry> entries, string? query, int limit = 80)
    {
        ArgumentNullException.ThrowIfNull(entries);
        if (limit <= 0)
        {
            return [];
        }

        var candidates = Normalize(entries);
        var terms = SplitTerms(query);
        if (terms.Count == 0)
        {
            return candidates
                .OrderByDescending(entry => entry.ModifiedUtc)
                .ThenBy(entry => entry.DisplayName, StringComparer.OrdinalIgnoreCase)
                .Take(limit)
                .ToList();
        }

        return candidates
            .Select(entry => new ScoredEntry(entry, Score(entry, terms)))
            .Where(scored => scored.Score >= 0)
            .OrderByDescending(scored => scored.Score)
            .ThenByDescending(scored => scored.Entry.ModifiedUtc)
            .ThenBy(scored => scored.Entry.DisplayName, StringComparer.OrdinalIgnoreCase)
            .Take(limit)
            .Select(scored => scored.Entry)
            .ToList();
    }

    public static IReadOnlyList<QuickAccessEntry> Normalize(IEnumerable<QuickAccessEntry> entries)
    {
        ArgumentNullException.ThrowIfNull(entries);

        var byPath = new Dictionary<string, QuickAccessEntry>(StringComparer.OrdinalIgnoreCase);
        foreach (var entry in entries)
        {
            if (string.IsNullOrWhiteSpace(entry.DisplayName))
            {
                continue;
            }

            var key = string.IsNullOrWhiteSpace(entry.Path)
                ? $"{entry.SourceName}\u001f{entry.DisplayName}"
                : entry.Path;
            if (!byPath.TryGetValue(key, out var existing) || entry.ModifiedUtc > existing.ModifiedUtc)
            {
                byPath[key] = entry;
            }
        }

        return byPath.Values.ToList();
    }

    private static int Score(QuickAccessEntry entry, IReadOnlyList<string> terms)
    {
        var score = 0;
        foreach (var term in terms)
        {
            var termScore = ScoreTerm(entry, term);
            if (termScore < 0)
            {
                return -1;
            }

            score += termScore;
        }

        return score;
    }

    private static int ScoreTerm(QuickAccessEntry entry, string term)
    {
        var extension = System.IO.Path.GetExtension(entry.DisplayName);
        if (entry.DisplayName.Equals(term, StringComparison.OrdinalIgnoreCase))
        {
            return 1000;
        }

        if (entry.DisplayName.StartsWith(term, StringComparison.OrdinalIgnoreCase))
        {
            return 700;
        }

        if (entry.DisplayName.Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 500;
        }

        if (!string.IsNullOrWhiteSpace(extension) && extension.Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 300;
        }

        if (entry.SourceName.Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 220;
        }

        if (entry.Detail.Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 160;
        }

        if (entry.Kind.ToString().Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 140;
        }

        if (entry.SearchText.Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 120;
        }

        if (entry.Path.Contains(term, StringComparison.OrdinalIgnoreCase))
        {
            return 80;
        }

        return -1;
    }

    private static IReadOnlyList<string> SplitTerms(string? query)
    {
        return string.IsNullOrWhiteSpace(query)
            ? []
            : query.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    }

    private sealed record ScoredEntry(QuickAccessEntry Entry, int Score);
}
