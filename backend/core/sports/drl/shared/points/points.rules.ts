import type { ScoringRule, ScoringRuleset } from "./points.types.js";

/**
 * DFM proposed baseline transcribed from the Master Blueprint.
 * Confirm official event definitions and provider mappings before production use.
 */
const baselineRules: readonly ScoringRule[] = Object.freeze([
  { eventCode: "try", pointsPerUnit: 8, aggregation: "per_unit" },
  { eventCode: "goal", pointsPerUnit: 2, aggregation: "per_unit" },
  { eventCode: "field_goal", pointsPerUnit: 5, aggregation: "per_unit" },
  { eventCode: "try_assist", pointsPerUnit: 5, aggregation: "per_unit" },
  { eventCode: "line_break", pointsPerUnit: 4, aggregation: "per_unit" },
  { eventCode: "line_break_assist", pointsPerUnit: 2, aggregation: "per_unit" },
  { eventCode: "tackle", pointsPerUnit: 1, aggregation: "per_unit" },
  { eventCode: "tackle_break", pointsPerUnit: 2, aggregation: "per_unit" },
  { eventCode: "offload_to_hand", pointsPerUnit: 4, aggregation: "per_unit" },
  { eventCode: "offload_to_ground", pointsPerUnit: 2, aggregation: "per_unit" },
  { eventCode: "forty_twenty", pointsPerUnit: 4, aggregation: "per_unit" },
  { eventCode: "twenty_forty", pointsPerUnit: 4, aggregation: "per_unit" },
  { eventCode: "try_save", pointsPerUnit: 5, aggregation: "per_unit" },
  { eventCode: "kick_defused", pointsPerUnit: 1, aggregation: "per_unit" },
  { eventCode: "forced_dropout", pointsPerUnit: 2, aggregation: "per_unit" },
  { eventCode: "turnover", pointsPerUnit: 4, aggregation: "per_unit" },
  { eventCode: "escape_in_goal", pointsPerUnit: 2, aggregation: "per_unit" },
  { eventCode: "missed_tackle", pointsPerUnit: -2, aggregation: "per_unit" },
  { eventCode: "error", pointsPerUnit: -2, aggregation: "per_unit" },
  { eventCode: "penalty_conceded", pointsPerUnit: -2, aggregation: "per_unit" },
  { eventCode: "six_again_infringement", pointsPerUnit: -1, aggregation: "per_unit" },
  { eventCode: "sin_bin", pointsPerUnit: -5, aggregation: "per_unit" },
  { eventCode: "send_off", pointsPerUnit: -10, aggregation: "per_unit" },
  { eventCode: "running_metres", pointsPerUnit: 1, aggregation: "complete_distance_block", metresPerBlock: 10 },
  { eventCode: "eligible_kick_metres", pointsPerUnit: 1, aggregation: "complete_distance_block", metresPerBlock: 30 }
]);

export const DRL_BASELINE_RULESET: ScoringRuleset = Object.freeze({
  rulesetId: "drl-nrl-baseline",
  version: "2026-proposed-1",
  effectiveFrom: "2026-01-01T00:00:00.000Z",
  effectiveTo: null,
  rules: baselineRules
});
