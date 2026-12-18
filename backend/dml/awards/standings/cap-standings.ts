export interface CoachStandingEntry {
  franchiseId: string;
  points: number;
  competitionMode: "draft" | "fantasy";
  seasonId: string;
}

export function aggregateCap(entries: CoachStandingEntry[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    if (!Number.isFinite(entry.points)) throw new Error("Award points must be finite.");
    const key = [entry.competitionMode, entry.seasonId, entry.franchiseId].join(":");
    totals.set(key, (totals.get(key) ?? 0) + entry.points);
  }
  return totals;
}
