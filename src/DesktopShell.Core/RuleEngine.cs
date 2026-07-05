using System.Text.RegularExpressions;

namespace DesktopShell.Core;

public sealed class RuleEngine
{
    public static readonly ISet<string> TemporaryExtensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        ".crdownload",
        ".tmp",
        ".part",
        ".download"
    };

    public RuleDecision Evaluate(ItemDescriptor item, IEnumerable<RuleDefinition> rules)
    {
        ArgumentNullException.ThrowIfNull(item);
        ArgumentNullException.ThrowIfNull(rules);

        if (IsTemporary(item))
        {
            return new RuleDecision
            {
                Kind = RuleDecisionKind.DelayedTemporaryFile,
                Reason = $"Temporary file '{item.DisplayName}' is delayed until rename or stabilization."
            };
        }

        var ordered = rules
            .Where(rule => rule.Enabled)
            .OrderByDescending(rule => rule.Priority)
            .ThenBy(rule => rule.Name, StringComparer.OrdinalIgnoreCase)
            .ToList();

        foreach (var rule in ordered)
        {
            if (Matches(item, rule.Matcher))
            {
                return new RuleDecision
                {
                    Kind = RuleDecisionKind.Match,
                    RuleId = rule.Id,
                    RuleName = rule.Name,
                    TargetBoxId = rule.TargetBoxId,
                    Reason = BuildExplanation(item, rule)
                };
            }
        }

        return RuleDecision.NoMatch($"No enabled rule matched '{item.DisplayName}'.");
    }

    public IReadOnlyList<RuleConflict> DetectConflicts(IEnumerable<RuleDefinition> rules)
    {
        ArgumentNullException.ThrowIfNull(rules);

        var enabled = rules.Where(rule => rule.Enabled).ToList();
        var conflicts = new List<RuleConflict>();

        for (var i = 0; i < enabled.Count; i++)
        {
            for (var j = i + 1; j < enabled.Count; j++)
            {
                var left = enabled[i];
                var right = enabled[j];
                if (left.Priority != right.Priority ||
                    string.Equals(left.TargetBoxId, right.TargetBoxId, StringComparison.Ordinal))
                {
                    continue;
                }

                if (MatchersOverlap(left.Matcher, right.Matcher))
                {
                    conflicts.Add(new RuleConflict
                    {
                        FirstRuleId = left.Id,
                        SecondRuleId = right.Id,
                        Priority = left.Priority,
                        Reason = $"Rules '{left.Name}' and '{right.Name}' can both match the same item at priority {left.Priority}."
                    });
                }
            }
        }

        return conflicts;
    }

    public static bool IsTemporary(ItemDescriptor item)
    {
        return TemporaryExtensions.Contains(item.Extension) ||
            TemporaryExtensions.Any(ext => item.DisplayName.EndsWith(ext, StringComparison.OrdinalIgnoreCase));
    }

    public static bool Matches(ItemDescriptor item, RuleMatcher matcher)
    {
        ArgumentNullException.ThrowIfNull(item);
        ArgumentNullException.ThrowIfNull(matcher);

        if (matcher.IsShortcut is not null && matcher.IsShortcut.Value != item.IsShortcut)
        {
            return false;
        }

        if (matcher.IsDirectory is not null && matcher.IsDirectory.Value != item.IsDirectory)
        {
            return false;
        }

        if (matcher.Extensions.Count > 0 &&
            !matcher.Extensions.Any(ext => NormalizeExtension(ext).Equals(item.Extension, StringComparison.OrdinalIgnoreCase)))
        {
            return false;
        }

        if (!string.IsNullOrWhiteSpace(matcher.NamePattern) &&
            !WildcardMatches(item.DisplayName, matcher.NamePattern))
        {
            return false;
        }

        return true;
    }

    private static bool MatchersOverlap(RuleMatcher left, RuleMatcher right)
    {
        if (left.IsShortcut is not null && right.IsShortcut is not null && left.IsShortcut != right.IsShortcut)
        {
            return false;
        }

        if (left.IsDirectory is not null && right.IsDirectory is not null && left.IsDirectory != right.IsDirectory)
        {
            return false;
        }

        if (left.Extensions.Count > 0 && right.Extensions.Count > 0)
        {
            var leftExtensions = left.Extensions.Select(NormalizeExtension).ToHashSet(StringComparer.OrdinalIgnoreCase);
            return right.Extensions.Select(NormalizeExtension).Any(leftExtensions.Contains);
        }

        if (!string.IsNullOrWhiteSpace(left.NamePattern) &&
            !string.IsNullOrWhiteSpace(right.NamePattern) &&
            !PatternsMayOverlap(left.NamePattern, right.NamePattern))
        {
            return false;
        }

        return true;
    }

    private static bool PatternsMayOverlap(string left, string right)
    {
        if (left == "*" || right == "*")
        {
            return true;
        }

        return string.Equals(left, right, StringComparison.OrdinalIgnoreCase) ||
            left.Contains('*', StringComparison.Ordinal) ||
            right.Contains('*', StringComparison.Ordinal);
    }

    private static string BuildExplanation(ItemDescriptor item, RuleDefinition rule)
    {
        var parts = new List<string> { $"Rule '{rule.Name}' matched '{item.DisplayName}'." };
        if (rule.Matcher.Extensions.Count > 0)
        {
            parts.Add($"extension={item.Extension}");
        }

        if (!string.IsNullOrWhiteSpace(rule.Matcher.NamePattern))
        {
            parts.Add($"pattern={rule.Matcher.NamePattern}");
        }

        if (rule.Matcher.IsShortcut is not null)
        {
            parts.Add($"shortcut={item.IsShortcut}");
        }

        if (rule.Matcher.IsDirectory is not null)
        {
            parts.Add($"directory={item.IsDirectory}");
        }

        return string.Join(" ", parts);
    }

    private static string NormalizeExtension(string extension)
    {
        if (string.IsNullOrWhiteSpace(extension))
        {
            return "";
        }

        return extension.Length > 0 && extension[0] == '.'
            ? extension.ToLowerInvariant()
            : "." + extension.ToLowerInvariant();
    }

    private static bool WildcardMatches(string value, string pattern)
    {
        var regex = "^" + Regex.Escape(pattern)
            .Replace("\\*", ".*", StringComparison.Ordinal)
            .Replace("\\?", ".", StringComparison.Ordinal) + "$";
        return Regex.IsMatch(value, regex, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    }
}
