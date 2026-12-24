# Migration validation procedure

**Status:** Preparation only; no migration has been executed by this procedure.  
**Applies to:** DFM hosted Supabase migration reconciliation.  
**Cost constraint:** Use only existing free tooling and a disposable local PostgreSQL/Supabase-compatible environment. Do not create paid resources.  
**Production safety:** Production remains read-only unless a separate implementation plan is reviewed and explicitly approved.

## 1. Objective

Establish defensible evidence that each repository migration candidate corresponds to the SQL that was executed in the hosted project, and that any proposed source-controlled migration baseline can be replayed safely in an isolated environment.

The current reconciliation baseline is 20 hosted ledger entries: nine with original SQL unrecovered, eight with version-mismatched candidate files, and three with matching filename versions but unverified contents. Independently proven content equivalences: zero.

This procedure does not authorize recovery by reconstruction, migration replay, migration-history repair, baseline operations, production queries beyond already approved read-only inspection, deployment, or merge.

## 2. Evidence classes

Record each item separately; do not collapse them into a single “verified” status.

| Evidence class | What it establishes | What it does not establish |
|---|---|---|
| Hosted ledger record | A version/name is recorded as applied in the hosted migration ledger. | The SQL text or exact repository revision that was executed. |
| Repository file | A candidate SQL file exists at a specific path and commit. | That it was the SQL executed in production. |
| Git provenance | Commit identity, parent history, timestamp, and changes between revisions. | Deployment identity; commit timestamps alone are not proof. |
| Original deployment artifact | SQL captured from the original deployment source, if provenance is trusted. | Semantic correctness or safe replay by itself. |
| Exact content comparison | Byte equality or a documented, narrowly justified normalization comparison between trusted deployed SQL and a candidate. | That the migration is safe to replay in another environment. |
| Live catalog comparison | Current definitions of database objects and selected configuration. | Historical SQL equivalence, intermediate states, or data transformations. |
| Isolated replay | Behaviour of a candidate sequence against a declared clean baseline in a disposable environment. | Production equivalence or production safety without further review. |

A migration may only be marked **content-equivalent** when trusted deployment SQL or an immutable deployment artifact is available and compared against the exact candidate revision. Record the source, retrieval method, commit SHA, checksum, comparison method, and reviewer.

## 3. Required evidence record per hosted migration

For every hosted ledger entry, capture:

- Hosted version and migration name, copied exactly from the read-only ledger.
- Candidate repository path, or “none”.
- Candidate commit SHA and blob SHA.
- Original deployed SQL source and provenance, or “not recovered”.
- SHA-256 checksum for each recovered SQL artifact.
- Exact byte-comparison result.
- If byte comparison differs: a line-level diff and a written explanation of every difference. Do not silently normalize whitespace, comments, quoting, statement order, or SQL casing.
- Relevant later Git revisions and whether each changed executable SQL or comments only.
- Referenced database objects and dependencies.
- Live-catalog observations, clearly labelled as current-state evidence.
- Validation environment, PostgreSQL/Supabase-compatible version, extensions, settings, and baseline snapshot identifier.
- Replay result, test evidence, reviewer, date, and unresolved limitations.
- Final status: unrecovered, candidate-unverified, content-equivalent, isolated-replay-passed, or blocked.

Do not store credentials, access tokens, database URLs, private project identifiers, or secret configuration values in the record, repository, logs, screenshots, or test output.

## 4. Source recovery and integrity

1. Seek the original SQL from the original authoring environment, a trusted backup, or an immutable deployment artifact.
2. Preserve the recovered artifact unchanged. Keep a separate working copy for analysis.
3. Record its provenance and compute a SHA-256 checksum.
4. Fetch the exact candidate file at the relevant Git commit, not just the branch tip.
5. Compare the complete contents. If the source cannot be tied to a specific hosted ledger entry, keep the result unverified.
6. For files with later commits, inspect each revision and diff. A later change to executable SQL invalidates any assumption that the current file is the deployed revision.
7. Do not rename a file to the hosted version, fabricate a missing migration, or reconstruct historical SQL from the current schema and present it as original.

A checksum proves the integrity of the artifact being compared; it does not prove its provenance. Both are required.

## 5. Static SQL review

Before isolated replay, review each candidate and its dependencies for:

- DDL and DML, including data backfills, deletes, updates, and seed data.
- Table, column, type, constraint, index, and sequence changes.
- Foreign-key ordering and referenced-object existence.
- RLS enablement, policies, grants, revokes, and default privileges.
- Functions, procedures, triggers, ownership, SECURITY DEFINER/SECURITY INVOKER, and search_path handling.
- Views and whether their security behaviour is intentional.
- Storage buckets and storage.objects policies, where applicable.
- Extensions and required PostgreSQL/Supabase features.
- Role assumptions and privileges.
- Transaction behaviour and statements that cannot run inside a transaction.
- Idempotency and failure/retry behaviour.
- Dependencies on environment-specific values or objects.
- Destructive or irreversible operations.

Do not “fix” historical SQL while claiming equivalence. Any proposed correction must be a separately named, forward-looking change with its own review and approval.

## 6. Isolated replay protocol

Use a disposable, local, $0-cost PostgreSQL/Supabase-compatible environment only. Never point local validation commands at the hosted production project.

1. Record tool versions using documented version/help commands before relying on CLI flags.
2. Create a fresh disposable database or resettable local environment with no production data or credentials.
3. Declare the baseline: database engine/version, required extensions, roles, schemas, and any required Supabase services.
4. Apply only trusted, recovered migrations in hosted-ledger order. Keep unresolved entries visibly blocked; do not invent substitute SQL to fill gaps.
5. Capture command output and exit status without secrets.
6. Compare resulting objects with the expected schema and migration-specific assertions.
7. Test key constraints, indexes, policies, grants, functions, triggers, and data transformations.
8. Where practical, repeat from a fresh baseline to detect hidden state dependencies.
9. Record failures as evidence. Do not edit the source artifact in place to make a replay pass.
10. Destroy or reset the disposable environment after evidence is retained safely.

If a migration cannot be replayed because an original is missing, the sequence is blocked, not passed. If a migration uses non-transactional statements or requires external Supabase services, document the limitation and design a separate isolated test; do not weaken the test silently.

## 7. Live-catalog comparison limits

A read-only live-catalog comparison may help identify current objects, but it cannot establish which historical SQL produced them. For each relevant object, record current definitions and compare them with the expected post-migration state.

Include, where applicable:

- Tables, columns, data types, defaults, and nullability.
- Primary/foreign/unique/check constraints.
- Index definitions and validity.
- RLS state and complete policy expressions.
- Function definitions, owners, security mode, configuration, and execute grants.
- Trigger definitions and enabled state.
- View definitions and security options.
- Storage bucket configuration and policies.
- Relevant grants and default privileges.

A current-state match does not prove intermediate migration order, data transformations, or exact SQL equivalence. A mismatch is a finding requiring investigation, not permission to alter production.

## 8. Special cases already identified

### Nine unrecovered hosted migrations

The first nine hosted ledger entries have no original SQL recovered in the inspected repository history. They remain blocked until trusted original artifacts are found. Do not synthesize migrations from current schema state.

### Eight version-mismatched candidates

The eight candidates require exact deployed-source provenance and comparison. Close Git commit timestamps do not establish that a candidate was executed. Where Git history contains multiple substantive revisions, identify the exact deployed revision before considering equivalence.

### Three matching-filename candidates

Matching filename prefixes are not enough. The observed candidate commits occurred after their hosted ledger timestamps. Recover the deployment artifact or establish the exact deployed revision and compare its contents. For the photo metadata candidate, any assertion that a later change was documentation-only must be confirmed from the actual diff.

### Account date-of-birth candidate

The repository contains supabase/migrations/20261222020000_dfm_account_profile_date_of_birth.sql, but it is not among the 20 hosted ledger entries and a prior read-only catalogue check did not find date_of_birth on public.dfm_account_profiles. Keep it outside the 20-entry reconciliation. Do not mark it deployed, add it to the hosted ledger, or apply it under this preparation task. Any follow-up must reconcile the intended account-profile contract, migration provenance, live schema and provisioning implementation before proposing a change.

## 9. Completion criteria

Migration reconciliation preparation is complete only when:

- All 20 hosted entries have an evidence record.
- Every recovered SQL artifact has documented provenance and checksum.
- Each candidate is compared against the exact trusted deployed artifact.
- Every difference is explained and classified.
- Dependencies and ordering are documented.
- Isolated replay results are recorded for the recoverable sequence.
- Missing artifacts and blocked tests remain explicit.
- The DOB migration is tracked separately until its status is proven.
- A reviewer can reproduce the evidence without access to secrets or production write permissions.

The overall reconciliation must remain **incomplete** while any hosted migration lacks trusted original SQL or exact equivalence evidence.

## 10. Approval boundary

This document authorizes no operational action. The following require a separate written plan and explicit approval before execution:

- Any Supabase production write or migration.
- Any migration history repair, baseline, push, reset, or replay against production.
- Any Cloudflare configuration change.
- Any production deployment.
- Any GitHub merge or pull request creation.
- Any change to authentication, RLS, grants, storage policies, functions, or user data.

Until then, work is limited to documentation and isolated preparation.