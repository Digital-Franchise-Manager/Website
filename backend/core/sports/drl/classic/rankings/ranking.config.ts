import type { ClassicRankingConfig } from "./ranking.types.js";
export const CLASSIC_RANKING_CONFIG: ClassicRankingConfig = Object.freeze({
  configId: "drl-classic-ranking",
  version: "1.0.0",
  winPoints: 2,
  drawPoints: 1,
  lossPoints: 0,
  tiebreakers: ["competition_points", "points_differential", "points_for", "wins", "team_id"]
});
