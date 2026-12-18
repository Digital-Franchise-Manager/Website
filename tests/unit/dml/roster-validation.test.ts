import { describe, expect, it } from "vitest";
import { validateClassicRoster } from "../../../backend/dml/classic/roster/classic-roster-validation";
import { validateDraftRoster } from "../../../backend/dml/draft/roster/draft-roster-validation";

describe("Separate Classic and Draft roster validation", () => {
  it("validates Classic squad size and calculates salary-cap team value", () => {
    const players = [
      { playerId: "p1", position: "HOK", price: 300000, eligible: true },
      { playerId: "p2", position: "MID", price: 400000, eligible: true },
    ];
    expect(validateClassicRoster(players, { requiredSquadSize: 2, allowedPositions: ["HOK", "MID"] })).toEqual({ valid: true, teamValue: 700000 });
  });

  it("rejects duplicate players in a Classic squad", () => {
    const players = [
      { playerId: "p1", position: "HOK", price: 300000, eligible: true },
      { playerId: "p1", position: "MID", price: 400000, eligible: true },
    ];
    expect(validateClassicRoster(players, { requiredSquadSize: 2, allowedPositions: ["HOK", "MID"] }).valid).toBe(false);
  });

  it("validates Draft roster capacity without applying Classic pricing", () => {
    const players = [{ playerId: "p1", position: "HOK", eligible: true }];
    expect(validateDraftRoster(players, { rosterLimit: 13 })).toEqual({ valid: true });
    expect(validateDraftRoster(players, { rosterLimit: 0 }).valid).toBe(false);
  });
});
