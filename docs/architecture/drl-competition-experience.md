# DRL Competition Experience — Implementation Contract

**Status:** Shared read contracts and scoped read projections implemented; live source integrations remain pending.  
**Scope:** Classic Cup and Draft Premiership only.  
**Budget:** $0 AUD; no paid feeds or infrastructure are assumed.

## Competition workspaces

Both modes expose the same navigation concepts while retaining separate competition state and permissions: Team View; Matchups; Fixture; Live Match; Results; Standings; Waivers / Trades; Stats; Match; Venues; and Settings. Draft waiver claims and trades remain Draft-specific; Classic trades remain Classic-specific.

## Stage 2 shared contracts

`packages/contracts/src/sports/drl/shared/competition-data.ts` defines versioned TypeScript shapes for fixtures, matches, results, venues, player/team statistics, standings, matchups, provenance and read-model state. Validation rejects malformed identifiers, invalid dates, negative or unsafe numeric values, completed matches without scores, inconsistent standings and records presented in non-available states.

Every externally sourced record carries source code, source revision, snapshot identity and capture time. Publication is explicitly provisional or final. Result and match revisions support correction history using supersedes references; prior records must be retained by the persistence layer.

`backend/core/sports/drl/shared/competition-read-models/` provides pure competition-scoped projections. It filters by the requested competition ID, sorts fixture/standing output deterministically and excludes results without a completed match. It does not calculate competition points or tie-break order: those remain source/ruleset-owned values until competition rules are approved and verified.

## Source-of-truth and integration boundaries

- Shared DRL owns canonical player identity, fixtures, match records, venue records and versioned scoring/stat primitives.
- Classic owns Classic roster composition, salary/pricing, trades, Classic Bank and Classic league state.
- Draft owns Draft roster composition, player exclusivity, draft picks, waivers, free agents, Draft trades and Draft league state.
- Standings and matchups are competition-scoped projections; they must not combine Classic and Draft records.
- Live Match may display only source-verified events and must expose last-updated/freshness information. Stale or disconnected data must not be presented as live.
- Results and stats preserve source corrections and historical versions rather than silently overwriting published records.
- Venue metadata may be shared; competition-specific match allocation remains attached to the relevant fixture.
- Client-side route visibility is not authorisation. Every read and mutation requires server-side scope checks and database policy enforcement.

## HAR evidence boundary

The supplied NRL Fantasy Draft HAR is evidence of captured account/league, league detail, trades, waiver requests/order, player/squad, round and venue-related requests. It is not proof of a supported public API contract, stable endpoint, complete field schema, or live-match event feed. Do not copy private endpoint URLs into frontend code or infer live coverage from this capture.

Before a connector is implemented, record source owner, documented access method, authentication, schema/version, rate limits, cache/freshness rules, data rights, sanitised validation fixtures and server-side access policy.

## Delivery sequence

### Foundation
- Mode-aware navigation for Classic and Draft.
- Existing local roster editor as initial Team View.
- Explicit integration-pending states for unconnected modules.

### Shared contracts and read-only projections
- Define fixture, match, result, venue, stats, standings and matchup contracts.
- Preserve provenance, publication state and correction revisions.
- Provide competition-scoped read projections and test cross-mode isolation.
- No live provider integration or fabricated sample records.

### Competition transactions and settings
- Connect Draft waivers/trades and Classic trades to authoritative engines.
- Add league/team settings with commissioner permission tests.
- Preserve audit history and idempotency for mutations.

### Live Match
- Connect only after a documented and authorised live source is verified.
- Add event ordering, deduplication, correction handling, freshness monitoring and reconnect behaviour.
- Do not manufacture a live clock or score when source data is unavailable.

## Acceptance criteria

- Classic and Draft remain isolated in state, services, permissions and writes.
- No frontend bundle contains service credentials or privileged endpoint configuration.
- Every mutation is server-authorised and audited where required.
- No placeholder data is labelled as real results, standings, statistics or live events.
- Mobile layouts support narrow Android/iOS viewports, safe areas, keyboard navigation and visible focus.
- Relevant typechecks, unit, integration and security tests pass on the exact commit.
- Supabase migrations, Cloudflare configuration and production deployment remain separately authorised operations.
