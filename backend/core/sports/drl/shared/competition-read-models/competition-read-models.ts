export interface CompetitionScoped { readonly competitionId: string; }
export interface FixtureReadRecord extends CompetitionScoped {
  readonly fixtureId: string; readonly round: number; readonly homeTeamId: string; readonly awayTeamId: string;
  readonly venueId?: string | null; readonly scheduledAt?: string | null;
}
export interface MatchReadRecord extends CompetitionScoped {
  readonly matchId: string; readonly status: string;
}
export interface ResultReadRecord extends CompetitionScoped {
  readonly resultId: string; readonly matchId: string; readonly recordedAt: string; readonly revision: number;
}
export interface VenueReadRecord { readonly venueId: string; readonly name: string; }
export interface StandingReadRecord extends CompetitionScoped { readonly teamId: string; readonly rank: number; }
export interface MatchupReadRecord extends CompetitionScoped { readonly round: number; readonly homeTeamId: string; readonly awayTeamId: string; }

export function projectCompetitionFixtures<T extends FixtureReadRecord>(
  competitionId: string, fixtures: readonly T[]
): readonly T[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  return fixtures.filter(row => row.competitionId === competitionId).slice().sort((a,b) => a.round-b.round || (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""));
}
export function projectCompetitionResults<T extends ResultReadRecord>(
  competitionId: string, matches: readonly MatchReadRecord[], results: readonly T[]
): readonly T[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  const completed = new Set(matches.filter(row => row.competitionId === competitionId && row.status === "completed").map(row => row.matchId));
  return results.filter(row => row.competitionId === competitionId && completed.has(row.matchId)).slice().sort((a,b) => a.recordedAt.localeCompare(b.recordedAt) || a.revision-b.revision);
}
export function projectCompetitionVenues<T extends VenueReadRecord>(
  competitionId: string, fixtures: readonly FixtureReadRecord[], venues: readonly T[]
): readonly T[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  const used = new Set(fixtures.filter(row => row.competitionId === competitionId && row.venueId).map(row => row.venueId!));
  return venues.filter(venue => used.has(venue.venueId));
}
export function projectCompetitionStandings<T extends StandingReadRecord>(
  competitionId: string, standings: readonly T[]
): readonly T[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  return standings.filter(row => row.competitionId === competitionId).slice().sort((a,b) => a.rank-b.rank);
}
export function projectCompetitionMatchups<T extends MatchupReadRecord>(
  competitionId: string, round: number, matches: readonly T[]
): readonly T[] {
  if (!competitionId.trim() || !Number.isSafeInteger(round) || round < 1) throw new TypeError("Competition and round scope are required.");
  return matches.filter(row => row.competitionId === competitionId && row.round === round);
}
