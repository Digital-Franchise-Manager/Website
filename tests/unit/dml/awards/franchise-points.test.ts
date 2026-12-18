import { describe, expect, it } from "vitest";
import { createMirroredAwardFpTransaction, reverseFranchisePointTransaction } from "../../../../backend/dml/awards/franchise-points/award-point-transactions";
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
});
