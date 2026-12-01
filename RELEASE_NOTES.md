# WhatsApp Scheduler v0.1.8

- Recover from connection failure 405 by checking the live WhatsApp Web version, then the Baileys repository. Normal connections retain the bundled version; a recovered version is reused for the current process.
- Try at most two distinct alternative versions per recovery sequence. Stop if no valid alternative is available. Reconnect allows a fresh check.
- Preserve encrypted credentials, schedules, history and cached chats during 405 recovery. Explicit logout behavior is unchanged.
- Diagnostics show Baileys and protocol versions, version source, lookup outcomes and sanitized disconnect history.
- Baileys remains pinned to 6.7.24; no scheduler or UI changes.

Validation: the Windows release workflow runs typecheck, unit and lifecycle tests, builds and installs the EXE, checks the renderer and requests a live unauthenticated QR. Linked-account recovery and long-term stability still require confirmation on the affected Windows machine.
