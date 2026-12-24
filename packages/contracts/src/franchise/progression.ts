export type FranchisePropertyStatus = "owned" | "available" | "locked" | "under-construction";
export type FranchisePropertyId =
  | "headquarters" | "field" | "car-park" | "gym" | "pub" | "motel" | "stadium"
  | "medical-centre" | "merchandise-store" | "restaurant" | "apartments" | "physiotherapy-centre";
export interface FranchisePropertyProgress {
  id: FranchisePropertyId;
  name: string;
  level: number;
  maxLevel?: number;
  status: FranchisePropertyStatus;
  locationPin: boolean;
}
export interface FranchiseProgressionSummary {
  userRank: number;
  officeHqPurchased: boolean;
  franchiseHqPurchased: boolean;
  buildingDeveloperHired: boolean;
  clubPresidentPromoted: boolean;
  properties: readonly FranchisePropertyProgress[];
  stadiumFacilities: { grandstands: number; corners: number; pitch: number };
}
export const FRANCHISE_HEADQUARTERS_LEVELS = [
  "Small Clubhouse",
  "Renovated Old Clubhouse",
  "Modern Clubhouse",
  "Small Office HQ",
  "Large Office HQ",
  "Small Franchise HQ Tower",
  "Large Franchise HQ Tower",
] as const;
