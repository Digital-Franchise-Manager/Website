import type { ClassicRankedTeam, ClassicRankingConfig, ClassicRankingTeam } from "./ranking.types.js";
function validate(config: ClassicRankingConfig, teams: readonly ClassicRankingTeam[]): void {
  if(!config.configId.trim()||!config.version.trim()||[config.winPoints,config.drawPoints,config.lossPoints].some(v=>!Number.isSafeInteger(v)||v<0)||new Set(config.tiebreakers).size!==config.tiebreakers.length||!config.tiebreakers.length) throw new TypeError("Classic ranking configuration is invalid.");
  const ids=new Set<string>();
  for(const t of teams) if(!t.teamId.trim()||ids.has(t.teamId)||[t.played,t.wins,t.draws,t.losses,t.pointsFor,t.pointsAgainst].some(v=>!Number.isSafeInteger(v)||v<0)||t.wins+t.draws+t.losses!==t.played) throw new TypeError("Classic ranking team record is invalid."); else ids.add(t.teamId);
}
/** Pure Classic Cup ladder calculation; no Draft state or price data is accepted. */
export function calculateClassicRankings(teams: readonly ClassicRankingTeam[],config:ClassicRankingConfig):readonly ClassicRankedTeam[]{
 validate(config,teams);
 const rows=teams.map(t=>({...t,competitionPoints:t.wins*config.winPoints+t.draws*config.drawPoints+t.losses*config.lossPoints,pointsDifferential:t.pointsFor-t.pointsAgainst,rank:0}));
 const property:Record<ClassicRankingConfig["tiebreakers"][number],keyof typeof rows[number]>={competition_points:"competitionPoints",points_differential:"pointsDifferential",points_for:"pointsFor",wins:"wins",team_id:"teamId"};
 rows.sort((a,b)=>{for(const key of config.tiebreakers){const field=property[key],av=a[field],bv=b[field];const cmp=typeof av==="string"?av.localeCompare(bv as string):(bv as number)-(av as number);if(cmp!==0)return cmp;}return a.teamId.localeCompare(b.teamId);});
 return rows.map((row,i)=>({...row,rank:i+1}));
}
