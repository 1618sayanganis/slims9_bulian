# Architecture rules
- Auth routing waits for the shared server-validated role check; login pages redirect existing sessions through the same state to avoid admin/member routing races.
- Cross-project backups use a server-only, bounded, resumable Edge Function and destination Storage checkpoints; never expose administrative credentials to the browser.
- Backup copies preserve source records and independently mirror referenced media before committing rows; source deletions are not propagated to the safety copy.
- Automatic backup invocations must come from an external scheduler in legacy projects lacking managed HTTP schedule support, so no unsupported HTTP cron SQL is authored.