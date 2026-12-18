import { describe, expect, it } from "vitest";
import { compareFinalCoachTieBreak } from "../../../../backend/dml/awards/definitions/annual-awards";

describe("DML coach final tie-break", () => {
  it("uses CotR, then CotM, then PotW counts before franchise rank", () => {
    const a = { franchiseId: "A", cotrAwards: 2, cotmAwards: 1, potwAwards: 0, franchiseRank: 4 };
    const b = { franchiseId: "B", cotrAwards: 1, cotmAwards: 9, potwAwards: 9, franchiseRank: 1 };
    expect(compareFinalCoachTieBreak(a, b)).toBeLessThan(0);
  });
  it("uses the better franchise rank when award counts are tied", () => {
    const a = { franchiseId: "A", cotrAwards: 1, cotmAwards: 2, potwAwards: 3, franchiseRank: 2 };
    const b = { franchiseId: "B", cotrAwards: 1, cotmAwards: 2, potwAwards: 3, franchiseRank: 5 };
    expect(compareFinalCoachTieBreak(a, b)).toBeLessThan(0);
  });
  it("rejects invalid franchise ranks", () => {
    expect(() => compareFinalCoachTieBreak(
      { franchiseId: "A", cotrAwards: 0, cotmAwards: 0, potwAwards: 0, franchiseRank: 0 },
      { franchiseId: "B", cotrAwards: 0, cotmAwards: 0, potwAwards: 0, franchiseRank: 1 },
    )).toThrow();
  });
});
