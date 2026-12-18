import type {
  PlayerMatchScore,
  PlayerMatchScoreInput,
  ScoringRule
} from "./points.types.js";

function isValidIdentifier(value: string): boolean {
  return value.trim().length > 0;
}

function isValidRule(rule: ScoringRule): boolean {
  if (!isValidIdentifier(rule.eventCode) || !Number.isSafeInteger(rule.pointsPerUnit)) return false;
  if (rule.aggregation === "complete_distance_block") {
    return typeof rule.metresPerBlock === "number" &&
      Number.isSafeInteger(rule.metresPerBlock) && rule.metresPerBlock > 0;
  }
  return rule.aggregation === "per_unit";
}

/** Pure deterministic calculation. It never persists or publishes a score. */
export function calculatePlayerMatchScore(input: PlayerMatchScoreInput): PlayerMatchScore {
  if (!isValidIdentifier(input.playerId) || !isValidIdentifier(input.matchId) ||
      !isValidIdentifier(input.sourceSnapshotId) || !isValidIdentifier(input.calculationVersion)) {
    throw new TypeError("Score identifiers must be non-empty strings.");
  }
  if (!input.ruleset.rulesetId || !input.ruleset.version || !input.ruleset.effectiveFrom) {
    throw new TypeError("A versioned scoring ruleset is required.");
  }

  const ruleMap = new Map<string, ScoringRule>();
  for (const rule of input.ruleset.rules) {
    if (!isValidRule(rule) || ruleMap.has(rule.eventCode)) {
      throw new TypeError("Scoring rules must be valid and event codes must be unique.");
    }
    ruleMap.set(rule.eventCode, rule);
  }

  const seenSourceIds = new Set<string>();
  const aggregates = new Map<string, { quantity: number }>();
  const quarantined: PlayerMatchScore["quarantined"][number][] = [];

  for (const stat of input.stats) {
    const rule = ruleMap.get(stat.eventCode);
    if (!rule) {
      quarantined.push({ stat, reason: "unknown_event" });
      continue;
    }
    if (!Number.isSafeInteger(stat.quantity) || stat.quantity < 0) {
      quarantined.push({ stat, reason: "invalid_quantity" });
      continue;
    }
    if (stat.sourceRecordId) {
      if (seenSourceIds.has(stat.sourceRecordId)) {
        quarantined.push({ stat, reason: "duplicate_source_record" });
        continue;
      }
      seenSourceIds.add(stat.sourceRecordId);
    }

    const current = aggregates.get(stat.eventCode) ?? { quantity: 0 };
    current.quantity += stat.quantity;
    if (!Number.isSafeInteger(current.quantity)) throw new RangeError("Statistic aggregate exceeds safe integer range.");
    aggregates.set(stat.eventCode, current);
  }

  const components = [...aggregates.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([eventCode, aggregate]) => {
    const rule = ruleMap.get(eventCode)!;
    const scoredQuantity = rule.aggregation === "complete_distance_block"
      ? Math.floor(aggregate.quantity / (rule.metresPerBlock ?? 1))
      : aggregate.quantity;
    const points = scoredQuantity * rule.pointsPerUnit;
    if (!Number.isSafeInteger(points)) throw new RangeError("Score component exceeds safe integer range.");
    return { eventCode, quantity: aggregate.quantity, points };
  });

  const total = components.reduce((sum, component) => sum + component.points, 0);
  if (!Number.isSafeInteger(total)) throw new RangeError("Player score exceeds safe integer range.");

  return {
    playerId: input.playerId,
    matchId: input.matchId,
    sourceSnapshotId: input.sourceSnapshotId,
    rulesetId: input.ruleset.rulesetId,
    rulesetVersion: input.ruleset.version,
    calculationVersion: input.calculationVersion,
    components,
    total,
    status: input.publicationStatus,
    quarantined
  };
}
