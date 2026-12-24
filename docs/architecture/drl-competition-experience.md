# DRL Competition Experience — Implementation Contract

**Status:** Navigation foundation implemented; module integrations remain pending.  
**Scope:** Classic Cup and Draft Premiership only.  
**Budget:** $0 AUD; no paid feeds or infrastructure are assumed.

## Competition workspaces

Both modes expose the same navigation concepts while retaining separate competition state and permissions:

1. Team View — roster, player identity, selected positions and captaincy/emergency status.
2. Matchups — round head-to-head view, opponent team, player comparisons and matchup history.
3. Fixture — round schedule, match dates, status and venue references.
4. Live Match — current score, match clock, scoring events and freshness state.
5. Results — completed match outcomes and correction-aware history.
6. Standings — league ladder, record, points for/against and competition-defined tie-break ordering.
7. Waivers / Trades — Draft waiver claims and trade workflows; Classic trades remain Classic-specific. No Draft waiver actions are exposed in Classic.
8. Stats — canonical player and team match statistics with round and season scope.
9. Match — match detail, line-ups, scorecard and event chronology.
10. Venues — venue catalogue, venue identity, location and match allocations.
11. Settings — league, team and notification preferences, with commissioner-only controls enforced server-side.

The navigation component is a presentation shell. It does not claim that any module is live or connected until its data contract and service implementation are verified.

## Source-of-truth and integration boundaries

- Shared DRL owns canonical player identity, fixtures, match records, venue records and versioned scoring/stat primitives.
- Classic owns Classic roster composition, salary/pricing, trades, Classic Bank and Classic league state.
- Draft owns Draft roster composition, player exclusivity, draft picks, waivers, free agents, Draft trades and Draft league state.
- Standings and matchups are competition-scoped projections. They must not combine Classic and Draft records.
- Live Match may display only source-verified events and must expose last-updated/freshness information. Stale or disconnected data must not be presented as live.
- Results and stats must preserve source corrections and historical versions rather than silently overwriting previously published records.
- Venue metadata may be shared; competition-specific match allocation remains attached to the relevant fixture/match.
- Client-side route visibility is not authorisation. Every read and mutation requires server-side scope checks and database policy enforcement.

## HAR evidence boundary

The supplied NRL Fantasy Draft HAR is evidence of captured Draft account/league, league detail, trades, waiver requests/order, player/squad, round and venue-related requests. It is not proof of a supported public API contract, stable endpoint, complete field schema, or live-match event feed. Do not copy private endpoint URLs into frontend code or infer live coverage from this capture.

Before a connector is implemented, record:
- Source owner and documented access method.
- Authentication and server-side secret handling.
- Request/response schema and version.
- Rate limits, cache/freshness rules and failure behaviour.
- Data rights and permitted retention.
- Validation fixtures with personal data removed.
- Server-side access policy and negative security tests.

## Delivery sequence

### Foundation (current branch)
- Add mode-aware competition navigation for Classic and Draft.
- Keep Team View connected to the existing local roster editor.
- Clearly label the remaining module workspaces as not yet integrated.
- Add regression tests for navigation coverage and mode separation.

### Data contracts and read-only modules
- Define shared fixture, match, venue, result, stats and scoring contracts.
- Define competition-scoped standings and matchup projections.
- Build read-only loading, empty, stale, unavailable and error states.
- Add sanitised fixture tests based on HAR-derived structures only where those structures are actually present.

### Competition transactions and settings
- Connect Draft waivers/trades and Classic trades to their existing authoritative engines.
- Add league/team settings with commissioner permission tests.
- Preserve audit history and idempotency for mutations.

### Live Match
- Connect only after a documented and authorised live source is verified.
- Add event ordering, deduplication, correction handling, freshness monitoring and disconnect/reconnect behaviour.
- Do not manufacture a live clock or score when source data is unavailable.

## Acceptance criteria

- Classic and Draft remain isolated in state, services, permissions and writes.
- No frontend bundle contains service credentials or privileged endpoint configuration.
- Every mutation is server-authorised and audited where required.
- No placeholder data is labelled as real results, standings, statistics or live events.
- Mobile layouts support narrow Android/iOS viewports, safe areas, keyboard navigation and visible focus.
- Relevant typechecks, unit, integration and security tests pass on the exact commit.
- Supabase migrations, Cloudflare configuration and production deployment remain separately authorised operations.
