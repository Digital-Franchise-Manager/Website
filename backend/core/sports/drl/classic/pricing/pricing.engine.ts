import type {
  ClassicPriceConfig,
  ClassicPriceInput,
  ClassicPriceResult,
  MagicNumberPopulation
} from "./pricing.types.js";

function assertConfig(config: ClassicPriceConfig): void {
  if (!config.configId || !config.version || !Number.isSafeInteger(config.minimumPrice) ||
      config.minimumPrice < 0 || !Number.isSafeInteger(config.priceIncrement) ||
      config.priceIncrement <= 0 || config.historyWindow !== 5 ||
      config.previousPriceWeight < 0 || config.weightedAverageWeight < 0 ||
      Math.abs(config.previousPriceWeight + config.weightedAverageWeight - 1) > Number.EPSILON * 4) {
    throw new TypeError("Classic price configuration is invalid.");
  }
}

function roundToIncrement(value: number, increment: number): number {
  return Math.floor(value / increment + 0.5) * increment;
}

function weightedAverage(scores: readonly number[]): number {
  const weights = [5, 4, 3, 2, 1];
  const weightedTotal = scores.reduce((sum, score, index) => sum + score * weights[index]!, 0);
  const weightTotal = weights.slice(0, scores.length).reduce((sum, weight) => sum + weight, 0);
  return weightedTotal / weightTotal;
}

/** Calculates the Classic-only estimated break-even from the proposed formula. */
export function calculateClassicBreakEven(
  previousPrice: number,
  magicNumber: number,
  priorFourScores: readonly number[]
): number | null {
  if (!Number.isFinite(previousPrice) || previousPrice < 0 ||
      !Number.isFinite(magicNumber) || magicNumber <= 0 || priorFourScores.length !== 4 ||
      priorFourScores.some(score => !Number.isFinite(score))) return null;
  const weightedPrior = (4 * priorFourScores[0]! + 3 * priorFourScores[1]! +
    2 * priorFourScores[2]! + priorFourScores[3]!) / 15;
  return 3 * (previousPrice / magicNumber - weightedPrior);
}

/** Magic Number = eligible player value / eligible fantasy points. */
export function calculateMagicNumber(population: MagicNumberPopulation): number | null {
  if (population.eligiblePlayerValues.length === 0 ||
      population.eligiblePlayerValues.length !== population.eligibleFantasyPoints.length ||
      population.eligiblePlayerValues.some(value => !Number.isFinite(value) || value < 0) ||
      population.eligibleFantasyPoints.some(points => !Number.isFinite(points))) return null;
  const totalPoints = population.eligibleFantasyPoints.reduce((sum, value) => sum + value, 0);
  if (totalPoints <= 0) return null;
  return population.eligiblePlayerValues.reduce((sum, value) => sum + value, 0) / totalPoints;
}

export function calculateClassicPlayerPrice(input: ClassicPriceInput): ClassicPriceResult {
  assertConfig(input.config);
  if (!input.playerId.trim() || !Number.isSafeInteger(input.previousPrice) ||
      input.previousPrice < 0 || !Number.isFinite(input.magicNumber) || input.magicNumber <= 0 ||
      input.recentScores.some(score => !Number.isFinite(score))) {
    throw new TypeError("Classic price input is invalid.");
  }

  const common = {
    playerId: input.playerId,
    previousPrice: input.previousPrice,
    magicNumber: input.magicNumber,
    configId: input.config.configId,
    configVersion: input.config.version
  };

  if (!input.appeared) {
    return { ...common, status: "no_appearance", newPrice: input.previousPrice,
      priceChange: 0, weightedAverage: null, breakEven: null };
  }

  if (input.recentScores.length < input.config.historyWindow) {
    return { ...common, status: "insufficient_history", newPrice: input.previousPrice,
      priceChange: 0, weightedAverage: null, breakEven: null };
  }

  const scores = input.recentScores.slice(0, input.config.historyWindow);
  const average = weightedAverage(scores);
  const rawPrice = input.config.previousPriceWeight * input.previousPrice +
    input.config.weightedAverageWeight * input.magicNumber * average;
  const newPrice = Math.max(input.config.minimumPrice,
    roundToIncrement(rawPrice, input.config.priceIncrement));
  const breakEven = calculateClassicBreakEven(input.previousPrice, input.magicNumber, scores.slice(1, 5));

  return { ...common, status: "calculated", newPrice, priceChange: newPrice - input.previousPrice,
    weightedAverage: average, breakEven };
}
