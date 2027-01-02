export interface DrlPlayer {
  readonly id: string;
  readonly name: string;
  readonly competition: string;
  readonly squadId: string | null;
  readonly squadName: string | null;
  readonly squadShortName: string | null;
  readonly squadAbbreviation: string | null;
  readonly positions: readonly string[];
  readonly status: string;
  readonly price: number | null;
  readonly isBye: boolean;
  readonly isLocked: boolean;
  readonly photoUrl: string | null;
  readonly profileUrl: string | null;\n  /** Career NRL appearances used to select the eight player-card artwork tiers. */\n  readonly nrlGamesPlayed?: number | null;
  /** Optional identity assets supplied by an enriched player catalogue. */
  readonly clubLogoUrl?: string | null;
  readonly stateOfOriginLogoUrl?: string | null;
  readonly rlwcSideLogoUrl?: string | null;
  readonly overallSkillLevel?: number | null;
  readonly primaryPosition?: string | null;
  readonly secondaryPosition?: string | null;
  readonly isCaptain?: boolean;
  readonly availability?: "available" | "injured" | "suspended" | "unavailable" | "bye" | null;
  readonly availabilityLabel?: string | null;
}
export interface DrlPlayerCatalogue {
  readonly players: readonly DrlPlayer[];
  readonly count: number;
  readonly source: "JARVIS";
  readonly retrievedAt: string;
}
