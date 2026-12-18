/** Annual DML awards. These are FP awards, not weekly PAP/CAP awards. */
export const ANNUAL_AWARD_FRANCHISE_POINTS = 5 as const;

export const ANNUAL_AWARDS = [
  { code: "BENNY_M", name: "The Benny M Medalist", competition: "draft", recipient: "player", franchisePoints: 5 },
  { code: "PETER_BARLOW", name: "Peter Barlow Award", competition: "draft", recipient: "coach", franchisePoints: 5 },
  { code: "DENNIS_M", name: "The Dennis M Medalist", competition: "fantasy", recipient: "player", franchisePoints: 5 },
  { code: "TYSON_JOHNSON", name: "Tyson Johnson Award", competition: "fantasy", recipient: "coach", franchisePoints: 5 },
] as const;

/** Annual winner-selection formulas remain owner-configurable and are not inferred here. */
