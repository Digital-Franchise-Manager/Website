import { describe, expect, it } from "vitest";
import { calculateCoachAwards } from "../../../../backend/dml/awards/calculations/coach-award-calculator";

describe("DML Coach Awards", () => {
  const games = [
    { gameId: "g1", competitionMode: "draft" as const, roundId: "r1", homeFranchiseId: "A", awayFranchiseId: "B",
      homeTeamBaseScore: 500, awayTeamBaseScore: 400, homeCaptainBaseScore: 50, homeViceCaptainBaseScore: 40,
      awayCaptainBaseScore: 60, awayViceCaptainBaseScore: 50, completed: true },
    { gameId: "g2", competitionMode: "draft" as const, roundId: "r1", homeFranchiseId: "C", awayFranchiseId: "D",
      homeTeamBaseScore: 600, awayTeamBaseScore: 300, homeCaptainBaseScore: 70, homeViceCaptainBaseScore: 60,
      awayCaptainBaseScore: 40, awayViceCaptainBaseScore: 30, completed: true },
  ];
  const scores = [
    { competitionMode: "draft" as const, roundId: "r1", franchiseId: "A", teamBaseScore: 500 },
    { competitionMode: "draft" as const, roundId: "r1", franchiseId: "B", teamBaseScore: 400 },
    { competitionMode: "draft" as const, roundId: "r1", franchiseId: "C", teamBaseScore: 600 },
    { competitionMode: "draft" as const, roundId: "r1", franchiseId: "D", teamBaseScore: 300 },
  ];
  it("uses the confirmed PotW, CotM and CotR metrics", () => {
    const result = calculateCoachAwards("draft", games, scores, "r1");
    expect(result.potw.map((x) => x.franchiseId)).toEqual(["C"]);
    expect(result.cotm.map((x) => x.franchiseId)).toEqual(["C"]);
    expect(result.cotr.map((x) => x.franchiseId)).toEqual(["C"]);
  });
  it("awards full points to every tied winner", () => {
    const result = calculateCoachAwards("draft", games, [
      ...scores,
      { competitionMode: "draft", roundId: "r1", franchiseId: "X", teamBaseScore: 600 },
    ], "r1");
    expect(result.cotr.map((x) => x.franchiseId).sort()).toEqual(["C", "X"]);
  });
  it("does not mix Draft and Fantasy games", () => {
    const result = calculateCoachAwards("fantasy", games, scores, "r1");
    expect(result.potw).toEqual([]);
    expect(result.cotr).toEqual([]);
  });
});
