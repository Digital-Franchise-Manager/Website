export type AmenityStatus = 'Not configured' | 'Not assessed' | 'Not recorded';

export type AmenityService = {
  id: string;
  name: string;
  category: string;
  purpose: string;
  location: string;
  serviceStatus: AmenityStatus;
  condition: AmenityStatus;
  lastInspection: string;
  nextInspection: string;
  maintenanceStatus: string;
  evidence: string;
  icon: string;
  linkedRecord?: string;
};

export const amenityServices: AmenityService[] = [
  {
    id: 'public-toilets',
    name: 'Public toilet blocks',
    category: 'Public conveniences',
    purpose: 'Spectator toilet facilities, including accessible and family/parenting provisions where installed.',
    location: 'Location not recorded',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Fixture counts, accessible provision and facility plans have not been supplied.',
    icon: '⌂',
  },
  {
    id: 'food-beverage',
    name: 'Food and beverage outlets',
    category: 'Spectator services',
    purpose: 'Permanent kiosks, temporary service points and catering locations.',
    location: 'Location not recorded',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Outlet inventory, service arrangements and supporting operating records have not been supplied.',
    icon: '♨',
  },
  {
    id: 'first-aid',
    name: 'Spectator first aid points',
    category: 'Health support',
    purpose: 'Designated spectator first aid locations and their equipment/service records.',
    location: 'Location not recorded',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No equipment check recorded',
    evidence: 'First aid point locations, equipment checks and event coverage arrangements have not been supplied.',
    icon: '+',
  },
  {
    id: 'accessible-support',
    name: 'Accessible spectator support',
    category: 'Accessibility services',
    purpose: 'Spectator assistance, accessible amenities connections and service information.',
    location: 'Refer to verified access plan',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'This record links to the Grandstand accessibility register; it does not duplicate seating counts or structural access records.',
    icon: '◇',
    linkedRecord: 'Grandstand accessibility register',
  },
  {
    id: 'family-community',
    name: 'Family and community areas',
    category: 'Community spaces',
    purpose: 'Designated family, parenting and community-use areas for spectators.',
    location: 'Location not recorded',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Room/area inventory, available services and operating arrangements have not been supplied.',
    icon: '⌂',
  },
  {
    id: 'water-refill',
    name: 'Drinking water points',
    category: 'Spectator services',
    purpose: 'Public drinking fountains, bottle refill points and related service locations.',
    location: 'Location not recorded',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Installed point inventory, water service details and maintenance evidence have not been supplied.',
    icon: '◉',
  },
  {
    id: 'wayfinding',
    name: 'Spectator wayfinding',
    category: 'Information services',
    purpose: 'Public signs and information directing spectators to amenities and services.',
    location: 'Venue-wide; exact locations not recorded',
    serviceStatus: 'Not configured',
    condition: 'Not assessed',
    lastInspection: 'Not recorded',
    nextInspection: 'Not scheduled',
    maintenanceStatus: 'No maintenance record',
    evidence: 'Sign inventory, accessible information formats and approved venue plans have not been supplied.',
    icon: '⌖',
  },
];

export const amenityAssetRecords = amenityServices.map(({ name, purpose, serviceStatus, icon }) => ({
  name,
  detail: purpose,
  status: serviceStatus,
  icon,
}));
