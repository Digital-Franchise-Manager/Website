import { amenityServices, type AmenityService } from './amenitiesModel';

type Props = {
  onSelect: (name: string) => void;
};

export default function AmenitiesConfiguration({ onSelect }: Props) {
  const categories = [...new Set(amenityServices.map(item => item.category))];

  return (
    <div className="amenities-configuration">
      <div className="amenities-readiness">
        <div>
          <span className="eyebrow">AMENITY READINESS</span>
          <b>Not assessed</b>
          <small>Service availability, condition and maintenance cannot be confirmed until venue records and inspection evidence are supplied.</small>
        </div>
        <span className="amenities-readiness-icon" aria-hidden="true">◈</span>
      </div>

      <section className="amenities-summary-panel">
        <div className="amenities-section-heading">
          <div><span className="eyebrow">SERVICE REGISTER</span><h4>Spectator amenities</h4></div>
          <span>{amenityServices.length} RECORDS</span>
        </div>
        <p className="amenities-note">Each service remains unconfigured until its location, operating arrangement and supporting evidence are verified.</p>
        <div className="amenities-service-grid">
          {amenityServices.map((service, index) => (
            <AmenityCard key={service.id} service={service} index={index} onSelect={onSelect} />
          ))}
        </div>
      </section>

      <section className="amenities-register-panel">
        <div className="amenities-section-heading">
          <div><span className="eyebrow">OPERATIONS & MAINTENANCE</span><h4>Inspection register</h4></div>
          <span>{categories.length} CATEGORIES</span>
        </div>
        <div className="amenities-register-list">
          {amenityServices.map(service => (
            <button type="button" className="amenities-register-row" key={service.id} onClick={() => onSelect(service.name)}>
              <span className="amenities-register-icon">{service.icon}</span>
              <span className="amenities-register-copy"><b>{service.name}</b><small>{service.category} · {service.location}</small></span>
              <span className="amenities-register-status">{service.maintenanceStatus}</span>
              <i>›</i>
            </button>
          ))}
        </div>
      </section>

      <div className="stadium-compliance-note">
        <span>i</span>
        <p><b>Record boundaries:</b> this module records spectator services and maintenance evidence only. Grandstand structure, seating capacity, wheelchair viewing inventory and step-free routes remain in the Grandstand Engineering register. No food-safety, medical, accessibility or building compliance status is inferred.</p>
      </div>
    </div>
  );
}

function AmenityCard({ service, index, onSelect }: { service: AmenityService; index: number; onSelect: (name: string) => void }) {
  return (
    <button type="button" className="amenities-service-card" onClick={() => onSelect(service.name)}>
      <span className="amenities-service-icon">{service.icon}</span>
      <span className="amenities-service-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="amenities-service-category">{service.category}</span>
      <b>{service.name}</b>
      <small>{service.purpose}</small>
      <span className="amenities-service-state">{service.serviceStatus}</span>
      <i>Open service record ↗</i>
    </button>
  );
}
