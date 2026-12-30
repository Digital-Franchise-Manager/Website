import { DFM_PRECINCT_DEVELOPMENT_ZONES, DFM_PRECINCT_PROPERTY } from "./precinct-layout";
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

const makeCatalogueItem = (
  id: string,
  department: ConstructionDepartment,
  category: string,
  name: string,
  description: string,
  width: number,
  depth: number,
  height: number,
  constructionDays: number,
): CatalogueItem => ({
  id, department, category, name, description,
  footprint: { width, depth, height },
  purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true,
  movable: department === "ASSETS" || department === "HOME",
  rotatable: true, upgradeable: true, constructionDays, provisionalDimensions: true,
});

const additionalCatalogueItems: CatalogueItem[] = [
  makeCatalogueItem("home-clubhouse-pre-modern", "FACILITY", "Clubhouse", "Pre-Modern Clubhouse", "Entry-level clubhouse with basic change rooms, canteen and administration spaces.", 26, 15, 5, 25),
  makeCatalogueItem("home-clubhouse-semi-modern", "FACILITY", "Clubhouse", "Semi-Modern Clubhouse", "Upgraded clubhouse with improved team amenities, canteen and social areas.", 34, 18, 6, 55),
  makeCatalogueItem("home-clubhouse-elite", "FACILITY", "Clubhouse", "Elite Performance Clubhouse", "Premium clubhouse concept with expanded team, coaching, medical and hospitality spaces.", 58, 28, 9, 180),
  makeCatalogueItem("home-staff-accommodation", "FACILITY", "Residential", "Staff Accommodation", "Residential accommodation for approved franchise staff.", 18, 12, 6, 75),
  makeCatalogueItem("home-player-lodge", "FACILITY", "Residential", "Player Lodge", "Shared accommodation building for contracted players and visiting squads.", 32, 18, 8, 110),
  makeCatalogueItem("home-guest-house", "FACILITY", "Residential", "Guest House", "Short-stay accommodation for visiting officials, guests and development squads.", 20, 14, 6, 85),
  makeCatalogueItem("home-manager-office", "FACILITY", "Administration", "Franchise Administration Office", "Dedicated management, finance and administration workspace.", 18, 12, 5, 55),
  makeCatalogueItem("home-security-office", "FACILITY", "Operations", "Security Office", "Small staffed security and property-control building.", 8, 6, 3.5, 20),

  makeCatalogueItem("facility-secondary-field", "FACILITY", "Sports Fields", "Second Rugby League Field", "Additional regulation-size field for training, fixtures or community use.", 116, 68, 0.12, 45),
  makeCatalogueItem("facility-mini-field", "FACILITY", "Sports Fields", "Mini League Field", "Reduced-size junior and skills-development playing field.", 70, 45, 0.12, 25),
  makeCatalogueItem("facility-indoor-court", "FACILITY", "Indoor Sports", "Indoor Multi-Sport Court", "Enclosed court facility for indoor training and community sport.", 38, 24, 10, 140),
  makeCatalogueItem("facility-high-performance", "FACILITY", "Training", "High Performance Centre", "Integrated strength, conditioning, testing and performance facility.", 48, 30, 10, 180),
  makeCatalogueItem("facility-junior-academy", "FACILITY", "Development", "Junior Academy", "Dedicated junior development, coaching and education facility.", 30, 20, 7, 110),
  makeCatalogueItem("facility-recovery-pool", "FACILITY", "Medical", "Recovery Pool Complex", "Hydrotherapy and recovery pool building for athlete rehabilitation.", 24, 18, 6, 100),
  makeCatalogueItem("facility-physio-clinic", "FACILITY", "Medical", "Physiotherapy Clinic", "Treatment rooms and physiotherapy support facility.", 18, 12, 5, 75),
  makeCatalogueItem("facility-change-room-block", "FACILITY", "Team Facilities", "Additional Change Room Block", "Separate player and official change rooms with showers and toilets.", 24, 12, 4.5, 65),
  makeCatalogueItem("facility-canteen", "FACILITY", "Hospitality", "Canteen & Kitchen", "Commercial food preparation, service counter and storage facility.", 16, 10, 4, 55),
  makeCatalogueItem("asset-merchandise-store", "ASSETS", "Retail", "Merchandise Store", "Retail outlet for franchise merchandise and supporter products.", 12, 9, 4, 40),
  makeCatalogueItem("facility-maintenance-shed", "FACILITY", "Operations", "Maintenance Workshop", "Workshop and secure storage for grounds and facility maintenance.", 20, 12, 5, 55),
  makeCatalogueItem("facility-equipment-store", "FACILITY", "Operations", "Equipment Storage Building", "Secure equipment storage and inventory building.", 16, 10, 4.5, 40),
  makeCatalogueItem("facility-media-room", "FACILITY", "Media", "Media & Interview Centre", "Press conference, interview and media operations facility.", 20, 12, 5, 70),
  makeCatalogueItem("facility-community-hall", "FACILITY", "Community", "Community Function Hall", "Flexible hall for club events, meetings and community programs.", 30, 20, 7, 110),
  makeCatalogueItem("facility-cricket-nets", "FACILITY", "Training", "Multi-Lane Training Nets", "Outdoor enclosed training-net structure for skills development.", 24, 12, 5, 35),

  makeCatalogueItem("asset-motel", "ASSETS", "Accommodation", "Motel", "Commercial motel development with guest rooms, reception and guest parking.", 42, 24, 7, 150),
  makeCatalogueItem("asset-hotel", "ASSETS", "Accommodation", "Hotel", "Hotel development with guest accommodation, reception and hospitality spaces.", 58, 34, 12, 240),
  makeCatalogueItem("asset-pub", "ASSETS", "Hospitality", "Pub", "Licensed hospitality venue with dining, bar and outdoor patron areas.", 32, 22, 7, 150),
  makeCatalogueItem("asset-leagues-club", "ASSETS", "Hospitality", "Leagues Club", "Club venue with dining, function, bar and member facilities.", 48, 30, 9, 210),
  makeCatalogueItem("asset-residential-apartments", "ASSETS", "Residential", "Residential Apartments", "Multi-unit residential apartment development.", 36, 24, 18, 240),
  makeCatalogueItem("asset-entertainment-precinct", "ASSETS", "Entertainment", "Entertainment Precinct", "Multi-use entertainment and community precinct development.", 72, 48, 12, 300),
  makeCatalogueItem("asset-coach-shelter", "FACILITY", "Matchday", "Coaches Shelter", "Open-sided team coaches shelter with portable seating.", 4, 2, 2.5, 2),
  makeCatalogueItem("asset-medical-tent", "FACILITY", "Matchday", "Medical Matchday Tent", "Portable medical tent for matchday first-aid and treatment operations.", 4, 4, 2.8, 1),
  makeCatalogueItem("asset-judicial-table", "FACILITY", "Matchday", "Judicial Table & Seating", "Portable officials table and chair set for matchday operations.", 2.5, 1.2, 1, 1),
  makeCatalogueItem("asset-player-bench", "FACILITY", "Matchday", "Covered Player Bench", "Covered substitute and player bench with modular seating.", 9, 2.5, 2.8, 3),
  makeCatalogueItem("asset-grandstand-module", "FACILITY", "Spectator", "Modular Seating Section", "Standalone modular spectator seating section.", 12, 5, 3, 10),
  makeCatalogueItem("asset-electronic-gate", "INFRASTRUCTURE", "Access Control", "Electronic Entry Gate", "Electronic turnstile or access-control gate for controlled entry.", 2, 1.5, 2.4, 3),
  makeCatalogueItem("asset-cctv-camera", "INFRASTRUCTURE", "Security", "CCTV Camera", "Fixed CCTV camera and mounting pole for property security.", 0.6, 0.6, 4, 1),
  makeCatalogueItem("asset-pa-speaker", "INFRASTRUCTURE", "Communications", "Public Address Speaker", "Outdoor public-address loudspeaker and mounting assembly.", 0.8, 0.8, 3.5, 1),
  makeCatalogueItem("asset-water-fountain", "INFRASTRUCTURE", "Amenities", "Drinking Water Fountain", "Public drinking fountain with accessible-height fixture.", 1, 1, 1.2, 1),
  makeCatalogueItem("asset-public-bin", "INFRASTRUCTURE", "Amenities", "Public Waste Bin", "Weather-resistant waste and recycling bin.", 0.7, 0.7, 1.1, 1),
  makeCatalogueItem("asset-bbq", "FACILITY", "Hospitality", "Public BBQ Station", "Outdoor barbecue station with adjacent preparation bench.", 2.5, 1.2, 1.2, 2),
  makeCatalogueItem("asset-vending-machine", "FACILITY", "Hospitality", "Vending Machine", "Self-service vending machine for public areas.", 1, 1, 2, 1),
  makeCatalogueItem("asset-shade-sail", "FACILITY", "Spectator", "Shade Sail Structure", "Tensioned shade canopy with supporting posts.", 8, 6, 4, 3),
  makeCatalogueItem("asset-picnic-table", "FACILITY", "Amenities", "Outdoor Picnic Table", "Outdoor table and seating set for public recreation areas.", 2.4, 1.8, 1, 1),
  makeCatalogueItem("asset-training-equipment", "FACILITY", "Sporting Equipment", "Rugby Training Equipment Set", "Portable tackle bags, pads, cones and skills equipment.", 4, 3, 1.5, 1),
  makeCatalogueItem("asset-gym-equipment", "FACILITY", "Training", "Gym Equipment Package", "Strength and conditioning equipment package for indoor use.", 8, 6, 2.5, 5),
  makeCatalogueItem("asset-garden-bed", "INFRASTRUCTURE", "Landscaping", "Raised Garden Bed", "Raised planter bed for landscaping and site presentation.", 4, 1.5, 0.7, 1),
  makeCatalogueItem("asset-bollard", "INFRASTRUCTURE", "Safety", "Safety Bollard", "Fixed safety bollard for pedestrian and vehicle separation.", 0.3, 0.3, 1.1, 1),
  makeCatalogueItem("asset-perimeter-fence-panel", "INFRASTRUCTURE", "Safety", "Fence Panel", "Modular galvanised mesh fence panel and posts.", 3, 0.15, 2.4, 1),

  makeCatalogueItem("infra-perimeter-fence", "INFRASTRUCTURE", "Fencing", "Perimeter Security Fence", "Galvanised mesh perimeter fencing with posts and access sections.", 20, 0.2, 2.4, 8),
  makeCatalogueItem("infra-spectator-rail", "INFRASTRUCTURE", "Safety", "Spectator Safety Rail", "Low-height spectator separation rail along field boundaries.", 12, 0.15, 1.2, 3),
  makeCatalogueItem("infra-stormwater-pit", "INFRASTRUCTURE", "Drainage", "Stormwater Pit & Grate", "Stormwater collection pit and grated surface inlet.", 1.2, 1.2, 1.5, 3),
  makeCatalogueItem("infra-sewer-connection", "INFRASTRUCTURE", "Utilities", "Sewer Connection", "Underground sewer connection and inspection access point.", 8, 1, 1.2, 8),
  makeCatalogueItem("infra-water-main", "INFRASTRUCTURE", "Utilities", "Water Main Segment", "Underground potable-water main and connection points.", 12, 0.8, 1, 7),
  makeCatalogueItem("infra-power-connection", "INFRASTRUCTURE", "Utilities", "Electrical Power Connection", "Underground electrical conduit and site distribution connection.", 10, 0.8, 1, 8),
  makeCatalogueItem("infra-fibre-connection", "INFRASTRUCTURE", "Utilities", "Fibre Communications Connection", "Underground fibre conduit and communications access point.", 10, 0.5, 0.8, 5),
  makeCatalogueItem("infra-pedestrian-crossing", "INFRASTRUCTURE", "Roads", "Pedestrian Crossing", "Marked pedestrian crossing across an internal access road.", 6, 3, 0.08, 2),
  makeCatalogueItem("infra-driveway", "INFRASTRUCTURE", "Roads", "Vehicle Driveway", "Vehicle driveway and entry apron connecting to the internal road network.", 12, 6, 0.18, 5),
  makeCatalogueItem("infra-retaining-wall", "INFRASTRUCTURE", "Civil Works", "Retaining Wall Segment", "Retaining wall segment for level changes and property boundaries.", 10, 0.5, 2, 10),
  makeCatalogueItem("infra-kerb", "INFRASTRUCTURE", "Roads", "Concrete Kerb Segment", "Concrete kerb edging for roads, parking and footpaths.", 10, 0.3, 0.25, 2),
  makeCatalogueItem("infra-access-gate", "INFRASTRUCTURE", "Access", "Vehicle Access Gate", "Controlled vehicle entry gate with supporting posts.", 6, 0.4, 2.2, 4),
  makeCatalogueItem("infra-bike-path", "INFRASTRUCTURE", "Pedestrian", "Shared Pedestrian & Cycle Path", "Paved shared-use path for pedestrians and bicycles.", 15, 3, 0.12, 5),
  makeCatalogueItem("infra-culvert", "INFRASTRUCTURE", "Drainage", "Drainage Culvert", "Culvert segment for controlled stormwater flow beneath access routes.", 8, 1.5, 1.5, 7),
  makeCatalogueItem("infra-irrigation", "INFRASTRUCTURE", "Utilities", "Irrigation System Segment", "Subsurface irrigation pipework and sprinkler connections.", 12, 0.6, 0.6, 4),
  makeCatalogueItem("infra-access-ramp", "INFRASTRUCTURE", "Accessibility", "Accessible Concrete Ramp", "Accessible ramp segment with compliant landing and edge treatment.", 8, 2, 0.4, 5),
  makeCatalogueItem("infra-carpark-lighting", "INFRASTRUCTURE", "Lighting", "Car Park Lighting Pole", "Pole-mounted lighting for parking areas and pedestrian routes.", 1, 1, 10, 3),
];

export const DFM_CATALOGUE: readonly CatalogueItem[] = Object.freeze([
  { id: "home-clubhouse-basic", department: "FACILITY", category: "Clubhouse", name: "Grassroots Clubhouse", description: "A compact club headquarters. Change rooms and canteen are included in the starter clubhouse; catalogue versions can be configured separately.", footprint: { width: 30, depth: 16, height: 6 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 30, provisionalDimensions: true },
  { id: "home-clubhouse-modern", department: "FACILITY", category: "Clubhouse", name: "Modern Clubhouse", description: "A modern field-facing clubhouse with configurable internal spaces.", footprint: { width: 42, depth: 20, height: 7 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 90, provisionalDimensions: true },
  { id: "home-residential-house", department: "FACILITY", category: "Residential", name: "Residential House", description: "Standalone residential accommodation.", footprint: { width: 12, depth: 10, height: 5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 60, provisionalDimensions: true },
  { id: "home-townhouse", department: "FACILITY", category: "Residential", name: "Townhouse", description: "Multi-level residential accommodation.", footprint: { width: 9, depth: 14, height: 8 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 75, provisionalDimensions: true },
  { id: "home-apartments", department: "FACILITY", category: "Residential", name: "Apartment Building", description: "Multi-unit residential development.", footprint: { width: 24, depth: 18, height: 18 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 180, provisionalDimensions: true },
  { id: "facility-training-field", department: "FACILITY", category: "Sports Fields", name: "Rugby League Training Field", description: "A full-size 116 m × 68 m field including both in-goals.", footprint: { width: 116, depth: 68, height: 0.12 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 45 },
  { id: "facility-gym", department: "FACILITY", category: "Training", name: "Gymnasium", description: "Indoor strength and conditioning facility.", footprint: { width: 25, depth: 18, height: 7 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 100, provisionalDimensions: true },
  { id: "facility-medical", department: "FACILITY", category: "Medical", name: "Medical & Rehabilitation Centre", description: "Dedicated medical, physiotherapy and recovery facility.", footprint: { width: 22, depth: 16, height: 6 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 100, provisionalDimensions: true },
  { id: "facility-grandstand", department: "FACILITY", category: "Spectator", name: "Covered Grandstand", description: "Modular spectator seating and shelter.", footprint: { width: 45, depth: 12, height: 10 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 120, provisionalDimensions: true },
  { id: "facility-indoor-centre", department: "FACILITY", category: "Indoor Sports", name: "Indoor Sports Centre", description: "Multi-purpose indoor training and recreation building.", footprint: { width: 45, depth: 30, height: 12 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 180, provisionalDimensions: true },
  { id: "asset-scoreboard", department: "FACILITY", category: "Matchday", name: "Digital Scoreboard", description: "Electronic match scoreboard.", footprint: { width: 12, depth: 1.2, height: 5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 5, provisionalDimensions: true },
  { id: "asset-floodlight", department: "INFRASTRUCTURE", category: "Lighting", name: "Floodlight Tower", description: "Steel floodlight tower and LED luminaire array.", footprint: { width: 2, depth: 2, height: 24 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 10 },
  { id: "asset-goalposts", department: "FACILITY", category: "Sporting Equipment", name: "Rugby League Goalposts", description: "Goal structure with uprights and crossbar.", footprint: { width: 6, depth: 1, height: 16 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: false, constructionDays: 3, provisionalDimensions: true },
  { id: "asset-team-bench", department: "FACILITY", category: "Matchday", name: "Team Bench", description: "Portable team seating and shelter.", footprint: { width: 8, depth: 2, height: 2.5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 2, provisionalDimensions: true },
  { id: "asset-playground", department: "ASSETS", category: "Community", name: "Kids Playground", description: "Community playground development with age-appropriate play equipment and soft-fall area.", footprint: { width: 18, depth: 14, height: 5 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: true, constructionDays: 7, provisionalDimensions: true },
  { id: "asset-tree", department: "INFRASTRUCTURE", category: "Landscaping", name: "Feature Tree", description: "Decorative tree for landscaping.", footprint: { width: 4, depth: 4, height: 8 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: false, constructionDays: 1 },
  { id: "infra-road", department: "INFRASTRUCTURE", category: "Roads", name: "Internal Access Road", description: "Road segment. Final road geometry will support curved and connected segments.", footprint: { width: 20, depth: 6, height: 0.2 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 14, provisionalDimensions: true },
  { id: "infra-footpath", department: "INFRASTRUCTURE", category: "Pedestrian", name: "Concrete Footpath", description: "Pedestrian path segment.", footprint: { width: 10, depth: 2, height: 0.12 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 3, provisionalDimensions: true },
  { id: "infra-carpark", department: "INFRASTRUCTURE", category: "Parking", name: "Small Car Park", description: "Small parking area with marked bays and vehicle aisle.", footprint: { width: 30, depth: 18, height: 0.18 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: true, constructionDays: 14, provisionalDimensions: true },
  { id: "infra-drainage", department: "INFRASTRUCTURE", category: "Drainage", name: "Stormwater Drainage Segment", description: "Underground stormwater pipe and pit segment.", footprint: { width: 10, depth: 1, height: 1 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: false, rotatable: true, upgradeable: false, constructionDays: 5, provisionalDimensions: true },
  { id: "infra-streetlight", department: "INFRASTRUCTURE", category: "Lighting", name: "Streetlight", description: "External roadway and pedestrian lighting.", footprint: { width: 1, depth: 1, height: 8 }, purchasePriceAUD: null, leaseMonthlyAUD: null, financeAvailable: true, movable: true, rotatable: true, upgradeable: false, constructionDays: 2 },
  ...additionalCatalogueItems,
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
    property: { width: DFM_PRECINCT_PROPERTY.width, depth: DFM_PRECINCT_PROPERTY.depth, units: "metres", dimensionsProvisional: true },
    treasuryAUD, creditLimitAUD: 0, mode: "BUILD", placementMode: "GRID", gridSize: 1,
    assets: [
      starter("starter-clubhouse", "home-clubhouse-basic", "Clubhouse · Change Rooms · Canteen", "HOME", { x: -12, z: -143, rotation: 0 }, { width: 30, depth: 16, height: 6 }),
      starter("starter-main-field", "facility-training-field", "Main Rugby League Field", "FACILITY", { x: 0, z: -58, rotation: 0 }, { width: 116, depth: 68, height: 0.12 }),
      starter("starter-small-carpark", "infra-carpark", "Small Car Park", "INFRASTRUCTURE", { x: -105, z: -145, rotation: 0 }, { width: 30, depth: 18, height: 0.18 }),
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

export interface BuildingPlan { itemId: string; position: SitePosition; zone: string; rotation: number; }

/** Deterministic precinct planner: allocates only within designated development zones. */
export function planBuildingLocation(state: ConstructionState, item: CatalogueItem, rotation = 0): BuildingPlan {
  const zones = DFM_PRECINCT_DEVELOPMENT_ZONES.filter(zone => !zone.allowedDepartments || zone.allowedDepartments.includes(item.department));
  const width = Math.abs(Math.cos(rotation)) > 0.5 ? item.footprint.width : item.footprint.depth;
  const depth = Math.abs(Math.cos(rotation)) > 0.5 ? item.footprint.depth : item.footprint.width;
  for (const zone of zones) {
    const minX = zone.x - zone.width / 2, maxX = zone.x + zone.width / 2;
    const minZ = zone.z - zone.depth / 2, maxZ = zone.z + zone.depth / 2;
    const startX = Math.ceil((minX + width / 2) / state.gridSize) * state.gridSize;
    const endX = Math.floor((maxX - width / 2) / state.gridSize) * state.gridSize;
    const startZ = Math.ceil((minZ + depth / 2) / state.gridSize) * state.gridSize;
    const endZ = Math.floor((maxZ - depth / 2) / state.gridSize) * state.gridSize;
    for (let z = startZ; z <= endZ; z += state.gridSize) {
      for (let x = startX; x <= endX; x += state.gridSize) {
        const position = { x, z, rotation };
        if (validateAssetPlacement(state, item, position).valid) return { itemId: item.id, position, zone: zone.label, rotation };
      }
    }
  }
  throw new Error(`The precinct planner could not find a compliant location for ${item.name}. Existing precinct structures, access clearances and development-zone limits must be reviewed first.`);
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
