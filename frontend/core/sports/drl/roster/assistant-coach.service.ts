import { DRL_POSITIONS, type DrlPosition, type RosterEntry } from "./roster.types.ts";

export type AssistantCoachMode = "classic" | "draft";
export type AssistantCoachInsight = Readonly<{
  priority: "action" | "review" | "info";
  message: string;
}>;

/**
 * Produces roster-structure advice only. It deliberately does not score player
 * quality or infer form, injuries, eligibility, or positional versatility.
 */
export function getAssistantCoachAdvice(
  entries: readonly RosterEntry[],
  mode: AssistantCoachMode,
): readonly AssistantCoachInsight[] {
  const insights: AssistantCoachInsight[] = [];
  const starters = entries.filter((entry) => entry.slot === "STARTER");
  const interchange = entries.filter((entry) => entry.slot === "INT");
  const assignedStarters = starters.filter((entry) => entry.playerId.trim());
  const assignedInterchange = interchange.filter((entry) => entry.playerId.trim());

  const missingByPosition = DRL_POSITIONS.map((position) => ({
    position,
    missing: starters.filter((entry) => entry.position === position && !entry.playerId.trim()).length,
  })).filter((item) => item.missing > 0);

  if (missingByPosition.length) {
    insights.push({
      priority: "action",
      message: `Complete the starting line-up: ${missingByPosition.map(({ position, missing }) => `${missing} ${position}`).join(", ")} slot(s) still need a player.`,
    });
  } else {
    insights.push({
      priority: "info",
      message: "All 13 starting positions are assigned. Keep the current positional structure intact when reviewing changes.",
    });
  }

  if (assignedInterchange.length < interchange.length) {
    insights.push({
      priority: "action",
      message: `Assign ${interchange.length - assignedInterchange.length} remaining interchange player(s) before assessing bench coverage.`,
    });
  } else {
    const covered = new Set(assignedInterchange.map((entry) => entry.position).filter(Boolean));
    const uncovered = DRL_POSITIONS.filter((position) => !covered.has(position as DrlPosition));
    insights.push({
      priority: uncovered.length ? "review" : "info",
      message: uncovered.length
        ? `Your entered interchange positions do not currently cover: ${uncovered.join(", ")}. Review bench balance against your intended match plan.`
        : "Your entered interchange positions cover every listed playing position.",
    });
  }

  if (mode === "classic") {
    const emergencies = entries.filter((entry) => entry.slot === "EMG");
    const assignedEmergencies = emergencies.filter((entry) => entry.playerId.trim());
    insights.push({
      priority: assignedEmergencies.length === emergencies.length ? "info" : "review",
      message: `Classic emergency cover: ${assignedEmergencies.length} of ${emergencies.length} emergency slots assigned.`,
    });
  } else {
    const selected = interchange.filter((entry) => entry.emergencySelected && entry.playerId.trim());
    insights.push({
      priority: selected.length ? "info" : "review",
      message: selected.length
        ? `Draft emergency cover: ${selected.length} interchange player(s) currently marked as emergency.`
        : "No assigned interchange player is currently marked as an emergency.",
    });
  }

  if (assignedStarters.length === starters.length && assignedInterchange.length === interchange.length) {
    insights.push({
      priority: "info",
      message: "This review uses only the player IDs and positions entered in this roster. Player form, statistics, injuries and live eligibility are not available to the Assistant Coach yet.",
    });
  }

  return Object.freeze(insights.map((insight) => Object.freeze(insight)));
}
