/** DML Franchise Points schedule. Recipient allocations are explicit where owner-approved. */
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
    DRAFT_FRANCHISE_TO_FRANCHISE: { points: 3, recipients: "both" },
    DRAFT_RESTRICTED_FREE_AGENT: { points: 2, recipients: "both" },
    DRAFT_FREE_AGENT: { points: 1, recipients: "both" },
  },
  regularSeasonResults: { win: 3, draw: 2, loss: 1 },
} as const;

export interface DraftTradeFranchiseCredit {
  franchiseId: string;
  points: 3 | 2 | 1;
  tradeType: "franchise-to-franchise" | "restricted-free-agent" | "free-agent";
}

/**
 * Draft trade FP is awarded to both participating franchises, as approved by the owner.
 * This function accepts only trade types with two identified participating franchises.
 */
export function buildDraftTradeCredits(
  tradeType: DraftTradeFranchiseCredit["tradeType"],
  initiatingFranchiseId: string,
  receivingFranchiseId: string,
): DraftTradeFranchiseCredit[] {
  if (!initiatingFranchiseId.trim() || !receivingFranchiseId.trim()) {
    throw new Error("Both participating franchise IDs are required.");
  }
  if (initiatingFranchiseId === receivingFranchiseId) {
    throw new Error("A franchise cannot receive a bilateral trade award against itself.");
  }
  const points = tradeType === "franchise-to-franchise" ? 3
    : tradeType === "restricted-free-agent" ? 2 : 1;
  return [
    { franchiseId: initiatingFranchiseId, points, tradeType },
    { franchiseId: receivingFranchiseId, points, tradeType },
  ];
}

/**
 * Draw point value is defined as 2 FP. The recipient allocation is intentionally
 * not encoded until the owner confirms whether both franchises receive it.
 */
