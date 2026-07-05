using DesktopShell.Core;

namespace DesktopShell.Tests;

public sealed class RuleEngineTests
{
    [Fact]
    public void Evaluate_UsesHighestPriorityRule()
    {
        var item = new ItemDescriptor
        {
            CanonicalPath = @"C:\Temp\setup.zip",
            DisplayName = "setup.zip",
            Kind = ItemKind.File
        };
        var rules = new[]
        {
            new RuleDefinition
            {
                Name = "Low",
                Priority = 1,
                Matcher = new RuleMatcher { Extensions = [".zip"] },
                TargetBoxId = "low"
            },
            new RuleDefinition
            {
                Name = "High",
                Priority = 10,
                Matcher = new RuleMatcher { Extensions = ["zip"] },
                TargetBoxId = "high"
            }
        };

        var decision = new RuleEngine().Evaluate(item, rules);

        Assert.Equal(RuleDecisionKind.Match, decision.Kind);
        Assert.Equal("high", decision.TargetBoxId);
    }

    [Fact]
    public void Evaluate_DelaysTemporaryDownload()
    {
        var item = new ItemDescriptor
        {
            CanonicalPath = @"C:\Temp\report.pdf.crdownload",
            DisplayName = "report.pdf.crdownload",
            Kind = ItemKind.File
        };

        var decision = new RuleEngine().Evaluate(item, []);

        Assert.Equal(RuleDecisionKind.DelayedTemporaryFile, decision.Kind);
    }

    [Fact]
    public void DetectConflicts_FindsEqualPriorityOverlaps()
    {
        var rules = new[]
        {
            new RuleDefinition
            {
                Id = "r1",
                Name = "Pdf A",
                Priority = 20,
                Matcher = new RuleMatcher { Extensions = [".pdf"] },
                TargetBoxId = "a"
            },
            new RuleDefinition
            {
                Id = "r2",
                Name = "Pdf B",
                Priority = 20,
                Matcher = new RuleMatcher { Extensions = ["pdf"] },
                TargetBoxId = "b"
            }
        };

        var conflicts = new RuleEngine().DetectConflicts(rules);

        Assert.Single(conflicts);
        Assert.Equal("r1", conflicts[0].FirstRuleId);
        Assert.Equal("r2", conflicts[0].SecondRuleId);
    }
}
