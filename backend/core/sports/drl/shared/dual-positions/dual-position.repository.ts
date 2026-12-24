import type { DppClassificationAssessment, DppClassificationDecision } from "./dual-position.types.js";

export interface StoredDppAssessment extends DppClassificationAssessment {
  readonly assessmentId: string;
  readonly submittedBy: string;
  readonly reviewedBy: string | null;
  readonly reviewedAt: string | null;
  readonly reviewNote: string | null;
}

export interface DppDecisionInput {
  readonly assessmentId: string;
  readonly expectedRevision: number;
  readonly decision: Exclude<DppClassificationDecision, "PENDING">;
  readonly reviewerId: string;
  readonly reviewedAt: string;
  readonly reviewNote: string | null;
}

/**
 * Persistence contract. decideAndPublish must execute the decision update,
 * review audit insert, and (for APPROVED) effective-dated eligibility update
 * in one database transaction. Implementations must reject stale revisions.
 */
export interface DppAssessmentRepository {
  createPending(input: DppClassificationAssessment & { readonly submittedBy: string }): Promise<StoredDppAssessment>;
  getById(assessmentId: string): Promise<StoredDppAssessment | null>;
  decideAndPublish(input: DppDecisionInput): Promise<StoredDppAssessment>;
}
