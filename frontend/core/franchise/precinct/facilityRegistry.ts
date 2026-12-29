import type { CatalogueItem, ConstructionAsset } from "../../../../backend/core/construction/construction.engine";

export type FacilityWorkspaceKind =
  | "clubhouse" | "home-ground" | "carpark" | "medical" | "academy"
  | "training" | "hospitality" | "accommodation" | "retail"
  | "spectator" | "infrastructure" | "general";

export type FacilityObjectDefinition = Readonly<{
  definitionId: string;
  catalogueId: string;
  label: string;
  category: string;
  workspaceKind: FacilityWorkspaceKind;
  workspaceTitle: string;
  managementAreas: readonly string[];
}>;

const definitions: Record<string, Pick<FacilityObjectDefinition, "workspaceKind" | "workspaceTitle" | "managementAreas">> = {
  "home-clubhouse-basic": { workspaceKind:"clubhouse",workspaceTitle:"Clubhouse management",managementAreas:["Club finances","Club assets and facilities","Building planner","Commercial pricing","Sponsorship deals","Amenities","Clubhouse upgrades"] },
  "home-clubhouse-modern": { workspaceKind:"clubhouse",workspaceTitle:"Clubhouse management",managementAreas:["Club finances","Club assets and facilities","Building planner","Commercial pricing","Sponsorship deals","Amenities","Clubhouse upgrades"] },
  "home-clubhouse-pre-modern": { workspaceKind:"clubhouse",workspaceTitle:"Clubhouse management",managementAreas:["Club finances","Club assets and facilities","Building planner","Commercial pricing","Sponsorship deals","Amenities","Clubhouse upgrades"] },
  "home-clubhouse-semi-modern": { workspaceKind:"clubhouse",workspaceTitle:"Clubhouse management",managementAreas:["Club finances","Club assets and facilities","Building planner","Commercial pricing","Sponsorship deals","Amenities","Clubhouse upgrades"] },
  "home-clubhouse-elite": { workspaceKind:"clubhouse",workspaceTitle:"Clubhouse management",managementAreas:["Club finances","Club assets and facilities","Building planner","Commercial pricing","Sponsorship deals","Amenities","Clubhouse upgrades"] },
  "facility-training-field": { workspaceKind:"home-ground",workspaceTitle:"Ground management",managementAreas:["Playing surface","Groundskeeper","Grandstands","Stadium amenities","Matchday setup","DRL Classic and Draft entry"] },
  "facility-secondary-field": { workspaceKind:"training",workspaceTitle:"Training field management",managementAreas:["Training schedule","Surface condition","Upcoming matchups","Assistant coach tips"] },
  "facility-mini-field": { workspaceKind:"training",workspaceTitle:"Training field management",managementAreas:["Training schedule","Surface condition","Upcoming matchups","Assistant coach tips"] },
  "infra-carpark": { workspaceKind:"carpark",workspaceTitle:"Carpark management",managementAreas:["Parking prices","Team and fan bus fleet","Carpark upgrades"] },
  "facility-medical": { workspaceKind:"medical",workspaceTitle:"Medical centre management",managementAreas:["Injured player list","Recovery information","Return estimates and confidence"] },
  "facility-physio-clinic": { workspaceKind:"medical",workspaceTitle:"Medical centre management",managementAreas:["Injured player list","Recovery information","Return estimates and confidence"] },
  "facility-recovery-pool": { workspaceKind:"medical",workspaceTitle:"Recovery facility management",managementAreas:["Recovery facility status","Treatment resources"] },
  "facility-junior-academy": { workspaceKind:"academy",workspaceTitle:"Youth academy management",managementAreas:["Debut-season player list","Academy development","Player assessment"] },
  "facility-gym": { workspaceKind:"training",workspaceTitle:"Training facility management",managementAreas:["Training schedule","Equipment and facilities","Upcoming matchups","Assistant coach tips"] },
  "facility-high-performance": { workspaceKind:"training",workspaceTitle:"High-performance centre",managementAreas:["Training schedule","Performance resources","Team and player analysis"] },
  "asset-pub": { workspaceKind:"hospitality",workspaceTitle:"Pub management",managementAreas:["Trading overview","Staffing and operations","Amenities and upgrades"] },
  "asset-leagues-club": { workspaceKind:"hospitality",workspaceTitle:"Leagues club management",managementAreas:["Trading overview","Staffing and operations","Amenities and upgrades"] },
  "asset-entertainment-precinct": { workspaceKind:"hospitality",workspaceTitle:"Entertainment precinct management",managementAreas:["Venue operations","Event spaces","Amenities and upgrades"] },
  "asset-motel": { workspaceKind:"accommodation",workspaceTitle:"Motel management",managementAreas:["Accommodation overview","Staffing and maintenance","Motel-to-hotel progression eligibility"] },
  "asset-hotel": { workspaceKind:"accommodation",workspaceTitle:"Hotel management",managementAreas:["Accommodation overview","Staffing and maintenance","Facilities and upgrades"] },
  "asset-residential-apartments": { workspaceKind:"accommodation",workspaceTitle:"Residential property management",managementAreas:["Property overview","Maintenance","Residential facilities"] },
  "asset-merchandise-store": { workspaceKind:"retail",workspaceTitle:"Merchandise store management",managementAreas:["Merchandise catalogue","Commercial pricing","Staffing and operations"] },
  "facility-canteen": { workspaceKind:"retail",workspaceTitle:"Canteen management",managementAreas:["Food and beverage pricing","Staffing and operations","Amenities"] },
  "facility-grandstand": { workspaceKind:"spectator",workspaceTitle:"Grandstand management",managementAreas:["Seating structure","Spectator amenities","Upgrade and demolition options"] },
  "asset-grandstand-module": { workspaceKind:"spectator",workspaceTitle:"Grandstand management",managementAreas:["Seating structure","Spectator amenities","Upgrade and demolition options"] },
};

export function createFacilityObjectRegistry(catalogue: readonly CatalogueItem[]): readonly FacilityObjectDefinition[] {
  return Object.freeze(catalogue.map((item) => {
    const configured = definitions[item.id] ?? {
      workspaceKind: item.department === "INFRASTRUCTURE" ? "infrastructure" : "general",
      workspaceTitle: item.department === "INFRASTRUCTURE" ? "Infrastructure asset" : "Facility management",
      managementAreas: ["Asset overview", "Condition and status", "Upgrade options"],
    };
    return Object.freeze({
      definitionId: `dfm.catalogue.${item.id}`,
      catalogueId: item.id,
      label: item.name,
      category: item.category,
      ...configured,
    });
  }));
}

export function getFacilityObjectDefinition(catalogueId: string, registry: readonly FacilityObjectDefinition[]): FacilityObjectDefinition | null {
  return registry.find((entry) => entry.catalogueId === catalogueId) ?? null;
}

/** Instance identity comes from the persisted construction asset ID, never a Three.js mesh name. */
export function resolveFacilityObject(asset: Pick<ConstructionAsset, "id" | "catalogueId" | "name">, registry: readonly FacilityObjectDefinition[]) {
  const definition = getFacilityObjectDefinition(asset.catalogueId, registry);
  if (!definition) return null;
  return Object.freeze({
    instanceId: asset.id,
    definitionId: definition.definitionId,
    catalogueId: definition.catalogueId,
    displayName: asset.name,
    workspaceKind: definition.workspaceKind,
    workspaceTitle: definition.workspaceTitle,
    managementAreas: definition.managementAreas,
  });
}
