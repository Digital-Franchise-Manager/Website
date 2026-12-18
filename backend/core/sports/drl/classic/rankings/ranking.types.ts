export type RankingOutcome = "win" | "draw" | "loss";
export interface ClassicRankingConfig {
  readonly configId: string;
  readonly version: string;
  readonly winPoints: number;
  readonly drawPoints: number;
  readonly lossPoints: number;
  readonly tiebreakers: readonly ("competition_points" | "points_differential" | "points_for" | "wins" | "team_id")[];
}
export interface ClassicRankingTeam {
  readonly teamId: string;
  readonly played: number;
  readonly wins: number;
  readonly draws: number;
  readonly losses: number;
  readonly pointsFor: number;
  readonly pointsAgainst: number;
}
export interface ClassicRankedTeam extends ClassicRankingTeam {
  readonly competitionPoints: number;
  readonly pointsDifferential: number;
  readonly rank: number;
}
