import type {
  DrlFixtureRecord, DrlMatchRecord, DrlMatchupRecord, DrlReadModelEnvelope,
  DrlResultRecord, DrlStandingRecord, DrlVenueRecord
} from "../../../../../packages/contracts/src/sports/drl/shared/competition-data.js";

export function projectCompetitionFixtures(
  competitionId: string,
  fixtures: readonly DrlFixtureRecord[]
): readonly DrlFixtureRecord[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  return fixtures.filter(row => row.competitionId === competitionId).slice().sort((a,b) => a.round-b.round || (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""));
}
export function projectCompetitionResults(
  competitionId: string,
  matches: readonly DrlMatchRecord[],
  results: readonly DrlResultRecord[]
): readonly DrlResultRecord[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  const completed = new Set(matches.filter(row => row.competitionId === competitionId && row.status === "completed").map(row => row.matchId));
  return results.filter(row => row.competitionId === competitionId && completed.has(row.matchId)).slice().sort((a,b) => a.recordedAt.localeCompare(b.recordedAt) || a.revision-b.revision);
}
export function projectCompetitionVenues(
  competitionId: string,
  fixtures: readonly DrlFixtureRecord[],
  venues: readonly DrlVenueRecord[]
): readonly DrlVenueRecord[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  const used = new Set(fixtures.filter(row => row.competitionId === competitionId && row.venueId).map(row => row.venueId!));
  return venues.filter(venue => used.has(venue.venueId));
}
export function projectCompetitionStandings(
  competitionId: string,
  standings: readonly DrlStandingRecord[]
): readonly DrlStandingRecord[] {
  if (!competitionId.trim()) throw new TypeError("Competition scope is required.");
  return standings.filter(row => row.competitionId === competitionId).slice().sort((a,b) => a.rank-b.rank);
}
export function projectCompetitionMatchups(
  competitionId: string,
  round: number,
  matches: readonly DrlMatchupRecord[]
): readonly DrlMatchupRecord[] {
  if (!competitionId.trim() || !Number.isSafeInteger(round) || round < 1) throw new TypeError("Competition and round scope are required.");
  return matches.filter(row => row.competitionId === competitionId && row.round === round);
}
export function createReadModelEnvelope<T>(input: DrlReadModelEnvelope<T>): DrlReadModelEnvelope<T> {
  if (input.state !== "available" && input.records.length) throw new TypeError("Non-available read models cannot contain records.");
  return Object.freeze({ ...input, records: Object.freeze([...input.records]) });
}
