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


## Stage 4 transaction and governance foundations

The Stage 4 source adds deterministic, configuration-driven foundations:
- Classic trade validation checks bilateral consent, league/offer identity, player ownership, current trusted prices, per-franchise salary caps, trade locks and expiry. Its pure execution helper returns an immutable event and next ownership snapshot with an idempotency key. It does not post to Classic Bank or persist ownership.
- Draft trade execution wraps the existing Draft validator, preserves separate Draft ownership, emits an immutable event and supports replay detection. The existing authenticated Draft trade RPC lifecycle remains the persistence boundary.
- Draft waiver batch resolution consumes an explicit league priority snapshot and roster policy. It returns claim outcomes only; it does not write ownership or create a persisted transaction.
- Competition permissions are league- and mode-scoped presentation policy helpers. They are not server authorisation and must never replace trusted membership/role checks.
- Settings transitions require exact competition scope, optimistic version matching and a supplied validation function. They are in-memory transitions, not persisted settings commands.

The new Classic and Draft transaction/settings workspaces are intentionally labelled as integration-pending. This is required because the repository does not yet provide a verified Classic trade persistence service, Draft waiver persistence/processing service, or complete competition settings persistence and commissioner command service. Existing Draft trade RPCs are not treated as proof that waiver or settings workflows exist. No frontend action reports a successful mutation.

### Stage 4 remaining integration gates

Before transactions or settings can be enabled:
1. Define and review the missing owner-controlled rules (Classic trade allowance and policy; Draft waiver priority direction, cadence and tie-break policy; commissioner action matrix; lockout and review policy).
2. Design source-only persistence migrations with RLS, immutable audit records, idempotency constraints, concurrency-safe ownership changes and rollback/forward-fix notes. These must not be applied to hosted Supabase without separate approval.
3. Implement trusted server-side services and test them against an isolated free PostgreSQL-compatible environment.
4. Wire the UI to authenticated service responses and add cross-account, cross-league and concurrent mutation tests.
5. Verify every workflow job, including Worker dry-run and production approval gate; do not bypass deployment gates.

No hosted Supabase changes, Cloudflare changes or production deployment are part of Stage 4.

## Acceptance criteria
- Classic and Draft remain isolated in state, services, permissions and writes.
- No frontend bundle contains service credentials or privileged endpoint configuration.
- Every mutation is server-authorised and audited where required.
- No placeholder data is labelled as real results, standings, statistics or live events.
- Mobile layouts support narrow Android/iOS viewports, safe areas, keyboard navigation and visible focus.
- Relevant typechecks, unit, integration and security tests pass on the exact commit.
- Supabase migrations, Cloudflare configuration and production deployment remain separately authorised operations.
