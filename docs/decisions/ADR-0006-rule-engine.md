# ADR-0006: Rule Engine

Status: Accepted

Higher numeric priority wins. Rules can match extension, wildcard name, shortcut state, and directory state. Equal-priority overlapping rules with different target boxes are reported as conflicts. Temporary download extensions are delayed for rename-based reclassification.
