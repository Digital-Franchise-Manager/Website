# DRL Competition Experience — Implementation Contract

**Status:** Shared contracts and read-only workspace rendering implemented; provider/service wiring remains pending.  
**Scope:** Classic Cup and Draft Premiership only.  
**Budget:** $0 AUD; no paid feeds or infrastructure are assumed.

## Competition workspaces
Both modes expose Team View; Matchups; Fixture; Live Match; Results; Standings; Waivers / Trades; Stats; Match; Venues; and Settings while retaining separate competition state and permissions. Draft waiver claims and trades remain Draft-specific; Classic trades remain Classic-specific.

## Stage 2 shared contracts and projections
`packages/contracts/src/sports/drl/shared/competition-data.ts` defines typed shapes for fixtures, matches, results, venues, player/team statistics, standings, matchups, provenance and read-model state. Validators reject malformed dates, invalid identifiers, unsafe numbers, incomplete completed matches and inconsistent standings.
`backend/core/sports/drl/shared/competition-read-models/` provides pure competition-scoped projections. It filters by competition ID and excludes results without a completed match. Competition points and tie-break order remain source/ruleset-owned.

## Stage 3 read-only workspace integration
`frontend/core/sports/drl/CompetitionReadWorkspace.tsx` consumes typed read-model envelopes for fixture, result, standings, venue, matchup, match and statistics views. The gateway accepts independent Classic and Draft competition IDs and read-model collections. Each section validates the envelope and exact mode/competition scope before rendering.
Without a competition ID or envelope, the workspace reports unavailable. Empty, stale, unavailable and error states are not rendered as successful data. Mismatched mode or competition IDs are rejected. No verified provider/service currently populates these optional gateway inputs, so the UI remains safely unavailable until that wiring is implemented.
Live Match displays only supplied match-status records; no live event feed, clock or real-time updates are claimed. Transactions and settings remain integration-pending because this stage adds no writes or commissioner controls.

## Source-of-truth boundaries
- Shared DRL owns canonical player identity, fixtures, match records, venue records and versioned scoring/stat primitives.
- Classic owns Classic roster composition, salary/pricing, trades, Classic Bank and Classic league state.
- Draft owns Draft roster composition, player exclusivity, draft picks, waivers, free agents, Draft trades and Draft league state.
- Client-side route visibility is not authorisation. Every read and mutation requires server-side scope checks and database policy enforcement.

## HAR evidence boundary
The supplied NRL Fantasy Draft HAR is not proof of a supported public API contract, stable endpoint, complete field schema or live-match event feed. Do not copy private endpoint URLs into frontend code or infer live coverage from this capture. Before a connector is implemented, record its owner, documented access method, authentication, schema/version, rate limits, freshness rules, data rights, sanitised fixtures and server-side policy.

## Remaining delivery
- Connect Draft waivers/trades and Classic trades to authoritative engines.
- Add league/team settings with commissioner permission tests, audit history and idempotency.
- Connect Live Match only after a documented and authorised source is verified; add event ordering, deduplication, corrections, freshness and reconnect behaviour.

### Stage 4 transaction and governance foundations

The Stage 4 source adds deterministic, configuration-driven foundations:
- Classic trade validation checks bilateral consent, league/offer identity, player ownership, current trusted prices, per-franchise salary caps, trade locks and expiry. Its pure execution helper returns an immutable event and next ownership snapshot with an idempotency key. It does not post to Classic Bank or persist ownership.
- Draft trade execution wraps the existing Draft validator, preserves separate Draft ownership, emits an immutable event and supports replay detection. The existing authenticated Draft trade RPC lifecycle remains the persistence boundary.
- Draft waiver batch resolution consumes an explicit league priority snapshot and roster policy. It returns claim outcomes only; it does not write ownership or create a persisted transaction.
- Competition permissions are league- and mode-scoped presentation policy helpers. They are not server authorisation and must never replace trusted membership/role checks.
- Settings transitions require exact competition scope, optimistic version matching and a supplied validation function. They are in-memory transitions, not persisted settings commands.

The new Classic and Draft transaction/settings workspaces are intentionally labelled as integration-pending. This is required because the repository does not yet provide a verified Classic trade persistence service, Draft waiver persistence/processing service, or complete competition settings persistence and commissioner command service. Existing Draft trade RPCs are not treated as proof that waiver or settings workflows exist. No frontend action reports a successful mutation.

### Stage 5 trusted persistence contract foundation

Stage 5 adds `backend/dml/shared/persistence/competition-persistence-contracts.ts` as a typed, source-only boundary for future trusted persistence adapters. It defines:
- A versioned command envelope carrying a verified actor, explicit Classic/Draft league and optional season scope, command identity, idempotency key, payload digest and optional expected aggregate version.
- A persistence port whose implementation must re-check actor membership, role and competition scope inside the transaction; enforce idempotency; append immutable audit/event history in the same transaction as state changes; and return a committed receipt only after the database transaction succeeds.
- Explicit committed, replayed, conflict and rejected result states. Replays must return the original receipt only when the payload digest matches; reusing a key for a different payload must conflict.
- Mode-specific command validation, including mandatory optimistic versions for settings updates.

This is a contract, not a deployed server service or database implementation. The repository still has no verified backend request runtime for DRL transaction commands. Do not construct a browser-side adapter or accept actor/role/membership claims from client payloads. The trusted adapter must derive the actor from a verified Supabase session and independently authorise the current league membership and role.

### Stage 5 verified persistence inventory

A read-only inspection of the connected Supabase project confirmed:
- Existing Draft league, membership, participation, season, player-ownership and trade-proposal tables.
- Four authenticated Draft trade lifecycle routines: accept, cancel, counter and decline. The acceptance routine locks the proposal and season, verifies active registered participants and current player ownership, enforces the configured roster limit, then transfers ownership and marks the proposal accepted within one database transaction.
- These existing routines do not provide the full immutable transaction-event/idempotency receipt contract defined above. The verified public catalog did not expose a Draft waiver claim/batch persistence model, Classic trade persistence model, or competition settings persistence model.
- The current public catalog and migration ledger remain insufficient to reconstruct a trusted isolated test schema. Nine original hosted migration SQL sources remain unrecovered, eleven candidate sources remain unverified, and no free isolated Supabase Auth/PostgreSQL runtime is available.

No production database writes, migrations, policy/grant changes, Auth changes, Edge Function deployments, Cloudflare changes or production deployments were performed. The catalog inspection is not a schema export and must not be used to manufacture migrations.

### Stage 5 remaining integration gates

1. Recover original migration sources or obtain an owner-approved, provenance-documented schema-only export.
2. Establish a free isolated PostgreSQL/Supabase Auth runtime with synthetic identities and reset capability.
3. Design and review source-only persistence migrations for missing Classic trades, Draft waivers, settings and immutable event/idempotency records. Define uniqueness, locking, RLS, grants, retention and forward-fix controls before implementation.
4. Inspect and security-review the existing Draft trade security-definer routines and their effective grants before any client integration. Their current existence does not authorise new direct browser writes.
5. Implement trusted server-side adapters that derive actor identity from verified authentication, perform in-transaction membership/role checks, and commit state plus audit event atomically.
6. Run cross-account, cross-league, replay, payload-mismatch, optimistic-concurrency and concurrent ownership tests only in the isolated runtime.
7. Wire the UI only after the trusted adapter and database verification gates pass.

## Acceptance criteria
- Classic and Draft remain isolated in state, services, permissions and writes.
- No frontend bundle contains service credentials or privileged endpoint configuration.
- Every mutation is server-authorised and audited where required.
- No placeholder data is labelled as real results, standings, statistics or live events.
- Mobile layouts support narrow Android/iOS viewports, safe areas, keyboard navigation and visible focus.
- Relevant typechecks, unit, integration and security tests pass on the exact commit.
- Supabase migrations, Cloudflare configuration and production deployment remain separately authorised operations.


### Stage 6 authenticated Draft command boundary

The source-only Stage 6 implementation adds a Draft-specific Supabase Edge Function command boundary:
- `supabase/functions/drl-competition-command/index.ts` verifies the supplied bearer token with Supabase Auth and constructs only a caller-scoped client using the publishable/anon key. It does not use a service-role key.
- Draft proposal creation checks active membership using the authenticated user's ID and relies on the existing database RLS insert policy for the final write.
- Accept, decline, cancel and counter commands dispatch only to the existing authenticated Draft trade RPCs. The browser service now invokes this function rather than directly inserting trade proposals or calling trade RPCs.
- Input validation bounds request size, action names, UUID scope, player lists, duplicate/cross-side player IDs and expiry timestamps. Responses use narrow safe error codes.
- Classic trades, Draft waivers and competition settings are not accepted by this function. They remain unavailable until their own verified persistence contracts and database enforcement exist.

**Important limitations:** this Edge Function is a transport/authentication boundary, not a new atomic persistence implementation. Existing database RLS and Draft trade routines remain authoritative. The current schema does not provide the complete command idempotency receipt and immutable transaction-event contract; this stage does not claim those guarantees or invent database objects. The proposal creation insert remains governed by its existing RLS policy. No hosted function was deployed, no migration was applied, and no production database or Cloudflare resource was changed.

**Verification boundary:** source-level tests verify command validation, bearer-token verification, absence of service-role use, Draft-only dispatch and removal of direct browser table/RPC writes. They do not prove hosted Edge Function behaviour, live database RLS, trade concurrency, or durable audit/idempotency. Those remain blocked pending the verified isolated database/runtime gate described above.
