# Verified database schema baseline — read-only inventory

**Captured:** 2026-12-25  
**Environment:** DFM/JARVIS hosted production project (read-only catalog inspection)  
**Purpose:** Establish a current structural reference for migration reconciliation and isolated security-test planning.  
**Production changes:** None.

## 1. Hosted migration ledger recheck

A fresh read-only Supabase migration-ledger query returned the same 20 version/name entries recorded in `supabase/migrations/hosted-manifest.json` (captured 2026-12-24).

- Hosted ledger entries: 20.
- Original SQL sources not recovered: 9.
- Version-mismatched repository candidates: 8.
- Filename-version-matched candidates with content still unverified: 3.
- Candidate SQL files proven equivalent to the originally applied SQL: 0.

The current ledger recheck does not establish source equivalence, deployment health, or the application state of repository-only migrations. The manifest remains a historical source-reconciliation record, not a schema dump.

## 2. Live public-schema catalog inventory

A read-only catalog query returned:

| Catalog measure | Observed |
|---|---:|
| Public base tables | 36 |
| Public columns | 285 |
| Public table constraints | 413 |
| Public RLS policies | 25 |
| Public routines | 31 |
| Tables with RLS enabled | 36 |
| Tables with FORCE ROW LEVEL SECURITY | 0 |

Catalog fingerprints (MD5 over deterministic, sorted catalog descriptors) were recorded to detect future structural drift:

- Public column catalog: `1ecd88d9045c8382f15c3d399616034a`
- Public policy catalog: `35e5a22cc32d53cad4a37e84a25ac3b5`

These fingerprints are comparison aids, not cryptographic proof of migration provenance. They do not cover function bodies, triggers, indexes, grants, extension versions, data, or all schema objects.

The live `public.dfm_account_profiles` table still does not expose a `date_of_birth` column in the inspected catalog. The repository DOB migration remains an unverified, unapplied candidate until the hosted ledger and deployment sequence are reconciled.

## 3. Security and runtime interpretation

- All 36 inspected public base tables have RLS enabled.
- The catalog inventory reports 25 public policies; the current Supabase advisor separately reports 20 RLS-enabled tables without policies. No-policy tables must not be described as publicly readable solely from that finding; effective grants and function paths still need separate review.
- No table has FORCE ROW LEVEL SECURITY enabled. This is recorded as a design fact, not automatically a defect.
- The advisor currently reports 2 multiple-permissive-policy findings, 8 unindexed foreign-key findings and 24 unused-index findings. These are review items, not permission to change production.
- The hosted Supabase branch inventory still exposes only the default branch and reports `MIGRATIONS_FAILED`. This status does not establish that production queries are unavailable or that production is down.
- The repository still has no verified local Supabase configuration/database harness. Existing security tests are source-contract tests and do not execute against PostgreSQL or Supabase Auth.

## 4. Baseline limitations

This is a **catalog inventory**, not a complete schema-only export. It does not contain enough information to recreate the production database safely. In particular, the historical SQL for nine hosted migrations remains unavailable, and the other eleven candidates remain unverified.

Do not:
- fabricate historical migrations from the current catalog;
- mark repository candidates as deployed based on filename or timestamp;
- edit the hosted migration ledger to force alignment;
- replay the current migration directory into a disposable database and call it production-equivalent;
- run DBSEC-01 through DBSEC-10 against production;
- create a paid hosted branch or add a service that violates the $0 AUD budget.

## 5. Next safe work

1. Continue searching trusted repository history and available original backups for the nine missing SQL sources.
2. Preserve any recovered original byte-for-byte and record its provenance and checksum.
3. Compare the three filename-matched and eight version-mismatched candidates against recovered originals, not just current catalog state.
4. If original sources cannot be recovered, obtain an owner-approved, provenance-documented schema-only export through an appropriate trusted administrative backup path. Do not represent the export as original migration history.
5. Build a free, isolated test runtime only after the baseline is sufficiently verified. Keep Auth test identities synthetic and all test data disposable.
6. Run DBSEC-01 through DBSEC-10 only in that isolated runtime and publish actual outcomes. Until then, database integration security remains **blocked / not executed**.

## 6. Evidence boundary

All findings above came from read-only migration-ledger, catalog, table-inventory and advisor queries. No SQL writes, migrations, Auth-user creation, row mutations, RLS/policy/grant changes, Edge Function deployments, Storage changes, Cloudflare changes or production tests were performed.


## 7. Additional repository-history recovery check (2026-12-25)

After the baseline PR was merged, a further read-only search was performed against the current repository:

- GitHub code search was run separately for each of the nine missing hosted migration version identifiers. Each returned only the reconciliation matrix and hosted manifest; no SQL source file was returned.
- The repository migration-path commit history was inspected. The oldest relevant migration-history commit available in the inspected result was `23dd2e9dcca1799e2dec4de90519977a649dfd79`; its recursive tree contained no historical SQL migration files, only the audit SQL and migration documentation/manifest paths.
- The current main branch tree confirms the known repository migration files, but no original SQL source for the first nine hosted entries was located.

This search strengthens the conclusion that the original sources are not present in the currently indexed repository history. It does not prove that no external backup, local authoring workspace, archived branch, or separate repository contains them.

**Recovery result:** no additional original SQL was recovered. Do not infer that a migration was never authored or that the production schema can be safely rebuilt from this repository alone.
