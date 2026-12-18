import { describe, expect, it } from "vitest";
import { calculateCoachAwards } from "../../../../backend/dml/awards/calculations/coach-award-calculator";

describe("DML Coach Awards", () => {
  const games = [
    { gameId: "g1", roundId: "r1", homeFranchiseId: "A", awayFranchiseId: "B",
      homeTeamBaseScore: 500, awayTeamBaseScore: 400, homeCaptainBaseScore: 50, homeViceCaptainBaseScore: 40,
      awayCaptainBaseScore: 60, awayViceCaptainBaseScore: 50, completed: true },
    { gameId: "g2", roundId: "r1", homeFranchiseId: "C", awayFranchiseId: "D",
      homeTeamBaseScore: 600, awayTeamBaseScore: 300, homeCaptainBaseScore: 70, homeViceCaptainBaseScore: 60,
      awayCaptainBaseScore: 40, awayViceCaptainBaseScore: 30, completed: true },
  ];
  it("awards PotW to the highest C+VC base score, CotM to largest margin, CotR to highest team score", () => {
    const result = calculateCoachAwards(games, [
      { franchiseId: "A", teamBaseScore: 500 }, { franchiseId: "B", teamBaseScore: 400 },
      { franchiseId: "C", teamBaseScore: 600 }, { franchiseId: "D", teamBaseScore: 300 },
    ], "r1");
    expect(result.potw.map((x) => x.franchiseId)).toEqual(["C"]);
    expect(result.cotm.map((x) => x.franchiseId)).toEqual(["C"]);
    expect(result.cotr.map((x) => x.franchiseId)).toEqual(["C"]);
  });
  it("awards full points to every tied winner", () => {
    const result = calculateCoachAwards(games, [
      { franchiseId: "A", teamBaseScore: 600 }, { franchiseId: "C", teamBaseScore: 600 },
    ], "r1");
    expect(result.cotr.map((x) => x.franchiseId).sort()).toEqual(["A", "C"]);
  });
});
