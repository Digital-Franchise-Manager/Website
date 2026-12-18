import { useState } from 'react';
import './stadium.css';

type StadiumSection = 'overview' | 'field' | 'stands' | 'amenities' | 'projects';

type SectionDefinition = {
  id: StadiumSection;
  title: string;
  description: string;
  icon: string;
};

const sections: SectionDefinition[] = [
  { id: 'overview', title: 'Overview', description: 'Stadium condition and development summary.', icon: '⌂' },
  { id: 'field', title: 'Playing field', description: 'Surface, markings, drainage and field compliance.', icon: '▧' },
  { id: 'stands', title: 'Grandstands', description: 'Seating structures, capacity and spectator areas.', icon: '▥' },
  { id: 'amenities', title: 'Stadium amenities', description: 'Lighting, scoreboards, access and spectator services.', icon: '◈' },
  { id: 'projects', title: 'Development projects', description: 'Plan and review future stadium works.', icon: '⚒' },
];

const assetGroups = [
  { name: 'Playing surface', detail: 'Turf condition and surface specification', status: 'Not configured', icon: '▧' },
  { name: 'Field markings', detail: 'Playing dimensions and line-marking plan', status: 'Awaiting standards', icon: '⌗' },
  { name: 'Drainage system', detail: 'Surface water management and drainage', status: 'Not configured', icon: '⌁' },
  { name: 'North grandstand', detail: 'Seating, access and structural information', status: 'Not configured', icon: '▥' },
  { name: 'South grandstand', detail: 'Seating, access and structural information', status: 'Not configured', icon: '▥' },
  { name: 'Lighting system', detail: 'Field illumination and control systems', status: 'Not configured', icon: '☼' },
  { name: 'Scoreboard', detail: 'Match display and stadium information', status: 'Not configured', icon: '▣' },
  { name: 'Spectator amenities', detail: 'Amenities, accessibility and circulation', status: 'Not configured', icon: '⌂' },
];

const sectionCopy: Record<StadiumSection, { eyebrow: string; title: string; intro: string }> = {
  overview: {
    eyebrow: 'STADIUM COMMAND',
    title: 'Your home ground.',
    intro: 'A central management view of the stadium, its infrastructure and future development.',
  },
  field: {
    eyebrow: 'FIELD MANAGEMENT',
    title: 'Playing field.',
    intro: 'Manage the playing surface, drainage, field markings and compliance documentation. Exact field dimensions and line placement must be sourced from the approved NRL standard before implementation.',
  },
  stands: {
    eyebrow: 'SPECTATOR INFRASTRUCTURE',
    title: 'Grandstands.',
    intro: 'Manage each stand as an independent stadium asset, including seating, accessibility, structural condition and verified capacity.',
  },
  amenities: {
    eyebrow: 'STADIUM SYSTEMS',
    title: 'Amenities & systems.',
    intro: 'Manage the operational systems and spectator amenities that support match-day activity.',
  },
  projects: {
    eyebrow: 'CAPITAL DEVELOPMENT',
    title: 'Development projects.',
    intro: 'Review proposed improvements and future construction. Project costs, approvals and financial commitments must be server-authoritative.',
  },
};

export default function StadiumPage() {
  const [activeSection, setActiveSection] = useState<StadiumSection>('overview');
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const current = sectionCopy[activeSection];

  const visibleAssets = activeSection === 'field'
    ? assetGroups.slice(0, 3)
    : activeSection === 'stands'
      ? assetGroups.slice(3, 5)
      : activeSection === 'amenities'
        ? assetGroups.slice(5)
        : assetGroups;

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
        <aside className="stadium-nav" aria-label="Stadium sections">
          <span className="eyebrow">STADIUM MANAGEMENT</span>
          {sections.map(section => (
            <button
              type="button"
              key={section.id}
              className={activeSection === section.id ? 'stadium-nav-item active' : 'stadium-nav-item'}
              onClick={() => { setActiveSection(section.id); setSelectedAsset(null); }}
              aria-current={activeSection === section.id ? 'page' : undefined}
            >
              <span className="stadium-nav-icon">{section.icon}</span>
              <span className="stadium-nav-copy"><b>{section.title}</b><small>{section.description}</small></span>
              <i>›</i>
            </button>
          ))}
          <div className="stadium-nav-note">
            <b>Stand-alone module</b>
            <p>Stadium infrastructure is managed independently from franchise commercial assets and fantasy competition banks.</p>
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
              <div className="stadium-asset-heading"><div><span className="eyebrow">INFRASTRUCTURE REGISTER</span><h3>Stadium assets</h3></div><span>{assetGroups.length.toString().padStart(2, '0')} CATEGORIES</span></div>
              <AssetGrid assets={assetGroups} onSelect={setSelectedAsset} />
            </>
          )}

          {activeSection !== 'overview' && (
            <>
              <div className="stadium-section-heading">
                <div><span className="eyebrow">{current.eyebrow}</span><h3>{sections.find(item => item.id === activeSection)?.title}</h3></div>
                <span className="stadium-status-pill">CONFIGURATION PENDING</span>
              </div>
              {activeSection === 'projects' ? (
                <div className="stadium-empty-projects">
                  <span className="project-symbol">⚒</span>
                  <h3>No approved projects</h3>
                  <p>Construction proposals will appear here after the project workflow, approvals and financial controls are connected.</p>
                  <span className="subtle-tag">PROJECT REGISTER NOT CONNECTED</span>
                </div>
              ) : (
                <>
                  <AssetGrid assets={visibleAssets} onSelect={setSelectedAsset} />
                  <div className="stadium-compliance-note">
                    <span>i</span>
                    <p><b>Standards and compliance:</b> technical specifications, field geometry, structural requirements and accessibility rules must be validated against the applicable authoritative standards before any construction or compliance status is displayed.</p>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>

      {selectedAsset && (
        <div className="stadium-detail-backdrop" onClick={() => setSelectedAsset(null)}>
          <aside className="stadium-detail-panel" onClick={event => event.stopPropagation()}>
            <div className="stadium-detail-top"><span className="eyebrow">STADIUM ASSET RECORD</span><button type="button" onClick={() => setSelectedAsset(null)} aria-label="Close asset details">×</button></div>
            <span className="stadium-detail-symbol">▥</span>
            <h3>{selectedAsset}</h3>
            <p>Asset configuration and verified operating information will be maintained in this record.</p>
            <div className="stadium-detail-rows">
              <div><span>Configuration</span><b>Not configured</b></div>
              <div><span>Condition assessment</span><b>Not recorded</b></div>
              <div><span>Technical documentation</span><b>Not supplied</b></div>
              <div><span>Approval status</span><b>Not assessed</b></div>
            </div>
            <div className="stadium-compliance-note"><span>i</span><p>No construction, purchase or upgrade action is available in this design preview.</p></div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="stadium-metric"><span>{label}</span><b>{value}</b><small>{note}</small></div>;
}

function AssetGrid({ assets, onSelect }: { assets: typeof assetGroups; onSelect: (name: string) => void }) {
  return (
    <div className="stadium-asset-grid">
      {assets.map((asset, index) => (
        <button type="button" className="stadium-asset-card" key={asset.name} onClick={() => onSelect(asset.name)}>
          <span className="stadium-asset-icon">{asset.icon}</span>
          <span className="stadium-asset-index">0{index + 1}</span>
          <b>{asset.name}</b>
          <small>{asset.detail}</small>
          <span className="stadium-asset-status">{asset.status}</span>
          <i>Open record ↗</i>
        </button>
      ))}
    </div>
  );
}
