import type { DraftConfig, DraftState } from "./draft.types.js";
export function validateDraftState(state: DraftState, config: DraftConfig): void {
  const capacity=config.rounds*config.pickOrder.length;
  if(state.configId!==config.configId||state.version!==config.version||state.selections.length>capacity||
    new Set(state.availablePlayerIds).size!==state.availablePlayerIds.length||
    state.availablePlayerIds.some(id=>!id.trim())) throw new TypeError("Draft state does not match its configuration.");
  const picks=new Set<number>(), players=new Set<string>(), franchises=new Set<string>();
  for(const p of state.selections){
    if(!Number.isSafeInteger(p.pickNumber)||p.pickNumber<1||p.pickNumber>capacity||picks.has(p.pickNumber)||
      !p.playerId.trim()||players.has(p.playerId)||!p.franchiseId.trim()||!config.pickOrder.includes(p.franchiseId)||
      p.round!==Math.ceil(p.pickNumber/config.pickOrder.length)||p.pickInRound!==((p.pickNumber-1)%config.pickOrder.length)+1)
      throw new TypeError("Draft selection history is invalid.");
    picks.add(p.pickNumber);players.add(p.playerId);franchises.add(p.franchiseId);
  }
  if(state.availablePlayerIds.some(id=>players.has(id))||state.nextPick!==(state.selections.length===capacity?null:state.selections.length+1)||
    state.complete!==(state.selections.length===capacity)) throw new TypeError("Draft availability or progression is inconsistent.");
}
