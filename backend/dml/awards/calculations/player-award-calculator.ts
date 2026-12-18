import type { PlayerPerformance, PlayerAwardWinner } from "../definitions/player-awards";

function winnersAtMaximum(
  performances: PlayerPerformance[],
  awardCode: "MOTR" | "MOTM",
  scope: (p: PlayerPerformance) => boolean,
  awardPoints: 2 | 3,
): PlayerAwardWinner[] {
  const eligible = performances.filter((p) => p.eligible && scope(p) && Number.isFinite(p.baseScore) && p.baseScore >= 0);
  if (!eligible.length) return [];
  const highest = Math.max(...eligible.map((p) => p.baseScore));
  return eligible.filter((p) => p.baseScore === highest).map((p) => ({
    playerId: p.playerId,
    franchiseId: p.franchiseId,
    metricValue: p.baseScore,
    awardCode,
    awardPoints,
  }));
}

export function calculateManOfRound(performances: PlayerPerformance[], roundId: string): PlayerAwardWinner[] {
  return winnersAtMaximum(performances, "MOTR", (p) => p.roundId === roundId, 3);
}

export function calculateManOfMatch(performances: PlayerPerformance[], matchId: string): PlayerAwardWinner[] {
  return winnersAtMaximum(performances, "MOTM", (p) => p.matchId === matchId, 2);
}
