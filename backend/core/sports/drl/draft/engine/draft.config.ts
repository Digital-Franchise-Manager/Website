import type { DraftConfig } from "./draft.types.js";
/** Config has no assumed team count, rounds, or player pool; supply competition-approved values. */
export function createDraftConfig(input: DraftConfig): DraftConfig {
  if(!input.configId.trim()||!input.version.trim()||!Number.isSafeInteger(input.rounds)||input.rounds<1||
    input.pickOrder.length<2||new Set(input.pickOrder).size!==input.pickOrder.length||input.pickOrder.some(v=>!v.trim()))
    throw new TypeError("Draft configuration is invalid.");
  return Object.freeze({...input,pickOrder:Object.freeze([...input.pickOrder])});
}
