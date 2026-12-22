export interface FantasyPlayerRecord {
  readonly id: number | string;
  readonly first_name: string;
  readonly last_name: string;
  readonly squad_id: number | string;
  readonly original_squad_id?: number | string;
  readonly transfer_round?: number;
  readonly status: string;
  readonly positions: readonly (number | string)[];
  readonly cost?: number;
  readonly stats: {
    readonly scores: Readonly<Record<string, number>>;
    readonly ranks?: Readonly<Record<string, number>>;
  };
}

export interface FantasyMatchRecord {
  readonly id: number | string;
  readonly round: number;
  readonly home_squad_id: number | string;
  readonly away_squad_id: number | string;
  readonly date: string;
  readonly status: string;
  readonly venue_name?: string;
  readonly home_squad_name?: string;
  readonly away_squad_name?: string;
}

export interface CanonicalFantasyPlayer {
  readonly playerId: string;
  readonly displayName: string;
  readonly providerPlayerId: string;
  readonly currentSquadId: string;
  readonly originalSquadId: string | null;
  readonly transferRound: number;
  readonly status: string;
  readonly positions: readonly string[];
  readonly currentPrice: number | null;
}

export interface CanonicalFantasyMatch {
  readonly matchId: string;
  readonly providerMatchId: string;
  readonly round: number;
  readonly homeSquadId: string;
  readonly awaySquadId: string;
  readonly kickoffAt: string;
  readonly status: string;
  readonly venueName: string | null;
  readonly homeSquadName: string | null;
  readonly awaySquadName: string | null;
}

export interface CanonicalPlayerMatchFantasyScore {
  readonly playerId: string;
  readonly matchId: string;
  readonly round: number;
  readonly fantasyPoints: number;
  readonly providerRank: number | null;
}

export interface FantasyImportResult {
  readonly players: readonly CanonicalFantasyPlayer[];
  readonly matches: readonly CanonicalFantasyMatch[];
  readonly scores: readonly CanonicalPlayerMatchFantasyScore[];
  readonly rejected: readonly { readonly playerId: string; readonly round: number; readonly reason: string }[];
}
