import { describe, expect, it } from "vitest";
import { processRoundAwards } from "../../../backend/dml/awards/calculations/round-award-processing";
import type { HeadToHeadGame, RoundFranchiseScore } from "../../../backend/dml/awards/definitions/coach-awards";
import type { PlayerPerformance, PlayerPosition } from "../../../backend/dml/awards/definitions/player-awards";

const positions: PlayerPosition[] = [
  "WFB", "WFB", "CTR", "CTR", "WFB", "HLF", "HLF",
  "MID", "HOK", "MID", "EDG", "EDG", "MID",
];

function fixture(mode: "draft" | "fantasy" = "draft") {
  const games: HeadToHeadGame[] = [{
    gameId: "match-1", competitionMode: mode, roundId: "round-1",
    homeFranchiseId: "franchise-a", awayFranchiseId: "franchise-b",
    homeTeamBaseScore: 900, awayTeamBaseScore: 850,
    homeCaptainBaseScore: 100, homeViceCaptainBaseScore: 80,
    awayCaptainBaseScore: 90, awayViceCaptainBaseScore: 70,
    completed: true,
  }];
  const franchiseScores: RoundFranchiseScore[] = [
    { competitionMode: mode, franchiseId: "franchise-a", roundId: "round-1", teamBaseScore: 900 },
    { competitionMode: mode, franchiseId: "franchise-b", roundId: "round-1", teamBaseScore: 850 },
  ];
  const playerPerformances: PlayerPerformance[] = positions.map((position, index) => ({
    playerId: `player-${index + 1}`,
    franchiseId: index % 2 === 0 ? "franchise-a" : "franchise-b",
    competitionMode: mode, roundId: "round-1", matchId: "match-1",
    position, baseScore: 100 - index, eligible: true,
  }));
  return { games, franchiseScores, playerPerformances };
}

describe("processRoundAwards", () => {
  it("creates coach, player and global TotW credits with equal PAP/CAP-to-FP values", () => {
    const data = fixture();
    const result = processRoundAwards({
      competitionMode: "draft", seasonId: "season-1", roundId: "round-1", ...data,
    });

    expect(result.coachCredits.map((credit) => credit.awardCode)).toEqual(
      expect.arrayContaining(["POTW", "COTM", "COTR"]),
    );
    expect(result.playerCredits.map((credit) => credit.awardCode)).toEqual(
      expect.arrayContaining(["MOTR", "MOTM"]),
    );
    expect(result.totwCredits).toHaveLength(13);
    expect(result.totwCredits.every((credit) =>
      credit.awardPoints === 1 && credit.franchisePoints === 1
    )).toBe(true);
    expect(result.allCredits.every((credit) =>
      credit.competitionMode === "draft" && credit.seasonId === "season-1"
    )).toBe(true);
  });

  it("rejects mixed competition modes instead of merging Draft and Fantasy", () => {
    const data = fixture("fantasy");
    expect(() => processRoundAwards({
      competitionMode: "draft", seasonId: "season-1", roundId: "round-1", ...data,
    })).toThrow(/selected mode and round/);
  });

  it("rejects duplicate player performance records within a round", () => {
    const data = fixture();
    data.playerPerformances[1] = { ...data.playerPerformances[1], playerId: data.playerPerformances[0].playerId };
    expect(() => processRoundAwards({
      competitionMode: "draft", seasonId: "season-1", roundId: "round-1", ...data,
    })).toThrow(/exactly one performance record/);
  });
});
