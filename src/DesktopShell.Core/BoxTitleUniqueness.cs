namespace DesktopShell.Core;

public static class BoxTitleUniqueness
{
    public static IReadOnlyList<BoxDefinition> EnsureUniqueStandardBoxTitles(IEnumerable<BoxDefinition> boxes)
    {
        ArgumentNullException.ThrowIfNull(boxes);

        var normalized = new List<BoxDefinition>();
        foreach (var box in boxes)
        {
            if (box.Kind != BoxKind.Standard)
            {
                normalized.Add(box);
                continue;
            }

            var title = MakeUniqueStandardBoxTitle(box.Title, normalized);
            normalized.Add(box with { Title = title });
        }

        return normalized;
    }

    public static string MakeUniqueStandardBoxTitle(
        string requestedTitle,
        IEnumerable<BoxDefinition> boxes,
        string? currentBoxId = null)
    {
        ArgumentNullException.ThrowIfNull(boxes);

        var baseTitle = NormalizeTitle(requestedTitle);
        var reservedNames = boxes
            .Where(box => box.Kind == BoxKind.Standard && !string.Equals(box.Id, currentBoxId, StringComparison.Ordinal))
            .Select(box => SafeDirectoryName(box.Title))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (!reservedNames.Contains(SafeDirectoryName(baseTitle)))
        {
            return baseTitle;
        }

        for (var suffix = 2; suffix < 1000; suffix++)
        {
            var candidate = $"{baseTitle} {suffix}";
            if (!reservedNames.Contains(SafeDirectoryName(candidate)))
            {
                return candidate;
            }
        }

        return $"{baseTitle} {DateTimeOffset.UtcNow:yyyyMMddHHmmss}";
    }

    public static string SafeDirectoryName(string title)
    {
        var invalid = Path.GetInvalidFileNameChars().ToHashSet();
        var safe = new string(NormalizeTitle(title).Select(ch => invalid.Contains(ch) ? '_' : ch).ToArray()).Trim();
        return string.IsNullOrWhiteSpace(safe) ? "Box" : safe;
    }

    private static string NormalizeTitle(string title)
    {
        return string.IsNullOrWhiteSpace(title) ? "Box" : title.Trim();
    }
}
