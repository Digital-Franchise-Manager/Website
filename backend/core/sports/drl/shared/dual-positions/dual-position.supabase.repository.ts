import type { SupabaseClient } from "@supabase/supabase-js";
import type { DppAssessmentRepository, DppDecisionInput, StoredDppAssessment } from "./dual-position.repository.js";

interface AssessmentRow {
  assessment_id: string;
  player_id: string;
  primary_position: string;
  candidate_secondary_position: string | null;
  decision: "PENDING" | "APPROVED" | "REJECTED";
  assessed_at: string;
  effective_from: string;
  source_code: string;
  revision: number;
  submitted_by: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
}
interface EvidenceRow { evidence_reference: string }

function mapAssessment(row: AssessmentRow, evidence: readonly EvidenceRow[]): StoredDppAssessment {
  return {
    assessmentId: row.assessment_id,
    playerId: row.player_id,
    primaryPosition: row.primary_position,
    candidateSecondaryPosition: row.candidate_secondary_position,
    decision: row.decision,
    assessedAt: row.assessed_at,
    effectiveFrom: row.effective_from,
    source: row.source_code,
    revision: row.revision,
    submittedBy: row.submitted_by,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    reviewNote: row.review_note,
    evidence: evidence.map(item => item.evidence_reference),
  };
}

/** Supabase service-role adapter. Never construct this with a browser/client key. */
export class SupabaseDppAssessmentRepository implements DppAssessmentRepository {
  constructor(private readonly client: SupabaseClient) {}

  async createPending(input: Parameters<DppAssessmentRepository["createPending"]>[0]): Promise<StoredDppAssessment> {
    const { data, error } = await this.client.rpc("drl_submit_dpp_assessment", {
      p_player_id: input.playerId,
      p_primary_position: input.primaryPosition,
      p_candidate_secondary_position: input.candidateSecondaryPosition ?? null,
      p_assessed_at: input.assessedAt,
      p_effective_from: input.effectiveFrom,
      p_source_code: input.source,
      p_source_revision: String(input.revision),
      p_revision: input.revision,
      p_submitted_by: input.submittedBy,
      p_evidence: input.evidence.map(reference => ({ reference, kind: "SOURCE_REFERENCE" })),
    }).single();
    if (error || !data) throw new Error("Unable to persist DPP assessment");
    return mapAssessment(data as AssessmentRow, input.evidence.map(evidence_reference => ({ evidence_reference })));
  }

  async getById(assessmentId: string): Promise<StoredDppAssessment | null> {
    const { data, error } = await this.client.from("drl_dpp_assessments")
      .select("assessment_id,player_id,primary_position,candidate_secondary_position,decision,assessed_at,effective_from,source_code,revision,submitted_by,reviewed_by,reviewed_at,review_note")
      .eq("assessment_id", assessmentId).maybeSingle();
    if (error) throw new Error("Unable to read DPP assessment");
    if (!data) return null;
    const { data: evidence, error: evidenceError } = await this.client.from("drl_dpp_assessment_evidence")
      .select("evidence_reference").eq("assessment_id", assessmentId);
    if (evidenceError) throw new Error("Unable to read DPP assessment evidence");
    return mapAssessment(data as AssessmentRow, (evidence ?? []) as EvidenceRow[]);
  }

  async decideAndPublish(input: DppDecisionInput): Promise<StoredDppAssessment> {
    const { data, error } = await this.client.rpc("drl_decide_dpp_assessment", {
      p_assessment_id: input.assessmentId,
      p_expected_revision: input.expectedRevision,
      p_decision: input.decision,
      p_reviewer_id: input.reviewerId,
      p_reviewed_at: input.reviewedAt,
      p_review_note: input.reviewNote,
    }).single();
    if (error || !data) throw new Error("Unable to record DPP decision");
    const row = data as AssessmentRow;
    const current = await this.getById(row.assessment_id);
    if (!current) throw new Error("DPP assessment missing after decision");
    return current;
  }
}
