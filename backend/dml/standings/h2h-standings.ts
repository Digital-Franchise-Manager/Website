export type MatchResult = Readonly<{
  homeFranchiseId: string;
  awayFranchiseId: string;
  homeScore: number;
  awayScore: number;
}>;

export type FranchiseStanding = Readonly<{
  franchiseId: string;
  wins: number;
  losses: number;
  draws: number;
  pointsFor: number;
  pointsAgainst: number;
}>;

export function calculateH2HStandings(matches: readonly MatchResult[]): FranchiseStanding[] {
  const rows = new Map<string, { wins: number; losses: number; draws: number; pointsFor: number; pointsAgainst: number }>();
  const row = (id: string) => {
    let value = rows.get(id);
    if (!value) {
      value = { wins: 0, losses: 0, draws: 0, pointsFor: 0, pointsAgainst: 0 };
      rows.set(id, value);
    }
    return value;
  };

  for (const match of matches) {
    if (!Number.isFinite(match.homeScore) || !Number.isFinite(match.awayScore)) {
      throw new Error("Match scores must be finite numbers");
    }
    const home = row(match.homeFranchiseId);
    const away = row(match.awayFranchiseId);
    home.pointsFor += match.homeScore;
    home.pointsAgainst += match.awayScore;
    away.pointsFor += match.awayScore;
    away.pointsAgainst += match.homeScore;

    if (match.homeScore > match.awayScore) { home.wins++; away.losses++; }
    else if (match.homeScore < match.awayScore) { away.wins++; home.losses++; }
    else { home.draws++; away.draws++; }
  }

  return [...rows.entries()].map(([franchiseId, value]) => ({ franchiseId, ...value }));
}
