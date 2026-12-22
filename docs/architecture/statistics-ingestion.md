# DRL historical player statistics and ingestion pipeline

## Purpose and ownership

The ingestion pipeline is a shared DRL service. It prepares canonical player-match statistics for the shared Points Engine. Classic and Draft consume the same normalised statistics and score results; the pipeline does not own mode-specific rosters, leagues, pricing or Draft operations.

## Provider independence

Provider event names and player identifiers are data supplied by an approved adapter/mapping registry. The normaliser does not guess aliases, silently map unknown event names, fetch provider data, or assume permission to use a provider feed.

## Historical source snapshot: NRL Fantasy 2026

The supplied HAR captures contain a player catalogue and round-based fantasy scoring snapshots. A curated import can retain:

- 588 unique player records and provider identity mappings;
- 27 completed rounds and 204 fixtures;
- 6,915 player-round fantasy score/rank records (508 players have at least one score);
- current player status, current price, provider position codes and squad identifiers.

Each player-round fantasy score is associated with the unique fixture for that round and the player's effective squad. Before a transfer's effective round, the original squad identifier is used; from the transfer round onward, the current squad identifier is used. The observed data mapped all 6,915 score records to one fixture, with no missing or ambiguous fixture joins.

**Important limitation:** the captures do not contain event-level match statistics such as tries, tackles, runs or line breaks. The imported values are fantasy points and provider rank only. A mapped score is not proof of player appearance or minutes played. DFM must not label these values as raw player performance statistics.

## Historical preservation and source permissions

Imports must be attributable to a source code, snapshot revision, capture timestamp and content checksum. Source approval defaults to false. The current dataset is staged behind service-role-only access; no browser role receives table grants or RLS policies. Do not expose, republish or use this provider-derived dataset in a public product until the applicable source terms and reuse rights have been reviewed and recorded.

Corrections should be represented by a new source revision. Existing snapshots must not be silently overwritten.

## Privacy boundary

The supplied HAR files also contain unrelated authenticated account, league and request metadata. Those payloads, cookies, authorisation headers, account profile fields and league membership data are excluded. Only whitelisted player, fixture and fantasy-score fields are eligible for import. Raw HAR files must never be committed to the repository or uploaded to the database.

## Classic and Draft separation

The player catalogue, fixtures and historical fantasy-score layer are shared DRL data. Classic and Draft remain independent competition modes; this import does not combine their rosters, leagues, ownership, scoring configuration or transaction rules.
