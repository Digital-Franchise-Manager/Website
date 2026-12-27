export type CompetitionSettingsSnapshot<T extends Readonly<Record<string,unknown>>>=Readonly<{mode:"classic"|"draft";leagueId:string;version:number;updatedAt:string;values:T}>;
export type SettingsUpdateResult<T extends Readonly<Record<string,unknown>>>=Readonly<{accepted:true;snapshot:CompetitionSettingsSnapshot<T>}|{accepted:false;reason:string}>;
/** Pure optimistic-version settings transition. Persist and authorise only in a trusted server-side service. */
export function updateCompetitionSettings<T extends Readonly<Record<string,unknown>>>(current:CompetitionSettingsSnapshot<T>,patch:Partial<T>,command:Readonly<{mode:"classic"|"draft";leagueId:string;expectedVersion:number;updatedAt:string}>,validate:(values:T)=>string|null):SettingsUpdateResult<T>{
 if(command.mode!==current.mode||command.leagueId!==current.leagueId)return{accepted:false,reason:"Competition scope mismatch"};
 if(command.expectedVersion!==current.version)return{accepted:false,reason:"Settings have changed; refresh before updating"};
 if(!Number.isFinite(Date.parse(command.updatedAt)))return{accepted:false,reason:"Settings update timestamp is invalid"};
 const values={...current.values,...patch} as T,issue=validate(values);if(issue)return{accepted:false,reason:issue};
 return{accepted:true,snapshot:{...current,version:current.version+1,updatedAt:command.updatedAt,values}};
}
