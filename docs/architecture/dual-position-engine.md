# DFM Dual-Position Player Engine

## Purpose

The shared DFM DPP Engine resolves a canonical player's active Fantasy positional eligibility and processes source-backed DPP classification assessments. It serves every DFM competition while leaving Classic and Draft roster composition and transaction rules independent.

## Canonical positions

Only the six configured DFM positions are valid:

- HOK — Hooker
- MID — Middle
- EDG — Edge
- HLF — Half
- CTR — Centre
- WFB — Wing / Fullback

A player has one primary position and may have one secondary position. A maximum of two simultaneously active eligible positions is permitted.

## Classification responsibility

The DPP Engine owns classification validation and publication. Every NRL player stored in the DFM player registry can be assessed.

The assessment record must identify:

- Canonical player ID.
- Primary position.
- Candidate secondary position, if any.
- Decision: PENDING, APPROVED or REJECTED.
- Assessment timestamp and effective-from timestamp.
- Source and source revision.
- Evidence references.

Only an APPROVED assessment can publish a secondary position as active eligibility. PENDING and REJECTED assessments do not grant DPP.

The engine must not invent a numerical appearances threshold or infer a secondary position solely from a player's raw match statistics. NRL Fantasy position assignment uses club positional information and expert-panel assessment. The configured source/approval workflow must supply an authoritative, traceable decision that the DPP Engine validates. The Stage 5 service accepts only configured approved source codes and requires a separately authorised reviewer for approval or rejection. The repository contract requires decision, audit-event and eligibility publication to occur atomically; stale revisions and repeat decisions are rejected.

## Primary and secondary position order

The approved classification's primary position is authoritative. The secondary position is the other active eligible position.

The profile resolver accepts an explicit primary position code and rejects it if it is not active and eligible at the requested instant. For compatibility with existing callers and historical records that do not carry a primary designation, the resolver retains a deterministic sorted-position fallback. New DPP-aware production callers must pass the approved primary position explicitly.

## Eligibility and effective dates

- Position eligibility is attached to the canonical player ID.
- Each position record retains effective-from, optional effective-to, source and revision.
- A player may have zero, one or two active eligible positions at a requested instant.
- More than two simultaneous active positions are rejected, including overlapping historical records.
- Unknown or inactive catalogue positions are not eligible.
- Historical classifications remain queryable and must not be overwritten when a new classification becomes effective.

Approved updates take effect immediately from their effective timestamp. The eligibility record is updated without waiting for the next scheduled review window. Competition lockouts remain a separate rule and must not be bypassed by a classification update.

## Fixed review schedule

The default NRL Fantasy-based DPP review rounds are 6, 13 and 20. The schedule is configurable for future seasons. The pure engine exposes schedule validation; an operational scheduler and external source ingestion are not created by this Batch 1 change.

## Positional swapping

The competition layer may apply the matching-DPP swap rule: a pair of players can exchange positions where their eligible position combinations match and each player is eligible for the destination slot. The shared DPP engine supplies the canonical eligibility profile; it does not mutate a roster.

## Reserve and emergency coverage

Classic and Draft retain their respective reserve, interchange and emergency rules. DPP eligibility can be used to determine whether a reserve covers a vacant position. One reserve can cover only one non-playing starter. Reserve priority is determined by the relevant competition engine. The shared DPP engine does not add competition-specific roster restrictions.

## Roster integration

Classic and Draft roster validators resolve each player's active profile at the competition's applicable effective instant and validate the selected roster slot against it. Both competitions use the same player eligibility records, but retain independent roster composition, squad, salary, captaincy, emergency and governance rules.

## Data and security boundaries

The domain engine remains provider-independent. Stage 5 adds a repository contract and service layer for pending assessment intake and reviewer decisions. The migration adds assessment, evidence and event-history tables, with no direct anon/authenticated table access. The database decision function is restricted to service_role and atomically records the decision and publishes effective-dated eligibility for approved assessments. Stage 6 adds a database-managed reviewer allow-list and a trigger that rejects approval/rejection updates unless the reviewer is active in that allow-list. Trusted backend administration must provision and revoke reviewer UUIDs in this table; the TypeScript reviewer policy remains an additional application-layer check. The service-role Supabase adapter is deliberately not exported from the shared dual-position barrel and must be imported only by trusted backend composition code. This does not create an external provider integration or public approval endpoint.

All authoritative roster validation must occur server-side. Client-supplied position labels or DPP flags must not override the server-resolved eligibility profile. The current frontend roster draft validator is a completeness/composition check only; it is not the DPP authority and must not be treated as proof of positional eligibility. The player catalogue's displayed positions are informational until a trusted server eligibility response is wired into selection UX.

## Tests

The tests cover single and dual profiles, explicit primary/secondary ordering, invalid primary positions, historical effective dates, overlapping three-position eligibility, assessment provenance, approval states, configurable review rounds, approved-source enforcement, reviewer authorisation, stale revisions and repeated decisions.
