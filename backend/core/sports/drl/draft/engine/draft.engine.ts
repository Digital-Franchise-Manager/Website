import type { DraftConfig, DraftPickInput, DraftSelection, DraftState } from "./draft.types.js";
import { validateDraftState } from "./draft.validation.js";
export function createDraftState(config: DraftConfig, playerIds: readonly string[]): DraftState {
  if(new Set(playerIds).size!==playerIds.length||playerIds.some(id=>!id.trim())) throw new TypeError("Draft player pool must contain unique non-empty IDs.");
  return Object.freeze({configId:config.configId,version:config.version,selections:Object.freeze([]),availablePlayerIds:Object.freeze([...playerIds]),nextPick:1,complete:false});
}
export function getDraftTurn(config: DraftConfig, pickNumber: number): {round:number;pickInRound:number;franchiseId:string}|null {
  const total=config.rounds*config.pickOrder.length;
  if(!Number.isSafeInteger(pickNumber)||pickNumber<1||pickNumber>total)return null;
  const round=Math.ceil(pickNumber/config.pickOrder.length), pickInRound=((pickNumber-1)%config.pickOrder.length)+1;
  const order=config.format==="snake"&&round%2===0?[...config.pickOrder].reverse():[...config.pickOrder];
  return {round,pickInRound,franchiseId:order[pickInRound-1]!};
}
/** Applies one validated pick and returns a new immutable state; caller persists it. */
export function makeDraftPick(input: DraftPickInput): DraftState {
  validateDraftState(input.state,input.config);
  const pickNumber=input.state.nextPick;
  if(pickNumber===null)throw new Error("Draft is complete.");
  const turn=getDraftTurn(input.config,pickNumber);
  if(!turn||turn.franchiseId!==input.franchiseId)throw new Error("It is not this franchise's turn.");
  if(!input.state.availablePlayerIds.includes(input.playerId))throw new Error("Player is unavailable or already selected.");
  const selection:DraftSelection={pickNumber,round:turn.round,pickInRound:turn.pickInRound,franchiseId:turn.franchiseId,playerId:input.playerId};
  const selections=[...input.state.selections,selection], availablePlayerIds=input.state.availablePlayerIds.filter(id=>id!==input.playerId);
  const capacity=input.config.rounds*input.config.pickOrder.length;
  return Object.freeze({...input.state,selections:Object.freeze(selections),availablePlayerIds:Object.freeze(availablePlayerIds),nextPick:selections.length===capacity?null:pickNumber+1,complete:selections.length===capacity});
}
