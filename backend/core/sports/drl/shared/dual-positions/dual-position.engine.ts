import type{PositionEligibility}from"../positions/position.types.js";
import type{PositionConfig}from"../positions/position.config.js";
import type{DualPositionResult}from"./dual-position.types.js";
import{getEligiblePositions}from"../positions/position.engine.js";
import{validateDualPositionEligibility}from"./dual-position.validation.js";
export function getPlayerPositionProfile(playerId:string,asOf:string,rows:readonly PositionEligibility[],config:PositionConfig):DualPositionResult{if(!playerId.trim()||!Number.isFinite(Date.parse(asOf)))throw new TypeError("Invalid dual-position lookup");validateDualPositionEligibility(rows);const eligiblePositions=getEligiblePositions(playerId,asOf,rows,config);if(eligiblePositions.length>2)throw new RangeError("A player cannot hold more than two simultaneous eligible positions");return Object.freeze({playerId,asOf,eligiblePositions,mode:eligiblePositions.length===2?"dual":eligiblePositions.length===1?"single":"none"})}
export function isDualPositionPlayer(playerId:string,asOf:string,rows:readonly PositionEligibility[],config:PositionConfig):boolean{return getPlayerPositionProfile(playerId,asOf,rows,config).mode==="dual"}
