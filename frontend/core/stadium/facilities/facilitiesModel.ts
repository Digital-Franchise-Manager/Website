export type FacilityStatus = 'Not configured' | 'Not assessed' | 'Not recorded';

export type StadiumFacility = {
  id: string;
  name: string;
  category: string;
  purpose: string;
  location: string;
  configuration: FacilityStatus;
  condition: FacilityStatus;
  lastInspection: string;
  nextInspection: string;
  maintenanceStatus: string;
  evidence: string;
  icon: string;
};

export const stadiumFacilities: StadiumFacility[] = [
  {
    id: 'home-change-rooms',
    name: 'Home team change rooms',
    category: 'Team facilities',
    purpose: 'Player preparation, team meetings and match-day change-room services for the home team.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Room inventory, fixture schedule, equipment list and venue plans have not been supplied.',
    icon: 'team-kit',
  },
  {
    id: 'away-change-rooms',
    name: 'Away team change rooms',
    category: 'Team facilities',
    purpose: 'Player preparation and match-day change-room services for visiting teams.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Room inventory, equipment list and venue plans have not been supplied.',
    icon: 'team-kit',
  },
  {
    id: 'officials-rooms',
    name: 'Match officials rooms',
    category: 'Match operations',
    purpose: 'Private preparation, briefing and change facilities for referees and match officials.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Room allocation, access arrangements and equipment inventory have not been supplied.',
    icon: 'whistle',
  },
  {
    id: 'player-medical',
    name: 'Player medical and treatment room',
    category: 'Team medical facilities',
    purpose: 'Dedicated player assessment, treatment and medical support space.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No equipment check recorded',
    evidence: 'Room plan, installed equipment register, service checks and operating arrangements have not been supplied.',
    icon: 'medical',
  },
  {
    id: 'media-workspace',
    name: 'Media and press facilities',
    category: 'Media operations',
    purpose: 'Press work areas, interview spaces and media support facilities.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Media room inventory, equipment list and connectivity plans have not been supplied.',
    icon: 'broadcast',
  },
  {
    id: 'broadcast-operations',
    name: 'Broadcast operations areas',
    category: 'Media operations',
    purpose: 'Designated broadcast workspaces, production positions and technical support areas.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Broadcast position plan, equipment inventory and service requirements have not been supplied.',
    icon: 'whistle',
  },
  {
    id: 'public-concourse',
    name: 'Public concourse',
    category: 'Public circulation',
    purpose: 'Spectator circulation space connecting public entries, seating and amenity areas.',
    location: 'Refer to verified venue plan',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Concourse layout and circulation records have not been supplied. Grandstand egress and accessible routes remain referenced in the Grandstand register.',
    icon: 'guest-services',
  },
  {
    id: 'stadium-control',
    name: 'Stadium operations and control room',
    category: 'Venue operations',
    purpose: 'Operational coordination, venue communications and event-control workspace.',
    location: 'Location not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Room designation, installed systems and operating procedures have not been supplied.',
    icon: 'operations',
  },
  {
    id: 'plant-storage',
    name: 'Plant and equipment rooms',
    category: 'Building services',
    purpose: 'Designated spaces housing building services, plant and venue operational equipment.',
    location: 'Locations not recorded',
    configuration: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No service record',
    evidence: 'Room schedule, plant inventory, service records and relevant technical documentation have not been supplied.',
    icon: 'maintenance',
  },
];

export const facilityAssetRecords = stadiumFacilities.map(({ name, purpose, configuration, icon }) => ({
  name,
  detail: purpose,
  status: configuration,
  icon,
}));
