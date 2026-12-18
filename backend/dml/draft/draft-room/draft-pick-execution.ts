export type DraftPickCommand = Readonly<{
  leagueId: string;
  franchiseId: string;
  playerId: string;
  expectedPickNumber: number;
  now: string;
}>;

export type DraftPickState = Readonly<{
  currentPickNumber: number;
  currentFranchiseId: string;
  pickDeadline: string;
  rosterSize: number;
  rosterLimit: number;
  draftedPlayerIds: readonly string[];
}>;

export type DraftPickDecision =
  | Readonly<{ accepted: true; nextPickNumber: number }>
  | Readonly<{ accepted: false; reason: string }>;

/**
 * Validates a pick against a single authoritative state snapshot.
 * Persistence must atomically insert the pick, claim player ownership and advance the turn.
 */
export function validateDraftPick(
  command: DraftPickCommand,
  state: DraftPickState,
): DraftPickDecision {
  if (!command.leagueId || !command.franchiseId || !command.playerId) {
    return { accepted: false, reason: "League, franchise and player are required" };
  }
  if (command.expectedPickNumber !== state.currentPickNumber) {
    return { accepted: false, reason: "Pick sequence has changed; refresh the Draft Room" };
  }
  if (command.franchiseId !== state.currentFranchiseId) {
    return { accepted: false, reason: "It is not this franchise's turn" };
  }
  if (Date.parse(command.now) > Date.parse(state.pickDeadline)) {
    return { accepted: false, reason: "Pick deadline has passed" };
  }
  if (state.rosterSize >= state.rosterLimit) return { accepted: false, reason: "Draft roster is full" };
  if (state.draftedPlayerIds.includes(command.playerId)) return { accepted: false, reason: "Player has already been drafted" };
  return { accepted: true, nextPickNumber: state.currentPickNumber + 1 };
}
