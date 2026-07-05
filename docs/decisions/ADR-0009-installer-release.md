# ADR-0009: Installer And Release

Status: Accepted

Beta release uses unpackaged Win32 publish output and optional Inno Setup packaging. Install files and user data are separate. Automatic silent update is not included. Signing is reserved for local `signtool` or CI artifact signing.
