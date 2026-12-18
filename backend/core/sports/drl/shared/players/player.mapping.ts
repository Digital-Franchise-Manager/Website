import type { ExternalPlayerMapping, PlayerMappingResult } from "./player.types.js";

function validDate(value: string): boolean {
  return Number.isFinite(Date.parse(value));
}

/** Resolve a provider identity only when exactly one effective mapping exists. */
export function resolveExternalPlayer(
  providerCode: string,
  externalPlayerId: string,
  at: string,
  mappings: readonly ExternalPlayerMapping[]
): PlayerMappingResult {
  if (!providerCode.trim() || !externalPlayerId.trim() || !validDate(at)) {
    return { status: "unmapped", playerId: null, reason: "invalid_lookup" };
  }

  const instant = Date.parse(at);
  const matches = mappings.filter(mapping =>
    mapping.providerCode === providerCode &&
    mapping.externalPlayerId === externalPlayerId &&
    validDate(mapping.effectiveFrom) &&
    Date.parse(mapping.effectiveFrom) <= instant &&
    (mapping.effectiveTo == null ||
      (validDate(mapping.effectiveTo) && instant <= Date.parse(mapping.effectiveTo)))
  );

  const playerIds = [...new Set(matches.map(mapping => mapping.playerId))];
  if (playerIds.length === 0) return { status: "unmapped", playerId: null, reason: "no_effective_mapping" };
  if (playerIds.length !== 1) return { status: "ambiguous", playerId: null, reason: "conflicting_effective_mappings" };
  return { status: "mapped", playerId: playerIds[0]! };
}

/** Validate registry uniqueness and temporal boundaries before accepting a mapping set. */
export function validatePlayerMappings(mappings: readonly ExternalPlayerMapping[]): string[] {
  const errors: string[] = [];
  for (const mapping of mappings) {
    if (!mapping.providerCode.trim() || !mapping.externalPlayerId.trim() || !mapping.playerId.trim()) {
      errors.push("Mapping identifiers must be non-empty.");
    }
    if (!validDate(mapping.effectiveFrom)) errors.push("Mapping effectiveFrom must be a valid date.");
    if (mapping.effectiveTo != null &&
        (!validDate(mapping.effectiveTo) || Date.parse(mapping.effectiveTo) < Date.parse(mapping.effectiveFrom))) {
      errors.push("Mapping effectiveTo must be valid and not precede effectiveFrom.");
    }
  }
  for (let i = 0; i < mappings.length; i += 1) {
    for (let j = i + 1; j < mappings.length; j += 1) {
      const a = mappings[i]!;
      const b = mappings[j]!;
      if (a.providerCode !== b.providerCode || a.externalPlayerId !== b.externalPlayerId) continue;
      const aEnd = a.effectiveTo == null ? Number.POSITIVE_INFINITY : Date.parse(a.effectiveTo);
      const bEnd = b.effectiveTo == null ? Number.POSITIVE_INFINITY : Date.parse(b.effectiveTo);
      if (Date.parse(a.effectiveFrom) <= bEnd && Date.parse(b.effectiveFrom) <= aEnd && a.playerId !== b.playerId) {
        errors.push("Overlapping provider identity mappings point to different canonical players.");
      }
    }
  }
  return [...new Set(errors)];
}
