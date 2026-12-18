import test from "node:test";
import assert from "node:assert/strict";
import { CLASSIC_RANKING_CONFIG, calculateClassicRankings } from "../../backend/dist/sports/drl/classic/rankings/index.js";
test("Classic ladder orders competition points then configured tiebreakers",()=>{
 const rows=calculateClassicRankings([
  {teamId:"team-b",played:2,wins:1,draws:0,losses:1,pointsFor:40,pointsAgainst:30},
  {teamId:"team-a",played:2,wins:1,draws:0,losses:1,pointsFor:50,pointsAgainst:30}
 ],CLASSIC_RANKING_CONFIG);
 assert.deepEqual(rows.map(x=>x.teamId),["team-a","team-b"]);
 assert.equal(rows[0].rank,1);assert.equal(rows[0].competitionPoints,2);
});
test("Classic ranking rejects inconsistent records",()=>assert.throws(()=>calculateClassicRankings([{teamId:"x",played:2,wins:1,draws:0,losses:0,pointsFor:1,pointsAgainst:0}],CLASSIC_RANKING_CONFIG)));
