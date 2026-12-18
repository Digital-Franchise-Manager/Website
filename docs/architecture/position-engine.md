# Position Engine

## Purpose and role
Maintains the shared DRL position catalogue and a player's position eligibility over time. The catalogue is shared reference data; Classic and Draft roster validation remains independently implemented.

## Canonical position catalogue
- HOK — Hooker
- MID — Middle
- EDG — Edge
- HLF — Half
- CTR — Centre
- WFB — Wing Fullback

The required starting composition is HOK × 1, MID × 3, EDG × 2, HLF × 2, CTR × 2 and WFB × 3 (13 starters).

## Operation
Position eligibility is recorded against canonical player ID with effective dates, source and revision. A lookup evaluates records at a requested instant against a versioned catalogue of active positions. Conflicting overlapping periods are rejected. Past eligibility remains available for historical rounds.

## Boundaries
The shared catalogue defines position identity only. Classic and Draft apply their own squad-slot and emergency rules. No scoring, provider integration or persistence is introduced here.
