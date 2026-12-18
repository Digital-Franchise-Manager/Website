import type{PositionDefinition}from"./position.types.js";
export interface PositionConfig{readonly configId:string;readonly version:string;readonly positions:readonly PositionDefinition[]}
export const DRL_POSITION_CODES=Object.freeze(["HOK","MID","EDG","HLF","CTR","WFB"] as const);
export const DRL_STARTING_POSITION_COUNTS=Object.freeze({HOK:1,MID:3,EDG:2,HLF:2,CTR:2,WFB:3});
export function createDrlPositionConfig(configId:string,version:string):PositionConfig{const labels={HOK:"Hooker",MID:"Middle",EDG:"Edge",HLF:"Half",CTR:"Centre",WFB:"Wing Fullback"} as const;return Object.freeze({configId,version,positions:Object.freeze(DRL_POSITION_CODES.map(positionCode=>Object.freeze({positionCode,label:labels[positionCode],active:true})))})}
export function validatePositionConfig(c:PositionConfig){if(!c.configId.trim()||!c.version.trim()||!c.positions.length||new Set(c.positions.map(p=>p.positionCode)).size!==c.positions.length||c.positions.some(p=>!p.positionCode.trim()||!p.label.trim()))throw new TypeError("Invalid position config")}
