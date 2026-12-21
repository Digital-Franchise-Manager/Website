export interface DraftTradeOffer {
  tradeId: string;
  leagueId: string;
  fromTeamId: string;
  toTeamId: string;
  offeredPlayerIds: readonly string[];
  requestedPlayerIds: readonly string[];
  status: "pending" | "accepted" | "rejected" | "cancelled";
}

export interface DraftTradeContext {
  leagueId: string;
  fromOwnedPlayerIds: readonly string[];
  toOwnedPlayerIds: readonly string[];
}

export function acceptDraftTradeOffer(offer: DraftTradeOffer, context: DraftTradeContext) {
  const offered = new Set(offer.offeredPlayerIds);
  const requested = new Set(offer.requestedPlayerIds);
  const allPlayerIds = [...offer.offeredPlayerIds, ...offer.requestedPlayerIds];

  if (
    !offer.tradeId.trim() ||
    !offer.leagueId.trim() ||
    offer.leagueId !== context.leagueId ||
    !offer.fromTeamId.trim() ||
    !offer.toTeamId.trim() ||
    offer.fromTeamId === offer.toTeamId ||
    offer.status !== "pending" ||
    offered.size === 0 ||
    requested.size === 0 ||
    offered.size !== offer.offeredPlayerIds.length ||
    requested.size !== offer.requestedPlayerIds.length ||
    allPlayerIds.some((id) => !id.trim()) ||
    new Set(allPlayerIds).size !== allPlayerIds.length
  ) {
    throw new TypeError("Invalid Draft trade");
  }

  if (
    offer.offeredPlayerIds.some((id) => !context.fromOwnedPlayerIds.includes(id)) ||
    offer.requestedPlayerIds.some((id) => !context.toOwnedPlayerIds.includes(id))
  ) {
    throw new Error("Trade ownership mismatch");
  }

  return Object.freeze({
    trade: Object.freeze({ ...offer, status: "accepted" as const }),
    fromOwnedPlayerIds: Object.freeze([
      ...context.fromOwnedPlayerIds.filter((id) => !offered.has(id)),
      ...offer.requestedPlayerIds,
    ]),
    toOwnedPlayerIds: Object.freeze([
      ...context.toOwnedPlayerIds.filter((id) => !requested.has(id)),
      ...offer.offeredPlayerIds,
    ]),
  });
}
