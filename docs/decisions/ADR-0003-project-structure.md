# ADR-0003: Project Structure

Status: Accepted

The solution is split into App, UI, Core, Storage, Windows, FileSystem, and Tests projects. Core has no WPF or Win32 dependencies. File operations go through FileSystem, state writes go through Storage, and platform calls stay in Windows.
