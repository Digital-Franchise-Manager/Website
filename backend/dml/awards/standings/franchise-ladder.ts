export interface DmlFranchiseLadderRow {
  franchiseId: string;
  pap: number;
  cap: number;
  dpp: number;
  fcp: number;
  total?: number;
  competitionMode?: "draft" | "fantasy" | "combined";
}

/**
 * The owner has not yet defined the Total formula or final ranking priority.
 * This module intentionally does not invent a sort order or calculate Total.
 */
export function buildFranchiseLadderSnapshot(rows: DmlFranchiseLadderRow[]): DmlFranchiseLadderRow[] {
  for (const row of rows) {
    for (const value of [row.pap, row.cap, row.dpp, row.fcp]) {
      if (!Number.isFinite(value)) throw new Error("Ladder components must be finite numbers.");
    }
  }
  return rows.map((row) => ({ ...row }));
}
