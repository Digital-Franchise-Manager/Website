import type { PositionEligibility } from "../positions/position.types.js";
import { validatePositionEligibility } from "../positions/position.validation.js";

export function validateDualPositionEligibility(rows: readonly PositionEligibility[]): void {
  validatePositionEligibility(rows);
  const players = new Map<string, PositionEligibility[]>();
  for (const row of rows) {
    const list = players.get(row.playerId) ?? [];
    list.push(row);
    players.set(row.playerId, list);
  }

  for (const [playerId, playerRows] of players) {
    // Every change point is a possible point at which the active position
    // count increases. Checking each start catches three-way overlaps while
    // allowing sequential historical classifications.
    for (const changePoint of playerRows) {
      const at = Date.parse(changePoint.effectiveFrom);
      const active = new Set(
        playerRows
          .filter(row => Date.parse(row.effectiveFrom) <= at &&
            (row.effectiveTo == null || at <= Date.parse(row.effectiveTo)))
          .map(row => row.positionCode)
      );
      if (active.size > 2) {
        throw new RangeError(`Player ${playerId} cannot hold more than two simultaneous eligible positions`);
      }
    }
  }
}
