# Classic Roster Engine

Validates player identity uniqueness, configured squad capacity, positional limits and salary-cap value. The required composition is 13 starters (HOK × 1, MID × 3, EDG × 2, HLF × 2, CTR × 2, WFB × 3), four interchange (INT) players and four emergency (EMG) players: 21 players total. Classic has its own explicit EMG slots in addition to INT. Numeric salary-cap rules remain supplied by competition configuration.

## Position eligibility
The validator accepts an optional position context containing an effective date, shared position eligibility records and the versioned position catalogue. When supplied, it resolves each player's active eligible positions through the shared dual-position engine and requires the selected roster position to be eligible. Each canonical player remains a single roster member. Without a context, an optional pre-resolved `eligiblePositions` list can be supplied; legacy single-position input remains supported for compatibility. Production callers should supply the context so eligibility is not trusted from client-provided values.
