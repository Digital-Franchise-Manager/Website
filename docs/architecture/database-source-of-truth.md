# JARVIS database source of truth

## Current state (2026-12-19)

The production Supabase project is active on PostgreSQL 17.12. The hosted migration ledger reports nine applied migrations. The inspected GitHub branch `feature/dfm-website-foundation` had no `supabase/` directory before this reconciliation record was added.

The ledger is recorded in [hosted-manifest.json](../../supabase/migrations/hosted-manifest.json). The original SQL for those nine migrations was not available through the connected read-only inspection interface and was not present in the inspected repository tree.

## Important distinction

The manifest records facts from the hosted ledger. It does not recreate or replace migration SQL. The current live schema, functions, policies, grants, constraints, triggers, storage settings, and data may reflect both migrations and subsequent changes. A schema snapshot cannot reliably reconstruct the historical migration sequence.

## Source-of-truth policy

- GitHub is the intended version-controlled home for reviewed schema changes and migration source.
- The hosted migration ledger is evidence of what the connected project reports as applied.
- Do not infer that a file has been applied merely because it exists in GitHub.
- Do not infer that a hosted migration's original SQL can be regenerated from its name.
- Never edit or delete historical migration records to make the repository appear consistent.
- Never replay a synthetic baseline against the existing production database.
- Preserve all migration versions and names exactly.
- Production schema changes require a separately reviewed and approved migration plan.

## Next reconciliation requirement

Obtain the original SQL from a trusted source (original working copy, backup, or migration archive). Verify its version/name, content, and object effects against the hosted catalog. If original SQL cannot be recovered, plan a separately reviewed baseline for future environments, explicitly labelled as a reconstructed snapshot with a documented point-in-time capture—not as the historical migrations.

## Read-only audit

The catalog queries in [read_only_security_audit.sql](../../supabase/audit/read_only_security_audit.sql) are SELECT-only. They are diagnostic queries, not a migration or a substitute for tests under real user roles.
