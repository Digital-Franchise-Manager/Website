# Stage 7D — Draft counter-trade live/source drift matrix

## Purpose

Record the distinction between the currently hosted RPC, the repository's unverified historical migration candidate, and the disposable CI contract fixture. These are three different evidence layers and must not be treated as interchangeable.

## Evidence captured

- Hosted project: `cohwbhtgqsyofvnhkqby`.
- Read-only live RPC inspection: `public.dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)`.
- Repository candidate inspected at `supabase/migrations/20261222133000_dfm_drl_draft_trade_responses.sql`.
- Disposable CI fixture inspected at `tests/db/draft-counter-trade-contract-regression.sql`.
- CI run #1052 for PR #115 completed successfully; all seven jobs passed, including frontend/typecheck/build, Draft counter-trade lifecycle and two-session concurrency, Draft RLS, privilege regressions, Worker dry-run, and the production deployment approval gate.

## Drift matrix

| Behaviour | Hosted RPC | Repository candidate | Disposable fixture |
|---|---|---|---|
| Non-empty offered/requested arrays | Present | Present | Present |
| Duplicate values within each array | Present | Present | Present |
| Offered/requested array intersection | Missing | Present | Present |
| New counter expiry must be future | Present | Present | Present |
| Original proposal must be pending | Present | Present | Present |
| Original proposal expiry is enforced and persisted as expired | Missing | Present | Present |
| Caller is active recipient | Present, but lookup lacks explicit league predicate | Present, also lacks explicit league predicate | Present, explicit league predicate |
| Original sender is revalidated active | Missing | Missing | Present |
| Both participants have active season participation | Missing | Missing | Missing |
| Membership rows locked against concurrent removal | Missing | Missing | Missing |
| Season row locked and active/trade-unlocked | Present | Present | Not modelled |
| Season-scoped advisory transaction lock | Present | Present | Not modelled |
| Ownership checked by exact league and season | Season and membership checked; league implicit through linked membership/proposal constraints | Same | Explicit league, season and membership |
| Atomic rollback after counter insert failure | PostgreSQL transaction semantics; not separately hosted-tested | Not separately tested | Tested with injected fixture trigger |
| Two concurrent counter attempts serialize | Row lock present; hosted race not integration-tested | Row lock present; hosted race not integration-tested | Two independent psql sessions tested |

## Corrections and interpretation

1. The live RPC is missing the array-overlap and original-expiry checks, but the repository candidate SQL already contains both. The candidate is not proven to be the deployed source and must not be replayed or treated as a historical baseline.
2. Both the live RPC and repository candidate lack original-sender active-membership revalidation and season-participation checks.
3. The current disposable fixture covers sender status, overlap, expiry, cross-league ownership, atomic rollback and proposal-row concurrency. It does not yet model the real season table, participation table, season lockout, membership row locks, or concurrent membership/season state changes.
4. The candidate and live recipient membership lookup should both be reviewed for an explicit `league_id = original.league_id` condition. Composite foreign keys currently provide relational linkage, but an explicit predicate improves defence in depth.
5. The fixture's explicit league check is stronger than the candidate/live membership lookup and must remain clearly labelled as synthetic test behaviour, not proof that production already has it.

## Required next test increments

Before authoring any executable migration, extend disposable PostgreSQL 17 coverage to:

- Add a season fixture table with active/setup/completed/cancelled states and a `trade_locked` flag.
- Add a participation fixture table keyed by season and membership.
- Require both sender and recipient participation in the original season.
- Lock sender and recipient membership rows in deterministic order and test a concurrent membership-removal transaction.
- Lock the season row and test a concurrent trade-lock update.
- Assert serial outcomes for each race: either the counter commits while the membership/season is still eligible, or the competing state transition wins first and the counter is rejected. Never permit a counter to commit against a membership or season state that was already committed as ineligible.
- Preserve the existing two-session proposal-row contention and atomic rollback tests.

The test fixture should mirror the hosted schema's UUID identifiers, foreign keys, nullability and relevant checks. It must remain explicitly synthetic until a safe hosted-RPC integration environment exists.

## Deployment and migration guardrails

- No migration SQL is created by this stage.
- No historical migration is renamed, reconstructed, replayed, or marked applied.
- The 20-entry hosted ledger / 17 missing exact local sources reconciliation hold remains in force.
- No hosted Supabase SQL, grant, RLS policy, Auth setting, Edge Function, Cloudflare configuration, or deployment is changed.
- Any future hosted migration still requires a separate explicit Project Owner approval after local validation and provenance reconciliation.
