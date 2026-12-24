import { stadiumStaffRoles, type StadiumStaffRole } from './staffModel';
import DfmIcon, { type DfmIconName } from '../../../components/ui/DfmIcon';

type StaffConfigurationProps = {
  onSelect: (name: string) => void;
};

export default function StaffConfiguration({ onSelect }: StaffConfigurationProps) {
  const departments = [...new Set(stadiumStaffRoles.map(role => role.department))];

  return (
    <div className="staff-configuration">
      <section className="staff-readiness">
        <div>
          <span className="eyebrow">WORKFORCE READINESS</span>
          <b>Staffing not yet configured</b>
          <small>All role definitions are unassigned placeholders. No personnel, qualifications, licences, shifts or availability have been verified.</small>
        </div>
        <span className="staff-readiness-icon"><DfmIcon name="manager" size={26} /></span>
      </section>

      <section className="staff-summary-panel">
        <div className="staff-section-heading">
          <div><span className="eyebrow">ROLE CATALOGUE</span><h4>Stadium operating roles</h4></div>
          <span>{stadiumStaffRoles.length} ROLE GROUPS</span>
        </div>
        <div className="staff-department-strip">
          {departments.map(department => <span key={department}>{department}</span>)}
        </div>
        <p className="staff-note">Role groups describe operational responsibilities only. A role does not establish a legal appointment, required qualification or authority to perform regulated work.</p>
        <div className="staff-role-grid">
          {stadiumStaffRoles.map((role, index) => (
            <button type="button" className="staff-role-card" key={role.id} onClick={() => onSelect(role.title)}>
              <span className="staff-role-icon"><DfmIcon name={role.icon as DfmIconName} size={24} /></span>
              <span className="staff-role-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="staff-role-department">{role.department}</span>
              <b>{role.title}</b>
              <small>{role.purpose}</small>
              <span className="staff-role-state">{role.assignmentStatus} · {role.inductionStatus}</span>
              <i>Open role record ↗</i>
            </button>
          ))}
        </div>
      </section>

      <section className="staff-register-panel">
        <div className="staff-section-heading">
          <div><span className="eyebrow">OPERATIONS CONTROL</span><h4>Assignment and readiness register</h4></div>
          <span>NO LIVE ROSTER</span>
        </div>
        <div className="staff-register-list">
          {stadiumStaffRoles.map(role => (
            <button type="button" className="staff-register-row" key={role.id} onClick={() => onSelect(role.title)}>
              <span className="staff-register-icon"><DfmIcon name={role.icon as DfmIconName} size={24} /></span>
              <span className="staff-register-copy"><b>{role.title}</b><small>{role.assignedPerson} · {role.rosterStatus}</small></span>
              <span className="staff-register-status">{role.qualificationEvidence === 'No qualification or experience evidence supplied.' ? 'Evidence not supplied' : 'Evidence not verified'}</span>
              <i>›</i>
            </button>
          ))}
        </div>
      </section>

      <section className="staff-controls-panel">
        <div className="staff-section-heading">
          <div><span className="eyebrow">RECORD GOVERNANCE</span><h4>Required workforce records</h4></div>
          <span>UNCONFIGURED</span>
        </div>
        <div className="staff-control-grid">
          <Control title="Personnel assignment" detail="Person identity, employer, role owner, appointment and assignment history." />
          <Control title="Qualifications and licences" detail="Applicable requirements, issuing authority, evidence, expiry and verification." />
          <Control title="Availability and rosters" detail="Availability windows, approved shifts, attendance and replacement coverage." />
          <Control title="Training and induction" detail="Venue induction, role training, refresher schedule and completion evidence." />
          <Control title="Shift handover" detail="Outgoing and incoming lead, open issues, hazards, actions and acknowledgement." />
          <Control title="Incident escalation" detail="Incident reference, responsible lead, escalation path and close-out record." />
        </div>
      </section>

      <div className="stadium-compliance-note">
        <span>i</span>
        <p><b>Qualification and safety gate:</b> required licences, registrations, training, staffing ratios and statutory duties must be determined against the actual venue, event and current applicable requirements. This prototype makes no legal-compliance or competency determination. Sensitive personnel and credential records must be access-controlled when backend integration is designed.</p>
      </div>
    </div>
  );
}

function Control({ title, detail }: { title: string; detail: string }) {
  return <div className="staff-control-item"><span>○</span><div><b>{title}</b><small>{detail}</small></div><em>Not configured</em></div>;
}

export function getStaffRole(name: string): StadiumStaffRole | undefined {
  return stadiumStaffRoles.find(role => role.title === name);
}
