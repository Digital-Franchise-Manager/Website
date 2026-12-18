/** Non-destructive conversion of a score to its award-comparison base value. */
export interface ScoreSnapshot {
  rawScore: number;
  multiplierApplied: 1 | 2;
}

export function normaliseAwardBaseScore(snapshot: ScoreSnapshot): number {
  if (!Number.isFinite(snapshot.rawScore) || snapshot.rawScore < 0) {
    throw new Error("Score must be a finite, non-negative number.");
  }
  return snapshot.multiplierApplied === 2 ? snapshot.rawScore / 2 : snapshot.rawScore;
}

/** Use only when the source explicitly identifies whether a ×2 multiplier was applied. */
export function assertBaseScore(score: number): number {
  if (!Number.isFinite(score) || score < 0) {
    throw new Error("Base score must be a finite, non-negative number.");
  }
  return score;
}
