export type WaiverClaim = Readonly<{
  claimId: string;
  franchiseId: string;
  playerId: string;
  submittedAt: string;
}>;

export type WaiverPriority = Readonly<{
  franchiseId: string;
  priority: number;
}>;

/**
 * Resolves claims by an explicitly supplied league priority snapshot.
 * Priority direction is supplied as policy; no implicit priority convention is assumed.
 */
export function resolveWaiverClaims(
  claims: readonly WaiverClaim[],
  priorities: readonly WaiverPriority[],
  higherPriorityWins: boolean,
): WaiverClaim[] {
  const priorityByFranchise = new Map(priorities.map((item) => [item.franchiseId, item.priority]));
  const seenPlayers = new Set<string>();
  const ordered = [...claims].sort((a, b) => {
    const ap = priorityByFranchise.get(a.franchiseId);
    const bp = priorityByFranchise.get(b.franchiseId);
    if (ap === undefined || bp === undefined) throw new Error("Every claimant must have a configured league priority");
    if (ap !== bp) return higherPriorityWins ? bp - ap : ap - bp;
    return Date.parse(a.submittedAt) - Date.parse(b.submittedAt);
  });

  return ordered.filter((claim) => {
    if (seenPlayers.has(claim.playerId)) return false;
    seenPlayers.add(claim.playerId);
    return true;
  });
}
