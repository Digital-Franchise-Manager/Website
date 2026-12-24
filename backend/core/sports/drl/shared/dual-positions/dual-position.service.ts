import { classifyDppAssessment } from "./dual-position.assessment.js";
import type { PositionConfig } from "../positions/position.config.js";
import type { DppClassificationAssessment, DppClassificationDecision } from "./dual-position.types.js";
import type { DppAssessmentRepository, StoredDppAssessment } from "./dual-position.repository.js";

export interface DppAssessmentPolicy {
  readonly approvedSources: ReadonlySet<string>;
  readonly reviewerIds: ReadonlySet<string>;
}

export interface SubmitDppAssessmentInput {
  readonly playerId: string;
  readonly primaryPosition: string;
  readonly candidateSecondaryPosition?: string | null;
  readonly assessedAt: string;
  readonly effectiveFrom: string;
  readonly source: string;
  readonly revision: number;
  readonly evidence: readonly string[];
  readonly submittedBy: string;
}

export interface DecideDppAssessmentInput {
  readonly assessmentId: string;
  readonly expectedRevision: number;
  readonly decision: Exclude<DppClassificationDecision, "PENDING">;
  readonly reviewerId: string;
  readonly reviewedAt: string;
  readonly reviewNote?: string | null;
}

function assertIdentity(value: string, field: string): void {
  if (!value.trim() || value.length > 128) throw new TypeError(`Invalid ${field}`);
}

function toPendingAssessment(input: SubmitDppAssessmentInput): DppClassificationAssessment {
  return {
    playerId: input.playerId,
    primaryPosition: input.primaryPosition,
    candidateSecondaryPosition: input.candidateSecondaryPosition ?? null,
    decision: "PENDING",
    assessedAt: input.assessedAt,
    effectiveFrom: input.effectiveFrom,
    source: input.source,
    revision: input.revision,
    evidence: [...input.evidence],
  };
}

export class DppAssessmentService {
  constructor(
    private readonly repository: DppAssessmentRepository,
    private readonly config: PositionConfig,
    private readonly policy: DppAssessmentPolicy,
  ) {}

  async submit(input: SubmitDppAssessmentInput): Promise<StoredDppAssessment> {
    assertIdentity(input.playerId, "player identity");
    assertIdentity(input.submittedBy, "submitter identity");
    if (!this.policy.approvedSources.has(input.source)) {
      throw new Error("DPP source is not approved for assessment intake");
    }
    const assessment = toPendingAssessment(input);
    classifyDppAssessment(assessment, this.config);
    return this.repository.createPending({ ...assessment, submittedBy: input.submittedBy });
  }

  async decide(input: DecideDppAssessmentInput): Promise<StoredDppAssessment> {
    assertIdentity(input.assessmentId, "assessment identity");
    assertIdentity(input.reviewerId, "reviewer identity");
    if (!this.policy.reviewerIds.has(input.reviewerId)) {
      throw new Error("DPP reviewer is not authorised");
    }
    if (!Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 1) {
      throw new TypeError("Invalid expected DPP revision");
    }
    if (!Number.isFinite(Date.parse(input.reviewedAt))) throw new TypeError("Invalid DPP review timestamp");

    const current = await this.repository.getById(input.assessmentId);
    if (!current) throw new Error("DPP assessment not found");
    if (current.decision !== "PENDING") throw new Error("DPP assessment has already been decided");
    if (current.revision !== input.expectedRevision) throw new Error("DPP assessment revision conflict");

    // Revalidate the persisted source record immediately before the atomic
    // repository decision/publication operation.
    classifyDppAssessment(current, this.config);
    if (input.decision === "APPROVED" && !current.candidateSecondaryPosition) {
      throw new Error("Approved DPP assessment requires a secondary position");
    }
    return this.repository.decideAndPublish({
      assessmentId: input.assessmentId,
      expectedRevision: input.expectedRevision,
      decision: input.decision,
      reviewerId: input.reviewerId,
      reviewedAt: input.reviewedAt,
      reviewNote: input.reviewNote?.trim() || null,
    });
  }
}
