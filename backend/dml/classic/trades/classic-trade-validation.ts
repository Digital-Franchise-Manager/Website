export type ClassicTrade = Readonly<{
  franchiseId: string;
  incomingPlayerIds: readonly string[];
  outgoingPlayerIds: readonly string[];
}>;

export type ClassicTradeState = Readonly<{
  availableFunds: number;
  salaryCap: number;
  currentTeamValue: number;
  remainingTradeAllowance: number;
  projectedTeamValue: number;
  lockoutActive: boolean;
  rosterLegalAfterTrade: boolean;
}>;

export type ClassicTradePolicy = Readonly<{
  tradeAllowanceConfigured: boolean;
}>;

export function validateClassicTrade(
  trade: ClassicTrade,
  state: ClassicTradeState,
  policy: ClassicTradePolicy,
): { valid: true } | { valid: false; reason: string } {
  if (!trade.franchiseId || !trade.incomingPlayerIds.length || !trade.outgoingPlayerIds.length) {
    return { valid: false, reason: "Trade identity and both player sides are required" };
  }
  if (new Set(trade.incomingPlayerIds).size !== trade.incomingPlayerIds.length ||
      new Set(trade.outgoingPlayerIds).size !== trade.outgoingPlayerIds.length) {
    return { valid: false, reason: "Duplicate player in trade" };
  }
  if (state.lockoutActive) return { valid: false, reason: "Competition lockout is active" };
  if (!policy.tradeAllowanceConfigured) return { valid: false, reason: "Trade allowance policy is not configured" };
  if (state.remainingTradeAllowance < 1) return { valid: false, reason: "No trade allowance remains" };
  if (!state.rosterLegalAfterTrade) return { valid: false, reason: "Trade would breach roster legality" };
  if (state.projectedTeamValue > state.salaryCap) return { valid: false, reason: "Trade would exceed the salary cap" };
  if (state.availableFunds < 0 || state.currentTeamValue < 0 || state.salaryCap <= 0) {
    return { valid: false, reason: "Invalid Classic Bank or salary-cap state" };
  }
  return { valid: true };
}
