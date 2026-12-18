export type FreeAgentState = Readonly<{
  playerOwnerById: Readonly<Record<string, string | null>>;
  rosterSizeByFranchiseId: Readonly<Record<string, number>>;
  rosterLimit: number;
}>;

export type FreeAgentAction =
  | Readonly<{ type: "add"; franchiseId: string; playerId: string }>
  | Readonly<{ type: "release"; franchiseId: string; playerId: string }>;

export function validateDraftFreeAgentAction(
  action: FreeAgentAction,
  state: FreeAgentState,
): { valid: true } | { valid: false; reason: string } {
  if (!action.franchiseId || !action.playerId) return { valid: false, reason: "Franchise and player are required" };
  const owner = state.playerOwnerById[action.playerId] ?? null;
  const rosterSize = state.rosterSizeByFranchiseId[action.franchiseId] ?? 0;

  if (action.type === "add") {
    if (owner !== null) return { valid: false, reason: "Player is not an available free agent" };
    if (rosterSize >= state.rosterLimit) return { valid: false, reason: "Roster is full" };
    return { valid: true };
  }

  if (owner !== action.franchiseId) return { valid: false, reason: "Player is not owned by this franchise" };
  return { valid: true };
}
