# ADR-0001: Product Boundary

Status: Accepted

ClearDesker uses a clean-room WPF self-rendered box layer. It does not take ownership of Explorer native icon positions, inject Explorer, implement Shell extensions, or reuse commercial product code, resources, protocols, database formats, or copy.

This keeps the first Beta low-intrusion and recoverable.
