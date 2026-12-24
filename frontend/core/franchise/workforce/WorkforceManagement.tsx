import { useMemo, useState } from "react";
import BuildingPlanner from "./BuildingPlanner";
import {
  WORKFORCE_ROLES,
  SECURITY_CAPABILITIES,
  calculateWeeklyPayroll,
  getCareerTitle,
  type CareerRank,
  type FacilityId,
  type StaffMember,
  type WorkforceRoleId,
} from "../../../../backend/core/franchise/workforce/franchise-workforce.engine";

type StaffRecord = StaffMember & { name: string };
const facilities: { id: FacilityId; label: string }[] = [
  { id: "franchise-hq", label: "Franchise HQ" },
  { id: "stadium", label: "Stadium" },
  { id: "leagues-club", label: "Leagues Club" },
  { id: "hotel", label: "Hotel" },
  { id: "merchandise-store", label: "Merchandise Store" },
];
const salaryByRole: Record<WorkforceRoleId, number> = {
  "club-executive": 950, "recruitment-professional": 620, bartender: 460,
  security: 520, "hospitality-staff": 430, receptionist: 440,
  "event-manager": 680, cleaners: 390, "retail-worker": 420, "building-planner": 720,
};
const initialStaff: StaffRecord[] = [
  { id: "preview-001", name: "Sample Club Executive", roleId: "club-executive", facilityId: "franchise-hq", careerRank: 1, baseWeeklySalary: salaryByRole["club-executive"], active: true },
  { id: "preview-002", name: "Sample Security Officer", roleId: "security", facilityId: "stadium", careerRank: 2, baseWeeklySalary: salaryByRole.security, active: true },
  { id: "preview-003", name: "Sample Building Planner", roleId: "building-planner", facilityId: "franchise-hq", careerRank: 1, baseWeeklySalary: salaryByRole["building-planner"], active: true },
];

type Tab = "directory" | "recruitment" | "payroll" | "security" | "building-planner";
export default function WorkforceManagement() {
  const [tab, setTab] = useState<Tab>("directory");
  const [staff, setStaff] = useState<StaffRecord[]>(initialStaff);
  const [name, setName] = useState("");
  const [roleId, setRoleId] = useState<WorkforceRoleId>("hospitality-staff");
  const [facilityId, setFacilityId] = useState<FacilityId>("stadium");
  const [notice, setNotice] = useState("Preview records only. Changes are held in this browser session and are not saved to an account.");
  const role = WORKFORCE_ROLES.find(item => item.id === roleId)!;
  const payroll = useMemo(() => calculateWeeklyPayroll(staff), [staff]);
  const activeCount = staff.filter(person => person.active).length;
  function hire() {
    if (!name.trim()) { setNotice("Enter a staff member name before adding the preview record."); return; }
    if (!role.facilities.includes(facilityId)) { setNotice(`${role.title} cannot be assigned to ${facilities.find(item => item.id === facilityId)?.label}.`); return; }
    setStaff(current => [...current, { id: `preview-${current.length + 1}`, name: name.trim(), roleId, facilityId, careerRank: 1, baseWeeklySalary: salaryByRole[roleId], active: true }]);
    setName("");
    setNotice("Preview staff record added. It has not been persisted.");
    setTab("directory");
  }
  function promote(id: string) {
    setStaff(current => current.map(person => person.id === id && person.careerRank < 5 ? { ...person, careerRank: (person.careerRank + 1) as CareerRank } : person));
    setNotice("Preview career rank updated. Payroll recalculated; no live payroll entry was created.");
  }
  return <section className="page-content workforce-page">
    <div className="workforce-hero"><div><p className="eyebrow">FRANCHISE OPERATIONS / PEOPLE</p><h2>Workforce management.</h2><p>Recruit, assign and develop the people who operate your franchise. Staff progression changes operating efficiency and costs only — never player, team or fantasy performance.</p></div><span className="workforce-hero-mark">HQ / 04</span></div>
    <div className="workforce-metrics">
      <Metric label="Active staff" value={String(activeCount)} note="Preview records" />
      <Metric label="Weekly payroll" value={money(payroll)} note="Rank-adjusted estimate" />
      <Metric label="Career structure" value="5 ranks" note="Role-specific titles" />
      <Metric label="Live records" value="0" note="Persistence not connected" />
    </div>
    <div className="workforce-tabs" role="tablist" aria-label="Workforce management">
      {(["directory","recruitment","payroll","security","building-planner"] as const).map(item => <button key={item} type="button" role="tab" aria-selected={tab===item} className={tab===item?"active":""} onClick={()=>setTab(item)}>{({directory:"Staff directory",recruitment:"Recruitment",payroll:"Payroll",security:"Security", "building-planner":"Building Planner"} as const)[item]}</button>)}
    </div>
    {tab==="directory" && <section className="workforce-panel"><PanelHeading eyebrow="PERSONNEL REGISTER" title="Staff directory" meta={`${staff.length} preview records`} />
      <div className="workforce-table-wrap"><table className="workforce-table"><thead><tr><th>Staff member</th><th>Role</th><th>Facility</th><th>Career rank</th><th>Weekly cost</th><th>Progression</th></tr></thead><tbody>{staff.map(person=><tr key={person.id}><td><b>{person.name}</b><small>Preview personnel record</small></td><td>{WORKFORCE_ROLES.find(item=>item.id===person.roleId)?.title}</td><td>{facilities.find(item=>item.id===person.facilityId)?.label}</td><td><b>Rank {person.careerRank}</b><small>{getCareerTitle(person.roleId,person.careerRank)}</small></td><td>{money(person.baseWeeklySalary*person.careerRank)}</td><td><button type="button" className="workforce-small-action" disabled={person.careerRank===5} onClick={()=>promote(person.id)}>{person.careerRank===5?"Maximum rank":"Promote rank"} </button></td></tr>)}</tbody></table></div>
      <p className="workforce-footnote">Illustrative sample staff only. Promotion is a local preview action and is not a real employment decision.</p>
    </section>}
    {tab==="recruitment" && <section className="workforce-panel"><PanelHeading eyebrow="RECRUITMENT DESK" title="Add a staff preview record" meta="Role and facility validation enabled" />
      <div className="workforce-form"><label>Staff member name<input value={name} onChange={event=>setName(event.target.value)} placeholder="Enter a name" /></label><label>Role<select value={roleId} onChange={event=>setRoleId(event.target.value as WorkforceRoleId)}>{WORKFORCE_ROLES.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>Facility assignment<select value={facilityId} onChange={event=>setFacilityId(event.target.value as FacilityId)}>{facilities.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label><div className="workforce-role-info"><b>Career ladder</b><p>{role.rankTitles.join(" → ")}</p><small>Indicative base weekly salary: {money(salaryByRole[roleId])}. Rank multipliers apply through the workforce engine.</small></div><button className="primary-action" type="button" onClick={hire}>Add preview staff record</button></div>
    </section>}
    {tab==="payroll" && <section className="workforce-panel"><PanelHeading eyebrow="WEEKLY OPERATING COSTS" title="Payroll overview" meta="Calculated from active preview records" /><div className="workforce-payroll-total"><span>Estimated weekly staff payroll</span><b>{money(payroll)}</b><small>Base salary × career rank. This is not a posted financial ledger entry.</small></div><div className="workforce-payroll-list">{staff.filter(person=>person.active).map(person=><div key={person.id}><span><b>{person.name}</b><small>{getCareerTitle(person.roleId,person.careerRank)}</small></span><strong>{money(person.baseWeeklySalary*person.careerRank)}</strong></div>)}</div><p className="workforce-footnote">No wages are paid, invoiced or recorded. Actual pay bands, employment rules, approvals and ledger integration remain to be designed.</p></section>}
    {tab==="building-planner" && <BuildingPlanner />}\n    {tab==="security" && <section className="workforce-panel"><PanelHeading eyebrow="VENUE PROTECTION" title="Security progression" meta="Five operational capability ranks" /><div className="workforce-security-grid">{SECURITY_CAPABILITIES.map(item=><article key={item.rank} className="workforce-security-card"><span>RANK 0{item.rank}</span><h3>{item.rank===1?"Entry security":item.rank===2?"Expanded coverage":item.rank===3?"Dedicated monitoring":item.rank===4?"Advanced operations":"Integrated security"}</h3><dl><div><dt>CCTV</dt><dd>{item.cctvProfile.replaceAll("-"," ")}</dd></div><div><dt>Guard capacity</dt><dd>{item.guardProfile.replaceAll("-"," ")}</dd></div><div><dt>Access control</dt><dd>{item.accessControl.replaceAll("-"," ")}</dd></div><div><dt>Incident management</dt><dd>{item.incidentManagement.replaceAll("-"," ")}</dd></div></dl></article>)}</div><p className="workforce-footnote">Capability descriptions are game-system progression, not a real-world security specification or staffing recommendation.</p></section>}
    <p className="workforce-notice" role="status">{notice}</p>
    <p className="workforce-boundary">LOCAL PREVIEW · NO LIVE PERSONNEL, PAYROLL OR DATABASE OPERATIONS</p>
  </section>;
}
function money(value:number){return new Intl.NumberFormat("en-AU",{style:"currency",currency:"AUD",maximumFractionDigits:0}).format(value);}
function Metric({label,value,note}:{label:string;value:string;note:string}){return <div className="workforce-metric"><span>{label}</span><b>{value}</b><small>{note}</small></div>;}
function PanelHeading({eyebrow,title,meta}:{eyebrow:string;title:string;meta:string}){return <div className="workforce-panel-heading"><div><span className="eyebrow">{eyebrow}</span><h3>{title}</h3></div><span>{meta}</span></div>;}
