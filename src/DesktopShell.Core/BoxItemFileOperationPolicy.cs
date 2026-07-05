namespace DesktopShell.Core;

public static class BoxItemFileOperationPolicy
{
    public static bool CanRename(BoxKind sourceBoxKind, ItemKind itemKind)
    {
        return sourceBoxKind == BoxKind.Standard && itemKind != ItemKind.Note;
    }
}
