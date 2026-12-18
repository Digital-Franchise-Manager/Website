export interface AwardStandingEntry {
  franchiseId: string;
  points: number;
  competitionMode: "draft" | "fantasy";
  seasonId: string;
}

export function aggregatePap(entries: AwardStandingEntry[]): Map<string, number> {
  return aggregate(entries);
}

function aggregate(entries: AwardStandingEntry[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    if (!Number.isFinite(entry.points)) throw new Error("Award points must be finite.");
    const key = [entry.competitionMode, entry.seasonId, entry.franchiseId].join(":");
    totals.set(key, (totals.get(key) ?? 0) + entry.points);
  }
  return totals;
}
