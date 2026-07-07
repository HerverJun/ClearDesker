# Safety Model

ClearDesker follows a plan-audit-execute file model.

1. `DesktopInventory` enumerates configured roots.
2. `RuleEngine` explains why an item matches, does not match, or must be delayed.
3. `FileOperationPlanner` generates a `FileOperationPlan`.
4. `SafetyPolicy` checks source and target whitelist coverage.
5. `FileOperationExecutor` writes an `AuditEvent` for every planned action.
6. Preview uses dry-run only. Real moves require `AllowExecution = true`, a user confirmation step, and executor-level whitelist checks.
7. Direct drag/drop into a standard box is treated as an explicit user move and still goes through the audited executor path.
8. Standard box disband/restore uses the same executor path and only moves immediate managed-folder children back to the desktop root after confirmation.

Temporary extensions `.crdownload`, `.tmp`, `.part`, and `.download` are delayed so browser downloads can be reclassified after rename.

Deletion of user files is not implemented. Target conflicts never overwrite existing paths; execution either renames with `name (n).ext` or fails, depending on policy. Generated box target directories are skipped so they do not recursively organize themselves. Standard boxes render their managed folders as real contents, so applied files remain visible after organization. Removing a standard box can restore managed items to the desktop first; if any restore move fails, the box is not removed. Errors such as permission denied, path unavailable, or file in use become failed audit records instead of unhandled exceptions.
