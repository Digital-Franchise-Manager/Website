import type { PlayerPerformance, PlayerPosition, TeamOfWeekSelection } from "../definitions/player-awards";
import { TEAM_OF_WEEK_SLOTS } from "../definitions/player-awards";

const POSITIONS: PlayerPosition[] = ["HOK", "MID", "EDG", "HLF", "CTR", "WFB"];

/**
 * Global competition-wide TotW. All players are ranked together by position,
 * irrespective of franchise. A tie at the final slot qualifies every tied player.
 * Additional tied qualifiers are placed on interchange; each selection earns 1 PAP + 1 FP.
 */
export function selectGlobalTeamOfWeek(
  performances: PlayerPerformance[],
  roundId: string,
): TeamOfWeekSelection[] {
  const eligible = performances.filter((p) =>
    p.eligible && p.roundId === roundId && Number.isFinite(p.baseScore) && p.baseScore >= 0
  );
  const selected: TeamOfWeekSelection[] = [];

  for (const position of POSITIONS) {
    const ranked = eligible
      .filter((p) => p.position === position)
      .sort((a, b) => b.baseScore - a.baseScore || a.playerId.localeCompare(b.playerId));
    const slots = TEAM_OF_WEEK_SLOTS[position];
    if (ranked.length <= slots) {
      ranked.forEach((p, i) => selected.push({ ...p, positionRank: i + 1, selectionType: "starter", tiedAtCutoff: false }));
      continue;
    }

    const cutoffScore = ranked[slots - 1].baseScore;
    const qualified = ranked.filter((p) => p.baseScore >= cutoffScore);
    const tiedAtCutoff = qualified.filter((p) => p.baseScore === cutoffScore).length > 1;
    qualified.forEach((p, i) => selected.push({
      ...p,
      positionRank: i + 1,
      selectionType: i < slots ? "starter" : "interchange",
      tiedAtCutoff: tiedAtCutoff && p.baseScore === cutoffScore,
    }));
  }

  return selected;
}

/** Per-franchise PAP and FP: one of each for every selected player, including tie bench selections. */
export function teamOfWeekFranchiseCredits(selections: TeamOfWeekSelection[]): Map<string, { pap: number; fp: number }> {
  const credits = new Map<string, { pap: number; fp: number }>();
  for (const selection of selections) {
    const current = credits.get(selection.franchiseId) ?? { pap: 0, fp: 0 };
    current.pap += 1;
    current.fp += 1;
    credits.set(selection.franchiseId, current);
  }
  return credits;
}
