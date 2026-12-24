import { stadiumFacilities, type StadiumFacility } from './facilitiesModel';
import DfmIcon, { type DfmIconName } from '../../../components/ui/DfmIcon';

type Props = {
  onSelect: (name: string) => void;
};

export default function FacilitiesConfiguration({ onSelect }: Props) {
  const categories = [...new Set(stadiumFacilities.map(item => item.category))];

  return (
    <div className="facilities-configuration">
      <div className="facilities-readiness">
        <div>
          <span className="eyebrow">FACILITY READINESS</span>
          <b>Not assessed</b>
          <small>Facility configuration, condition and service status remain unverified until venue plans, inspections and maintenance evidence are recorded.</small>
        </div>
        <span className="facilities-readiness-icon"><DfmIcon name="clubhouse" size={26} /></span>
      </div>

      <section className="facilities-summary-panel">
        <div className="facilities-section-heading">
          <div><span className="eyebrow">FACILITY REGISTER</span><h4>Operational spaces</h4></div>
          <span>{stadiumFacilities.length} RECORDS</span>
        </div>
        <p className="facilities-note">These records cover team, match, medical, media, public circulation and building-service spaces. They do not represent verified room counts or venue approvals.</p>
        <div className="facilities-category-strip">
          {categories.map(category => <span key={category}>{category}</span>)}
        </div>
        <div className="facilities-card-grid">
          {stadiumFacilities.map((facility, index) => (
            <FacilityCard key={facility.id} facility={facility} index={index} onSelect={onSelect} />
          ))}
        </div>
      </section>

      <section className="facilities-inspection-panel">
        <div className="facilities-section-heading">
          <div><span className="eyebrow">FACILITY CONDITION</span><h4>Inspection and maintenance register</h4></div>
          <span>{stadiumFacilities.length} TRACKED</span>
        </div>
        <div className="facilities-inspection-list">
          {stadiumFacilities.map(facility => (
            <button type="button" className="facilities-inspection-row" key={facility.id} onClick={() => onSelect(facility.name)}>
              <span className="facilities-inspection-icon"><DfmIcon name={facility.icon as DfmIconName} size={24} /></span>
              <span className="facilities-inspection-copy"><b>{facility.name}</b><small>{facility.category} · {facility.location}</small></span>
              <span className="facilities-inspection-status">{facility.maintenanceStatus}</span>
              <i>›</i>
            </button>
          ))}
        </div>
      </section>

      <div className="stadium-compliance-note">
        <span>i</span>
        <p><b>Facility boundaries:</b> this module covers operational rooms and building-service spaces. Spectator amenities remain in Amenities; grandstand seating, structural evidence, accessible viewing and emergency egress remain in Grandstand. This register does not certify building, fire, medical, accessibility or workplace compliance.</p>
      </div>
    </div>
  );
}

function FacilityCard({ facility, index, onSelect }: { facility: StadiumFacility; index: number; onSelect: (name: string) => void }) {
  return (
    <button type="button" className="facilities-card" onClick={() => onSelect(facility.name)}>
      <span className="facilities-card-icon"><DfmIcon name={facility.icon as DfmIconName} size={24} /></span>
      <span className="facilities-card-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="facilities-card-category">{facility.category}</span>
      <b>{facility.name}</b>
      <small>{facility.purpose}</small>
      <span className="facilities-card-state">{facility.configuration}</span>
      <i>Open facility record ↗</i>
    </button>
  );
}
