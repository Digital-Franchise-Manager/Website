export type CompetitionMode="classic"|"draft";
export type CompetitionRole="owner"|"commissioner"|"manager"|"read_only";
export type CompetitionAction="view"|"manage_settings"|"manage_members"|"process_waivers"|"review_trades"|"trade"|"manage_schedule";
const grants:Readonly<Record<CompetitionRole,readonly CompetitionAction[]>>={owner:["view","manage_settings","manage_members","process_waivers","review_trades","trade","manage_schedule"],commissioner:["view","manage_settings","manage_members","process_waivers","review_trades","manage_schedule"],manager:["view","trade"],read_only:["view"]};
export type CompetitionPermissionContext=Readonly<{mode:CompetitionMode;competitionId:string;leagueId:string;actorId:string;role:CompetitionRole;active:boolean}>;
export function canPerformCompetitionAction(context:CompetitionPermissionContext,action:CompetitionAction,scope:Readonly<{mode:CompetitionMode;competitionId:string;leagueId:string}>):boolean {
 return Boolean(context.active&&context.actorId.trim()&&context.competitionId===scope.competitionId&&context.leagueId===scope.leagueId&&context.mode===scope.mode&&grants[context.role]?.includes(action));
}
export function assertCompetitionAction(context:CompetitionPermissionContext,action:CompetitionAction,scope:Readonly<{mode:CompetitionMode;competitionId:string;leagueId:string}>):void {if(!canPerformCompetitionAction(context,action,scope))throw new Error("The actor is not authorised for this competition action");}
