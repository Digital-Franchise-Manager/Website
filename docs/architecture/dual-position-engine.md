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

Every player in the DFM player registry can be assessed. The NRL Fantasy rules do not publish a numerical appearance threshold for DPP eligibility. NRL Fantasy says club positional information is considered and its expert panel may add or change a player's secondary position based on other available information, including positional training. Therefore DFM must not invent an appearance-count formula or infer DPP solely from match statistics.

The assessment record must identify the canonical player ID, primary position, candidate secondary position, decision, assessment timestamp, effective-from timestamp, source/revision and evidence references. Only an APPROVED assessment can publish a secondary position as active eligibility. PENDING and REJECTED assessments do not grant DPP.

The configured source/approval workflow must supply a traceable decision. The service accepts only configured approved source codes and requires a separately authorised reviewer. Decision, audit event and eligibility publication must occur atomically; stale revisions and repeat decisions are rejected.

## Primary and secondary position order

The approved classification's primary position is authoritative. The secondary position is the other active eligible position. New DPP-aware production callers must pass the approved primary position explicitly. The deterministic sorted-position fallback exists only for legacy eligibility records without a primary designation.

## Eligibility and effective dates

- Position eligibility is attached to the canonical player ID.
- Each position record retains effective-from, optional effective-to, source and revision.
- A player may have zero, one or two active eligible positions at a requested instant.
- More than two simultaneous active positions are rejected, including overlapping historical records.
- Unknown or inactive catalogue positions are not eligible.
- Historical classifications remain queryable and must not be overwritten when a new classification becomes effective.
- An approved update takes effect at its supplied effective timestamp. Competition lockouts remain a separate rule and must not be bypassed by a classification update.

## NRL Fantasy review schedule — 2026

The official 2026 NRL Fantasy guidelines identify three DPP update windows, following Rounds 6, 13 and 20. The published 2026 windows are late Tuesday 14 April, late Tuesday 2 June and late Tuesday 21 July. DFM's default review-round configuration of `[6, 13, 20]` matches this season's published schedule.

The round schedule is a review window, not an automatic classification. NRL Fantasy expert-panel decisions and their effective times must be supplied as verified source-backed assessments. DFM must not automatically grant DPP to a player merely because a review round has arrived. The schedule remains configurable for future seasons; the operational scheduler and external source ingestion are separate integration work.

## Classic substitution rules

NRL Fantasy Classic uses a 21-player squad: a starting 13 with 3 WFB, 2 CTR, 2 HLF, 1 HOK, 2 EDG and 3 MID, plus 8 open-bench reserves. The reserves are ranked 1–8; positions 1–4 are interchange and 5–8 are emergencies. Classic DPP substitutions are not trades. A player can move between the two eligible positions only when another player in the same squad has the exact same DPP pair and occupies the alternate position. For auto-emergency coverage, a DPP may be eligible to cover either of its positions, but one DPP reserve fills only one vacant slot. Reserve priority and scoring-round exceptions belong to the Classic roster/scoring engine, not the shared DPP resolver.

## Draft substitution rules

Draft roster composition is determined by league settings, not the Classic 21-player structure or salary cap. Draft DPP substitutions must preserve the league's exact starting-team positional requirements. A DPP can move into either assigned position only when a direct valid swap exists and the resulting team structure remains complete. Draft reserves may be selected from any position. Waivers, free agents, trades and player exclusivity remain Draft-only rules and are not shared with Classic.

## Roster integration

Classic and Draft roster validators resolve each player's active profile at the applicable effective instant and validate the selected roster slot against it. Both competitions use the same player eligibility records but retain independent roster composition, squad, salary, captaincy, emergency and governance rules.

## Data and security boundaries

The domain engine remains provider-independent. Assessment and evidence tables have no direct anon/authenticated table access. The database decision function is restricted to service_role and atomically records the decision and publishes effective-dated eligibility for approved assessments. The application must configure approved source and reviewer allow-lists; this does not create an external provider integration or public approval endpoint.

All authoritative roster validation must occur server-side. Client-supplied position labels or DPP flags must not override the server-resolved eligibility profile.

## Tests

Tests cover single and dual profiles, explicit primary/secondary ordering, invalid primary positions, historical effective dates, overlapping three-position eligibility, assessment provenance, approval states, configurable review rounds, approved-source enforcement, reviewer authorisation, stale revisions and repeated decisions.
