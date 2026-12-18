/** Annual DML awards. Award values are approved; winner-selection rules remain owner-defined. */
export type AnnualAwardCompetition = "draft" | "fantasy";
export type AnnualAwardRecipient = "player" | "coach";

export const ANNUAL_AWARD_FRANCHISE_POINTS = 5 as const;

export const ANNUAL_AWARDS = [
  { code: "BENNY_M", name: "The Benny M Medalist", competition: "draft", recipient: "player", franchisePoints: 5 },
  { code: "PETER_BARLOW", name: "Peter Barlow Award", competition: "draft", recipient: "coach", franchisePoints: 5 },
  { code: "DENNIS_M", name: "The Dennis M Medalist", competition: "fantasy", recipient: "player", franchisePoints: 5 },
  { code: "TYSON_JOHNSON", name: "Tyson Johnson Award", competition: "fantasy", recipient: "coach", franchisePoints: 5 },
] as const;

export interface CoachSeasonTieBreakRecord {
  franchiseId: string;
  cotrAwards: number;
  cotmAwards: number;
  potwAwards: number;
  franchiseRank: number;
}

/**
 * Applies the confirmed final coach tie-break: when the award-count criteria
 * remain tied, the franchise with the better (lower numeric) final ladder rank wins.
 * This does not select Coach of the Year or define the unresolved earlier criteria.
 */
export function compareFinalCoachTieBreak(
  a: CoachSeasonTieBreakRecord,
  b: CoachSeasonTieBreakRecord,
): number {
  for (const [left, right] of [
    [a.cotrAwards, b.cotrAwards],
    [a.cotmAwards, b.cotmAwards],
    [a.potwAwards, b.potwAwards],
  ]) {
    if (left !== right) return right - left;
  }
  if (!Number.isInteger(a.franchiseRank) || a.franchiseRank < 1 ||
      !Number.isInteger(b.franchiseRank) || b.franchiseRank < 1) {
    throw new Error("Franchise ranks must be positive integers.");
  }
  return a.franchiseRank - b.franchiseRank;
}

/** Annual award winner-selection formulas and player season-end tie-breaks remain owner-defined. */
