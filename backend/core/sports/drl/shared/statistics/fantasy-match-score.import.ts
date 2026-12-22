import type {
  CanonicalFantasyMatch,
  CanonicalFantasyPlayer,
  CanonicalPlayerMatchFantasyScore,
  FantasyImportResult,
  FantasyMatchRecord,
  FantasyPlayerRecord
} from "./fantasy-match-score.types.js";

const PROVIDER_PREFIX = "nrlf:";
const validNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function asId(value: number | string): string {
  const id = String(value).trim();
  if (!id) throw new TypeError("Provider identifiers must not be empty.");
  return id;
}

/**
 * Converts the captured NRL Fantasy season snapshot into DRL's shared player
 * registry and fixture-linked fantasy score records. It does not infer event
 * statistics or player participation from a fantasy score.
 */
export function buildFantasyMatchScoreImport(
  sourcePlayers: readonly FantasyPlayerRecord[],
  sourceMatches: readonly FantasyMatchRecord[]
): FantasyImportResult {
  const players: CanonicalFantasyPlayer[] = [];
  const matches: CanonicalFantasyMatch[] = [];
  const scores: CanonicalPlayerMatchFantasyScore[] = [];
  const rejected: { playerId: string; round: number; reason: string }[] = [];
  const matchByRoundAndSquad = new Map<string, CanonicalFantasyMatch>();
  const seenPlayers = new Set<string>();
  const seenMatches = new Set<string>();
  const seenScores = new Set<string>();

  for (const match of sourceMatches) {
    const providerMatchId = asId(match.id);
    const matchId = `nrlf-match:${providerMatchId}`;
    if (seenMatches.has(matchId)) throw new TypeError("Duplicate provider match ID.");
    if (!Number.isInteger(match.round) || match.round < 1 || !Number.isFinite(Date.parse(match.date))) {
      throw new TypeError("Invalid provider match fixture.");
    }
    const canonical: CanonicalFantasyMatch = {
      matchId,
      providerMatchId,
      round: match.round,
      homeSquadId: asId(match.home_squad_id),
      awaySquadId: asId(match.away_squad_id),
      kickoffAt: match.date,
      status: match.status,
      venueName: match.venue_name ?? null,
      homeSquadName: match.home_squad_name ?? null,
      awaySquadName: match.away_squad_name ?? null
    };
    seenMatches.add(matchId);
    matches.push(canonical);
    for (const squadId of [canonical.homeSquadId, canonical.awaySquadId]) {
      const key = `${canonical.round}:${squadId}`;
      if (matchByRoundAndSquad.has(key)) throw new TypeError("Ambiguous round and squad fixture mapping.");
      matchByRoundAndSquad.set(key, canonical);
    }
  }

  for (const source of sourcePlayers) {
    const providerPlayerId = asId(source.id);
    const playerId = `${PROVIDER_PREFIX}${providerPlayerId}`;
    if (seenPlayers.has(playerId)) throw new TypeError("Duplicate provider player ID.");
    if (!source.first_name.trim() || !source.last_name.trim()) {
      throw new TypeError("Player names must not be empty.");
    }
    const currentSquadId = asId(source.squad_id);
    const originalSquadId = source.original_squad_id == null || String(source.original_squad_id) === "0"
      ? null : asId(source.original_squad_id);
    const transferRound = Number.isInteger(source.transfer_round) && (source.transfer_round ?? 0) > 0
      ? source.transfer_round! : 0;
    players.push({
      playerId,
      displayName: `${source.first_name.trim()} ${source.last_name.trim()}`,
      providerPlayerId,
      currentSquadId,
      originalSquadId,
      transferRound,
      status: source.status,
      positions: source.positions.map(asId),
      currentPrice: validNumber(source.cost) ? source.cost : null
    });
    seenPlayers.add(playerId);

    for (const [roundKey, points] of Object.entries(source.stats.scores)) {
      const round = Number(roundKey);
      if (!Number.isInteger(round) || round < 1 || !validNumber(points)) {
        rejected.push({ playerId, round, reason: "invalid_score_record" });
        continue;
      }
      const historicalSquadId = originalSquadId && transferRound > round
        ? originalSquadId : currentSquadId;
      const match = matchByRoundAndSquad.get(`${round}:${historicalSquadId}`);
      if (!match) {
        rejected.push({ playerId, round, reason: "no_unambiguous_fixture_for_round_and_squad" });
        continue;
      }
      const scoreKey = `${playerId}:${match.matchId}`;
      if (seenScores.has(scoreKey)) {
        rejected.push({ playerId, round, reason: "duplicate_player_match_score" });
        continue;
      }
      const rank = source.stats.ranks?.[roundKey];
      scores.push({
        playerId,
        matchId: match.matchId,
        round,
        fantasyPoints: points,
        providerRank: validNumber(rank) ? rank : null
      });
      seenScores.add(scoreKey);
    }
  }

  return { players, matches, scores, rejected };
}
