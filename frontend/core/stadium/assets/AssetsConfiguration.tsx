import { useState } from 'react';
import DfmIcon, { type DfmIconName } from '../../../components/ui/DfmIcon';
import { ASSET_CATEGORIES, stadiumAssets, type AssetCategory } from './assetModel';

type AssetsConfigurationProps = {
  onSelect: (name: string) => void;
};

export default function AssetsConfiguration({ onSelect }: AssetsConfigurationProps) {
  const [activeCategory, setActiveCategory] = useState<AssetCategory | 'All assets'>('All assets');
  const visibleAssets = activeCategory === 'All assets'
    ? stadiumAssets
    : stadiumAssets.filter(asset => asset.category === activeCategory);
  const categoryCount = (category: AssetCategory) => stadiumAssets.filter(asset => asset.category === category).length;

  return (
    <div className="assets-configuration">
      <section className="assets-readiness">
        <div>
          <span className="eyebrow">ASSET REGISTER STATUS</span>
          <b>Inventory not yet verified</b>
          <small>{stadiumAssets.length} asset classes are defined as a starting register. Individual asset tags, quantities, ownership, condition and financial values remain unrecorded.</small>
        </div>
        <span className="assets-readiness-icon"><DfmIcon name="asset" size={26} /></span>
      </section>

      <div className="assets-metrics">
        <Metric label="Asset classes" value={String(stadiumAssets.length)} note="Defined register entries" />
        <Metric label="Verified assets" value="0" note="No inventory evidence supplied" />
        <Metric label="Valuation" value="—" note="No acquisition values recorded" />
        <Metric label="Condition" value="—" note="No inspections recorded" />
      </div>

      <section className="assets-register-panel">
        <div className="assets-section-heading">
          <div><span className="eyebrow">STADIUM ASSET REGISTER</span><h4>Infrastructure and equipment</h4></div>
          <span>{visibleAssets.length} SHOWN / {stadiumAssets.length} TOTAL</span>
        </div>
        <div className="assets-filter-strip" aria-label="Filter asset register">
          <button type="button" className={activeCategory === 'All assets' ? 'active' : ''} onClick={() => setActiveCategory('All assets')}>All assets <b>{stadiumAssets.length}</b></button>
          {ASSET_CATEGORIES.map(category => (
            <button type="button" key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>
              {category} <b>{categoryCount(category)}</b>
            </button>
          ))}
        </div>
        <div className="assets-card-grid">
          {visibleAssets.map((asset, index) => (
            <button type="button" className="assets-card" key={asset.id} onClick={() => onSelect(asset.name)}>
              <span className="assets-card-icon"><DfmIcon name={resolveAssetIcon(asset.id, asset.category, asset.icon)} size={24} /></span>
              <span className="assets-card-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="assets-card-category">{asset.category}</span>
              <b>{asset.name}</b>
              <small>{asset.description}</small>
              <span className="assets-card-status">{asset.lifecycleStatus}</span>
              <i>Open lifecycle record ↗</i>
            </button>
          ))}
        </div>
      </section>

      <section className="assets-governance-panel">
        <div className="assets-section-heading">
          <div><span className="eyebrow">LIFECYCLE GOVERNANCE</span><h4>Asset record controls</h4></div>
          <span>NOT CONFIGURED</span>
        </div>
        <div className="assets-governance-grid">
          <Governance title="Identification" detail="Unique asset tag, description, category, location and linked drawings." />
          <Governance title="Acquisition and ownership" detail="Supplier, acquisition date, cost, ownership, warranty and supporting invoice." />
          <Governance title="Technical specification" detail="Manufacturer, model, serial number, operating requirements and manuals." />
          <Governance title="Condition and criticality" detail="Evidence-based condition assessment, operational state and service criticality." />
          <Governance title="Maintenance and inspection" detail="Inspection schedule, service history, maintenance plan, work orders and close-out evidence." />
          <Governance title="Valuation and depreciation" detail="Approved valuation basis, useful life and accounting-approved depreciation method." />
          <Governance title="Replacement planning" detail="Replacement trigger, lifecycle forecast, approved project and budget linkage." />
          <Governance title="Disposal and audit trail" detail="Disposal approval, method, date, proceeds, evidence and immutable change history." />
        </div>
      </section>

      <div className="stadium-compliance-note">
        <span>i</span>
        <p><b>Asset governance:</b> quantities, purchase prices, asset values, useful lives, depreciation and condition ratings must only be entered from verified records. Depreciation policy and accounting treatment require approval by the responsible finance authority. Staff and franchise-owned commercial assets are excluded from this stadium infrastructure register.</p>
      </div>
    </div>
  );
}

function resolveAssetIcon(id: string, category: string, modelIcon: string): DfmIconName {
  if (category === 'Grandstand') return 'grandstand';
  if (category === 'Playing field') return id === 'field-goal-structures' ? 'goalposts' : 'rugby-field';
  if (category === 'Facilities' || category === 'Equipment') return modelIcon as DfmIconName;
  const key = id.toLowerCase();
  if (key.includes('food') || key.includes('retail') || key.includes('shop')) return 'shopping-cart';
  if (key.includes('parking')) return 'parking';
  if (key.includes('transport') || key.includes('bus')) return 'public-transport';
  if (key.includes('medical') || key.includes('first-aid')) return 'medical';
  if (key.includes('stage') || key.includes('entertain')) return 'entertainment-stage';
  if (key.includes('sound') || key.includes('audio')) return 'sound';
  if (key.includes('light')) return 'lighting';
  return 'amenity';
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="stadium-metric"><span>{label}</span><b>{value}</b><small>{note}</small></div>;
}

function Governance({ title, detail }: { title: string; detail: string }) {
  return <div className="assets-governance-item"><span>○</span><div><b>{title}</b><small>{detail}</small></div><em>Not configured</em></div>;
}
