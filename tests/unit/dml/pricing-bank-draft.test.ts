import { describe, expect, it } from "vitest";
import { calculateMagicNumber, estimateBreakEven } from "../../../backend/dml/classic/pricing/classic-price-calibration";
import { appendClassicBankEntries, buildClassicBankReversal, calculateClassicBankBalance } from "../../../backend/dml/classic/bank/classic-bank-ledger";
import { validateDraftPick } from "../../../backend/dml/draft/draft-room/draft-pick-execution";
import { createScoreRevision } from "../../../backend/dml/shared/scoring/score-revisions";

describe("DFM pricing, Bank, Draft Room and score revision foundations", () => {
  it("calculates Magic Number from one aligned snapshot population", () => {
    expect(calculateMagicNumber({ snapshotId: "r1", eligiblePlayerValues: [500000, 400000], eligibleFantasyPoints: [50, 40] })).toBe(10000);
  });

  it("rejects inconsistent or zero-point Magic Number populations", () => {
    expect(() => calculateMagicNumber({ snapshotId: "r1", eligiblePlayerValues: [500000], eligibleFantasyPoints: [] })).toThrow();
    expect(() => calculateMagicNumber({ snapshotId: "r1", eligiblePlayerValues: [500000], eligibleFantasyPoints: [0] })).toThrow();
  });

  it("calculates the preliminary break-even estimate", () => {
    expect(estimateBreakEven({ openingPrice: 500000, magicNumber: 10000, previousScoresG2ToG5: [50, 40, 30, 20] })).toBeCloseTo(114);
  });

  it("appends Bank entries, calculates balance and reverses without rewriting history", () => {
    const entry = { entryId: "e1", leagueId: "l1", franchiseId: "A", transactionId: "t1", sourceEventId: "trade-1", amount: -25000, createdAt: "2026-01-01T00:00:00Z" };
    const ledger = appendClassicBankEntries([], [entry]);
    expect(calculateClassicBankBalance(ledger, "l1", "A")).toBe(-25000);
    const reversal = buildClassicBankReversal(entry, { entryId: "e2", leagueId: "l1", franchiseId: "A", transactionId: "t2", sourceEventId: "reversal-1", createdAt: "2026-01-02T00:00:00Z" });
    expect(calculateClassicBankBalance([...ledger, reversal], "l1", "A")).toBe(0);
    expect(ledger).toHaveLength(1);
  });

  it("validates Draft picks against turn, deadline, capacity and player availability", () => {
    const command = { leagueId: "l1", franchiseId: "A", playerId: "p1", expectedPickNumber: 4, now: "2026-01-01T00:00:00Z" };
    const state = { currentPickNumber: 4, currentFranchiseId: "A", pickDeadline: "2026-01-01T00:01:00Z", rosterSize: 4, rosterLimit: 13, draftedPlayerIds: [] };
    expect(validateDraftPick(command, state)).toMatchObject({ accepted: true, nextPickNumber: 5 });
    expect(validateDraftPick(command, { ...state, draftedPlayerIds: ["p1"] }).accepted).toBe(false);
  });

  it("creates append-only score revisions and requires correction reasons", () => {
    const first = createScoreRevision(undefined, { playerId: "p1", matchId: "m1", rulesetId: "s1", sourceSnapshotId: "src1", total: 50, status: "final", calculatedAt: "2026-01-01T00:00:00Z" });
    expect(first.revision).toBe(1);
    expect(() => createScoreRevision(first, { playerId: "p1", matchId: "m1", rulesetId: "s1", sourceSnapshotId: "src2", total: 55, status: "corrected", calculatedAt: "2026-01-02T00:00:00Z" })).toThrow();
    expect(createScoreRevision(first, { playerId: "p1", matchId: "m1", rulesetId: "s1", sourceSnapshotId: "src2", total: 55, status: "corrected", correctionReason: "Provider correction", calculatedAt: "2026-01-02T00:00:00Z" })).toMatchObject({ revision: 2, previousRevision: 1 });
  });
});
