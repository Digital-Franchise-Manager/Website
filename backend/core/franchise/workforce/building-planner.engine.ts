export type PlannerCategory = "facilities" | "assets" | "infrastructure";
export interface BuildingCatalogueEntry {
  id: string; category: PlannerCategory; title: string; description: string;
  price: number | null; buildTimeDays: number | null; requiredFranchiseRank: number | null;
  requiredFanbase: number | null; isUpgrade: boolean;
}
export interface BuildingProject {
  id: string; catalogueId: string; title: string; category: PlannerCategory;
  price: number; buildTimeDays: number; status: "under-construction" | "completed" | "cancelled";
}
export interface BuildingPlannerState {
  franchiseRank: number; fanbase: number; plannerCount: number; projects: readonly BuildingProject[];
}
export function getBuildingPlannerCapacity(franchiseRank: number) {
  if (!Number.isInteger(franchiseRank) || franchiseRank < 1 || franchiseRank > 7) throw new RangeError("Franchise rank must be between 1 and 7.");
  const slots = franchiseRank >= 5 ? 3 : franchiseRank >= 3 ? 2 : 1;
  return { plannerSlots: slots, activeProjectLimit: slots };
}
export const BUILDING_CATALOGUE: readonly BuildingCatalogueEntry[] = Object.freeze([
  { id:"main-field",category:"facilities",title:"Main Field",description:"Primary rugby league playing surface and venue presentation.",price:null,buildTimeDays:null,requiredFranchiseRank:1,requiredFanbase:null,isUpgrade:false },
  { id:"training-field",category:"facilities",title:"Training Field",description:"Dedicated training facility for franchise operations.",price:null,buildTimeDays:null,requiredFranchiseRank:1,requiredFanbase:null,isUpgrade:false },
  { id:"clubhouse",category:"facilities",title:"Clubhouse",description:"Starting administration and franchise operations building.",price:null,buildTimeDays:null,requiredFranchiseRank:1,requiredFanbase:null,isUpgrade:false },
  { id:"medical-centre",category:"facilities",title:"Medical Centre",description:"Dedicated medical administration and treatment facility.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"junior-academy",category:"facilities",title:"Junior Academy",description:"Junior development administration and pathway facility.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"centre-of-excellence",category:"facilities",title:"Centre of Excellence",description:"Specialist training and administration precinct.",price:null,buildTimeDays:null,requiredFranchiseRank:4,requiredFanbase:null,isUpgrade:false },
  { id:"leagues-club",category:"facilities",title:"Leagues Club",description:"Member and hospitality venue developed from the club pub.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"luxury-hotel",category:"facilities",title:"Luxury Hotel",description:"Hotel facility developed from the local motel.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"merchandise-store",category:"facilities",title:"Merchandise Store",description:"Official franchise retail facility.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"stadium-grandstands",category:"assets",title:"Grandstands",description:"Four main stands and four corner sections.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"fleet",category:"assets",title:"Franchise Fleet",description:"Buses and transport assets for franchise operations.",price:null,buildTimeDays:null,requiredFranchiseRank:2,requiredFanbase:null,isUpgrade:false },
  { id:"scoreboards",category:"assets",title:"LED Scoreboards",description:"Venue scoreboards and matchday display assets.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"security-systems",category:"assets",title:"Security Systems",description:"CCTV, access control and venue monitoring equipment.",price:null,buildTimeDays:null,requiredFranchiseRank:1,requiredFanbase:null,isUpgrade:false },
  { id:"car-park",category:"assets",title:"Car Park",description:"Franchise parking and vehicle access asset.",price:null,buildTimeDays:null,requiredFranchiseRank:1,requiredFanbase:null,isUpgrade:false },
  { id:"public-transport",category:"infrastructure",title:"Public Transport Access",description:"Public transport access and passenger movement infrastructure.",price:null,buildTimeDays:null,requiredFranchiseRank:3,requiredFanbase:null,isUpgrade:false },
  { id:"precinct-roads",category:"infrastructure",title:"Precinct Roads",description:"Internal roads, service access and traffic circulation.",price:null,buildTimeDays:null,requiredFranchiseRank:2,requiredFanbase:null,isUpgrade:false },
  { id:"utilities",category:"infrastructure",title:"Utilities Network",description:"Power, water, drainage and essential precinct services.",price:null,buildTimeDays:null,requiredFranchiseRank:1,requiredFanbase:null,isUpgrade:false }
]);
export function canStartBuildingProject(entry: BuildingCatalogueEntry, state: BuildingPlannerState): boolean {
  if (entry.isUpgrade || entry.price === null || entry.buildTimeDays === null || entry.requiredFranchiseRank === null || entry.requiredFanbase === null) return false;
  const active = state.projects.filter(project => project.status === "under-construction").length;
  const capacity = getBuildingPlannerCapacity(state.franchiseRank);
  return entry.price > 0 && entry.buildTimeDays > 0 && state.plannerCount >= 1 && state.plannerCount <= capacity.plannerSlots
    && active < capacity.activeProjectLimit && state.franchiseRank >= entry.requiredFranchiseRank && state.fanbase >= entry.requiredFanbase;
}
export function startBuildingProject(entry: BuildingCatalogueEntry, state: BuildingPlannerState, id: string): BuildingPlannerState {
  if (!id.trim()) throw new TypeError("Project ID is required.");
  if (!canStartBuildingProject(entry, state)) throw new Error("Project requirements, approved catalogue configuration or available capacity are missing.");
  return { ...state, projects: [...state.projects, { id, catalogueId: entry.id, title: entry.title, category: entry.category, price: entry.price!, buildTimeDays: entry.buildTimeDays!, status: "under-construction" }] };
}
export function completeBuildingProject(state: BuildingPlannerState, projectId: string): BuildingPlannerState {
  const project = state.projects.find(item => item.id === projectId);
  if (!project || project.status !== "under-construction") throw new Error("Only an active construction project can be completed.");
  return { ...state, projects: state.projects.map(item => item.id === projectId ? { ...item, status: "completed" } : item) };
}
export function cancelBuildingProject(state: BuildingPlannerState, projectId: string): BuildingPlannerState {
  const project = state.projects.find(item => item.id === projectId);
  if (!project || project.status !== "under-construction") throw new Error("Only an active construction project can be cancelled.");
  return { ...state, projects: state.projects.map(item => item.id === projectId ? { ...item, status: "cancelled" } : item) };
}
