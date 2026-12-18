import type { DraftRankingConfig } from "./ranking.types.js";
export const DRAFT_RANKING_CONFIG: DraftRankingConfig = Object.freeze({
  configId: "drl-draft-ranking",
  version: "1.0.0",
  winPoints: 2,
  drawPoints: 1,
  lossPoints: 0,
  tiebreakers: ["competition_points", "points_differential", "points_for", "wins", "team_id"]
});
