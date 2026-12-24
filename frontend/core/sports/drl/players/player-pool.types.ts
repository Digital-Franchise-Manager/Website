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
  readonly profileUrl: string | null;
}
export interface DrlPlayerCatalogue {
  readonly players: readonly DrlPlayer[];
  readonly count: number;
  readonly source: "JARVIS";
  readonly retrievedAt: string;
}
