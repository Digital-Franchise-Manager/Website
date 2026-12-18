export type DraftTradeOffer = Readonly<{
  leagueId: string;
  offerId: string;
  fromFranchiseId: string;
  toFranchiseId: string;
  outgoingPlayerIds: readonly string[];
  incomingPlayerIds: readonly string[];
  submittedAt: string;
  expiresAt: string;
}>;

export type DraftTradeState = Readonly<{
  currentOwnerByPlayerId: Readonly<Record<string, string>>;
  rosterSizeByFranchiseId: Readonly<Record<string, number>>;
  rosterLimit: number;
  now: string;
}>;

export type DraftTradeDecision =
  | Readonly<{ valid: true }>
  | Readonly<{ valid: false; reason: string }>;

export function validateDraftTrade(
  offer: DraftTradeOffer,
  state: DraftTradeState,
  consents: Readonly<{ fromParty: boolean; toParty: boolean }>,
): DraftTradeDecision {
  if (!offer.leagueId || !offer.offerId || !offer.fromFranchiseId || !offer.toFranchiseId) {
    return { valid: false, reason: "Trade identity is incomplete" };
  }
  if (offer.fromFranchiseId === offer.toFranchiseId) return { valid: false, reason: "A franchise cannot trade with itself" };
  if (!consents.fromParty || !consents.toParty) return { valid: false, reason: "Both franchises must consent" };
  if (!offer.outgoingPlayerIds.length || !offer.incomingPlayerIds.length) {
    return { valid: false, reason: "Both sides must include at least one player" };
  }
  if (new Set(offer.outgoingPlayerIds).size !== offer.outgoingPlayerIds.length ||
      new Set(offer.incomingPlayerIds).size !== offer.incomingPlayerIds.length) {
    return { valid: false, reason: "Duplicate player in trade offer" };
  }
  if (Date.parse(state.now) > Date.parse(offer.expiresAt)) return { valid: false, reason: "Trade offer has expired" };

  for (const playerId of offer.outgoingPlayerIds) {
    if (state.currentOwnerByPlayerId[playerId] !== offer.fromFranchiseId) {
      return { valid: false, reason: "Outgoing player is no longer owned by the offering franchise" };
    }
  }
  for (const playerId of offer.incomingPlayerIds) {
    if (state.currentOwnerByPlayerId[playerId] !== offer.toFranchiseId) {
      return { valid: false, reason: "Incoming player is no longer owned by the receiving franchise" };
    }
  }

  const fromSize = state.rosterSizeByFranchiseId[offer.fromFranchiseId] ?? 0;
  const toSize = state.rosterSizeByFranchiseId[offer.toFranchiseId] ?? 0;
  const fromAfter = fromSize - offer.outgoingPlayerIds.length + offer.incomingPlayerIds.length;
  const toAfter = toSize - offer.incomingPlayerIds.length + offer.outgoingPlayerIds.length;
  if (fromAfter > state.rosterLimit || toAfter > state.rosterLimit || fromAfter < 0 || toAfter < 0) {
    return { valid: false, reason: "Trade would breach a roster limit" };
  }
  return { valid: true };
}
