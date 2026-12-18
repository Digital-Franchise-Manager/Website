export type PriceCalibrationInput = Readonly<{
  eligiblePlayerValues: readonly number[];
  eligibleFantasyPoints: readonly number[];
  snapshotId: string;
}>;

/** Magic Number is derived from one consistent, identified round snapshot. */
export function calculateMagicNumber(input: PriceCalibrationInput): number {
  if (!input.snapshotId) throw new Error("A price/score snapshot identifier is required");
  if (!input.eligiblePlayerValues.length || input.eligiblePlayerValues.length !== input.eligibleFantasyPoints.length) {
    throw new Error("Player values and fantasy points must be non-empty and population-aligned");
  }
  const valueTotal = input.eligiblePlayerValues.reduce((sum, value) => {
    if (!Number.isFinite(value) || value < 0) throw new Error("Invalid eligible player value");
    return sum + value;
  }, 0);
  const pointsTotal = input.eligibleFantasyPoints.reduce((sum, points) => {
    if (!Number.isFinite(points) || points < 0) throw new Error("Invalid eligible fantasy points");
    return sum + points;
  }, 0);
  if (pointsTotal <= 0) throw new Error("Magic Number cannot be calculated from zero total fantasy points");
  return valueTotal / pointsTotal;
}

export type BreakEvenInput = Readonly<{
  openingPrice: number;
  magicNumber: number;
  previousScoresG2ToG5: readonly [number, number, number, number];
}>;

/**
 * Implements the Blueprint's preliminary break-even reconstruction.
 * Treat the result as an estimate until the formula and score-window alignment
 * have been historically validated and owner-approved.
 */
export function estimateBreakEven(input: BreakEvenInput): number {
  if (!Number.isFinite(input.openingPrice) || input.openingPrice < 0) throw new Error("Invalid opening price");
  if (!Number.isFinite(input.magicNumber) || input.magicNumber <= 0) throw new Error("Invalid Magic Number");
  if (input.previousScoresG2ToG5.some((score) => !Number.isFinite(score) || score < 0)) {
    throw new Error("Break-even scores must be finite and non-negative");
  }
  const [g2, g3, g4, g5] = input.previousScoresG2ToG5;
  return 3 * (
    input.openingPrice / input.magicNumber -
    (4 * g2 + 3 * g3 + 2 * g4 + g5) / 15
  );
}
