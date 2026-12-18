export interface ClassicPriceConfig {
  readonly configId: string;
  readonly version: string;
  readonly minimumPrice: number;
  readonly priceIncrement: number;
  readonly previousPriceWeight: number;
  readonly weightedAverageWeight: number;
  readonly historyWindow: number;
}

export interface ClassicPriceInput {
  readonly playerId: string;
  readonly previousPrice: number;
  /** Most recent eligible completed scores first. */
  readonly recentScores: readonly number[];
  readonly magicNumber: number;
  readonly appeared: boolean;
  readonly config: ClassicPriceConfig;
}

export type ClassicPriceStatus = "calculated" | "no_appearance" | "insufficient_history";

export interface ClassicPriceResult {
  readonly playerId: string;
  readonly status: ClassicPriceStatus;
  readonly previousPrice: number;
  readonly newPrice: number;
  readonly priceChange: number;
  readonly weightedAverage: number | null;
  readonly magicNumber: number;
  readonly breakEven: number | null;
  readonly configId: string;
  readonly configVersion: string;
}

export interface MagicNumberPopulation {
  readonly eligiblePlayerValues: readonly number[];
  readonly eligibleFantasyPoints: readonly number[];
}
