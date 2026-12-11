# Independent library backup

This function copies book master tables, members, books and articles to the destination Data API, followed by private JSON recovery copies. It mirrors referenced media before writing each row. Member photos remain private; book/article media are public. It never propagates source deletions. It is a safety copy, not automatic website failover or an authentication-user backup.

## Required setup

1. Apply the existing three-table backup schema to the destination first, plus `destination-masters.sql` from this directory. If the destination already has a complete compatible app schema, no bootstrap is needed. Check compatibility: `id` must be the primary key, columns must match, and `members.user_id` must not depend on source auth users. Disable business triggers that could assign new IDs, award points or modify restored values in a backup-only destination.
2. Save `BACKUP_SUPABASE_URL` and `BACKUP_SUPABASE_SERVICE_ROLE_KEY` using Lovable's secure secret form. Use a fresh destination administrative secret, not a publishable/anon key. Never commit it to GitHub or browser code.
3. Save a shared `BACKUP_SCHEDULER_TOKEN` through the secure form. Copy that same value to GitHub repository Actions secrets. Set `BACKUP_FUNCTION_URL` there to the full deployed `backup-library` function endpoint (not a frontend domain).
4. Enable GitHub Actions on the connected repository. The workflow in `.github/workflows/library-backup.yml` starts hourly (24 times/day) and invokes bounded batches until a cycle completes or 45 minutes elapse. Initial full backup may span runs. Changes are eventually copied; an hourly cycle can take longer than one hour for large media sets. GitHub cron is best-effort, may be delayed, and scheduled workflows can be disabled after inactivity in public repositories.
5. Run workflow manually, then verify `POST {"action":"status"}` as an administrator. A completed cycle does not prove source media accessibility in the website; inspect representative destination records and images directly. Do not pause the source before the initial full cycle finishes.

## Behavior and recovery

- Each invocation reads at most 100 rows and starts no new row after its 40-second soft budget. Rows with many media can exceed that budget. A hard platform termination retains the previous checkpoint; reprocessing is idempotent.
- The private destination bucket contains `control/state.json`, a create-only worker lock, and JSON snapshots. Progress advances only after media, destination row and snapshot succeed.
- Missing/incompatible tables, unavailable media, or insufficient grants stop the batch with an error. Never mark missing media as successfully backed up. Fix the source/permissions, then retry.
- If a worker is killed, delete `control/worker.lock` from the private destination bucket **only after confirming no worker is running**. Locks are deliberately never stolen based on a timer.
- Incremental cycles recheck source changes since the preceding cycle's start, with a five-minute overlap. Master tables are recopied each cycle. Updates must maintain `updated_at`; storage-only edits without a row update require a full reset. To force a full copy, remove only `control/state.json` when no worker is active.
- Source pause stops reads and new updates. Already copied data/media stay independent in the destination. The existing website still reads the source; failover is a separate task.
- No unsupported SQL HTTP scheduling is installed: this older source project has no managed cron authentication helper. Until GitHub secrets and Actions are enabled, deployment alone is **not** automatic scheduling.