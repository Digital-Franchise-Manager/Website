import type { Fixture, FixtureConfig, FixtureResultInput } from "./fixtures.types.js";
import { validateFixtureConfig } from "./fixtures.config.js";
import { validateFixtureSet } from "./fixtures.validation.js";
/** Circle-method round robin schedule. Evenly rotates opponents; odd team counts receive one bye per round. */
export function generateFixtures(config: FixtureConfig, teamIds: readonly string[]): readonly Fixture[] {
  validateFixtureConfig(config,teamIds);
  const ring=[...teamIds]; if(ring.length%2===1)ring.push("__DFM_BYE__");
  const slots=ring.length, roundsPerCycle=slots-1, fixtures:Fixture[]=[];
  let sequence=0;
  for(let round=1;round<=Math.min(config.rounds,roundsPerCycle*(config.homeAway?2:1));round++){
    const cycle=round>roundsPerCycle?2:1, cycleRound=(round-1)%roundsPerCycle;
    const current=[...ring];
    for(let i=0;i<slots/2;i++){
      let a=current[i]!,b=current[slots-1-i]!;
      if((round+i)%2===0)[a,b]=[b,a];
      if(cycle===2)[a,b]=[b,a];
      if(a==="__DFM_BYE__"||b==="__DFM_BYE__"){
        const bye=a==="__DFM_BYE__"?b:a;
        continue;
      }
      fixtures.push({fixtureId:`${config.competitionId}-r${round}-f${++sequence}`,competitionId:config.competitionId,round,
        homeTeamId:a,awayTeamId:b,status:"scheduled"});
    }
    const last=ring.pop()!;ring.splice(1,0,last);
  }
  if(teamIds.length%2===1){
    // Record the bye team explicitly as a round marker, without fabricating a match.
    for(let round=1;round<=Math.min(config.rounds,roundsPerCycle*(config.homeAway?2:1));round++){
      const played=new Set(fixtures.filter(f=>f.round===round).flatMap(f=>[f.homeTeamId,f.awayTeamId]));
      const bye=teamIds.find(id=>!played.has(id));
      if(bye)fixtures.push({fixtureId:`${config.competitionId}-r${round}-bye`,competitionId:config.competitionId,round,homeTeamId:bye,awayTeamId:bye,byeTeamId:bye,status:"scheduled"});
    }
  }
  validateFixtureSet(fixtures.filter(f=>!f.byeTeamId),teamIds);
  return Object.freeze(fixtures.map(f=>Object.freeze(f)));
}
export function recordFixtureResult(input: FixtureResultInput): Fixture {
  const f=input.fixture;
  if(f.status==="completed"||f.byeTeamId||!Number.isSafeInteger(input.homeScore)||!Number.isSafeInteger(input.awayScore)||input.homeScore<0||input.awayScore<0)
    throw new TypeError("Fixture cannot accept this result.");
  return Object.freeze({...f,status:"completed",homeScore:input.homeScore,awayScore:input.awayScore});
}
