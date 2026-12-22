export type MessageScope = "personal" | "franchise";
export type CompetitionMode = "classic" | "draft";
export type MessageType = "coaching_recommendation" | "trade_request" | "league_update" | "live_match";
export type MessagePriority = "normal" | "high" | "critical";
export type MessageActionStatus = "none" | "pending" | "accepted" | "declined" | "countered" | "expired";

export type CoachesMessage = {
  id: string;
  user_id: string;
  scope: MessageScope;
  sport_key: string | null;
  competition_mode: CompetitionMode | null;
  competition_key: string | null;
  competition_name: string | null;
  message_type: MessageType;
  priority: MessagePriority;
  sender_kind: "staff" | "system" | "member";
  sender_name: string;
  sender_role: string | null;
  subject: string;
  body: string;
  action_status: MessageActionStatus;
  read_at: string | null;
  archived_at: string | null;
  created_at: string;
  expires_at: string | null;
};

export type InboxView = "inbox" | "action-required" | "archived" | "history";
export type InboxScope = "all" | "personal" | "franchise";
