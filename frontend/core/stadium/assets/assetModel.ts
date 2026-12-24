import { amenityServices } from '../amenities/amenitiesModel';
import { stadiumFacilities } from '../facilities/facilitiesModel';
import { GRANDSTAND_STANDS } from '../grandstand/grandstandModel';

export type AssetCategory = 'Playing field' | 'Grandstand' | 'Amenities' | 'Facilities' | 'Equipment';

export type AssetLifecycle = {
  assetTag: string;
  location: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  acquisitionDate: string;
  acquisitionCost: string;
  supplier: string;
  ownership: string;
  warranty: string;
  usefulLife: string;
  depreciationMethod: string;
  condition: string;
  operationalStatus: string;
  criticality: string;
  lastInspection: string;
  nextInspection: string;
  maintenancePlan: string;
  lastMaintenance: string;
  nextMaintenance: string;
  replacementPlan: string;
  disposalRecord: string;
  evidence: string;
};

export type StadiumAsset = {
  id: string;
  name: string;
  category: AssetCategory;
  description: string;
  icon: string;
  lifecycleStatus: 'Not inventoried' | 'Not assessed' | 'Not recorded';
  lifecycle: AssetLifecycle;
};

const emptyLifecycle = (evidence: string, location = 'Location not recorded'): AssetLifecycle => ({
  assetTag: 'Not assigned',
  location,
  manufacturer: 'Not recorded',
  model: 'Not recorded',
  serialNumber: 'Not recorded',
  acquisitionDate: 'Not recorded',
  acquisitionCost: 'Not recorded',
  supplier: 'Not recorded',
  ownership: 'Not verified',
  warranty: 'Not recorded',
  usefulLife: 'Not assessed',
  depreciationMethod: 'Not configured',
  condition: 'Not assessed',
  operationalStatus: 'Not assessed',
  criticality: 'Not assessed',
  lastInspection: 'Not recorded',
  nextInspection: 'Not scheduled',
  maintenancePlan: 'Not configured',
  lastMaintenance: 'Not recorded',
  nextMaintenance: 'Not scheduled',
  replacementPlan: 'Not assessed',
  disposalRecord: 'No disposal record',
  evidence,
});

const equipmentDefinitions = [
  { id: 'field-lighting', name: 'Field lighting system', description: 'Sports lighting infrastructure, controls and associated electrical equipment.', icon: 'lighting' },
  { id: 'scoreboard-system', name: 'Scoreboard and display system', description: 'Scoreboard, display panels, control hardware and supporting infrastructure.', icon: 'scoreboard' },
  { id: 'public-address', name: 'Public address and sound system', description: 'Venue audio, public address equipment and control systems.', icon: 'sound' },
  { id: 'security-equipment', name: 'Security equipment', description: 'Installed venue security hardware and supporting systems.', icon: 'security' },
  { id: 'maintenance-equipment', name: 'Grounds and maintenance equipment', description: 'Plant, tools and equipment used for groundskeeping and venue maintenance.', icon: 'maintenance' },
] as const;

const fieldDefinitions = [
  { id: 'playing-surface', name: 'Playing surface', description: 'Turf or approved playing surface assembly and associated sub-base.', icon: 'rugby-field' },
  { id: 'field-goal-structures', name: 'Goal structures and padding', description: 'Goal uprights, crossbars, foundations and protective padding.', icon: 'goalposts' },
  { id: 'field-drainage-irrigation', name: 'Field drainage and irrigation', description: 'Surface and subsurface drainage, irrigation and water-control systems.', icon: 'maintenance' },
] as const;

export const stadiumAssets: StadiumAsset[] = [
  ...fieldDefinitions.map(item => ({
    ...item,
    category: 'Playing field' as const,
    lifecycleStatus: 'Not inventoried' as const,
    lifecycle: emptyLifecycle('Field asset inventory, technical drawings, supplier details and inspection evidence have not been supplied.'),
  })),
  ...GRANDSTAND_STANDS.map(stand => ({
    id: `grandstand-${stand.id}`,
    name: stand.name,
    description: `Grandstand structure, seating areas and associated circulation on the ${stand.id} side of the playing surface.`,
    icon: 'grandstand',
    category: 'Grandstand' as const,
    lifecycleStatus: 'Not inventoried' as const,
    lifecycle: emptyLifecycle('Verified structural drawings, seating inventory, condition assessments and engineering evidence have not been supplied.', stand.orientation),
  })),
  ...amenityServices.map(item => ({
    id: `amenity-${item.id}`,
    name: item.name,
    description: item.purpose,
    icon: item.icon,
    category: 'Amenities' as const,
    lifecycleStatus: 'Not inventoried' as const,
    lifecycle: emptyLifecycle(item.evidence, item.location),
  })),
  ...stadiumFacilities.map(item => ({
    id: `facility-${item.id}`,
    name: item.name,
    description: item.purpose,
    icon: item.icon,
    category: 'Facilities' as const,
    lifecycleStatus: 'Not inventoried' as const,
    lifecycle: emptyLifecycle(item.evidence, item.location),
  })),
  ...equipmentDefinitions.map(item => ({
    ...item,
    category: 'Equipment' as const,
    lifecycleStatus: 'Not inventoried' as const,
    lifecycle: emptyLifecycle('Equipment register, specifications, supplier records and service documentation have not been supplied.'),
  })),
];

export const ASSET_CATEGORIES: readonly AssetCategory[] = [
  'Playing field',
  'Grandstand',
  'Amenities',
  'Facilities',
  'Equipment',
];

export function getAssetRecord(name: string): StadiumAsset | undefined {
  return stadiumAssets.find(asset => asset.name === name);
}
