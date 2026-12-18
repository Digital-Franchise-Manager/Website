import type { AwardCredit } from "../definitions/coach-awards";

export interface FranchisePointTransaction extends AwardCredit {
  transactionId: string;
  status: "confirmed" | "reversed";
  reversesTransactionId?: string;
}

/**
 * Builds the paired FP transaction from a confirmed PAP/CAP award.
 * The caller must enforce transactionId/sourceEvent idempotency in persistence.
 */
export function createMirroredAwardFpTransaction(
  credit: AwardCredit,
  transactionId: string,
): FranchisePointTransaction {
  if (credit.awardPoints !== credit.franchisePoints) {
    throw new Error("Weekly award FP must equal its PAP/CAP award points.");
  }
  return { ...credit, transactionId, status: "confirmed" };
}

export function reverseFranchisePointTransaction(
  original: FranchisePointTransaction,
  reversalTransactionId: string,
): FranchisePointTransaction {
  if (original.status === "reversed") throw new Error("Transaction is already reversed.");
  return {
    ...original,
    transactionId: reversalTransactionId,
    status: "reversed",
    reversesTransactionId: original.transactionId,
    franchisePoints: -Math.abs(original.franchisePoints),
    awardPoints: 0,
  };
}
