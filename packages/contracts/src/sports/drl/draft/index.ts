import type { DrlPlayer } from "../shared/index.js";

export interface DraftRosterEntry {
  playerId: DrlPlayer["playerId"];
  acquiredByPickId?: string | null;
  acquiredAt: string;
}

export interface DraftPick {
  pickId: string;
  leagueId: string;
  round: number;
  overallPick: number;
  franchiseId: string;
  playerId: string;
  selectedAt: string;
}

export interface DraftWaiverClaim {
  claimId: string;
  leagueId: string;
  franchiseId: string;
  playerId: string;
  submittedAt: string;
  priorityAtSubmission: number;
}

export interface DraftTransaction {
  transactionId: string;
  leagueId: string;
  franchiseId: string;
  type: "draft_pick" | "waiver" | "free_agent" | "trade";
  occurredAt: string;
}

/** Draft contracts intentionally contain no Classic price or fantasy Bank fields. */
export interface DraftTeamSummary {
  teamId: string;
  leagueId: string;
  roster: readonly DraftRosterEntry[];
}
