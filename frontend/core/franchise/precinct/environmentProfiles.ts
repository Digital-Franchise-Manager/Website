export type PrecinctEnvironmentId = "metro-cbd" | "suburban" | "coastal" | "regional" | "rural" | "remote-outback";
export type PrecinctEnvironmentProfile = Readonly<{ id: PrecinctEnvironmentId; label: string; description: string; landscape: readonly string[]; skyColor: number; fogColor: number; groundColor: number; gridPrimary: number; gridSecondary: number }>;
/** Visual presets only; no economy, land-value, zoning approval or capacity assumptions. */
export const PRECINCT_ENVIRONMENT_PROFILES: readonly PrecinctEnvironmentProfile[] = Object.freeze([
{ id:"metro-cbd",label:"Metro CBD",description:"Dense urban streetscape, hardstand edges and a compact city skyline.",landscape:["dense-built-form","urban-roads","street-trees"],skyColor:0x9aaeb8,fogColor:0x9aaeb8,groundColor:0x626c68,gridPrimary:0xb0b8b4,gridSecondary:0x89938e },
{ id:"suburban",label:"Suburban",description:"Residential streets, established parks and a green suburban setting.",landscape:["residential-streets","parkland","established-trees"],skyColor:0x9fc7d4,fogColor:0x9fc7d4,groundColor:0x557a4e,gridPrimary:0x9ab29b,gridSecondary:0x708c75 },
{ id:"coastal",label:"Coastal",description:"Coastal vegetation, pale sandy ground tones and an open sea-side horizon.",landscape:["coastal-vegetation","sandy-ground","open-horizon"],skyColor:0xa9d4df,fogColor:0xa9d4df,groundColor:0xb4a47b,gridPrimary:0xd5c49b,gridSecondary:0x8d9d8c },
{ id:"regional",label:"Regional",description:"Regional town edges, broad roads and a mixed low-rise backdrop.",landscape:["regional-town","broad-roads","low-rise-built-form"],skyColor:0xa8c4d0,fogColor:0xa8c4d0,groundColor:0x78866a,gridPrimary:0xb8c0a8,gridSecondary:0x89977d },
{ id:"rural",label:"Rural",description:"Open agricultural surrounds, paddock colours and sparse tree cover.",landscape:["agricultural-land","open-paddocks","sparse-trees"],skyColor:0xb7cbd4,fogColor:0xb7cbd4,groundColor:0x8b895c,gridPrimary:0xc3bd91,gridSecondary:0x9c9a70 },
{ id:"remote-outback",label:"Remote / Outback",description:"Arid terrain tones, sparse vegetation and a wide open horizon.",landscape:["arid-terrain","sparse-vegetation","open-horizon"],skyColor:0xc5b9a2,fogColor:0xc5b9a2,groundColor:0x9a7954,gridPrimary:0xd0b18a,gridSecondary:0xa78b68 },
]);
export const DEFAULT_PRECINCT_ENVIRONMENT: PrecinctEnvironmentId = "suburban";
export function getPrecinctEnvironmentProfile(id: PrecinctEnvironmentId): PrecinctEnvironmentProfile {
 const profile=PRECINCT_ENVIRONMENT_PROFILES.find(entry=>entry.id===id);
 if(!profile) throw new Error(`Unknown precinct environment: ${id}`);
 return profile;
}
