import type { ClassicRankingConfig } from "./ranking.types.js";
const tiebreakers: ClassicRankingConfig["tiebreakers"] = Object.freeze(["competition_points","points_differential","points_for","wins","team_id"]);
export const CLASSIC_RANKING_CONFIG: ClassicRankingConfig = Object.freeze({
  configId:"drl-classic-ranking",version:"1.0.0",winPoints:2,drawPoints:1,lossPoints:0,tiebreakers
});
