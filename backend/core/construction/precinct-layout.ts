/** DFM concept precinct layout in metres. Coordinates align with the detailed masterplan scene. Non-field footprints remain indicative. */
export interface PrecinctRect { id: string; label: string; x: number; z: number; width: number; depth: number; rotation: number; kind: "protected" | "zone"; allowedDepartments?: readonly ("HOME"|"FACILITY"|"ASSETS"|"INFRASTRUCTURE")[]; }
export const DFM_PRECINCT_PROPERTY = Object.freeze({ width: 520, depth: 420 });
export const DFM_PRECINCT_PROTECTED_FOOTPRINTS: readonly PrecinctRect[] = Object.freeze([
 { id:"main-field", label:"Main rugby league field", x:0,z:-58,width:116,depth:68,rotation:0,kind:"protected" },
 { id:"training-field",label:"Training rugby league field",x:0,z:58,width:116,depth:68,rotation:0,kind:"protected" },
 { id:"clubhouse",label:"Clubhouse",x:-12,z:-143,width:58,depth:28,rotation:0,kind:"protected" },
 { id:"grandstand",label:"Main grandstand and concourse",x:0,z:-108,width:132,depth:23,rotation:0,kind:"protected" },
 { id:"playground",label:"Junior playground",x:-112,z:105,width:64,depth:44,rotation:0,kind:"protected" },
 { id:"carpark",label:"Car park and vehicle circulation",x:-105,z:-145,width:120,depth:72,rotation:0,kind:"protected" },
]);
export const DFM_PRECINCT_DEVELOPMENT_ZONES: readonly PrecinctRect[] = Object.freeze([
 { id:"east-campus",label:"East development campus",x:178,z:-22,width:82,depth:260,rotation:0,kind:"zone",allowedDepartments:["HOME","FACILITY","ASSETS","INFRASTRUCTURE"] },
 { id:"west-campus",label:"West development campus",x:-198,z:-18,width:74,depth:250,rotation:0,kind:"zone",allowedDepartments:["HOME","FACILITY","ASSETS","INFRASTRUCTURE"] },
 { id:"south-campus",label:"South development campus",x:0,z:184,width:320,depth:52,rotation:0,kind:"zone",allowedDepartments:["HOME","FACILITY","ASSETS","INFRASTRUCTURE"] },
]);
