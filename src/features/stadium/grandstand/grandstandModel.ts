export type StandSide = 'north' | 'south' | 'east' | 'west';

export type StandDefinition = Readonly<{
  id: StandSide;
  name: string;
  orientation: string;
  structureStatus: 'not-assessed';
  seatingStatus: 'not-inventoried';
  inspectionStatus: 'not-recorded';
}>;

export type SeatingInventory = Readonly<{
  generalAdmission: number | null;
  reserved: number | null;
  accessibleWheelchair: number | null;
  companion: number | null;
  corporate: number | null;
  media: number | null;
  installedTotal: number | null;
  approvedUsableTotal: number | null;
}>;

export const GRANDSTAND_STANDS: readonly StandDefinition[] = [
  { id: 'north', name: 'North Stand', orientation: 'North side of playing surface', structureStatus: 'not-assessed', seatingStatus: 'not-inventoried', inspectionStatus: 'not-recorded' },
  { id: 'south', name: 'South Stand', orientation: 'South side of playing surface', structureStatus: 'not-assessed', seatingStatus: 'not-inventoried', inspectionStatus: 'not-recorded' },
  { id: 'east', name: 'East Stand', orientation: 'East side of playing surface', structureStatus: 'not-assessed', seatingStatus: 'not-inventoried', inspectionStatus: 'not-recorded' },
  { id: 'west', name: 'West Stand', orientation: 'West side of playing surface', structureStatus: 'not-assessed', seatingStatus: 'not-inventoried', inspectionStatus: 'not-recorded' },
] as const;

// Null means no verified inventory value has been supplied. Never substitute an estimate.
export const SEATING_INVENTORY: SeatingInventory = {
  generalAdmission: null,
  reserved: null,
  accessibleWheelchair: null,
  companion: null,
  corporate: null,
  media: null,
  installedTotal: null,
  approvedUsableTotal: null,
};

export const STAND_STRUCTURE_RECORDS = [
  { id: 'foundations', label: 'Foundations and substructure', evidence: 'Engineering drawings and inspection evidence required' },
  { id: 'primary-frame', label: 'Primary structural frame', evidence: 'Structural design and condition evidence required' },
  { id: 'seating-bowl', label: 'Terraces and seating bowl', evidence: 'As-built configuration and condition evidence required' },
  { id: 'roof', label: 'Roof and overhead structures', evidence: 'Roof inspection and maintenance evidence required' },
  { id: 'barriers', label: 'Barriers and guarding', evidence: 'Applicable safety standard and inspection evidence required' },
  { id: 'access-ways', label: 'Stairs, ramps and circulation', evidence: 'Access and egress drawings required' },
] as const;

export const ACCESSIBILITY_RECORDS = [
  { id: 'wheelchair-viewing', label: 'Wheelchair viewing locations', status: 'Not mapped' },
  { id: 'companion-seating', label: 'Companion seating', status: 'Not inventoried' },
  { id: 'step-free-routes', label: 'Step-free access routes', status: 'Not mapped' },
  { id: 'lifts-and-ramps', label: 'Lifts and ramps', status: 'Not assessed' },
  { id: 'accessible-amenities', label: 'Accessible amenities connections', status: 'Not linked' },
  { id: 'wayfinding', label: 'Accessible wayfinding and signage', status: 'Not assessed' },
] as const;

export const EMERGENCY_ACCESS_RECORDS = [
  { id: 'public-egress', label: 'Public evacuation routes', status: 'Not mapped' },
  { id: 'emergency-exits', label: 'Emergency exit locations', status: 'Not recorded' },
  { id: 'emergency-vehicle-access', label: 'Emergency vehicle access', status: 'Not mapped' },
  { id: 'assembly-areas', label: 'Emergency assembly areas', status: 'Not recorded' },
  { id: 'evacuation-plan', label: 'Approved evacuation plan', status: 'Not supplied' },
] as const;

export const SEATING_CATEGORIES = [
  { key: 'generalAdmission', label: 'General admission' },
  { key: 'reserved', label: 'Reserved seating' },
  { key: 'accessibleWheelchair', label: 'Wheelchair viewing spaces' },
  { key: 'companion', label: 'Companion seating' },
  { key: 'corporate', label: 'Corporate seating' },
  { key: 'media', label: 'Media positions' },
] as const;

export function validateGrandstandConfiguration() {
  const standIds = GRANDSTAND_STANDS.map(stand => stand.id);
  const uniqueStandIds = new Set(standIds);
  const capacityValues = Object.values(SEATING_INVENTORY);
  return [
    {
      id: 'four-stands',
      label: 'Four independent stand orientations are defined',
      passed: GRANDSTAND_STANDS.length === 4 && uniqueStandIds.size === 4,
      detail: 'North, South, East and West',
    },
    {
      id: 'all-stand-records',
      label: 'Each stand has separate structural, seating and inspection statuses',
      passed: GRANDSTAND_STANDS.every(stand => stand.structureStatus && stand.seatingStatus && stand.inspectionStatus),
      detail: 'Four independently tracked stand records',
    },
    {
      id: 'no-invented-capacity',
      label: 'Unverified seating capacity is not represented as a real number',
      passed: capacityValues.every(value => value === null),
      detail: 'All seating counts remain unknown until verified inventory is entered',
    },
    {
      id: 'structural-evidence',
      label: 'Structural inspection evidence categories are defined',
      passed: STAND_STRUCTURE_RECORDS.length >= 5,
      detail: String(STAND_STRUCTURE_RECORDS.length) + ' evidence categories',
    },
    {
      id: 'accessibility-register',
      label: 'Accessibility record categories are defined',
      passed: ACCESSIBILITY_RECORDS.length >= 4,
      detail: String(ACCESSIBILITY_RECORDS.length) + ' accessibility categories',
    },
    {
      id: 'emergency-access-register',
      label: 'Emergency access and evacuation record categories are defined',
      passed: EMERGENCY_ACCESS_RECORDS.length >= 4,
      detail: String(EMERGENCY_ACCESS_RECORDS.length) + ' emergency access categories',
    },
  ] as const;
}
