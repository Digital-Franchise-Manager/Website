import test from "node:test";
import assert from "node:assert/strict";
import { DRAFT_RANKING_CONFIG, calculateDraftRankings } from "../../backend/dist/sports/drl/draft/rankings/index.js";
test("Draft ladder is calculated independently",()=>{
 const rows=calculateDraftRankings([
  {teamId:"draft-b",played:1,wins:0,draws:0,losses:1,pointsFor:10,pointsAgainst:20},
  {teamId:"draft-a",played:1,wins:1,draws:0,losses:0,pointsFor:20,pointsAgainst:10}
 ],DRAFT_RANKING_CONFIG);
 assert.deepEqual(rows.map(x=>x.teamId),["draft-a","draft-b"]);
});
