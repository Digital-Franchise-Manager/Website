export type WorkforceRoleId =
  | "club-executive"
  | "recruitment-professional"
  | "bartender"
  | "security"
  | "hospitality-staff"
  | "receptionist"
  | "event-manager"
  | "cleaners"
  | "retail-worker"
  | "building-planner";

export type FacilityId = "leagues-club" | "stadium" | "merchandise-store" | "hotel" | "franchise-hq";
export type CareerRank = 1 | 2 | 3 | 4 | 5;
export type PlannerCategory = "facilities" | "assets" | "infrastructure";

export interface WorkforceRoleDefinition {
  id: WorkforceRoleId;
  title: string;
  rankTitles: readonly [string, string, string, string, string];
  facilities: readonly FacilityId[];
  operationalScope: string;
}

const role = (
  id: WorkforceRoleId,
  title: string,
  rankTitles: readonly [string, string, string, string, string],
  facilities: readonly FacilityId[],
  operationalScope: string,
): WorkforceRoleDefinition => ({ id, title, rankTitles, facilities, operationalScope });

export const WORKFORCE_ROLES: readonly WorkforceRoleDefinition[] = Object.freeze([
  role("club-executive", "Club Executive", ["Assistant Executive", "Executive Manager", "Senior Executive", "Chief Executive", "Executive Chairman"], ["franchise-hq"], "Franchise administration, commercial operations, workforce and development."),
  role("recruitment-professional", "Recruitment Professional", ["Trainee Recruiter", "Recruitment Officer", "Senior Recruiter", "Recruitment Manager", "Head of Recruitment"], ["franchise-hq"], "Scouting, player identification and recruitment administration."),
  role("bartender", "Bartender", ["Bar Trainee", "Bartender", "Senior Bartender", "Bar Supervisor", "Bar Manager"], ["leagues-club", "stadium"], "Bar and beverage service."),
  role("security", "Security", ["Security Trainee", "Security Officer", "Senior Security Officer", "Security Supervisor", "Security Manager"], ["leagues-club", "stadium"], "Venue security, monitoring, access control and incident response."),
  role("hospitality-staff", "Hospitality Staff", ["Hospitality Trainee", "Hospitality Attendant", "Senior Attendant", "Hospitality Supervisor", "Hospitality Manager"], ["leagues-club", "stadium", "hotel"], "Front-of-house and back-of-house hospitality operations."),
  role("receptionist", "Receptionist", ["Reception Trainee", "Receptionist", "Senior Receptionist", "Reception Supervisor", "Reception Manager"], ["leagues-club", "stadium"], "Reception and customer enquiries."),
  role("event-manager", "Event Manager", ["Events Assistant", "Events Coordinator", "Events Manager", "Senior Events Manager", "Director of Events"], ["leagues-club", "stadium"], "Venue events and event coordination."),
  role("cleaners", "Cleaners", ["Cleaning Trainee", "Cleaning Attendant", "Senior Cleaning Attendant", "Cleaning Supervisor", "Head of Housekeeping"], ["leagues-club", "stadium"], "Cleaning and venue upkeep."),
  role("retail-worker", "Retail Worker", ["Retail Trainee", "Retail Assistant", "Senior Retail Assistant", "Retail Supervisor", "Retail Manager"], ["merchandise-store"], "Retail sales, customer service and stock handling."),
  role("building-planner", "Building Planner", ["Trade Apprentice", "Qualified Tradesperson", "Senior Tradesperson", "Site Supervisor", "Construction Manager"], ["franchise-hq"], "Plan and coordinate new franchise construction projects."),
]);

export interface StaffMember {
  id: string;
  roleId: WorkforceRoleId;
  facilityId: FacilityId;
  careerRank: CareerRank;
  baseWeeklySalary: number;
  active: boolean;
}

export interface SecurityCapability {
  rank: CareerRank;
  cctvProfile: "basic" | "expanded" | "dedicated-monitoring" | "advanced" | "integrated";
  guardProfile: "small" | "increased" | "expanded" | "large" | "maximum-configured";
  accessControl: "basic" | "improved" | "monitored" | "perimeter-coordinated" | "integrated";
  incidentManagement: "basic" | "improved-reporting" | "coordinated" | "supervised" | "command-led";
}

export const SECURITY_CAPABILITIES: readonly SecurityCapability[] = Object.freeze([
  { rank: 1, cctvProfile: "basic", guardProfile: "small", accessControl: "basic", incidentManagement: "basic" },
  { rank: 2, cctvProfile: "expanded", guardProfile: "increased", accessControl: "improved", incidentManagement: "improved-reporting" },
  { rank: 3, cctvProfile: "dedicated-monitoring", guardProfile: "expanded", accessControl: "monitored", incidentManagement: "coordinated" },
  { rank: 4, cctvProfile: "advanced", guardProfile: "large", accessControl: "perimeter-coordinated", incidentManagement: "supervised" },
  { rank: 5, cctvProfile: "integrated", guardProfile: "maximum-configured", accessControl: "integrated", incidentManagement: "command-led" },
]);

export function getWorkforceRole(roleId: WorkforceRoleId): WorkforceRoleDefinition {
  const found = WORKFORCE_ROLES.find((item) => item.id === roleId);
  if (!found) throw new TypeError(`Unknown workforce role: ${roleId}`);
  return found;
}

export function getCareerTitle(roleId: WorkforceRoleId, rank: CareerRank): string {
  return getWorkforceRole(roleId).rankTitles[rank - 1];
}

export function validateStaffAssignment(staff: StaffMember): void {
  if (!staff.id.trim()) throw new TypeError("Staff ID is required.");
  if (!Number.isFinite(staff.baseWeeklySalary) || staff.baseWeeklySalary <= 0) throw new RangeError("Base weekly salary must be a positive configured amount.");
  if (!getWorkforceRole(staff.roleId).facilities.includes(staff.facilityId)) {
    throw new Error(`${staff.roleId} cannot be assigned to ${staff.facilityId}.`);
  }
}

export function calculateWeeklyPayroll(staff: readonly StaffMember[]): number {
  return staff.filter((member) => member.active).reduce((total, member) => {
    validateStaffAssignment(member);
    return total + member.baseWeeklySalary * member.careerRank;
  }, 0);
}

export function promoteStaffMember(staff: StaffMember, nextRank: CareerRank): StaffMember {
  validateStaffAssignment(staff);
  if (!Number.isInteger(nextRank) || nextRank < 1 || nextRank > 5) throw new RangeError("Career rank must be between 1 and 5.");
  if (nextRank !== staff.careerRank + 1) throw new Error("Staff promotions must advance exactly one career rank at a time.");
  return { ...staff, careerRank: nextRank };
}

export interface BuildingProjectCapacity {
  franchiseRank: number;
  maxConcurrentProjects: number;
  buildingPlannerSlots: number;
}

export function getBuildingProjectCapacity(franchiseRank: number): BuildingProjectCapacity {
  if (!Number.isInteger(franchiseRank) || franchiseRank < 1 || franchiseRank > 7) throw new RangeError("Franchise rank must be between 1 and 7.");
  if (franchiseRank >= 5) return { franchiseRank, maxConcurrentProjects: 3, buildingPlannerSlots: 3 };
  if (franchiseRank >= 3) return { franchiseRank, maxConcurrentProjects: 2, buildingPlannerSlots: 2 };
  return { franchiseRank, maxConcurrentProjects: 1, buildingPlannerSlots: 1 };
}

export interface BuildingCatalogueEntry {
  id: string;
  category: PlannerCategory;
  title: string;
  price: number;
  buildTimeDays: number;
  requiredFranchiseRank: number;
  requiredFanbase: number;
  isUpgrade: boolean;
}

export function canStartBuildingProject(
  entry: BuildingCatalogueEntry,
  franchiseRank: number,
  fanbase: number,
  activeProjectCount: number,
): boolean {
  const values = [entry.price, entry.buildTimeDays, entry.requiredFranchiseRank, entry.requiredFanbase, franchiseRank, fanbase, activeProjectCount];
  if (values.some((value) => !Number.isFinite(value) || value < 0)) return false;
  if (!entry.id.trim() || !entry.title.trim() || !["facilities", "assets", "infrastructure"].includes(entry.category)) return false;
  if (entry.isUpgrade) return false;
  const capacity = getBuildingProjectCapacity(franchiseRank);
  return entry.price > 0 && entry.buildTimeDays > 0
    && franchiseRank >= entry.requiredFranchiseRank
    && fanbase >= entry.requiredFanbase
    && activeProjectCount < capacity.maxConcurrentProjects;
}

export function assertOperationalOnlyEffect(effect: string): void {
  const forbidden = /player|team.performance|fantasy.score|match.result|competition.standing|award/i;
  if (forbidden.test(effect)) throw new Error("Workforce and facility progression cannot affect sporting or fantasy outcomes.");
}
