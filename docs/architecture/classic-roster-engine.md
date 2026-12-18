# Classic Roster Engine

Validates player identity uniqueness, configured squad capacity, positional limits and salary-cap value. The required composition is 13 starters (HOK × 1, MID × 3, EDG × 2, HLF × 2, CTR × 2, WFB × 3), four interchange (INT) players and four emergency (EMG) players: 21 players total. Classic has its own explicit EMG slots in addition to INT. Numeric salary-cap rules remain supplied by competition configuration.

## Position eligibility
Each roster player may include the shared dual-position engine's effective-date-resolved `eligiblePositions`. When supplied, the selected `position` must be a member of that list. A player remains a single roster member and cannot occupy two slots. Legacy single-position records remain accepted when no eligibility list is supplied; callers integrating the shared engine should always supply the resolved list.
