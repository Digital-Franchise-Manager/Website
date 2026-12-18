import { describe, expect, it } from "vitest";
import { calculateManOfMatch, calculateManOfRound } from "../../../../backend/dml/awards/calculations/player-award-calculator";
import { selectGlobalTeamOfWeek, teamOfWeekFranchiseCredits } from "../../../../backend/dml/awards/calculations/team-of-the-week";

const player = (playerId: string, franchiseId: string, position: "HOK"|"MID"|"EDG"|"HLF"|"CTR"|"WFB", score: number, competitionMode: "draft"|"fantasy" = "draft") => ({
  playerId, franchiseId, position, baseScore: score, eligible: true,
  competitionMode, roundId: "r1", matchId: "m1",
});

describe("DML Player Awards", () => {
  it("returns all tied MotR and MotM players", () => {
    const players = [player("p1", "A", "WFB", 80), player("p2", "B", "MID", 80)];
    expect(calculateManOfRound("draft", players, "r1")).toHaveLength(2);
    expect(calculateManOfMatch("draft", players, "m1")).toHaveLength(2);
  });
  it("does not mix Draft and Fantasy player performances", () => {
    const players = [player("d", "A", "WFB", 80), player("f", "B", "WFB", 100, "fantasy")];
    expect(calculateManOfRound("draft", players, "r1").map((x) => x.playerId)).toEqual(["d"]);
  });
  it("selects a global positional TotW and credits 1 PAP and 1 FP per selection", () => {
    const players = [
      player("h1", "A", "HOK", 70),
      ...[90, 80, 70].map((score, i) => player("m"+i, i % 2 ? "B" : "A", "MID", score)),
      ...[90, 80].map((score, i) => player("e"+i, "C", "EDG", score)),
      ...[90, 80].map((score, i) => player("l"+i, "D", "HLF", score)),
      ...[90, 80].map((score, i) => player("c"+i, "E", "CTR", score)),
      ...[90, 80, 70].map((score, i) => player("w"+i, "F", "WFB", score)),
    ];
    const selections = selectGlobalTeamOfWeek("draft", players, "r1");
    expect(selections).toHaveLength(13);
    const credits = teamOfWeekFranchiseCredits(selections);
    expect([...credits.values()].reduce((n, x) => n + x.pap, 0)).toBe(13);
    expect([...credits.values()].reduce((n, x) => n + x.fp, 0)).toBe(13);
  });
  it("includes every player tied at the final position slot", () => {
    const players = [
      player("h", "A", "HOK", 50),
      ...[90, 80, 70, 70].map((score, i) => player("m"+i, "A", "MID", score)),
      ...[90, 80].map((score, i) => player("e"+i, "A", "EDG", score)),
      ...[90, 80].map((score, i) => player("l"+i, "A", "HLF", score)),
      ...[90, 80].map((score, i) => player("c"+i, "A", "CTR", score)),
      ...[90, 80, 70].map((score, i) => player("w"+i, "A", "WFB", score)),
    ];
    const selections = selectGlobalTeamOfWeek("draft", players, "r1");
    expect(selections.filter((x) => x.position === "MID")).toHaveLength(4);
    expect(selections.filter((x) => x.selectionType === "interchange")).toHaveLength(1);
  });
});
