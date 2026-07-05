# ADR-0007: Monitor Profile And Layout Recovery

Status: Accepted

Monitor signatures include device name, bounds, DPI, and primary flag. Snapshots store the monitor-set signature plus serialized boxes. If a box is no longer visible, layout recovery clamps it into the primary work area.
