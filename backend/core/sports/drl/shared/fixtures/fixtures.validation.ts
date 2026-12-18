import type { Fixture } from "./fixtures.types.js";
export function validateFixtureSet(fixtures: readonly Fixture[], teamIds: readonly string[]): void {
  const ids=new Set<string>(), teams=new Set(teamIds);
  for(const f of fixtures){
    if(!f.fixtureId.trim()||ids.has(f.fixtureId)||!Number.isSafeInteger(f.round)||f.round<1||
      !teams.has(f.homeTeamId)||!teams.has(f.awayTeamId)||f.homeTeamId===f.awayTeamId||
      (f.byeTeamId!=null&&!teams.has(f.byeTeamId))) throw new TypeError("Fixture set contains an invalid fixture.");
    ids.add(f.fixtureId);
    if(f.status==="completed"&&(!Number.isSafeInteger(f.homeScore)||!Number.isSafeInteger(f.awayScore)||f.homeScore!<0||f.awayScore!<0))
      throw new TypeError("Completed fixtures require non-negative integer scores.");
  }
}
