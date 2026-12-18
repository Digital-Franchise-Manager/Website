# DML Round Award Processing

## Purpose

The round award processor coordinates the existing DML Coach Awards, Player Awards and global Team of the Week calculators for one competition mode and one round. It produces award-credit records for the application/persistence layer; it does not write to a database or confirm awards.

## Competition isolation

Call `processRoundAwards` once for DML Draft and separately for DML Fantasy. The processor rejects game, franchise-score or player-performance records that do not match the selected mode and round. It does not merge Draft and Fantasy results.

## Processing sequence

1. Validate the selected mode, season and round identifiers.
2. Validate that all supplied records belong to the selected mode and round.
3. Reject duplicate player performance records within the mode and round.
4. Calculate Coach Awards (PotW, CotM and CotR) using the existing award calculator.
5. Calculate Man of the Round and Man of the Match awards.
6. Select the global positional Team of the Week for the selected mode and round.
7. Convert each award result into an `AwardCredit`.
8. Verify that generated source-event identifiers are unique within the result.
9. Return separate Coach, Player and TotW credit collections plus the combined collection.

## Points rules represented

- Coach Award CAP is mirrored to equal Franchise Points.
- MotR and MotM PAP are mirrored to equal Franchise Points.
- Each qualifying global TotW player selection produces 1 PAP and 1 FP for that player's franchise.
- A tie at a positional TotW cutoff remains a qualifying selection; additional tied players are represented as interchange selections by the TotW selector.
- Weekly award ties retain full award value for every tied winner.

## Persistence boundary

The returned credits are calculation output only. A production application service must persist the PAP/CAP and FP effects atomically, enforce database-level idempotency for source-event identifiers, retain actor/source/reason/timestamp provenance, and support auditable reversals. A failed persistence transaction must not leave PAP/CAP updated without its matching FP credit, or vice versa.

## Inputs and assumptions

- Player performances supplied to this processor are already normalised to base scores.
- Each player has one performance record per selected competition mode and round.
- Match identifiers in the supplied games identify the matches eligible for MotM processing.
- The caller supplies the complete competition-wide eligible player population for global TotW, not only one franchise's players or one H2H fixture.
- The caller controls when a round is ready for calculation and when results may be confirmed.

## Not implemented here

- Database schema, transactions, row-level security or persistence.
- Provider ingestion, score calculation or base-score normalisation.
- Award confirmation workflow, admin permissions or correction UI.
- Annual award selection formulas.
- Season-end ladder ordering and unresolved tie-breaks.
- Draw Franchise Point recipient allocation.
- Frontend/API integration or production deployment.

## Files

- `backend/dml/awards/calculations/round-award-processing.ts`
- `backend/dml/awards/calculations/coach-award-calculator.ts`
- `backend/dml/awards/calculations/player-award-calculator.ts`
- `backend/dml/awards/calculations/team-of-the-week.ts`
- `backend/dml/awards/definitions/coach-awards.ts`
- `backend/dml/awards/definitions/player-awards.ts`
- `tests/unit/dml/round-award-processing.test.ts`
