/** DML Franchise Points schedule. Unconfirmed recipient rules are marked explicitly. */
export const WEEKLY_AWARD_FP_MULTIPLIER = 1 as const;

export const ANNUAL_AWARD_FP = {
  BENNY_M: 5,
  PETER_BARLOW: 5,
  DENNIS_M: 5,
  TYSON_JOHNSON: 5,
} as const;

export const FRANCHISE_POINT_RULES = {
  weeklyAwards: {
    POTW: 1, COTM: 2, COTR: 3, MOTR: 3, MOTM: 2,
    TOTW: "1 FP per qualifying player selection",
    rule: "Weekly PAP/CAP award points convert to equal FP; TotW generates 1 PAP + 1 FP per player selection.",
  },
  competition: {
    PREMIERS_OR_VICTORS: 6,
    GRAND_FINALIST: 4,
    MINOR_PREMIERSHIP: 3,
    WEEK_3_FINALIST: 3,
    WEEK_2_FINALIST: 2,
    WEEK_1_FINALIST: 1,
    TOP_4: 2,
    TOP_8: 1,
  },
  trades: {
    FANTASY_TRADE: { points: 1, recipients: "both" },
    DRAFT_FRANCHISE_TO_FRANCHISE: { points: 3, recipients: "unconfirmed" },
    DRAFT_RESTRICTED_FREE_AGENT: { points: 2, recipients: "unconfirmed" },
    DRAFT_FREE_AGENT: { points: 1, recipients: "unconfirmed" },
  },
  regularSeasonResults: { win: 3, draw: 2, loss: 1 },
} as const;
