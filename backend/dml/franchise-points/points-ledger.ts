export type FranchisePointEntry = Readonly<{
  entryId: string;
  franchiseId: string;
  sourceEventId: string;
  category: string;
  points: number;
  createdAt: string;
}>;

export type LedgerAppendResult =
  | Readonly<{ status: "appended"; entries: readonly FranchisePointEntry[] }>
  | Readonly<{ status: "duplicate"; entries: readonly FranchisePointEntry[] }>;

export function appendFranchisePointEntries(
  current: readonly FranchisePointEntry[],
  additions: readonly FranchisePointEntry[],
): LedgerAppendResult {
  const existingKeys = new Set(current.map((entry) => `${entry.franchiseId}:${entry.sourceEventId}`));
  const batchKeys = new Set<string>();

  for (const entry of additions) {
    if (!entry.entryId || !entry.franchiseId || !entry.sourceEventId || !entry.category ||
        !Number.isFinite(entry.points) || !entry.createdAt) {
      throw new Error("Franchise point entry is invalid");
    }
    const key = `${entry.franchiseId}:${entry.sourceEventId}`;
    if (existingKeys.has(key) || batchKeys.has(key)) return { status: "duplicate", entries: current };
    batchKeys.add(key);
  }

  return { status: "appended", entries: [...current, ...additions] };
}

export function totalFranchisePoints(entries: readonly FranchisePointEntry[], franchiseId: string): number {
  return entries
    .filter((entry) => entry.franchiseId === franchiseId)
    .reduce((total, entry) => total + entry.points, 0);
}
