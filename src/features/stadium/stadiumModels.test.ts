import { describe, expect, it } from 'vitest';
import {
  FIELD_GEOMETRY,
  GOAL_STRUCTURES,
  TRANSVERSE_MARKINGS,
  SCRUM_MARKING_REQUIREMENTS,
} from './field/fieldGeometry';
import { getFieldValidationSummary } from './field/fieldValidation';
import {
  GRANDSTAND_STANDS,
  SEATING_INVENTORY,
  validateGrandstandConfiguration,
} from './grandstand/grandstandModel';
import {
  STADIUM_FINANCE_BOUNDARIES,
  STADIUM_FINANCE_CONTROLS,
  STADIUM_FINANCE_DOMAINS,
  STADIUM_FINANCE_PERIODS,
  STADIUM_FINANCE_RECORDS,
  getFinanceDomain,
} from './finances/financeModel';
import { ASSET_CATEGORIES, getAssetRecord, stadiumAssets } from './assets/assetModel';
import { amenityServices } from './amenities/amenitiesModel';
import { stadiumFacilities } from './facilities/facilitiesModel';

describe('NRL playing-field geometry', () => {
  it('defines the complete 68 m by 116 m playing surface', () => {
    expect(FIELD_GEOMETRY.width).toBe(68);
    expect(FIELD_GEOMETRY.mainLength).toBe(100);
    expect(FIELD_GEOMETRY.inGoalDepth).toBe(8);
    expect(FIELD_GEOMETRY.totalLength).toBe(116);
    expect(FIELD_GEOMETRY.area).toBe(7888);
    expect(FIELD_GEOMETRY.oppositeDeadBallY - FIELD_GEOMETRY.firstDeadBallY).toBe(FIELD_GEOMETRY.totalLength);
  });

  it('defines both goal structures and all transverse markings', () => {
    expect(GOAL_STRUCTURES).toHaveLength(2);
    expect(GOAL_STRUCTURES.every(goal => goal.leftUprightX < goal.rightUprightX)).toBe(true);
    expect(TRANSVERSE_MARKINGS).toHaveLength(9);
    expect(TRANSVERSE_MARKINGS.map(mark => mark.y)).toEqual([18, 28, 38, 48, 58, 68, 78, 88, 98]);
  });

  it('does not invent scrum-marking geometry without the official diagram', () => {
    expect(SCRUM_MARKING_REQUIREMENTS.geometryStatus).toBe('official-diagram-required');
    expect(SCRUM_MARKING_REQUIREMENTS.offsetsFromEachTouchline).toEqual([10, 20]);
  });

  it('passes every encoded geometry validation check', () => {
    const summary = getFieldValidationSummary();
    expect(summary.total).toBeGreaterThan(0);
    expect(summary.failed).toBe(0);
    expect(summary.passed).toBe(summary.total);
    expect(summary.checks.every(check => check.passed)).toBe(true);
    expect(summary.regulatoryStatus).toBe('not-assessed');
    expect(summary.blockers.length).toBeGreaterThan(0);
  });
});

describe('grandstand configuration', () => {
  it('keeps four stand orientations independently identified', () => {
    expect(GRANDSTAND_STANDS.map(stand => stand.id)).toEqual(['north', 'south', 'east', 'west']);
    expect(new Set(GRANDSTAND_STANDS.map(stand => stand.id)).size).toBe(4);
  });

  it('does not invent unverified seating capacities', () => {
    expect(Object.values(SEATING_INVENTORY).every(value => value === null)).toBe(true);
  });

  it('passes every grandstand configuration validation', () => {
    const checks = validateGrandstandConfiguration();
    expect(checks.length).toBeGreaterThan(0);
    expect(checks.every(check => check.passed)).toBe(true);
  });
});

describe('stadium financial model', () => {
  it('exposes the six independent stadium finance domains', () => {
    expect(STADIUM_FINANCE_DOMAINS.map(domain => domain.id)).toEqual([
      'operating-budget',
      'revenue',
      'operating-expenditure',
      'maintenance-expenditure',
      'asset-acquisition',
      'reporting',
    ]);
    expect(getFinanceDomain('revenue')?.title).toBe('Revenue and income');
    expect(getFinanceDomain('unknown-domain')).toBeUndefined();
  });

  it('keeps the initial period unconfigured with no fabricated budget', () => {
    expect(STADIUM_FINANCE_PERIODS).toHaveLength(1);
    expect(STADIUM_FINANCE_PERIODS[0].status).toBe('Not configured');
    expect(STADIUM_FINANCE_PERIODS[0].approvedBudgetMinorUnits).toBeNull();
    expect(STADIUM_FINANCE_RECORDS).toEqual([]);
  });

  it('retains financial segregation and governance controls', () => {
    expect(STADIUM_FINANCE_CONTROLS.length).toBeGreaterThanOrEqual(5);
    expect(STADIUM_FINANCE_BOUNDARIES.some(boundary => boundary.includes('Franchise Treasury'))).toBe(true);
    expect(STADIUM_FINANCE_BOUNDARIES.some(boundary => boundary.includes('DRL Classic Bank'))).toBe(true);
  });
});

describe('stadium asset register', () => {
  it('contains unique asset identifiers and all defined asset categories', () => {
    const ids = stadiumAssets.map(asset => asset.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(stadiumAssets.map(asset => asset.category))).toEqual(new Set(ASSET_CATEGORIES));
  });

  it('keeps asset lifecycle records unverified until evidence is supplied', () => {
    expect(stadiumAssets.length).toBeGreaterThan(0);
    expect(stadiumAssets.every(asset => asset.lifecycleStatus === 'Not inventoried')).toBe(true);
    expect(stadiumAssets.every(asset => asset.lifecycle.assetTag === 'Not assigned')).toBe(true);
    expect(getAssetRecord(stadiumAssets[0].name)?.id).toBe(stadiumAssets[0].id);
    expect(getAssetRecord('non-existent asset')).toBeUndefined();
  });

  it('links every amenity and facility to an asset record', () => {
    for (const amenity of amenityServices) {
      expect(getAssetRecord(amenity.name)).toBeDefined();
    }
    for (const facility of stadiumFacilities) {
      expect(getAssetRecord(facility.name)).toBeDefined();
    }
  });
});
