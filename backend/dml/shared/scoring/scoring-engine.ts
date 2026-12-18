export type ScoringRule = Readonly<{
  eventCode: string;
  pointsPerUnit: number;
  unitSize: number;
  aggregation: "count" | "quantity";
}>;

export type ScoringRuleset = Readonly<{
  id: string;
  version: string;
  effectiveFrom: string;
  rules: readonly ScoringRule[];
}>;

export type NormalisedStat = Readonly<{
  sourceKey: string;
  eventCode: string;
  quantity: number;
}>;

export type ScoreResult =
  | Readonly<{ status: "scored"; total: number; components: Readonly<Record<string, number>> }>
  | Readonly<{ status: "quarantined"; reason: string; sourceKeys: readonly string[] }>;

export function calculatePlayerScore(
  stats: readonly NormalisedStat[],
  ruleset: ScoringRuleset,
): ScoreResult {
  const seen = new Set<string>();
  const totals = new Map<string, number>();

  for (const stat of stats) {
    if (!stat.sourceKey || seen.has(stat.sourceKey)) {
      return { status: "quarantined", reason: "Missing or duplicate source event key", sourceKeys: [stat.sourceKey] };
    }
    seen.add(stat.sourceKey);

    if (!Number.isFinite(stat.quantity) || stat.quantity < 0) {
      return { status: "quarantined", reason: "Invalid event quantity", sourceKeys: [stat.sourceKey] };
    }

    const rule = ruleset.rules.find((candidate) => candidate.eventCode === stat.eventCode);
    if (!rule) {
      return { status: "quarantined", reason: `Unmapped event code: ${stat.eventCode}`, sourceKeys: [stat.sourceKey] };
    }
    if (!Number.isFinite(rule.pointsPerUnit) || !Number.isFinite(rule.unitSize) || rule.unitSize <= 0) {
      return { status: "quarantined", reason: `Invalid scoring rule: ${stat.eventCode}`, sourceKeys: [stat.sourceKey] };
    }

    const increment = rule.aggregation === "count" ? 1 : stat.quantity;
    totals.set(stat.eventCode, (totals.get(stat.eventCode) ?? 0) + increment);
  }

  const components: Record<string, number> = {};
  for (const rule of ruleset.rules) {
    const aggregate = totals.get(rule.eventCode) ?? 0;
    components[rule.eventCode] = Math.floor(aggregate / rule.unitSize) * rule.pointsPerUnit;
  }

  const total = Object.values(components).reduce((sum, value) => sum + value, 0);
  return { status: "scored", total, components };
}
