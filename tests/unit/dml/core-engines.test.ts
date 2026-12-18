import { describe, expect, it } from "vitest";
import { calculatePlayerScore } from "../../../backend/dml/shared/scoring/scoring-engine";
import { calculateClassicPlayerPrice } from "../../../backend/dml/classic/pricing/classic-pricing-engine";
import { validateDraftTrade } from "../../../backend/dml/draft/trades/draft-trade-validation";
import { calculateH2HStandings } from "../../../backend/dml/standings/h2h-standings";
import { appendFranchisePointEntries } from "../../../backend/dml/franchise-points/points-ledger";

describe("DFM core engine foundations", () => {
  it("scores configured events deterministically and quarantines unknown events", () => {
    const ruleset = { id: "test", version: "1", effectiveFrom: "2026-01-01", rules: [
      { eventCode: "TRY", pointsPerUnit: 8, unitSize: 1, aggregation: "count" as const },
      { eventCode: "RUN_METRES", pointsPerUnit: 1, unitSize: 10, aggregation: "quantity" as const },
    ] };
    expect(calculatePlayerScore([
      { sourceKey: "a", eventCode: "TRY", quantity: 1 },
      { sourceKey: "b", eventCode: "RUN_METRES", quantity: 99 },
    ], ruleset)).toMatchObject({ status: "scored", total: 17 });
    expect(calculatePlayerScore([{ sourceKey: "x", eventCode: "UNKNOWN", quantity: 1 }], ruleset).status).toBe("quarantined");
  });

  it("requires a complete five-match history and explicit price rounding configuration", () => {
    expect(() => calculateClassicPlayerPrice({
      previousPrice: 500000, recentScores: [50, 40, 30, 20], magicNumber: 10000, appeared: true,
      config: { version: "v1", minimumPrice: 230000, roundingIncrement: 1000, rounding: "nearest" },
    })).toThrow();
  });

  it("requires both Draft franchises to consent and revalidates ownership", () => {
    const offer = { leagueId: "l", offerId: "o", fromFranchiseId: "A", toFranchiseId: "B",
      outgoingPlayerIds: ["p1"], incomingPlayerIds: ["p2"], submittedAt: "2026-01-01T00:00:00Z",
      expiresAt: "2026-01-02T00:00:00Z" };
    const state = { currentOwnerByPlayerId: { p1: "A", p2: "B" }, rosterSizeByFranchiseId: { A: 10, B: 10 },
      rosterLimit: 13, now: "2026-01-01T12:00:00Z" };
    expect(validateDraftTrade(offer, state, { fromParty: true, toParty: false }).valid).toBe(false);
    expect(validateDraftTrade(offer, state, { fromParty: true, toParty: true }).valid).toBe(true);
  });

  it("keeps H2H standings separate and calculates wins, losses and draws", () => {
    const rows = calculateH2HStandings([
      { homeFranchiseId: "A", awayFranchiseId: "B", homeScore: 20, awayScore: 10 },
      { homeFranchiseId: "A", awayFranchiseId: "C", homeScore: 10, awayScore: 10 },
    ]);
    expect(rows.find((x) => x.franchiseId === "A")).toMatchObject({ wins: 1, draws: 1, losses: 0 });
  });

  it("prevents duplicate franchise point source events", () => {
    const entry = { entryId: "e1", franchiseId: "A", sourceEventId: "award-r1", category: "PAP", points: 3, createdAt: "2026-01-01T00:00:00Z" };
    expect(appendFranchisePointEntries([], [entry]).status).toBe("appended");
    expect(appendFranchisePointEntries([entry], [entry]).status).toBe("duplicate");
  });
});
