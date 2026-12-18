export type FixtureStatus = "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
export interface FixtureConfig {
  readonly configId: string;
  readonly version: string;
  readonly competitionId: string;
  readonly rounds: number;
  readonly homeAway: boolean;
  readonly firstRoundHomeBalance?: "as_generated" | "reverse";
}
export interface Fixture {
  readonly fixtureId: string;
  readonly competitionId: string;
  readonly round: number;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly byeTeamId?: string | null;
  readonly status: FixtureStatus;
  readonly homeScore?: number | null;
  readonly awayScore?: number | null;
}
export interface FixtureResultInput {
  readonly fixture: Fixture;
  readonly homeScore: number;
  readonly awayScore: number;
}
