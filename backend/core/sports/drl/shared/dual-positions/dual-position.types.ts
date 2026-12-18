export type PositionEligibilityMode="single"|"dual"|"none";
export interface DualPositionResult{readonly playerId:string;readonly asOf:string;readonly eligiblePositions:readonly string[];readonly mode:PositionEligibilityMode}
