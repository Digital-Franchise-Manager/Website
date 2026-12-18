export type DraftFormat = "snake" | "linear";
export interface DraftConfig {
  readonly configId: string;
  readonly version: string;
  readonly format: DraftFormat;
  readonly rounds: number;
  readonly pickOrder: readonly string[];
}
export interface DraftSelection {
  readonly pickNumber: number;
  readonly round: number;
  readonly pickInRound: number;
  readonly franchiseId: string;
  readonly playerId: string;
}
export interface DraftState {
  readonly configId: string;
  readonly version: string;
  readonly selections: readonly DraftSelection[];
  readonly availablePlayerIds: readonly string[];
  readonly nextPick: number | null;
  readonly complete: boolean;
}
export interface DraftPickInput {
  readonly state: DraftState;
  readonly config: DraftConfig;
  readonly playerId: string;
  readonly franchiseId: string;
}
