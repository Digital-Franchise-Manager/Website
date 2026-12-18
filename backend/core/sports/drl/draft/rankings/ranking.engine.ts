import type { DraftRankedTeam, DraftRankingConfig, DraftRankingTeam } from "./ranking.types.js";
function validate(config: DraftRankingConfig, teams: readonly DraftRankingTeam[]): void {
  if (!config.configId.trim() || !config.version.trim() ||
      [config.winPoints,config.drawPoints,config.lossPoints].some(v=>!Number.isSafeInteger(v)||v<0) ||
      !config.tiebreakers.length || new Set(config.tiebreakers).size!==config.tiebreakers.length) throw new TypeError("Draft ranking configuration is invalid.");
  const ids=new Set<string>();
  for(const t of teams){
    if(!t.teamId.trim()||ids.has(t.teamId)||[t.played,t.wins,t.draws,t.losses,t.pointsFor,t.pointsAgainst].some(v=>!Number.isSafeInteger(v)||v<0)||t.wins+t.draws+t.losses!==t.played) throw new TypeError("Draft ranking team record is invalid.");
    ids.add(t.teamId);
  }
}
/** Independent Draft Premiership ladder; consumes no Classic contracts or prices. */
export function calculateDraftRankings(teams: readonly DraftRankingTeam[], config: DraftRankingConfig): readonly DraftRankedTeam[] {
  validate(config,teams);
  const rows=teams.map(t=>({...t,competitionPoints:t.wins*config.winPoints+t.draws*config.drawPoints+t.losses*config.lossPoints,pointsDifferential:t.pointsFor-t.pointsAgainst,rank:0}));
  rows.sort((a,b)=>{
    for(const key of config.tiebreakers){
      const av=key==="team_id"?a.teamId:a[key], bv=key==="team_id"?b.teamId:b[key];
      const cmp=typeof av==="string"?av.localeCompare(bv as string):(bv as number)-(av as number);
      if(cmp!==0)return cmp;
    }
    return a.teamId.localeCompare(b.teamId);
  });
  return rows.map((row,i)=>({...row,rank:i+1}));
}
