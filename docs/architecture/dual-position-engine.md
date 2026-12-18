# Dual-Position Player Engine

## Purpose
Resolves a canonical player's active eligible position profile at a requested instant, using the shared effective-dated position eligibility records and versioned position catalogue.

## Rules
- A player may have zero, one or two active eligible positions at the same instant.
- Two active eligible positions produce a dual-position profile.
- More than two simultaneous active eligible positions are rejected.
- Position eligibility remains attached to the same canonical player ID; no duplicate player identity is created.
- Each position retains its own effective dates, source and revision.
- The engine does not rank primary versus secondary position; the returned position codes are deterministic and sorted by the shared position engine.

## Roster integration
Both Classic and Draft roster validators accept a position context with the effective date, eligibility records and position catalogue. They resolve each player's active profile through this engine and validate the selected roster slot against it. Callers should provide the date applicable to the roster's competition round. A player cannot be rostered twice because both roster engines enforce unique canonical player IDs.

## Integration boundaries
Classic and Draft retain independent roster composition, squad, salary and emergency rules. This engine does not infer provider eligibility or persist records.
