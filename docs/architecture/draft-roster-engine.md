# Draft Roster Engine

Validates league-scoped roster ownership, unique player membership, configured squad capacity and positional limits. The required composition is 13 starters (HOK × 1, MID × 3, EDG × 2, HLF × 2, CTR × 2, WFB × 3) plus four interchange (INT) players: 17 players total. Draft has no additional EMG players; each INT player has an independent emergency-selected on/off flag.

## Position eligibility
The validator accepts an optional position context containing an effective date, shared position eligibility records and the versioned position catalogue. When supplied, it resolves each player's active eligible positions through the shared dual-position engine and requires the selected roster position to be eligible. Each canonical player remains a single roster member. Without a context, an optional pre-resolved `eligiblePositions` list can be supplied; legacy single-position input remains supported for compatibility. Production callers should supply the context so eligibility is not trusted from client-provided values.
