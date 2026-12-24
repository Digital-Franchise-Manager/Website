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

## Acceptance criteria
- Classic and Draft remain isolated in state, services, permissions and writes.
- No frontend bundle contains service credentials or privileged endpoint configuration.
- Every mutation is server-authorised and audited where required.
- No placeholder data is labelled as real results, standings, statistics or live events.
- Mobile layouts support narrow Android/iOS viewports, safe areas, keyboard navigation and visible focus.
- Relevant typechecks, unit, integration and security tests pass on the exact commit.
- Supabase migrations, Cloudflare configuration and production deployment remain separately authorised operations.
