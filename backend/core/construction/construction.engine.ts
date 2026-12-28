export type ConstructionDepartment = "HOME" | "FACILITY" | "ASSETS" | "INFRASTRUCTURE";
export type ConstructionMode = "BUILD" | "EDIT" | "DEMOLISH";
export type PlacementMode = "GRID" | "FREE";
export type AcquisitionMethod = "PURCHASE" | "LEASE" | "FINANCE";
export type AssetStatus = "OPERATIONAL" | "UNDER_CONSTRUCTION" | "DECOMMISSIONED";
export type AssetOwnership = "OWNED" | "LEASED" | "FINANCED";

export interface Footprint { width: number; depth: number; height: number; }
export interface SitePosition { x: number; z: number; rotation: number; }
export interface CatalogueItem {
  id: string;
  department: ConstructionDepartment;
  category: string;
  name: string;
  description: string;
  footprint: Footprint;
  purchasePriceAUD: number | null;
  leaseMonthlyAUD: number | null;
  financeAvailable: boolean;
  movable: boolean;
  rotatable: boolean;
  upgradeable: boolean;
  constructionDays: number;
  provisionalDimensions?: boolean;
}
export interface ConstructionAsset {
  id: string;
  catalogueId: string;
  name: string;
  department: ConstructionDepartment;
  position: SitePosition;
  footprint: Footprint;
  status: AssetStatus;
  ownership: AssetOwnership;
  acquisitionMethod: AcquisitionMethod | "STARTER";
  purchasePriceAUD: number;
  outstandingAUD: number;
  leaseMonthlyAUD: number;
  leaseMonthsRemaining: number;
  createdAt: string;
  updatedAt: string;
  protectedStarterAsset: boolean;
}
export interface ConstructionState {
  franchiseId: string;
  property: { width: number; depth: number; units: "metres"; dimensionsProvisional: boolean };
  treasuryAUD: number;
  creditLimitAUD: number;
  mode: ConstructionMode;
  placementMode: PlacementMode;
  gridSize: number;
  assets: ConstructionAsset[];
  transactions: ConstructionTransaction[];
}
export interface ConstructionTransaction {
  id: string;
  assetId: string;
  method: AcquisitionMethod | "STARTER" | "DEMOLITION";
  amountAUD: number;
  depositAUD: number;
  monthlyAUD: number;
  interestRateAnnual: number;
  termMonths: number;
  timestamp: string;
}
export interface AcquisitionQuote {
  method: AcquisitionMethod;
  amountAUD: number;
  depositAUD?: number;
  monthlyAUD?: number;
  interestRateAnnual?: number;
  termMonths?: number;
}
export interface ValidationResult { valid: boolean; reason?: string; }

export const DFM_CATALOGUE: readonly CatalogueItem[] = Object.freeze([
  { id: "home-clubhouse-basic", department: "HOME", category: "Clubhouse", name: "Grassroots Clubhouse", description: "A compact club headquarters. Change rooms and canteen are included in the starter clubhouse; catalogue versions can be configured separately.", footprint: { width: 30, depth: 16, height: 6 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 30, provisionalDimensions: true },
  { id: "home-clubhouse-modern", department: "HOME", category: "Clubhouse", name: "Modern Clubhouse", description: "A modern field-facing clubhouse with configurable internal spaces.", footprint: { width: 42, depth: 20, height: 7 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 90, provisionalDimensions: true },
  { id: "home-residential-house", department: "HOME", category: "Residential", name: "Residential House", description: "Standalone residential accommodation.", footprint: { width: 12, depth: 10, height: 5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 60, provisionalDimensions: true },
  { id: "home-townhouse", department: "HOME", category: "Residential", name: "Townhouse", description: "Multi-level residential accommodation.", footprint: { width: 9, depth: 14, height: 8 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 75, provisionalDimensions: true },
  { id: "home-apartments", department: "HOME", category: "Residential", name: "Apartment Building", description: "Multi-unit residential development.", footprint: { width: 24, depth: 18, height: 18 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 180, provisionalDimensions: true },
  { id: "facility-training-field", department: "FACILITY", category: "Sports Fields", name: "Rugby League Training Field", description: "A full-size 116 m × 68 m field including both in-goals.", footprint: { width: 116, depth: 68, height: 0.12 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 45 },
  { id: "facility-gym", department: "FACILITY", category: "Training", name: "Gymnasium", description: "Indoor strength and conditioning facility.", footprint: { width: 25, depth: 18, height: 7 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 100, provisionalDimensions: true },
  { id: "facility-medical", department: "FACILITY", category: "Medical", name: "Medical & Rehabilitation Centre", description: "Dedicated medical, physiotherapy and recovery facility.", footprint: { width: 22, depth: 16, height: 6 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 100, provisionalDimensions: true },
  { id: "facility-grandstand", department: "FACILITY", category: "Spectator", name: "Covered Grandstand", description: "Modular spectator seating and shelter.", footprint: { width: 45, depth: 12, height: 10 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 120, provisionalDimensions: true },
  { id: "facility-indoor-centre", department: "FACILITY", category: "Indoor Sports", name: "Indoor Sports Centre", description: "Multi-purpose indoor training and recreation building.", footprint: { width: 45, depth: 30, height: 12 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 180, provisionalDimensions: true },
  { id: "asset-scoreboard", department: "ASSETS", category: "Matchday", name: "Digital Scoreboard", description: "Electronic match scoreboard.", footprint: { width: 12, depth: 1.2, height: 5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 5, provisionalDimensions: true },
  { id: "asset-floodlight", department: "ASSETS", category: "Lighting", name: "Floodlight Tower", description: "Steel floodlight tower and LED luminaire array.", footprint: { width: 2, depth: 2, height: 24 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 10 },
  { id: "asset-goalposts", department: "ASSETS", category: "Sporting Equipment", name: "Rugby League Goalposts", description: "Goal structure with uprights and crossbar.", footprint: { width: 6, depth: 1, height: 16 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: false, constructionDays: 3, provisionalDimensions: true },
  { id: "asset-team-bench", department: "ASSETS", category: "Matchday", name: "Team Bench", description: "Portable team seating and shelter.", footprint: { width: 8, depth: 2, height: 2.5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 2, provisionalDimensions: true },
  { id: "asset-playground", department: "ASSETS", category: "Recreation", name: "Playground Equipment Set", description: "Modular playground equipment with soft-fall area.", footprint: { width: 18, depth: 14, height: 5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 7, provisionalDimensions: true },
  { id: "asset-tree", department: "ASSETS", category: "Landscaping", name: "Feature Tree", description: "Decorative tree for landscaping.", footprint: { width: 4, depth: 4, height: 8 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: false, constructionDays: 1 },
  { id: "infra-road", department: "INFRASTRUCTURE", category: "Roads", name: "Internal Access Road", description: "Road segment. Final road geometry will support curved and connected segments.", footprint: { width: 20, depth: 6, height: 0.2 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 14, provisionalDimensions: true },
  { id: "infra-footpath", department: "INFRASTRUCTURE", category: "Pedestrian", name: "Concrete Footpath", description: "Pedestrian path segment.", footprint: { width: 10, depth: 2, height: 0.12 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 3, provisionalDimensions: true },
  { id: "infra-carpark", department: "INFRASTRUCTURE", category: "Parking", name: "Small Car Park", description: "Small parking area with marked bays and vehicle aisle.", footprint: { width: 30, depth: 18, height: 0.18 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 14, provisionalDimensions: true },
  { id: "infra-drainage", department: "INFRASTRUCTURE", category: "Drainage", name: "Stormwater Drainage Segment", description: "Underground stormwater pipe and pit segment.", footprint: { width: 10, depth: 1, height: 1 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: false, constructionDays: 5, provisionalDimensions: true },
  { id: "infra-streetlight", department: "INFRASTRUCTURE", category: "Lighting", name: "Streetlight", description: "External roadway and pedestrian lighting.", footprint: { width: 1, depth: 1, height: 8 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: false, constructionDays: 2 },
]);

const timestamp = (): string => new Date().toISOString();
const intersects = (a: SitePosition, af: Footprint, b: SitePosition, bf: Footprint): boolean => {
  const aSwap = Math.abs(Math.sin(a.rotation)) > 0.5;
  const bSwap = Math.abs(Math.sin(b.rotation)) > 0.5;
  const aw = aSwap ? af.depth : af.width, ad = aSwap ? af.width : af.depth;
  const bw = bSwap ? bf.depth : bf.width, bd = bSwap ? bf.width : bf.depth;
  return Math.abs(a.x - b.x) < (aw + bw) / 2 && Math.abs(a.z - b.z) < (ad + bd) / 2;
};
export function createInitialConstructionState(franchiseId: string, treasuryAUD = 0): ConstructionState {
  if (!franchiseId.trim()) throw new TypeError("A franchise ID is required.");
  const now = timestamp();
  const starter = (id: string, catalogueId: string, name: string, department: ConstructionDepartment, position: SitePosition, footprint: Footprint): ConstructionAsset => ({
    id, catalogueId, name, department, position, footprint, status: "OPERATIONAL", ownership: "OWNED",
    acquisitionMethod: "STARTER", purchasePriceAUD: 0, outstandingAUD: 0, leaseMonthlyAUD: 0,
    leaseMonthsRemaining: 0, createdAt: now, updatedAt: now, protectedStarterAsset: true,
  });
  return {
    franchiseId,
    property: { width: 520, depth: 420, units: "metres", dimensionsProvisional: true },
    treasuryAUD, creditLimitAUD: 0, mode: "BUILD", placementMode: "GRID", gridSize: 1,
    assets: [
      starter("starter-clubhouse", "home-clubhouse-basic", "Clubhouse · Change Rooms · Canteen", "HOME", { x: 0, z: -112, rotation: 0 }, { width: 30, depth: 16, height: 6 }),
      starter("starter-main-field", "facility-training-field", "Main Rugby League Field", "FACILITY", { x: 0, z: -35, rotation: 0 }, { width: 116, depth: 68, height: 0.12 }),
      starter("starter-small-carpark", "infra-carpark", "Small Car Park", "INFRASTRUCTURE", { x: 0, z: -155, rotation: 0 }, { width: 30, depth: 18, height: 0.18 }),
    ],
    transactions: [],
  };
}
export function setConstructionMode(state: ConstructionState, mode: ConstructionMode): ConstructionState {
  return { ...state, mode };
}
export function setPlacementMode(state: ConstructionState, mode: PlacementMode): ConstructionState {
  return { ...state, placementMode: mode };
}
export function snapCoordinate(value: number, state: ConstructionState): number {
  return state.placementMode === "FREE" ? value : Math.round(value / state.gridSize) * state.gridSize;
}
export function validateAssetPlacement(state: ConstructionState, item: Pick<CatalogueItem, "footprint">, position: SitePosition, ignoreAssetId?: string): ValidationResult {
  const candidate = { ...position, x: snapCoordinate(position.x, state), z: snapCoordinate(position.z, state) };
  const width = Math.abs(Math.cos(candidate.rotation)) > 0.5 ? item.footprint.width : item.footprint.depth;
  const depth = Math.abs(Math.cos(candidate.rotation)) > 0.5 ? item.footprint.depth : item.footprint.width;
  const halfW = width / 2, halfD = depth / 2;
  if (candidate.x - halfW < -state.property.width / 2 || candidate.x + halfW > state.property.width / 2 || candidate.z - halfD < -state.property.depth / 2 || candidate.z + halfD > state.property.depth / 2) {
    return { valid: false, reason: "The object would extend beyond the property boundary." };
  }
  for (const asset of state.assets) {
    if (asset.id === ignoreAssetId || asset.status === "DECOMMISSIONED") continue;
    if (intersects(candidate, item.footprint, asset.position, asset.footprint)) return { valid: false, reason: `Placement overlaps ${asset.name}.` };
  }
  return { valid: true };
}
export function placeConstructionAsset(state: ConstructionState, itemId: string, position: SitePosition, id: string): ConstructionState {
  if (state.mode !== "BUILD") throw new Error("Switch to Build mode before placing an item.");
  const item = DFM_CATALOGUE.find((entry) => entry.id === itemId);
  if (!item) throw new Error("Catalogue item was not found.");
  if (state.assets.some((asset) => asset.id === id)) throw new Error("Asset ID already exists.");
  const validation = validateAssetPlacement(state, item, position);
  if (!validation.valid) throw new Error(validation.reason);
  const now = timestamp();
  const asset: ConstructionAsset = {
    id, catalogueId: item.id, name: item.name, department: item.department,
    position: { ...position, x: snapCoordinate(position.x, state), z: snapCoordinate(position.z, state) },
    footprint: item.footprint, status: "UNDER_CONSTRUCTION", ownership: "OWNED",
    acquisitionMethod: "PURCHASE", purchasePriceAUD: 0, outstandingAUD: 0, leaseMonthlyAUD: 0,
    leaseMonthsRemaining: 0, createdAt: now, updatedAt: now, protectedStarterAsset: false,
  };
  return { ...state, assets: [...state.assets, asset] };
}
export function editConstructionAsset(state: ConstructionState, assetId: string, position: SitePosition): ConstructionState {
  if (state.mode !== "EDIT") throw new Error("Switch to Edit mode before modifying an item.");
  const asset = state.assets.find((entry) => entry.id === assetId);
  if (!asset) throw new Error("Asset was not found.");
  const item = DFM_CATALOGUE.find((entry) => entry.id === asset.catalogueId);
  if (item && !item.movable && (asset.position.x !== position.x || asset.position.z !== position.z)) throw new Error("This infrastructure item cannot be moved after construction.");
  if (item && !item.rotatable && asset.position.rotation !== position.rotation) throw new Error("This asset cannot be rotated after construction.");
  const validation = validateAssetPlacement(state, asset, position, assetId);
  if (!validation.valid) throw new Error(validation.reason);
  return { ...state, assets: state.assets.map((entry) => entry.id === assetId ? { ...entry, position: { ...position, x: snapCoordinate(position.x, state), z: snapCoordinate(position.z, state) }, updatedAt: timestamp() } : entry) };
}
export function demolishConstructionAsset(state: ConstructionState, assetId: string): ConstructionState {
  if (state.mode !== "DEMOLISH") throw new Error("Switch to Demolish mode before removing an item.");
  const asset = state.assets.find((entry) => entry.id === assetId);
  if (!asset) throw new Error("Asset was not found.");
  if (asset.protectedStarterAsset) throw new Error("The three starter property assets are protected.");
  return { ...state, assets: state.assets.map((entry) => entry.id === assetId ? { ...entry, status: "DECOMMISSIONED", updatedAt: timestamp() } : entry) };
}
export function acquireConstructionAsset(state: ConstructionState, assetId: string, quote: AcquisitionQuote, transactionId: string): ConstructionState {
  const asset = state.assets.find((entry) => entry.id === assetId);
  if (!asset || asset.protectedStarterAsset) throw new Error("A purchasable, non-starter asset is required.");
  if (state.transactions.some((transaction) => transaction.assetId === assetId)) throw new Error("An acquisition transaction already exists for this asset.");
  if (!Number.isFinite(quote.amountAUD) || quote.amountAUD <= 0) throw new Error("Enter a valid positive asset price in AUD.");
  const deposit = quote.depositAUD ?? 0;
  if (quote.method === "PURCHASE" && state.treasuryAUD < quote.amountAUD) throw new Error("Insufficient franchise funds for an outright purchase.");
  if (quote.method === "LEASE" && (!quote.monthlyAUD || quote.monthlyAUD <= 0 || !quote.termMonths || quote.termMonths < 1)) throw new Error("A lease requires a monthly payment and a term.");
  if (quote.method === "FINANCE" && (!quote.termMonths || quote.termMonths < 1 || deposit < 0 || deposit > quote.amountAUD || !quote.monthlyAUD || quote.monthlyAUD <= 0)) throw new Error("Finance requires a valid deposit, monthly repayment and term.");
  if (quote.method === "FINANCE" && quote.amountAUD - deposit > state.creditLimitAUD) throw new Error("The finance amount exceeds the configured franchise credit limit.");
  const amountDueNow = quote.method === "PURCHASE" ? quote.amountAUD : deposit;
  if (state.treasuryAUD < amountDueNow) throw new Error("Insufficient franchise funds for the required upfront payment.");
  const nextAsset: ConstructionAsset = {
    ...asset,
    ownership: quote.method === "LEASE" ? "LEASED" : quote.method === "FINANCE" ? "FINANCED" : "OWNED",
    acquisitionMethod: quote.method,
    purchasePriceAUD: quote.amountAUD,
    outstandingAUD: quote.method === "FINANCE" ? quote.amountAUD - deposit : 0,
    leaseMonthlyAUD: quote.method === "LEASE" ? quote.monthlyAUD ?? 0 : 0,
    leaseMonthsRemaining: quote.method === "LEASE" ? quote.termMonths ?? 0 : 0,
    updatedAt: timestamp(),
  };
  const transaction: ConstructionTransaction = {
    id: transactionId, assetId, method: quote.method, amountAUD: quote.amountAUD,
    depositAUD: deposit, monthlyAUD: quote.monthlyAUD ?? 0,
    interestRateAnnual: quote.interestRateAnnual ?? 0, termMonths: quote.termMonths ?? 0,
    timestamp: timestamp(),
  };
  return { ...state, treasuryAUD: state.treasuryAUD - amountDueNow, assets: state.assets.map((entry) => entry.id === assetId ? nextAsset : entry), transactions: [...state.transactions, transaction] };
}
