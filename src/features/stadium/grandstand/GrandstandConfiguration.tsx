import {
  ACCESSIBILITY_RECORDS,
  EMERGENCY_ACCESS_RECORDS,
  GRANDSTAND_STANDS,
  SEATING_CATEGORIES,
  SEATING_INVENTORY,
  STAND_STRUCTURE_RECORDS,
  validateGrandstandConfiguration,
} from './grandstandModel';

export default function GrandstandConfiguration({ onSelect }: { onSelect: (name: string) => void }) {
  const checks = validateGrandstandConfiguration();
  const passed = checks.filter(check => check.passed).length;

  return (
    <div className="grandstand-configuration">
      <section className="grandstand-readiness">
        <div>
          <span className="eyebrow">GRANDSTAND READINESS</span>
          <b>Not assessed</b>
          <small>Stand structures, seat counts, accessibility and emergency arrangements require verified venue records and competent inspection.</small>
        </div>
        <span className="grandstand-readiness-symbol">▥</span>
      </section>

      <section className="grandstand-plan-panel">
        <div className="grandstand-section-heading">
          <div><span className="eyebrow">VENUE ORIENTATION</span><h4>Four-side stand register</h4></div>
          <span className="grandstand-section-count">4 STAND RECORDS</span>
        </div>
        <p className="grandstand-note">Orientation diagram only. It does not represent surveyed boundaries, building dimensions, seating quantities or approved evacuation routes.</p>
        <div className="grandstand-plan" role="img" aria-label="Conceptual stadium plan showing North, South, East and West stand records around the playing field">
          <div className="grandstand-plan-north">NORTH STAND</div>
          <div className="grandstand-plan-middle">
            <div className="grandstand-plan-west">WEST STAND</div>
            <div className="grandstand-plan-field">PLAYING FIELD</div>
            <div className="grandstand-plan-east">EAST STAND</div>
          </div>
          <div className="grandstand-plan-south">SOUTH STAND</div>
        </div>
        <div className="grandstand-stand-grid">
          {GRANDSTAND_STANDS.map(stand => (
            <button type="button" className="grandstand-stand-card" key={stand.id} onClick={() => onSelect(stand.name)}>
              <span className="grandstand-card-index">{stand.id.toUpperCase()}</span>
              <b>{stand.name}</b>
              <small>{stand.orientation}</small>
              <span>Structure: Not assessed</span>
              <span>Seating: Not inventoried</span>
              <span>Inspection: Not recorded</span>
              <i>Open stand record ↗</i>
            </button>
          ))}
        </div>
      </section>

      <section className="grandstand-data-panel">
        <div className="grandstand-section-heading">
          <div><span className="eyebrow">SEATING INVENTORY</span><h4>Seat allocation and verified capacity</h4></div>
          <span className="grandstand-section-count">NO VERIFIED COUNTS</span>
        </div>
        <div className="grandstand-capacity-summary">
          <div><span>Installed seats</span><b>—</b><small>Inventory not supplied</small></div>
          <div><span>Approved usable capacity</span><b>—</b><small>Venue approval not supplied</small></div>
        </div>
        <div className="grandstand-inventory-grid">
          {SEATING_CATEGORIES.map(category => (
            <div className="grandstand-inventory-item" key={category.key}>
              <span>{category.label}</span>
              <b>{SEATING_INVENTORY[category.key]}</b>
              <small>Not inventoried</small>
            </div>
          ))}
        </div>
        <p className="grandstand-note">Seat counts remain unknown until a verified inventory is entered. Installed seating and approved usable capacity are separate values and must not be treated as interchangeable.</p>
      </section>

      <section className="grandstand-data-panel">
        <div className="grandstand-section-heading">
          <div><span className="eyebrow">STRUCTURAL ENGINEERING</span><h4>Structure and inspection evidence</h4></div>
          <span className="grandstand-section-count">{STAND_STRUCTURE_RECORDS.length} RECORD TYPES</span>
        </div>
        <div className="grandstand-record-list">
          {STAND_STRUCTURE_RECORDS.map(record => (
            <button type="button" className="grandstand-record-row" key={record.id} onClick={() => onSelect(record.label)}>
              <span className="grandstand-record-icon">▤</span>
              <span><b>{record.label}</b><small>{record.evidence}</small></span>
              <em>Evidence pending</em>
              <i>›</i>
            </button>
          ))}
        </div>
        <div className="grandstand-inspection-grid">
          <div><span>Last structural inspection</span><b>Not recorded</b></div>
          <div><span>Next inspection due</span><b>Not scheduled</b></div>
          <div><span>Inspecting authority</span><b>Not supplied</b></div>
          <div><span>Engineering approval</span><b>Not assessed</b></div>
        </div>
      </section>

      <section className="grandstand-data-panel">
        <div className="grandstand-section-heading">
          <div><span className="eyebrow">ACCESSIBILITY</span><h4>Accessible spectator provisions</h4></div>
          <span className="grandstand-section-count">{ACCESSIBILITY_RECORDS.length} RECORD TYPES</span>
        </div>
        <div className="grandstand-record-list">
          {ACCESSIBILITY_RECORDS.map(record => (
            <button type="button" className="grandstand-record-row" key={record.id} onClick={() => onSelect(record.label)}>
              <span className="grandstand-record-icon">◇</span>
              <span><b>{record.label}</b><small>Location, quantity and access compliance evidence required</small></span>
              <em>{record.status}</em>
              <i>›</i>
            </button>
          ))}
        </div>
      </section>

      <section className="grandstand-data-panel">
        <div className="grandstand-section-heading">
          <div><span className="eyebrow">EMERGENCY ACCESS AND EGRESS</span><h4>Safety and evacuation register</h4></div>
          <span className="grandstand-section-count">{EMERGENCY_ACCESS_RECORDS.length} RECORD TYPES</span>
        </div>
        <div className="grandstand-record-list">
          {EMERGENCY_ACCESS_RECORDS.map(record => (
            <button type="button" className="grandstand-record-row" key={record.id} onClick={() => onSelect(record.label)}>
              <span className="grandstand-record-icon">⌁</span>
              <span><b>{record.label}</b><small>Approved venue plans and competent review required</small></span>
              <em>{record.status}</em>
              <i>›</i>
            </button>
          ))}
        </div>
      </section>

      <section className="grandstand-validation-panel">
        <div className="grandstand-section-heading">
          <div><span className="eyebrow">MODEL INTEGRITY</span><h4>Grandstand record checks</h4></div>
          <span className="grandstand-section-count">{passed}/{checks.length} PASSED</span>
        </div>
        {checks.map(check => (
          <div className="grandstand-check-row" key={check.id}>
            <span className={check.passed ? 'grandstand-check-icon passed' : 'grandstand-check-icon'}>{check.passed ? '✓' : '!'}</span>
            <span><b>{check.label}</b><small>{check.detail}</small></span>
          </div>
        ))}
        <div className="stadium-compliance-note">
          <span>i</span>
          <p><b>Approval gate:</b> this module does not calculate legal occupancy, structural adequacy or evacuation compliance. Those determinations require verified drawings, applicable building and accessibility requirements, venue approvals and qualified professional assessment.</p>
        </div>
      </section>
    </div>
  );
}
