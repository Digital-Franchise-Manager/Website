import { DFM_CATALOGUE } from "../../construction/construction.engine";

export type PlannerCategory = "facilities" | "assets" | "infrastructure";

import { DFM_CATALOGUE } from "../../construction/construction.engine";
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
// Building Planner consumes the canonical Construction Studio catalogue.
// Rank, fanbase, price and build-time gates remain unavailable until sourced from
// the authenticated HQ catalogue; provisional scene estimates are not finance data.
export const BUILDING_CATALOGUE: readonly BuildingCatalogueEntry[] = Object.freeze(
  DFM_CATALOGUE.map((item) => ({
    id: item.id === "facility-training-field" ? "main-field" : item.id,
    category: item.department === "FACILITY" ? "facilities"
      : item.department === "ASSETS" ? "assets" : "infrastructure",
    title: item.name,
    description: item.description,
    price: null,
    buildTimeDays: null,
    requiredFranchiseRank: null,
    requiredFanbase: null,
    isUpgrade: false,
  })),
);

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
