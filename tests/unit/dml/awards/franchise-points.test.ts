import { describe, expect, it } from "vitest";
import { createMirroredAwardFpTransaction, reverseFranchisePointTransaction } from "../../../../backend/dml/awards/franchise-points/award-point-transactions";
import { buildDraftTradeCredits } from "../../../../backend/dml/awards/franchise-points/point-rules";
import type { AwardCredit } from "../../../../backend/dml/awards/definitions/coach-awards";

describe("DML award Franchise Points", () => {
  const credit: AwardCredit = {
    competitionMode: "draft", seasonId: "s1", roundId: "r1", franchiseId: "f1",
    awardCode: "COTR", awardPoints: 3, franchisePoints: 3, sourceEventId: "evt1",
  };
  it("mirrors PAP/CAP award points into equal FP", () => {
    expect(createMirroredAwardFpTransaction(credit, "tx1").franchisePoints).toBe(3);
  });
  it("creates a reversal rather than mutating the original", () => {
    const original = createMirroredAwardFpTransaction(credit, "tx1");
    const reversal = reverseFranchisePointTransaction(original, "tx2");
    expect(original.status).toBe("confirmed");
    expect(reversal.franchisePoints).toBe(-3);
    expect(reversal.reversesTransactionId).toBe("tx1");
  });
  it("awards Draft franchise-to-franchise trade FP to both franchises", () => {
    expect(buildDraftTradeCredits("franchise-to-franchise", "A", "B")).toEqual([
      { franchiseId: "A", points: 3, tradeType: "franchise-to-franchise" },
      { franchiseId: "B", points: 3, tradeType: "franchise-to-franchise" },
    ]);
  });
  it("awards Draft restricted free-agent trade FP to both franchises", () => {
    expect(buildDraftTradeCredits("restricted-free-agent", "A", "B").map((x) => x.points)).toEqual([2, 2]);
  });
  it("awards Draft free-agent trade FP to both franchises", () => {
    expect(buildDraftTradeCredits("free-agent", "A", "B").map((x) => x.points)).toEqual([1, 1]);
  });
  it("rejects self-trades and missing franchise identities", () => {
    expect(() => buildDraftTradeCredits("free-agent", "A", "A")).toThrow();
    expect(() => buildDraftTradeCredits("free-agent", "", "B")).toThrow();
  });
});
