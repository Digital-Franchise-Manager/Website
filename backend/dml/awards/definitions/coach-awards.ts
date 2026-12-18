/** DML Coach Awards: Draft and Fantasy are calculated independently. */
export type CompetitionMode = "draft" | "fantasy";
export type AwardStatus = "pending" | "calculated" | "confirmed" | "corrected" | "reversed";

export interface AwardCredit {
  competitionMode: CompetitionMode;
  seasonId: string;
  roundId: string;
  franchiseId: string;
  awardCode: "POTW" | "COTM" | "COTR" | "MOTR" | "MOTM" | "TOTW";
  awardPoints: number;
  franchisePoints: number;
  sourceEventId: string;
}

export interface HeadToHeadGame {
  gameId: string;
  roundId: string;
  homeFranchiseId: string;
  awayFranchiseId: string;
  homeTeamBaseScore: number;
  awayTeamBaseScore: number;
  homeCaptainBaseScore: number;
  homeViceCaptainBaseScore: number;
  awayCaptainBaseScore: number;
  awayViceCaptainBaseScore: number;
  completed: boolean;
}

export interface RoundFranchiseScore {
  franchiseId: string;
  teamBaseScore: number;
}

export interface CoachAwardWinner {
  franchiseId: string;
  metricValue: number;
  awardCode: "POTW" | "COTM" | "COTR";
  awardPoints: 1 | 2 | 3;
}

export interface CoachAwardResults {
  potw: CoachAwardWinner[];
  cotm: CoachAwardWinner[];
  cotr: CoachAwardWinner[];
}

/**
 * Coach award definitions:
 * POTW = highest C + VC base score across all H2H games in the round (1).
 * COTM = largest winning margin across all completed H2H games in the round (2).
 * COTR = highest franchise team base score across the round (3).
 * All exact ties receive the full award.
 */
export const COACH_AWARD_WEIGHTS = {
  POTW: 1,
  COTM: 2,
  COTR: 3,
} as const;

export function coachAwardCredits(
  mode: CompetitionMode,
  seasonId: string,
  roundId: string,
  winners: CoachAwardWinner[],
  sourceEventId: string,
): AwardCredit[] {
  return winners.map((winner) => ({
    competitionMode: mode,
    seasonId,
    roundId,
    franchiseId: winner.franchiseId,
    awardCode: winner.awardCode,
    awardPoints: winner.awardPoints,
    franchisePoints: winner.awardPoints,
    sourceEventId,
  }));
}
