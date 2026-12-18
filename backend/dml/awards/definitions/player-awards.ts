/** DML Player Awards and global Team of the Week definitions. */
import type { CompetitionMode, AwardCredit } from "./coach-awards";

export type PlayerPosition = "HOK" | "MID" | "EDG" | "HLF" | "CTR" | "WFB";

export interface PlayerPerformance {
  playerId: string;
  franchiseId: string;
  competitionMode: CompetitionMode;
  roundId: string;
  matchId: string;
  position: PlayerPosition;
  baseScore: number;
  eligible: boolean;
}

export interface PlayerAwardWinner {
  playerId: string;
  franchiseId: string;
  metricValue: number;
  awardCode: "MOTR" | "MOTM";
  awardPoints: 2 | 3;
}

export interface TeamOfWeekSelection extends PlayerPerformance {
  positionRank: number;
  selectionType: "starter" | "interchange";
  tiedAtCutoff: boolean;
}

export const PLAYER_AWARD_WEIGHTS = {
  MOTR: 3,
  MOTM: 2,
  TOTW: 1,
} as const;

export const TEAM_OF_WEEK_SLOTS: Readonly<Record<PlayerPosition, number>> = {
  HOK: 1,
  MID: 3,
  EDG: 2,
  HLF: 2,
  CTR: 2,
  WFB: 3,
};

export const TEAM_OF_WEEK_DISPLAY_ORDER: readonly PlayerPosition[] = [
  "WFB", "WFB", "CTR", "CTR", "WFB", "HLF", "HLF",
  "MID", "HOK", "MID", "EDG", "EDG", "MID",
];

export interface PlayerAwardCreditInput {
  competitionMode: CompetitionMode;
  seasonId: string;
  roundId: string;
  winner: PlayerAwardWinner;
  sourceEventId: string;
}

/** PAP and FP are both awarded at the published player-award weight. */
export function playerAwardCredit(input: PlayerAwardCreditInput): AwardCredit {
  return {
    competitionMode: input.competitionMode,
    seasonId: input.seasonId,
    roundId: input.roundId,
    franchiseId: input.winner.franchiseId,
    awardCode: input.winner.awardCode,
    awardPoints: input.winner.awardPoints,
    franchisePoints: input.winner.awardPoints,
    sourceEventId: input.sourceEventId,
  };
}
