# DFM data contracts

## Account identity

Private account profile data is represented separately from public franchise
identity. Email, date of birth and postcode must never be included in public
franchise projections. Collect and return only attributes required for a
stated product purpose.

## Franchise identity

A public franchise projection is deliberately narrow. It contains a
franchise identifier, display name and explicitly public branding only.
Ownership metadata, account details, wallet/treasury data and security
metadata are excluded. Additional public fields require a documented
privacy decision.

The current one-franchise-per-account rule must be enforced by both the
database constraint and server-side ownership checks when persistence is
implemented.

## DRL shared data

Shared contracts own canonical player identity, provider mappings, source
provenance, normalised statistics and player-match fantasy score records.
Provider player IDs are external identifiers; display names are not keys.
Unverified new mappings remain pending. Effective-dated attributes and
source snapshots preserve reproducibility.

The same player, match and scoring ruleset must resolve to the same shared
player score for both modes.

## Classic ownership

Classic owns its roster, leagues, fantasy Bank, player prices, trades,
fixtures, standings, awards, newsroom and history. Classic-only price and
Bank concepts are defined only in the Classic contract module.

## Draft ownership

Draft owns its roster, leagues, draft order, picks, waivers, free agents,
transactions, standings, awards, newsroom and history. Draft player
ownership is unique within a Draft league. Draft contracts do not contain
Classic prices, Magic Number, break-even or Classic fantasy Bank.

## Historical integrity

Published scores must be reproducible from versioned scoring configuration
and source-stat snapshots. Corrections preserve the original value, corrected
value, reason, source, timestamp and actor. Published history is not silently
rewritten.

## Unresolved decisions

No production numeric rules are inferred here. Squad sizes, position limits,
salary cap, captain rules, lockout, trade limits, Draft timer, autodraft,
waiver processing, league sizes, finals, tiebreaks and award criteria remain
decision-register items pending authoritative approval.
