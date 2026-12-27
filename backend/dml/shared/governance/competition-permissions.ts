export type CompetitionMode="classic"|"draft";export type CompetitionRole="manager"|"commissioner"|"owner"|"platform_admin";
export type CompetitionAction="view_settings"|"update_team_settings"|"update_league_settings"|"manage_members"|"process_waivers"|"review_trades"|"lock_transactions";
export type CompetitionPermissionContext=Readonly<{mode:CompetitionMode;leagueId:string;actorLeagueId:string;role:CompetitionRole;active:boolean}>;
const actions:Readonly<Record<CompetitionMode,readonly CompetitionAction[]>>={classic:["view_settings","update_team_settings","update_league_settings","manage_members","review_trades","lock_transactions"],draft:["view_settings","update_team_settings","update_league_settings","manage_members","process_waivers","review_trades","lock_transactions"]};
/** Presentation helper only; every trusted service must independently authorise the actor and league. */
export function canManageCompetition(c:CompetitionPermissionContext,a:CompetitionAction):boolean{if(!c.active||!c.leagueId||c.actorLeagueId!==c.leagueId)return false;if(c.role==="platform_admin"||c.role==="owner"||c.role==="commissioner")return actions[c.mode].includes(a);return a==="view_settings";}
