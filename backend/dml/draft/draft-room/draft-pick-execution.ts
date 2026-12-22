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
 * Validates a pick against one authoritative state snapshot.
 * This is a pure domain guard only: callers must persist the pick, claim
 * ownership and advance the turn in one database transaction.
 */
export function validateDraftPick(
  command: DraftPickCommand,
  state: DraftPickState,
): DraftPickDecision {
  if (
    !command.leagueId?.trim() ||
    !command.franchiseId?.trim() ||
    !command.playerId?.trim()
  ) {
    return { accepted: false, reason: "League, franchise and player are required" };
  }

  if (
    !Number.isSafeInteger(command.expectedPickNumber) ||
    command.expectedPickNumber < 1 ||
    !Number.isSafeInteger(state.currentPickNumber) ||
    state.currentPickNumber < 1
  ) {
    return { accepted: false, reason: "Draft pick sequence is invalid" };
  }

  if (command.expectedPickNumber !== state.currentPickNumber) {
    return { accepted: false, reason: "Pick sequence has changed; refresh the Draft Room" };
  }

  if (!state.currentFranchiseId?.trim() || command.franchiseId !== state.currentFranchiseId) {
    return { accepted: false, reason: "It is not this franchise's turn" };
  }

  const now = Date.parse(command.now);
  const deadline = Date.parse(state.pickDeadline);
  if (!Number.isFinite(now) || !Number.isFinite(deadline)) {
    return { accepted: false, reason: "Draft deadline or current time is invalid" };
  }
  if (now > deadline) {
    return { accepted: false, reason: "Pick deadline has passed" };
  }

  if (
    !Number.isSafeInteger(state.rosterSize) ||
    !Number.isSafeInteger(state.rosterLimit) ||
    state.rosterSize < 0 ||
    state.rosterLimit < 1 ||
    state.rosterSize > state.rosterLimit
  ) {
    return { accepted: false, reason: "Draft roster capacity is invalid" };
  }
  if (state.rosterSize >= state.rosterLimit) {
    return { accepted: false, reason: "Draft roster is full" };
  }

  if (state.draftedPlayerIds.includes(command.playerId)) {
    return { accepted: false, reason: "Player has already been drafted" };
  }

  return { accepted: true, nextPickNumber: state.currentPickNumber + 1 };
}
