# ADR-0005: File Safety Model

Status: Accepted

File organization uses plan, audit, execute. The UI exposes dry-run only. Real movement requires explicit `SafetyPolicy.AllowExecution = true` and source/target whitelist coverage. No deletion path exists in Beta.
