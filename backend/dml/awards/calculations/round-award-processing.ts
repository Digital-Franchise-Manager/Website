import type { AwardCredit, CompetitionMode, HeadToHeadGame, RoundFranchiseScore } from "../definitions/coach-awards";
import { coachAwardCredits } from "../definitions/coach-awards";
import type { PlayerPerformance } from "../definitions/player-awards";
import { playerAwardCredit } from "../definitions/player-awards";
import { calculateCoachAwards } from "./coach-award-calculator";
import { calculateManOfMatch, calculateManOfRound } from "./player-award-calculator";
import { selectGlobalTeamOfWeek } from "./team-of-the-week";

export interface RoundAwardProcessingInput {
  competitionMode: CompetitionMode;
  seasonId: string;
  roundId: string;
  games: readonly HeadToHeadGame[];
  franchiseScores: readonly RoundFranchiseScore[];
  playerPerformances: readonly PlayerPerformance[];
}

export interface RoundAwardProcessingResult {
  competitionMode: CompetitionMode;
  seasonId: string;
  roundId: string;
  coachCredits: readonly AwardCredit[];
  playerCredits: readonly AwardCredit[];
  totwCredits: readonly AwardCredit[];
  allCredits: readonly AwardCredit[];
}

/**
 * Coordinates one mode and one round only. Draft and Fantasy must be invoked
 * separately; the function rejects mixed-mode inputs rather than combining them.
 * Credits are calculated outputs only. Persistence/confirmation belongs to the
 * transactional application layer.
 */
export function processRoundAwards(input: RoundAwardProcessingInput): RoundAwardProcessingResult {
  const { competitionMode, seasonId, roundId } = input;
  if (!competitionMode || !seasonId.trim() || !roundId.trim()) {
    throw new Error("Competition mode, season ID and round ID are required.");
  }
  if (input.games.some((game) => game.competitionMode !== competitionMode || game.roundId !== roundId)) {
    throw new Error("Head-to-head games must belong to the selected mode and round.");
  }
  if (input.franchiseScores.some((score) => score.competitionMode !== competitionMode || score.roundId !== roundId)) {
    throw new Error("Franchise scores must belong to the selected mode and round.");
  }
  if (input.playerPerformances.some((performance) =>
    performance.competitionMode !== competitionMode || performance.roundId !== roundId
  )) {
    throw new Error("Player performances must belong to the selected mode and round.");
  }

  const playerKeys = new Set<string>();
  for (const performance of input.playerPerformances) {
    const key = performance.playerId;
    if (!key.trim() || playerKeys.has(key)) {
      throw new Error("Each player must have exactly one performance record per mode and round.");
    }
    playerKeys.add(key);
  }

  const coachResults = calculateCoachAwards(competitionMode, [...input.games], [...input.franchiseScores], roundId);
  const coachWinners = [...coachResults.potw, ...coachResults.cotm, ...coachResults.cotr];
  const coachCredits = coachAwardCredits(
    competitionMode, seasonId, roundId, coachWinners,
    `coach-awards:${competitionMode}:${seasonId}:${roundId}`,
  ).map((credit) => ({
    ...credit,
    sourceEventId: `${credit.sourceEventId}:${credit.awardCode}:${credit.franchiseId}`,
  }));

  const playerWinners = [
    ...calculateManOfRound(competitionMode, [...input.playerPerformances], roundId),
    ...[...new Set(input.games.map((game) => game.gameId))].flatMap((matchId) =>
      calculateManOfMatch(competitionMode, [...input.playerPerformances], matchId)
    ),
  ];
  const playerCredits = playerWinners.map((winner) => playerAwardCredit({
    competitionMode, seasonId, roundId, winner,
    sourceEventId: `player-award:${competitionMode}:${seasonId}:${roundId}:${winner.awardCode}:${winner.playerId}`,
  }));

  const selections = selectGlobalTeamOfWeek(competitionMode, [...input.playerPerformances], roundId);
  const totwCredits = selections.map((selection): AwardCredit => ({
    competitionMode,
    seasonId,
    roundId,
    franchiseId: selection.franchiseId,
    awardCode: "TOTW",
    awardPoints: 1,
    franchisePoints: 1,
    sourceEventId: `totw:${competitionMode}:${seasonId}:${roundId}:${selection.playerId}`,
  }));

  const allCredits = [...coachCredits, ...playerCredits, ...totwCredits];
  const sourceIds = new Set<string>();
  for (const credit of allCredits) {
    if (sourceIds.has(credit.sourceEventId)) {
      throw new Error(`Duplicate award source event ID: ${credit.sourceEventId}`);
    }
    sourceIds.add(credit.sourceEventId);
  }

  return {
    competitionMode, seasonId, roundId,
    coachCredits, playerCredits, totwCredits, allCredits,
  };
}
