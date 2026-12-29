# Stage 7B — Draft counter-trade RPC verification

## Scope

This review compares the live Supabase definition of `public.dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)` with the repository candidate in `supabase/migrations/20261222133000_dfm_drl_draft_trade_responses.sql`.

The review is read-only against the hosted project. The PostgreSQL regression added with this change is a synthetic contract fixture; it does not execute the hosted RPC or connect to production.

## Confirmed live behaviour

The hosted function is `SECURITY DEFINER`, owned by `postgres`, and has an empty function search path. Effective EXECUTE checks showed:

- `anon`: denied
- `authenticated`: allowed
- `service_role`: denied

The four trade lifecycle RPCs (accept, cancel, counter, decline) share those execution results.

The live counter function authenticates the caller, locks the original proposal row, requires pending status, verifies that the caller is the active recipient membership, locks the active/unlocked season, serializes season trade work with a transaction advisory lock, checks player ownership within the original season, inserts a counter-proposal, and marks the original proposal countered.

## Confirmed live gaps

Compared with the repository migration candidate, the live counter function is missing two guards:

1. It does not reject a player ID that appears in both the offered and requested arrays. The repository candidate contains the array-overlap guard.
2. It does not check the original proposal's `expires_at` before creating a counter. The repository candidate contains an expiry branch that persists `expired` and returns without inserting a counter.

A further lifecycle issue is present in both the live function and the repository candidate: the counter function verifies that the acting recipient membership is active, but it does not revalidate that the original sender membership is still active in the same league. The initial trade INSERT policy requires both participants to be active and registered at proposal creation, but that does not prove the sender remains active at counter time.

## Cross-league ownership assessment

The live ownership checks constrain the lookup by original `season_id` and the expected membership ID. The hosted schema also has composite foreign keys tying ownership membership/league and season/league pairs to their parent rows. A different league's membership therefore cannot satisfy the expected membership ID lookup. The contract fixture additionally checks league, season, membership, player, and unreleased state together.

## Regression coverage added

`tests/db/draft-counter-trade-contract-regression.sql` is run in a disposable PostgreSQL 17 CI service. It checks:

- Offered/requested array overlap is rejected without changing the original proposal.
- An expired original proposal is marked expired and creates no counter.
- A removed original sender is rejected.
- Ownership in another league does not satisfy the requested-player ownership check.
- A valid counter inserts exactly one counter-proposal and marks the original countered.

This is a contract-level regression, not a full integration test of the hosted RPC. It does not establish two-session concurrency behaviour or prove that the deployed function matches the fixture. The live function's `FOR UPDATE` and advisory transaction lock are visible in its definition, but concurrent execution still requires a dedicated multi-session integration test.

## Remediation boundary

No hosted SQL, migration, grant, RLS policy, Auth setting, Edge Function, Cloudflare configuration, or deployment was changed.

Do not replay the historical migration file against production: the migration ledger reconciliation remains incomplete. Before a production remediation, prepare a new forward-only migration after the live schema and migration history are reconciled. That forward migration should include both already-identified guards and a same-league active-sender check, then be validated against a faithful disposable schema and explicit concurrent-session tests.
