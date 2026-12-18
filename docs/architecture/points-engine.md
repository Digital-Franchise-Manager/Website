# DRL shared Points Engine

## Ownership

The Points Engine is a shared DRL service. Classic Cup and Draft Premiership consume the same player-match result; neither mode owns a separate scoring implementation. The engine has no database, network, provider or publication side effects.

## Deterministic calculation

A calculation is a pure function of the player, match, source-stat snapshot, immutable ruleset and calculation version. It returns component totals, an overall total, publication status and quarantined inputs. Given identical inputs and versions, it returns identical output.

Rulesets are versioned data, not scattered constants. The proposed baseline is in `backend/core/sports/drl/shared/points/points.rules.ts`. Provider event mapping and event definitions remain a separate ingestion responsibility and must be verified before production activation.

## Data quality

- Quantities must be non-negative safe integers.
- Unknown event codes, invalid quantities and duplicate provider record IDs are quarantined.
- A source record ID is used for duplicate detection when supplied; providers without stable record IDs require deterministic deduplication upstream.
- Running metres score one point per complete 10m; eligible in-field kick metres score one per complete 30m. Partial blocks do not round up.
- Corrections must create a new source snapshot and score revision; published history must not be silently overwritten.

## Publication

The result carries `provisional` or `final` status from the caller's validated source-finalisation process. The calculation engine itself does not decide when a provider feed is final and does not persist or publish scores.

## Activation boundary

The current ruleset is a proposed DFM baseline from the Master Blueprint, not a verified copy of proprietary NRL Fantasy scoring internals. Confirm official event definitions, permitted data rights and provider mappings before production activation.
