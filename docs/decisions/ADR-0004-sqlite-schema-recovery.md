# ADR-0004: SQLite Schema And Recovery

Status: Accepted

SQLite stores structured application state and audit logs. JSON stores user-readable settings. Schema migrations use `PRAGMA user_version`. Corrupt SQLite is moved to `data/backups/state.db.*.bad`; corrupt settings are moved to `backups/settings.json.*.bad`.

SQLite pooling is disabled so bad databases can be moved and tests can delete temporary stores reliably.
