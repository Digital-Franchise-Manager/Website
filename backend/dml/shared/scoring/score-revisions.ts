export type ScoreRevision = Readonly<{
  playerId: string;
  matchId: string;
  rulesetId: string;
  revision: number;
  sourceSnapshotId: string;
  total: number;
  status: "provisional" | "final" | "corrected";
  previousRevision?: number;
  correctionReason?: string;
  calculatedAt: string;
}>;

export function createScoreRevision(
  previous: ScoreRevision | undefined,
  next: Omit<ScoreRevision, "revision" | "previousRevision">,
): ScoreRevision {
  if (!next.playerId || !next.matchId || !next.rulesetId || !next.sourceSnapshotId) {
    throw new Error("Score revision must identify player, match, ruleset and source snapshot");
  }
  if (!Number.isFinite(next.total) || !next.calculatedAt) throw new Error("Score total and calculation timestamp are required");
  if (!previous) {
    if (next.status === "corrected") throw new Error("Initial score cannot be marked as a correction");
    return { ...next, revision: 1 };
  }
  if (previous.playerId !== next.playerId || previous.matchId !== next.matchId || previous.rulesetId !== next.rulesetId) {
    throw new Error("A score revision cannot change player, match or ruleset identity");
  }
  if (next.status === "corrected" && !next.correctionReason?.trim()) {
    throw new Error("A corrected score requires a reason");
  }
  return {
    ...next,
    revision: previous.revision + 1,
    previousRevision: previous.revision,
  };
}
