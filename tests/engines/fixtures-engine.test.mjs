import test from "node:test";
import assert from "node:assert/strict";
import { generateFixtures, recordFixtureResult } from "../../backend/dist/sports/drl/shared/fixtures/index.js";
const config={configId:"fixtures-1",version:"1",competitionId:"cup",rounds:3,homeAway:false};
test("generates round-robin fixtures and odd-team byes",()=>{
 const fixtures=generateFixtures(config,["A","B","C","D","E"]);
 assert.equal(fixtures.filter(f=>!f.byeTeamId).length,6);
 assert.equal(fixtures.filter(f=>f.byeTeamId).length,3);
 for(let round=1;round<=3;round++)assert.equal(fixtures.filter(f=>f.round===round&&f.byeTeamId).length,1);
});
test("records a result once with validated scores",()=>{
 const f=generateFixtures(config,["A","B","C"])[0];
 const completed=recordFixtureResult({fixture:f,homeScore:18,awayScore:12});
 assert.equal(completed.status,"completed");assert.equal(completed.homeScore,18);
 assert.throws(()=>recordFixtureResult({fixture:completed,homeScore:1,awayScore:0}));
});
