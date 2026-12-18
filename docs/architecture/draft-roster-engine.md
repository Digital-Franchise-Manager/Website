# Draft Roster Engine

Validates league-scoped roster ownership, unique player membership, configured squad capacity and positional limits. The required composition is 13 starters (HOK × 1, MID × 3, EDG × 2, HLF × 2, CTR × 2, WFB × 3) plus four interchange (INT) players: 17 players total. Draft has no additional EMG players; each INT player has an independent emergency-selected on/off flag.

## Position eligibility
Each roster player may include the shared dual-position engine's effective-date-resolved `eligiblePositions`. When supplied, the selected `position` must be a member of that list. A player remains a single roster member and cannot occupy two slots. Legacy single-position records remain accepted when no eligibility list is supplied; callers integrating the shared engine should always supply the resolved list.
