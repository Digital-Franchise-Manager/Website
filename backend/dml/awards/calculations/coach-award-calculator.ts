import {
  COACH_AWARD_WEIGHTS,
  type CompetitionMode,
  type CoachAwardResults,
  type CoachAwardWinner,
  type HeadToHeadGame,
  type RoundFranchiseScore,
} from "../definitions/coach-awards";

function tiedHighest<T>(items: T[], value: (item: T) => number): T[] {
  if (items.length === 0) return [];
  const max = Math.max(...items.map(value));
  return items.filter((item) => value(item) === max);
}

export function calculateCoachAwards(
  mode: CompetitionMode,
  games: HeadToHeadGame[],
  roundScores: RoundFranchiseScore[],
  expectedRoundId: string,
): CoachAwardResults {
  const completed = games.filter((g) =>
    g.completed && g.roundId === expectedRoundId && g.competitionMode === mode
  );
  if (completed.length === 0) return { potw: [], cotm: [], cotr: [] };

  const captaincy = completed.flatMap((g) => [
    { franchiseId: g.homeFranchiseId, value: g.homeCaptainBaseScore + g.homeViceCaptainBaseScore },
    { franchiseId: g.awayFranchiseId, value: g.awayCaptainBaseScore + g.awayViceCaptainBaseScore },
  ]);
  const potw = tiedHighest(captaincy, (x) => x.value).map((x): CoachAwardWinner => ({
    franchiseId: x.franchiseId, metricValue: x.value, awardCode: "POTW", awardPoints: COACH_AWARD_WEIGHTS.POTW,
  }));

  const margins = completed.flatMap((g) => {
    if (g.homeTeamBaseScore === g.awayTeamBaseScore) return [];
    return [{
      franchiseId: g.homeTeamBaseScore > g.awayTeamBaseScore ? g.homeFranchiseId : g.awayFranchiseId,
      value: Math.abs(g.homeTeamBaseScore - g.awayTeamBaseScore),
    }];
  });
  const cotm = tiedHighest(margins, (x) => x.value).map((x): CoachAwardWinner => ({
    franchiseId: x.franchiseId, metricValue: x.value, awardCode: "COTM", awardPoints: COACH_AWARD_WEIGHTS.COTM,
  }));

  const validScores = roundScores.filter((s) =>
    s.competitionMode === mode && s.roundId === expectedRoundId &&
    Number.isFinite(s.teamBaseScore) && s.teamBaseScore >= 0
  );
  const cotr = tiedHighest(validScores, (x) => x.teamBaseScore).map((x): CoachAwardWinner => ({
    franchiseId: x.franchiseId, metricValue: x.teamBaseScore, awardCode: "COTR", awardPoints: COACH_AWARD_WEIGHTS.COTR,
  }));
  return { potw, cotm, cotr };
}
