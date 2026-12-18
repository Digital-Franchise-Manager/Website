import type { DraftConfig, DraftState } from "./draft.types.js";
export function validateDraftState(state: DraftState, config: DraftConfig): void {
  const capacity=config.rounds*config.pickOrder.length;
  if(state.configId!==config.configId||state.version!==config.version||state.selections.length>capacity||
    new Set(state.availablePlayerIds).size!==state.availablePlayerIds.length||state.availablePlayerIds.some(id=>!id.trim()))
    throw new TypeError("Draft state does not match its configuration.");
  const players=new Set<string>();
  for(let index=0;index<state.selections.length;index++){
    const p=state.selections[index]!,pickNumber=index+1;
    const round=Math.ceil(pickNumber/config.pickOrder.length),pickInRound=((pickNumber-1)%config.pickOrder.length)+1;
    const order=config.format==="snake"&&round%2===0?[...config.pickOrder].reverse():[...config.pickOrder];
    if(p.pickNumber!==pickNumber||!p.playerId.trim()||players.has(p.playerId)||p.franchiseId!==order[pickInRound-1]||
      p.round!==round||p.pickInRound!==pickInRound) throw new TypeError("Draft selection history is invalid.");
    players.add(p.playerId);
  }
  if(state.availablePlayerIds.some(id=>players.has(id))||
    state.nextPick!==(state.selections.length===capacity?null:state.selections.length+1)||
    state.complete!==(state.selections.length===capacity))
    throw new TypeError("Draft availability or progression is inconsistent.");
}
