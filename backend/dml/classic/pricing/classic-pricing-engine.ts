export type PriceRounding = "nearest" | "floor" | "ceil";

export type ClassicPricingConfig = Readonly<{
  version: string;
  minimumPrice: number;
  roundingIncrement: number;
  rounding: PriceRounding;
}>;

export type ClassicPriceInput = Readonly<{
  previousPrice: number;
  recentScores: readonly number[]; // G1 (most recent) through G5
  magicNumber: number;
  appeared: boolean;
  config: ClassicPricingConfig;
}>;

export type ClassicPriceResult = Readonly<{
  price: number;
  weightedAverage: number | null;
  movement: number;
  configVersion: string;
}>;

function roundToIncrement(value: number, increment: number, mode: PriceRounding): number {
  const scaled = value / increment;
  const rounded = mode === "floor" ? Math.floor(scaled)
    : mode === "ceil" ? Math.ceil(scaled)
    : Math.round(scaled);
  return rounded * increment;
}

export function calculateClassicPlayerPrice(input: ClassicPriceInput): ClassicPriceResult {
  const { previousPrice, recentScores, magicNumber, appeared, config } = input;
  if (!Number.isFinite(previousPrice) || previousPrice < 0) throw new Error("Invalid previous price");
  if (!Number.isFinite(config.minimumPrice) || config.minimumPrice <= 0) throw new Error("Invalid minimum price");
  if (!Number.isFinite(config.roundingIncrement) || config.roundingIncrement <= 0) throw new Error("Invalid rounding increment");
  if (!Number.isFinite(magicNumber) || magicNumber <= 0) throw new Error("A valid round Magic Number is required");
  if (recentScores.length !== 5 || recentScores.some((score) => !Number.isFinite(score) || score < 0)) {
    throw new Error("Exactly five valid completed eligible scores (G1–G5) are required by this pricing formula");
  }

  if (!appeared) {
    return { price: Math.max(config.minimumPrice, previousPrice), weightedAverage: null, movement: 0, configVersion: config.version };
  }

  const weights = [5, 4, 3, 2, 1] as const;
  const weightedAverage = recentScores.reduce((sum, score, index) => sum + score * weights[index], 0) / 15;
  const proposed = 0.75 * previousPrice + 0.25 * magicNumber * weightedAverage;
  const price = Math.max(config.minimumPrice, roundToIncrement(proposed, config.roundingIncrement, config.rounding));
  return { price, weightedAverage, movement: price - previousPrice, configVersion: config.version };
}
