import { useState } from 'react';
import PlayingFieldModel from './field/PlayingFieldModel';
import GrandstandConfiguration from './grandstand/GrandstandConfiguration';
import AmenitiesConfiguration from './amenities/AmenitiesConfiguration';
import FacilitiesConfiguration from './facilities/FacilitiesConfiguration';
import StaffConfiguration, { getStaffRole } from './staff/StaffConfiguration';
import AssetsConfiguration from './assets/AssetsConfiguration';
import { getAssetRecord } from './assets/assetModel';
import './stadium.css';

type StadiumSection = 'overview' | 'finances' | 'field' | 'stands' | 'amenities' | 'facilities' | 'assets' | 'staff';

type SectionDefinition = {
  id: StadiumSection;
  title: string;
  description: string;
  icon: string;
};

const sections: SectionDefinition[] = [
  { id: 'overview', title: 'Overview', description: 'Stadium status and management summary.', icon: '⌂' },
  { id: 'finances', title: 'Finances', description: 'Operating budget, income, expenditure and forecasts.', icon: '$' },
  { id: 'field', title: 'Playing Field', description: 'Surface, markings, drainage and field compliance.', icon: '▧' },
  { id: 'stands', title: 'Grandstand', description: 'Seating structures, capacity and spectator areas.', icon: '▥' },
  { id: 'amenities', title: 'Amenities', description: 'Spectator amenities and match-day services.', icon: '◈' },
  { id: 'facilities', title: 'Facilities', description: 'Team, operational, medical and public facilities.', icon: '⌂' },
  { id: 'assets', title: 'Assets', description: 'Complete stadium infrastructure and equipment register.', icon: '▣' },
  { id: 'staff', title: 'Staff', description: 'Stadium personnel, roles and operational assignments.', icon: '♙' },
];

const sectionCopy: Record<StadiumSection, { eyebrow: string; title: string; intro: string }> = {
  overview: {
    eyebrow: 'STADIUM COMMAND',
    title: 'Your home ground.',
    intro: 'A central management view of stadium operations, finances, infrastructure and personnel.',
  },
  finances: {
    eyebrow: 'STADIUM FINANCIAL MANAGEMENT',
    title: 'Stadium finances.',
    intro: 'Manage stadium-specific budgets, operating income, expenditure, maintenance costs and financial forecasts. These finances remain separate from franchise treasury and fantasy competition banks.',
  },
  field: {
    eyebrow: 'FIELD MANAGEMENT',
    title: 'Playing field.',
    intro: 'Manage the regulation field geometry, playing surface, markings, goal structures and compliance evidence against the DFM NRL Playing Field Construction Standard.',
  },
  stands: {
    eyebrow: 'SPECTATOR INFRASTRUCTURE',
    title: 'Grandstand.',
    intro: 'Manage the grandstand as a stadium facility, including seating, accessibility, structural condition and verified capacity.',
  },
  amenities: {
    eyebrow: 'SPECTATOR AMENITIES',
    title: 'Amenities.',
    intro: 'Manage spectator services and public amenities, including conveniences, food and beverage, accessible viewing and first aid points.',
  },
  facilities: {
    eyebrow: 'STADIUM FACILITIES',
    title: 'Facilities.',
    intro: 'Manage the operational spaces that support teams, officials, medical services, media and the public.',
  },
  assets: {
    eyebrow: 'STADIUM ASSET REGISTER',
    title: 'Assets.',
    intro: 'Maintain the complete register of stadium infrastructure, equipment, facilities and amenities, including specifications, condition assessments and supporting documentation.',
  },
  staff: {
    eyebrow: 'STADIUM PERSONNEL',
    title: 'Staff.',
    intro: 'Manage stadium roles, personnel records, responsibilities and operational assignments. Staff records remain unassigned until verified information is entered.',
  },
};

export default function StadiumPage() {
  const [activeSection, setActiveSection] = useState<StadiumSection>('overview');
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);
  const current = sectionCopy[activeSection];
  const selectedStaffRole = activeSection === 'staff' && selectedRecord ? getStaffRole(selectedRecord) : undefined;
  const selectedAssetRecord = activeSection === 'assets' && selectedRecord ? getAssetRecord(selectedRecord) : undefined;

  return (
    <div className="stadium-page">
      <section className="stadium-hero">
        <div className="stadium-hero-copy">
          <span className="eyebrow">{current.eyebrow}</span>
          <h2>{current.title}</h2>
          <p>{current.intro}</p>
          <div className="stadium-hero-tags">
            <span><i /> LEVEL 01 PRECINCT</span>
            <span>DESIGN PREVIEW</span>
          </div>
        </div>
        <div className="stadium-hero-mark" aria-hidden="true">ST<span>01</span></div>
      </section>

      <div className="stadium-layout">
        <aside className="stadium-nav" aria-label="Stadium management sections">
          <span className="eyebrow">STADIUM MANAGEMENT</span>
          {sections.map(section => (
            <button
              type="button"
              key={section.id}
              className={activeSection === section.id ? 'stadium-nav-item active' : 'stadium-nav-item'}
              onClick={() => { setActiveSection(section.id); setSelectedRecord(null); }}
              aria-current={activeSection === section.id ? 'page' : undefined}
            >
              <span className="stadium-nav-icon">{section.icon}</span>
              <span className="stadium-nav-copy"><b>{section.title}</b><small>{section.description}</small></span>
              <i>›</i>
            </button>
          ))}
          <div className="stadium-nav-note">
            <b>Stand-alone module</b>
            <p>Stadium operations and finances are managed independently from franchise commercial assets and fantasy competition banks.</p>
          </div>
        </aside>

        <section className="stadium-workspace">
          {activeSection === 'overview' && (
            <>
              <div className="stadium-section-heading">
                <div><span className="eyebrow">GROUND STATUS</span><h3>Stadium at a glance</h3></div>
                <span className="stadium-status-pill">NOT YET CONFIGURED</span>
              </div>
              <div className="stadium-metrics">
                <Metric label="Verified capacity" value="—" note="No verified seating record" />
                <Metric label="Playing surface" value="—" note="Specification not recorded" />
                <Metric label="Stadium condition" value="—" note="Assessment outstanding" />
              </div>
              <div className="stadium-asset-heading"><div><span className="eyebrow">MANAGEMENT AREAS</span><h3>Stadium management</h3></div><span>08 SECTIONS</span></div>
              <div className="stadium-asset-grid">
                {sections.filter(section => section.id !== 'overview').map((section, index) => (
                  <button type="button" className="stadium-asset-card" key={section.id} onClick={() => setActiveSection(section.id)}>
                    <span className="stadium-asset-icon">{section.icon}</span>
                    <span className="stadium-asset-index">0{index + 1}</span>
                    <b>{section.title}</b>
                    <small>{section.description}</small>
                    <span className="stadium-asset-status">Management area</span>
                    <i>Open section ↗</i>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeSection !== 'overview' && (
            <>
              <div className="stadium-section-heading">
                <div><span className="eyebrow">{current.eyebrow}</span><h3>{sections.find(item => item.id === activeSection)?.title}</h3></div>
                <span className="stadium-status-pill">{activeSection === 'finances' ? 'FINANCIAL RECORDS NOT CONNECTED' : 'CONFIGURATION PENDING'}</span>
              </div>
              {activeSection === 'finances' ? (
                <>
                  <div className="stadium-metrics">
                    <Metric label="Operating budget" value="—" note="No approved budget recorded" />
                    <Metric label="Operating income" value="—" note="No income records connected" />
                    <Metric label="Operating expenditure" value="—" note="No expenditure records connected" />
                  </div>
                  <div className="stadium-compliance-note">
                    <span>i</span>
                    <p><b>Financial controls:</b> stadium finances will have their own ledger and reporting. No figures are displayed until verified records and server-authoritative financial controls are connected.</p>
                  </div>
                </>
              ) : activeSection === 'field' ? (
                <FieldConfiguration onSelect={setSelectedRecord} />
              ) : activeSection === 'stands' ? (
                <GrandstandConfiguration onSelect={setSelectedRecord} />
              ) : activeSection === 'amenities' ? (
                <AmenitiesConfiguration onSelect={setSelectedRecord} />
              ) : activeSection === 'facilities' ? (
                <FacilitiesConfiguration onSelect={setSelectedRecord} />
              ) : activeSection === 'staff' ? (
                <StaffConfiguration onSelect={setSelectedRecord} />
              ) : activeSection === 'assets' ? (
                <AssetsConfiguration onSelect={setSelectedRecord} />
              ) : (
                <>
                  <AssetGrid assets={visibleRecords} onSelect={setSelectedRecord} />
                  <div className="stadium-compliance-note">
                    <span>i</span>
                    <p><b>Records and verification:</b> technical specifications, structural requirements, accessibility rules, staff details and operating statuses must be validated before being treated as authoritative records.</p>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>

      {selectedRecord && (
        <div className="stadium-detail-backdrop" onClick={() => setSelectedRecord(null)}>
          <aside className="stadium-detail-panel" onClick={event => event.stopPropagation()}>
            <div className="stadium-detail-top"><span className="eyebrow">STADIUM RECORD</span><button type="button" onClick={() => setSelectedRecord(null)} aria-label="Close record details">×</button></div>
            <span className="stadium-detail-symbol">▥</span>
            <h3>{selectedRecord}</h3>
            {selectedAssetRecord ? (
              <>
                <p>{selectedAssetRecord.description}</p>
                <div className="stadium-detail-rows">
                  <div><span>Category</span><b>{selectedAssetRecord.category}</b></div>
                  <div><span>Asset tag</span><b>{selectedAssetRecord.lifecycle.assetTag}</b></div>
                  <div><span>Location</span><b>{selectedAssetRecord.lifecycle.location}</b></div>
                  <div><span>Manufacturer / model</span><b>{selectedAssetRecord.lifecycle.manufacturer} / {selectedAssetRecord.lifecycle.model}</b></div>
                  <div><span>Serial number</span><b>{selectedAssetRecord.lifecycle.serialNumber}</b></div>
                  <div><span>Acquisition date / cost</span><b>{selectedAssetRecord.lifecycle.acquisitionDate} / {selectedAssetRecord.lifecycle.acquisitionCost}</b></div>
                  <div><span>Supplier / ownership</span><b>{selectedAssetRecord.lifecycle.supplier} / {selectedAssetRecord.lifecycle.ownership}</b></div>
                  <div><span>Warranty / useful life</span><b>{selectedAssetRecord.lifecycle.warranty} / {selectedAssetRecord.lifecycle.usefulLife}</b></div>
                  <div><span>Depreciation</span><b>{selectedAssetRecord.lifecycle.depreciationMethod}</b></div>
                  <div><span>Condition / operation</span><b>{selectedAssetRecord.lifecycle.condition} / {selectedAssetRecord.lifecycle.operationalStatus}</b></div>
                  <div><span>Criticality</span><b>{selectedAssetRecord.lifecycle.criticality}</b></div>
                  <div><span>Inspection</span><b>{selectedAssetRecord.lifecycle.lastInspection} / {selectedAssetRecord.lifecycle.nextInspection}</b></div>
                  <div><span>Maintenance plan</span><b>{selectedAssetRecord.lifecycle.maintenancePlan}</b></div>
                  <div><span>Maintenance history</span><b>{selectedAssetRecord.lifecycle.lastMaintenance} / {selectedAssetRecord.lifecycle.nextMaintenance}</b></div>
                  <div><span>Replacement plan</span><b>{selectedAssetRecord.lifecycle.replacementPlan}</b></div>
                  <div><span>Disposal record</span><b>{selectedAssetRecord.lifecycle.disposalRecord}</b></div>
                </div>
                <div className="staff-detail-responsibilities">
                  <b>Supporting evidence</b>
                  <small>{selectedAssetRecord.lifecycle.evidence}</small>
                </div>
              </>
            ) : selectedStaffRole ? (
              <>
                <p>{selectedStaffRole.purpose}</p>
                <div className="stadium-detail-rows">
                  <div><span>Assignment</span><b>{selectedStaffRole.assignmentStatus}</b></div>
                  <div><span>Assigned person</span><b>{selectedStaffRole.assignedPerson}</b></div>
                  <div><span>Qualifications</span><b>{selectedStaffRole.qualifications}</b></div>
                  <div><span>Qualification evidence</span><b>{selectedStaffRole.qualificationEvidence}</b></div>
                  <div><span>Availability</span><b>{selectedStaffRole.availability}</b></div>
                  <div><span>Roster</span><b>{selectedStaffRole.rosterStatus}</b></div>
                  <div><span>Induction</span><b>{selectedStaffRole.inductionStatus}</b></div>
                  <div><span>Training</span><b>{selectedStaffRole.lastTraining} / {selectedStaffRole.nextTraining}</b></div>
                  <div><span>Shift handover</span><b>{selectedStaffRole.handoverStatus}</b></div>
                </div>
                <div className="staff-detail-responsibilities">
                  <b>Role responsibilities</b>
                  <ul>{selectedStaffRole.responsibilities.map(item => <li key={item}>{item}</li>)}</ul>
                  <small>{selectedStaffRole.evidence}</small>
                </div>
              </>
            ) : (
              <>
                <p>Configuration and verified operating information will be maintained in this record.</p>
                <div className="stadium-detail-rows">
                  <div><span>Configuration</span><b>Not configured</b></div>
                  <div><span>Condition assessment</span><b>Not recorded</b></div>
                  <div><span>Technical documentation</span><b>Not supplied</b></div>
                  <div><span>Approval status</span><b>Not assessed</b></div>
                </div>
              </>
            )}
            <div className="stadium-compliance-note"><span>i</span><p>No construction, purchase or upgrade action is available in this design preview.</p></div>
          </aside>
        </div>
      )}
    </div>
  );
}


const fieldSpecificationGroups = [
  {
    title: 'Playing area geometry',
    note: 'The DFM baseline dimensions are encoded in the master geometry model; venue surveys and current NRL source validation remain required.',
    records: [
      { name: 'Field length', detail: 'Distance between the goal lines', status: 'Awaiting verified measurement', icon: '↔' },
      { name: 'Field width', detail: 'Distance between the touch lines', status: 'Awaiting verified measurement', icon: '↕' },
      { name: 'In-goal areas', detail: 'End-zone dimensions and goal-line relationship', status: 'Awaiting verified measurement', icon: '▱' },
      { name: 'Safety run-off', detail: 'Clear space outside the playing boundary', status: 'Standard review required', icon: '◇' },
    ],
  },
  {
    title: 'Surface and ground systems',
    note: 'Condition and maintenance records require an inspection or verified supplier documentation.',
    records: [
      { name: 'Surface type', detail: 'Natural turf, hybrid or approved alternative', status: 'Not recorded', icon: '♧' },
      { name: 'Surface condition', detail: 'Ground condition and maintenance assessment', status: 'Inspection outstanding', icon: '▧' },
      { name: 'Irrigation system', detail: 'Watering infrastructure and operating controls', status: 'Not recorded', icon: '⌁' },
      { name: 'Drainage system', detail: 'Subsurface and surface water management', status: 'Not recorded', icon: '⌁' },
    ],
  },
  {
    title: 'Markings and compliance',
    note: 'The current competition marking diagram must be reviewed before regulatory approval.',
    records: [
      { name: 'Line-marking plan', detail: 'Verified markings, line locations and dimensions', status: 'Awaiting approved plan', icon: '⌗' },
      { name: 'Goal posts and padding', detail: 'Equipment specifications, placement and condition', status: 'Not assessed', icon: '⊥' },
      { name: 'Inspection record', detail: 'Latest field inspection and assessor details', status: 'No inspection recorded', icon: '▤' },
      { name: 'Compliance evidence', detail: 'Approved standard, certificate and supporting files', status: 'Documentation pending', icon: '✓' },
    ],
  },
];

function FieldConfiguration({ onSelect }: { onSelect: (name: string) => void }) {
  return (
    <div className="field-configuration">
      <div className="field-readiness">
        <div>
          <span className="eyebrow">FIELD READINESS</span>
          <b>Not assessed</b>
          <small>Configuration cannot be approved until the field data and supporting evidence are verified.</small>
        </div>
        <span className="field-readiness-icon">▧</span>
      </div>
      <PlayingFieldModel />
      <div className="field-spec-groups">
        {fieldSpecificationGroups.map((group, index) => (
          <section className="field-spec-group" key={group.title}>
            <div className="field-spec-heading">
              <div><span className="eyebrow">0{index + 1} / FIELD RECORDS</span><h4>{group.title}</h4></div>
              <span>{group.records.length} RECORDS</span>
            </div>
            <p>{group.note}</p>
            <div className="field-spec-list">
              {group.records.map(record => (
                <button type="button" className="field-spec-row" key={record.name} onClick={() => onSelect(record.name)}>
                  <span className="field-spec-icon">{record.icon}</span>
                  <span className="field-spec-copy"><b>{record.name}</b><small>{record.detail}</small></span>
                  <span className="field-spec-status">{record.status}</span>
                  <i>›</i>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="stadium-compliance-note">
        <span>i</span>
        <p><b>Standards gate:</b> this screen deliberately contains no preset field dimensions. The DFM baseline geometry is modelled and automatically checked. Regulatory approval remains blocked until the current applicable NRL diagram confirms scrum marks, number orientation, arrows and venue-specific requirements.</p>
      </div>
    </div>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="stadium-metric"><span>{label}</span><b>{value}</b><small>{note}</small></div>;
}

function AssetGrid({ assets, onSelect }: { assets: { name: string; detail: string; status: string; icon: string }[]; onSelect: (name: string) => void }) {
  return (
    <div className="stadium-asset-grid">
      {assets.map((asset, index) => (
        <button type="button" className="stadium-asset-card" key={asset.name} onClick={() => onSelect(asset.name)}>
          <span className="stadium-asset-icon">{asset.icon}</span>
          <span className="stadium-asset-index">{String(index + 1).padStart(2, '0')}</span>
          <b>{asset.name}</b>
          <small>{asset.detail}</small>
          <span className="stadium-asset-status">{asset.status}</span>
          <i>Open record ↗</i>
        </button>
      ))}
    </div>
  );
}
