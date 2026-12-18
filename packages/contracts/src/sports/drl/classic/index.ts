import type { DrlPlayer } from "../shared/index.js";

export interface ClassicRosterEntry {
  playerId: DrlPlayer["playerId"];
  position: string;
  addedAt: string;
}

export interface ClassicFantasyBankSummary {
  leagueId: string;
  balance: number;
  currencyCode?: string;
}

export interface ClassicTeamSummary {
  teamId: string;
  leagueId: string;
  roster: readonly ClassicRosterEntry[];
}

/** Classic-only price and Bank concepts must never enter Draft DTOs. */
export interface ClassicPlayerPrice {
  playerId: string;
  price: number;
  effectiveAt: string;
}
