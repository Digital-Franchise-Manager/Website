import type{PositionEligibility}from"../positions/position.types.js";
import{validatePositionEligibility}from"../positions/position.validation.js";
export function validateDualPositionEligibility(rows:readonly PositionEligibility[]){validatePositionEligibility(rows);const byPlayer=new Map<string,Set<string>>();for(const row of rows){const set=byPlayer.get(row.playerId)??new Set<string>();set.add(row.positionCode);byPlayer.set(row.playerId,set)}}
