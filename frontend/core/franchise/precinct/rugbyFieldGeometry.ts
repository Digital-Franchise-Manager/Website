export type RugbyFieldLayout = Readonly<{
  overallLength: number; width: number; playingLength: number; inGoalDepth: number;
  goalLineOffset: number; endLineOffsets: readonly [number, number];
  goalLineOffsets: readonly [number, number]; tenMetreLineOffsets: readonly number[];
  halfwayOffset: 0;
}>;

export function getRugbyFieldLayout(overallLength: number, width: number): RugbyFieldLayout {
  if (!Number.isFinite(overallLength) || !Number.isFinite(width) || overallLength <= 0 || width <= 0) {
    throw new RangeError("Rugby field dimensions must be positive finite metre values.");
  }
  const goalLineOffset = overallLength === 116 ? 50 : overallLength * (50 / 116);
  const inGoalDepth = (overallLength - goalLineOffset * 2) / 2;
  const tenMetreLineOffsets: number[] = [];
  for (let distance = 10; distance < goalLineOffset; distance += 10) {
    tenMetreLineOffsets.push(-goalLineOffset + distance, goalLineOffset - distance);
  }
  return Object.freeze({
    overallLength, width, playingLength: goalLineOffset * 2, inGoalDepth, goalLineOffset,
    endLineOffsets: Object.freeze([-overallLength / 2, overallLength / 2]) as readonly [number, number],
    goalLineOffsets: Object.freeze([-goalLineOffset, goalLineOffset]) as readonly [number, number],
    tenMetreLineOffsets: Object.freeze(tenMetreLineOffsets.sort((a, b) => a - b)),
    halfwayOffset: 0 as const,
  });
}
