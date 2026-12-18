export type ClassicBankEntry = Readonly<{
  entryId: string;
  leagueId: string;
  franchiseId: string;
  transactionId: string;
  sourceEventId: string;
  amount: number; // Positive credits funds; negative debits funds.
  createdAt: string;
  reversalOfEntryId?: string;
}>;

/** Pure ledger append helper. A database transaction and unique constraints are still required in production. */
export function appendClassicBankEntries(
  current: readonly ClassicBankEntry[],
  additions: readonly ClassicBankEntry[],
): ClassicBankEntry[] {
  const keys = new Set(current.map((entry) => `${entry.leagueId}:${entry.sourceEventId}`));
  const batch = new Set<string>();

  for (const entry of additions) {
    if (!entry.entryId || !entry.leagueId || !entry.franchiseId || !entry.transactionId ||
        !entry.sourceEventId || !Number.isFinite(entry.amount) || !entry.createdAt) {
      throw new Error("Classic Bank entry is incomplete or invalid");
    }
    const key = `${entry.leagueId}:${entry.sourceEventId}`;
    if (keys.has(key) || batch.has(key)) throw new Error("Duplicate Classic Bank source event");
    batch.add(key);
  }
  return [...current, ...additions];
}

export function calculateClassicBankBalance(
  entries: readonly ClassicBankEntry[],
  leagueId: string,
  franchiseId: string,
): number {
  return entries
    .filter((entry) => entry.leagueId === leagueId && entry.franchiseId === franchiseId)
    .reduce((balance, entry) => balance + entry.amount, 0);
}

export function buildClassicBankReversal(
  original: ClassicBankEntry,
  reversal: Omit<ClassicBankEntry, "amount" | "reversalOfEntryId">,
): ClassicBankEntry {
  if (original.reversalOfEntryId) throw new Error("A reversal entry cannot itself be reversed");
  if (original.leagueId !== reversal.leagueId || original.franchiseId !== reversal.franchiseId) {
    throw new Error("Reversal must remain in the original league and franchise ledger");
  }
  return { ...reversal, amount: -original.amount, reversalOfEntryId: original.entryId };
}
