export type DrlCompetitionMode = "classic" | "draft";
export type DrlMatchStatus = "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
export type DrlPublicationStatus = "provisional" | "final";
export type DrlDataState = "available" | "empty" | "stale" | "unavailable" | "error";

export interface DrlDataProvenance {
  readonly sourceCode: string;
  readonly sourceRevision: string;
  readonly snapshotId: string;
  readonly capturedAt: string;
  readonly verifiedAt?: string | null;
}
export interface DrlVenueRecord {
  readonly venueId: string;
  readonly name: string;
  readonly suburb?: string | null;
  readonly region?: string | null;
  readonly countryCode?: string | null;
}
export interface DrlFixtureRecord {
  readonly fixtureId: string;
  readonly competitionId: string;
  readonly round: number;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly venueId?: string | null;
  readonly scheduledAt?: string | null;
  readonly status: DrlMatchStatus;
  readonly provenance: DrlDataProvenance;
}
export interface DrlMatchRecord {
  readonly matchId: string;
  readonly fixtureId: string;
  readonly competitionId: string;
  readonly round: number;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly homeScore?: number | null;
  readonly awayScore?: number | null;
  readonly status: DrlMatchStatus;
  readonly publicationStatus: DrlPublicationStatus;
  readonly revision: number;
  readonly supersedesMatchId?: string | null;
  readonly provenance: DrlDataProvenance;
}
export interface DrlResultRecord {
  readonly resultId: string;
  readonly matchId: string;
  readonly competitionId: string;
  readonly revision: number;
  readonly homeScore: number;
  readonly awayScore: number;
  readonly publicationStatus: DrlPublicationStatus;
  readonly recordedAt: string;
  readonly supersedesResultId?: string | null;
  readonly provenance: DrlDataProvenance;
}
export interface DrlPlayerStatRecord {
  readonly playerId: string;
  readonly teamId: string;
  readonly matchId: string;
  readonly competitionId: string;
  readonly round: number;
  readonly statCode: string;
  readonly quantity: number;
  readonly publicationStatus: DrlPublicationStatus;
  readonly provenance: DrlDataProvenance;
}
export interface DrlTeamStatRecord {
  readonly teamId: string;
  readonly matchId: string;
  readonly competitionId: string;
  readonly round: number;
  readonly statCode: string;
  readonly quantity: number;
  readonly publicationStatus: DrlPublicationStatus;
  readonly provenance: DrlDataProvenance;
}
export interface DrlStandingRecord {
  readonly competitionId: string;
  readonly teamId: string;
  readonly rank: number;
  readonly played: number;
  readonly wins: number;
  readonly losses: number;
  readonly draws: number;
  readonly pointsFor: number;
  readonly pointsAgainst: number;
  readonly pointsDifferential: number;
  readonly competitionPoints: number;
  readonly tieBreakOrderVersion: string;
  readonly publicationStatus: DrlPublicationStatus;
  readonly provenance: DrlDataProvenance;
}
export interface DrlMatchupRecord {
  readonly competitionId: string;
  readonly round: number;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly homeScore?: number | null;
  readonly awayScore?: number | null;
  readonly status: DrlMatchStatus;
  readonly publicationStatus: DrlPublicationStatus;
  readonly provenance: DrlDataProvenance;
}
export interface DrlReadModelEnvelope<T> {
  readonly competitionId: string;
  readonly mode: DrlCompetitionMode;
  readonly state: DrlDataState;
  readonly generatedAt: string;
  readonly lastUpdatedAt?: string | null;
  readonly freshnessSeconds?: number | null;
  readonly source: DrlDataProvenance;
  readonly records: readonly T[];
  readonly errorCode?: "SOURCE_UNAVAILABLE" | "INVALID_SOURCE_DATA" | "ACCESS_DENIED" | "UNKNOWN";
}

const nonEmpty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const validDate = (value: unknown): value is string => nonEmpty(value) && Number.isFinite(Date.parse(value));
const safeNonNegative = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
export function validateDrlDataProvenance(value: DrlDataProvenance): void {
  if (!nonEmpty(value.sourceCode) || !nonEmpty(value.sourceRevision) || !nonEmpty(value.snapshotId) || !validDate(value.capturedAt) ||
      (value.verifiedAt != null && !validDate(value.verifiedAt))) throw new TypeError("Invalid DRL data provenance.");
}
export function validateDrlFixture(value: DrlFixtureRecord): void {
  validateDrlDataProvenance(value.provenance);
  if (!nonEmpty(value.fixtureId) || !nonEmpty(value.competitionId) || !safeNonNegative(value.round) || value.round < 1 ||
      !nonEmpty(value.homeTeamId) || !nonEmpty(value.awayTeamId) || value.homeTeamId === value.awayTeamId ||
      !["scheduled","in_progress","completed","postponed","cancelled"].includes(value.status) ||
      (value.scheduledAt != null && !validDate(value.scheduledAt))) throw new TypeError("Invalid DRL fixture.");
}
export function validateDrlMatch(value: DrlMatchRecord): void {
  validateDrlDataProvenance(value.provenance);
  if (!nonEmpty(value.matchId) || !nonEmpty(value.fixtureId) || !nonEmpty(value.competitionId) || !safeNonNegative(value.round) || value.round < 1 ||
      !nonEmpty(value.homeTeamId) || !nonEmpty(value.awayTeamId) || value.homeTeamId === value.awayTeamId ||
      !Number.isSafeInteger(value.revision) || value.revision < 1 ||
      !["scheduled","in_progress","completed","postponed","cancelled"].includes(value.status) ||
      !["provisional","final"].includes(value.publicationStatus)) throw new TypeError("Invalid DRL match.");
  if (value.status === "completed" && (!safeNonNegative(value.homeScore) || !safeNonNegative(value.awayScore))) throw new TypeError("Completed DRL matches require non-negative scores.");
  if (value.status !== "completed" && (value.homeScore != null || value.awayScore != null)) throw new TypeError("Uncompleted DRL matches cannot publish final scores.");
}
export function validateDrlResult(value: DrlResultRecord): void {
  validateDrlDataProvenance(value.provenance);
  if (!nonEmpty(value.resultId) || !nonEmpty(value.matchId) || !nonEmpty(value.competitionId) || !Number.isSafeInteger(value.revision) || value.revision < 1 ||
      !safeNonNegative(value.homeScore) || !safeNonNegative(value.awayScore) || !validDate(value.recordedAt) ||
      !["provisional","final"].includes(value.publicationStatus)) throw new TypeError("Invalid DRL result record.");
}
export function validateDrlStatistic(value: DrlPlayerStatRecord | DrlTeamStatRecord): void {
  validateDrlDataProvenance(value.provenance);
  if (!nonEmpty(value.competitionId) || !nonEmpty(value.matchId) || !nonEmpty(value.statCode) || !nonEmpty(value.teamId) ||
      !safeNonNegative(value.round) || value.round < 1 || !safeNonNegative(value.quantity) ||
      !["provisional","final"].includes(value.publicationStatus) || ("playerId" in value && !nonEmpty(value.playerId))) throw new TypeError("Invalid DRL statistic.");
}
export function validateDrlStanding(value: DrlStandingRecord): void {
  validateDrlDataProvenance(value.provenance);
  const counts = [value.rank,value.played,value.wins,value.losses,value.draws,value.pointsFor,value.pointsAgainst,value.competitionPoints];
  if (!nonEmpty(value.competitionId) || !nonEmpty(value.teamId) || !nonEmpty(value.tieBreakOrderVersion) ||
      counts.some(item => !safeNonNegative(item)) || value.rank < 1 || value.wins + value.losses + value.draws !== value.played ||
      value.pointsDifferential !== value.pointsFor - value.pointsAgainst || !["provisional","final"].includes(value.publicationStatus))
    throw new TypeError("Invalid DRL standing record.");
}
export function validateDrlReadModelEnvelope<T>(value: DrlReadModelEnvelope<T>): void {
  validateDrlDataProvenance(value.source);
  if (!nonEmpty(value.competitionId) || !["classic","draft"].includes(value.mode) ||
      !["available","empty","stale","unavailable","error"].includes(value.state) || !validDate(value.generatedAt) ||
      (value.lastUpdatedAt != null && !validDate(value.lastUpdatedAt)) || !Array.isArray(value.records) ||
      (value.freshnessSeconds != null && !safeNonNegative(value.freshnessSeconds)) ||
      (value.state === "error" && !value.errorCode) ||
      (value.state !== "available" && value.records.length > 0)) throw new TypeError("Invalid DRL read-model envelope.");
}
