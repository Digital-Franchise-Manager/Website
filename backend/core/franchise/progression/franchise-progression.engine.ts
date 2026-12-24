export type PropertyStatus = "owned" | "available" | "locked" | "under-construction";
export type PropertyId =
  | "headquarters" | "field" | "car-park" | "gym" | "pub" | "motel"
  | "stadium" | "medical-centre" | "merchandise-store" | "restaurant"
  | "apartments" | "physiotherapy-centre";
export type PubRedevelopment = "replace" | "add" | "join-on";
export interface FranchiseProperty {
  id: PropertyId; name: string; level: number; status: PropertyStatus;
  locationPin: boolean; maxLevel?: number; development?: string;
}
export interface StadiumFacilityLevels { grandstands: number; corners: number; pitch: number; }
export type StadiumRequestStatus = "not-requested" | "pending" | "approved" | "rejected" | "completed";
export interface FranchiseProgressionState {
  userRank: number; properties: FranchiseProperty[]; officeHqPurchased: boolean; franchiseHqPurchased: boolean;
  stadiumRequestStatus: StadiumRequestStatus;
  buildingDeveloperHired: boolean; clubPresidentPromoted: boolean;
  stadiumFacilities: StadiumFacilityLevels; pubRedevelopment?: PubRedevelopment;
  motelRedeveloped: boolean; restaurantAttachedToLeaguesClub: boolean;
  squadBusCount: number; fanBusOwned: boolean; ledScoreboardsOwned: boolean;
  teamMascotOwned: boolean; cheerleadingSquadOwned: boolean;
}
export type ProgressionAction =
  | "gym" | "pub" | "motel" | "stadium" | "medical-centre" | "merchandise-store"
  | "restaurant" | "apartments" | "physiotherapy-centre" | "office-hq"
  | "building-developer" | "club-president" | "squad-bus" | "fan-bus"
  | "led-scoreboards" | "team-mascot" | "cheerleading-squad";
export const HEADQUARTERS_LEVELS = Object.freeze([
  "Small Clubhouse", "Renovated Old Clubhouse", "Modern Clubhouse", "Small Office HQ",
  "Large Office HQ", "Small Franchise HQ Tower", "Large Franchise HQ Tower",
] as const);
export const RANK_THREE_UNLOCKS = Object.freeze([
  "Office HQ upgrade", "Large and Extra Large Grandstands and corner sections",
  "Motel-to-Hotel redevelopment", "Additional Squad Bus and Fan Bus", "Medical Centre",
  "Pub-to-Leagues Club redevelopment (optional attached Restaurant)", "Merchandise Store",
  "LED Scoreboards", "Team Mascot", "Cheerleading Squad", "Building Developer",
  "Club Administrator-to-Club President promotion",
] as const);
export function createInitialFranchiseProgression(): FranchiseProgressionState {
  return {
    userRank: 1,
    properties: [
      { id: "headquarters", name: HEADQUARTERS_LEVELS[0], level: 1, maxLevel: 7, status: "owned", locationPin: true, development: "clubhouse" },
      { id: "field", name: "Field", level: 1, status: "owned", locationPin: true },
      { id: "car-park", name: "Small Car Park", level: 1, status: "owned", locationPin: true },
      { id: "gym", name: "Gym", level: 1, status: "locked", locationPin: false },
      { id: "pub", name: "Pub", level: 1, status: "locked", locationPin: false },
      { id: "motel", name: "Local Motel", level: 1, status: "locked", locationPin: false },
      { id: "stadium", name: "Stadium", level: 1, status: "locked", locationPin: false },
      { id: "medical-centre", name: "Medical Centre", level: 1, status: "locked", locationPin: false },
      { id: "merchandise-store", name: "Merchandise Store", level: 1, status: "locked", locationPin: false },
      { id: "restaurant", name: "Restaurant", level: 1, status: "locked", locationPin: false },
      { id: "apartments", name: "Large Modern Apartments", level: 1, status: "locked", locationPin: false },
      { id: "physiotherapy-centre", name: "Physiotherapy Centre", level: 1, status: "locked", locationPin: false },
    ],
    officeHqPurchased: false, franchiseHqPurchased: false, stadiumRequestStatus: "not-requested", buildingDeveloperHired: false, clubPresidentPromoted: false,
    stadiumFacilities: { grandstands: 1, corners: 1, pitch: 1 },
    motelRedeveloped: false, restaurantAttachedToLeaguesClub: false,
    squadBusCount: 0, fanBusOwned: false, ledScoreboardsOwned: false,
    teamMascotOwned: false, cheerleadingSquadOwned: false,
  };
}
function property(state: FranchiseProgressionState, id: PropertyId): FranchiseProperty {
  const found = state.properties.find((item) => item.id === id);
  if (!found) throw new TypeError(`Unknown franchise property: ${id}`);
  return found;
}
function replaceProperty(state: FranchiseProgressionState, updated: FranchiseProperty): FranchiseProgressionState {
  return { ...state, properties: state.properties.map((item) => item.id === updated.id ? updated : item) };
}
export function isProgressionActionAvailable(state: FranchiseProgressionState, action: ProgressionAction): boolean {
  switch (action) {
    case "gym": return state.userRank >= 2 && property(state, "gym").status !== "owned";
    case "pub": return state.userRank >= 2 && state.officeHqPurchased && property(state, "pub").status !== "owned";
    case "office-hq": return state.userRank >= 3 && !state.officeHqPurchased;
    case "building-developer": return state.userRank >= 3 && !state.buildingDeveloperHired;
    case "club-president": return state.userRank >= 3 && !state.clubPresidentPromoted;
    case "motel": return state.userRank >= 3 && state.officeHqPurchased && property(state, action).status !== "owned";
    case "stadium": return false;
    case "medical-centre": case "merchandise-store": case "restaurant": case "apartments":
    case "physiotherapy-centre": return state.userRank >= 3 && state.officeHqPurchased && property(state, action).status !== "owned";
    case "squad-bus": return state.userRank >= 3 && state.officeHqPurchased;
    case "fan-bus": return state.userRank >= 3 && state.officeHqPurchased && !state.fanBusOwned;
    case "led-scoreboards": return state.userRank >= 3 && state.officeHqPurchased && !state.ledScoreboardsOwned;
    case "team-mascot": return state.userRank >= 3 && state.officeHqPurchased && !state.teamMascotOwned;
    case "cheerleading-squad": return state.userRank >= 3 && state.officeHqPurchased && !state.cheerleadingSquadOwned;
  }
}
export function purchaseOfficeHqUpgrade(state: FranchiseProgressionState): FranchiseProgressionState {
  if (!isProgressionActionAvailable(state, "office-hq")) throw new Error("Office HQ upgrade requires User Rank 3 and must not already be purchased.");
  const hq = property(state, "headquarters");
  if (hq.level > 3) throw new Error("The Clubhouse must be at or below LVL 3 before the Office HQ replacement.");
  return replaceProperty({ ...state, officeHqPurchased: true }, {
    ...hq, name: HEADQUARTERS_LEVELS[3], level: 4, status: "owned", development: "office-hq",
  });
}
export function purchaseFranchiseHqUpgrade(state: FranchiseProgressionState): FranchiseProgressionState {
  if (state.userRank < 5) throw new Error("Franchise HQ upgrade requires User Rank 5.");
  if (!state.officeHqPurchased) throw new Error("Franchise HQ requires an owned Franchise Office.");
  if (state.franchiseHqPurchased) throw new Error("Franchise HQ has already been unlocked.");
  const hq = property(state, "headquarters");
  if (hq.level !== 5) throw new Error("The Office HQ must reach LVL 5 before the Franchise HQ upgrade.");
  return replaceProperty({ ...state, franchiseHqPurchased: true }, {
    ...hq, name: HEADQUARTERS_LEVELS[5], level: 6, status: "owned", development: "franchise-hq",
  });
}
export function purchaseProperty(state: FranchiseProgressionState, id: PropertyId): FranchiseProgressionState {
  if (id === "stadium") throw new Error("Stadium acquisition must follow the request, approval and completion process.");
  if (id === "headquarters" || id === "field" || id === "car-park") throw new Error("Starting properties cannot be purchased again.");
  if (!isProgressionActionAvailable(state, id as ProgressionAction)) throw new Error(`${id} is not currently available for purchase.`);
  return replaceProperty(state, { ...property(state, id), status: "owned", locationPin: true });
}
export function upgradeProperty(state: FranchiseProgressionState, id: PropertyId): FranchiseProgressionState {
  const current = property(state, id);
  if (current.status !== "owned") throw new Error("Only owned properties can be upgraded.");
  if (id === "headquarters") {
    if (current.level >= 7) throw new Error("Franchise HQ is already at maximum level 7.");
    if (current.level === 3 && !state.officeHqPurchased) throw new Error("The Office HQ upgrade must be purchased at User Rank 3 before progressing beyond the Modern Clubhouse.");
    if (current.level === 5 && !state.franchiseHqPurchased) throw new Error("The Franchise HQ upgrade must be unlocked at User Rank 5 before progressing beyond the Large Office HQ.");
    const nextLevel = current.level + 1;
    return replaceProperty(state, { ...current, level: nextLevel, name: HEADQUARTERS_LEVELS[nextLevel - 1] });
  }
  return replaceProperty(state, { ...current, level: current.level + 1 });
}
export function hireBuildingDeveloper(state: FranchiseProgressionState): FranchiseProgressionState {
  if (!isProgressionActionAvailable(state, "building-developer")) throw new Error("Building Developer is available after the Rank 3 Office HQ milestone.");
  return { ...state, buildingDeveloperHired: true };
}
export function redevelopPub(state: FranchiseProgressionState, option: PubRedevelopment, attachRestaurant = false): FranchiseProgressionState {
  if (!state.officeHqPurchased || !state.buildingDeveloperHired || property(state, "pub").status !== "owned") {
    throw new Error("Pub redevelopment requires an owned Pub, an Office HQ and a hired Building Developer.");
  }
  const pub = property(state, "pub");
  const next = replaceProperty(state, { ...pub, name: "Leagues Club", development: option });
  return { ...next, pubRedevelopment: option, restaurantAttachedToLeaguesClub: attachRestaurant };
}
export function redevelopMotelToHotel(state: FranchiseProgressionState): FranchiseProgressionState {
  if (!state.officeHqPurchased || !state.buildingDeveloperHired || property(state, "motel").status !== "owned") {
    throw new Error("Motel-to-Hotel redevelopment requires an owned Motel, an Office HQ and a hired Building Developer.");
  }
  const motel = property(state, "motel");
  return { ...replaceProperty(state, { ...motel, name: "Luxury Hotel", development: "hotel" }), motelRedeveloped: true };
}
export function requestStadium(state: FranchiseProgressionState): FranchiseProgressionState {
  if (state.userRank < 3 || !state.officeHqPurchased) throw new Error("A Stadium request requires Rank 3 and an owned Office HQ.");
  if (state.stadiumRequestStatus !== "not-requested" && state.stadiumRequestStatus !== "rejected") throw new Error("A Stadium request is already active or completed.");
  return { ...state, stadiumRequestStatus: "pending" };
}
export function approveStadiumRequest(state: FranchiseProgressionState): FranchiseProgressionState {
  if (state.stadiumRequestStatus !== "pending") throw new Error("Only a pending Stadium request can be approved.");
  return { ...state, stadiumRequestStatus: "approved" };
}
export function rejectStadiumRequest(state: FranchiseProgressionState): FranchiseProgressionState {
  if (state.stadiumRequestStatus !== "pending") throw new Error("Only a pending Stadium request can be rejected.");
  return { ...state, stadiumRequestStatus: "rejected" };
}
export function completeStadiumAcquisition(state: FranchiseProgressionState): FranchiseProgressionState {
  if (state.stadiumRequestStatus !== "approved") throw new Error("Stadium acquisition can only complete after approval.");
  const stadium = property(state, "stadium");
  return { ...replaceProperty(state, { ...stadium, status: "owned", locationPin: true }), stadiumRequestStatus: "completed" };
}
export function canPurchaseStadiumUpgrade(state: FranchiseProgressionState): boolean {
  const f = state.stadiumFacilities;
  return state.userRank >= 3 && state.officeHqPurchased && property(state, "stadium").status === "owned"
    && f.grandstands >= 5 && f.corners >= 5 && f.pitch >= 5;
}
export function promoteClubPresident(state: FranchiseProgressionState): FranchiseProgressionState {
  if (!isProgressionActionAvailable(state, "club-president")) throw new Error("Club President promotion unlocks at the Rank 3 Office HQ milestone.");
  return { ...state, clubPresidentPromoted: true };
}
export function purchaseMatchdayAsset(state: FranchiseProgressionState, action: "squad-bus" | "fan-bus" | "led-scoreboards" | "team-mascot" | "cheerleading-squad"): FranchiseProgressionState {
  if (!isProgressionActionAvailable(state, action)) throw new Error(`${action} is not currently available.`);
  switch (action) {
    case "squad-bus": return { ...state, squadBusCount: state.squadBusCount + 1 };
    case "fan-bus": return { ...state, fanBusOwned: true };
    case "led-scoreboards": return { ...state, ledScoreboardsOwned: true };
    case "team-mascot": return { ...state, teamMascotOwned: true };
    case "cheerleading-squad": return { ...state, cheerleadingSquadOwned: true };
  }
}
export function updateStadiumFacilityLevel(state: FranchiseProgressionState, facility: keyof StadiumFacilityLevels, level: number): FranchiseProgressionState {
  if (!Number.isInteger(level) || level < 1) throw new TypeError("Facility level must be a positive integer.");
  if (property(state, "stadium").status !== "owned") throw new Error("Stadium facilities require an owned Stadium.");
  return { ...state, stadiumFacilities: { ...state.stadiumFacilities, [facility]: level } };
}
