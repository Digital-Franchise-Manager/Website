import test from "node:test";
import assert from "node:assert/strict";
import { createDraftConfig, createDraftState, getDraftTurn, makeDraftPick } from "../../backend/dist/sports/drl/draft/engine/index.js";
const config=createDraftConfig({configId:"draft-1",version:"1",format:"snake",rounds:2,pickOrder:["A","B","C"]});
test("snake draft reverses franchise order on even rounds",()=>{
 assert.equal(getDraftTurn(config,1).franchiseId,"A");
 assert.equal(getDraftTurn(config,4).franchiseId,"C");
 assert.equal(getDraftTurn(config,6).franchiseId,"A");
});
test("draft picks enforce turn and unique player selection",()=>{
 let state=createDraftState(config,["p1","p2","p3","p4","p5","p6"]);
 state=makeDraftPick({state,config,playerId:"p1",franchiseId:"A"});
 assert.equal(state.nextPick,2);
 assert.throws(()=>makeDraftPick({state,config,playerId:"p2",franchiseId:"A"}));
 state=makeDraftPick({state,config,playerId:"p2",franchiseId:"B"});
 assert.throws(()=>makeDraftPick({state,config,playerId:"p1",franchiseId:"C"}));
});
