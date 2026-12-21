import { useMemo, useState } from "react";
import {
  canPerformRecruitmentAction, canUpgradeRecruitmentRole, createRecruitmentProspect,
  RECRUITMENT_ROLE_REQUIREMENTS, roleForRank, transitionRecruitmentProspect,
  upgradeRecruitmentRole, type DrlRecruitmentRole, type RecruitmentProspect,
} from "../../../../../backend/core/sports/drl/shared/recruitment/recruitment.engine";

const roleLabels: Record<DrlRecruitmentRole, string> = {
  SCOUT: "Recruitment Scout", MANAGER: "Recruitment Manager", OFFICER: "Recruitment Officer",
};

export default function RecruitmentCentre() {
  const [rank, setRank] = useState(1);
  const [role, setRole] = useState<DrlRecruitmentRole>("SCOUT");
  const [prospects, setProspects] = useState<RecruitmentProspect[]>([]);
  const [playerId, setPlayerId] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [mode, setMode] = useState<"CLASSIC" | "DRAFT">("CLASSIC");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("Recruitment starts with a Scout at Franchise Rank 1.");
  const roleState = useMemo(() => ({ franchiseRank: rank, role }), [rank, role]);
  const nextRole: DrlRecruitmentRole | null = role === "SCOUT" ? "MANAGER" : role === "MANAGER" ? "OFFICER" : null;

  function addProspect() {
    try {
      const prospect = createRecruitmentProspect({
        id: `local-${Date.now()}-${prospects.length}`, playerId, playerName, mode, notes, createdAt: new Date().toISOString(),
      });
      setProspects((current) => [prospect, ...current]);
      setPlayerId(""); setPlayerName(""); setNotes("");
      setMessage("Prospect added to the local DRL recruitment board.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Prospect could not be added."); }
  }
  function upgradeRole() {
    try {
      const upgraded = upgradeRecruitmentRole(roleState);
      setRole(upgraded.role);
      setMessage(`Role upgraded to ${roleLabels[upgraded.role]}.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Role upgrade could not be completed."); }
  }
  function advanceProspect(prospect: RecruitmentProspect, status: "SHORTLISTED" | "REFERRED" | "CLOSED") {
    try {
      const updated = transitionRecruitmentProspect(prospect, status, role);
      setProspects((current) => current.map((item) => item.id === prospect.id ? updated : item));
      setMessage(`Prospect status updated to ${status.toLowerCase()}.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Prospect could not be updated."); }
  }
  return (
    <section className="page-content recruitment-page">
      <div className="section-heading"><div><p className="eyebrow">DIGITAL RUGBY LEAGUE / SHARED OPERATIONS</p><h2>Recruitment Centre</h2></div><span className="state-label">DRL-wide</span></div>
      <p className="intro-copy">One recruitment department operates across DRL Classic and DRL Draft. Each prospect is tagged to its intended competition; recruitment does not execute or merge competition transactions.</p>
      <section className="recruitment-panel" aria-labelledby="recruitment-role-title">
        <div className="recruitment-panel-heading"><div><p className="eyebrow">STAFF PROGRESSION</p><h3 id="recruitment-role-title">{roleLabels[role]}</h3></div><span className="recruitment-rank">RANK {rank}</span></div>
        <div className="recruitment-rank-control"><label htmlFor="recruitment-rank">Preview franchise rank</label><select id="recruitment-rank" value={rank} onChange={(event) => {
          const nextRank = Number(event.target.value); setRank(nextRank);
          const eligibleRole = roleForRank(nextRank);
          if (eligibleRole) setMessage(`${roleLabels[eligibleRole]} progression eligibility is available at this rank.`);
        }}>{[1,2,3,4,5].map((value) => <option key={value} value={value}>Rank {value}</option>)}</select></div>
        <div className="recruitment-progression">
          {(["SCOUT","MANAGER","OFFICER"] as const).map((item) => <div className={role === item ? "recruitment-stage recruitment-stage-active" : "recruitment-stage"} key={item}>
            <span>RANK {RECRUITMENT_ROLE_REQUIREMENTS[item]}</span><strong>{roleLabels[item]}</strong><small>{role === item ? "Current appointment" : rank >= RECRUITMENT_ROLE_REQUIREMENTS[item] ? "Upgrade unlocked" : "Locked"}</small>
          </div>)}
        </div>
        {nextRole ? <button className="primary-action" type="button" disabled={!canUpgradeRecruitmentRole(roleState)} onClick={upgradeRole}>Upgrade to {roleLabels[nextRole]}</button> : <p className="recruitment-complete">Highest recruitment appointment reached.</p>}
      </section>
      <section className="recruitment-panel" aria-labelledby="recruitment-board-title">
        <div className="recruitment-panel-heading"><div><p className="eyebrow">PROSPECT MANAGEMENT</p><h3 id="recruitment-board-title">DRL Recruitment Board</h3></div><span className="state-label">{prospects.length} prospects</span></div>
        <div className="recruitment-form">
          <label>Player ID<input value={playerId} onChange={(event) => setPlayerId(event.target.value)} maxLength={80} placeholder="Canonical player ID" /></label>
          <label>Player name<input value={playerName} onChange={(event) => setPlayerName(event.target.value)} maxLength={120} placeholder="Player name" /></label>
          <label>Target competition<select value={mode} onChange={(event) => setMode(event.target.value as "CLASSIC" | "DRAFT")}><option value="CLASSIC">DRL Classic</option><option value="DRAFT">DRL Draft</option></select></label>
          <label>Recruitment notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} rows={3} placeholder="Record scouting observations." /></label>
          <button type="button" className="primary-action" onClick={addProspect} disabled={!canPerformRecruitmentAction(role, "IDENTIFY")}>Identify prospect</button>
        </div>
        <div className="recruitment-board">
          {prospects.length === 0 ? <p className="recruitment-empty">No prospects have been recorded in this local preview.</p> : prospects.map((prospect) => <article className="recruitment-prospect" key={prospect.id}>
            <div><span className="recruitment-mode">{prospect.mode === "CLASSIC" ? "DRL CLASSIC" : "DRL DRAFT"} · {prospect.status}</span><h4>{prospect.playerName}</h4><p>{prospect.playerId}</p>{prospect.notes ? <p>{prospect.notes}</p> : null}</div>
            <div className="recruitment-prospect-actions">
              {prospect.status === "IDENTIFIED" && (role === "MANAGER" || role === "OFFICER") ? <button type="button" onClick={() => advanceProspect(prospect, "SHORTLISTED")}>Shortlist</button> : null}
              {prospect.status === "SHORTLISTED" && role === "OFFICER" ? <button type="button" onClick={() => advanceProspect(prospect, "REFERRED")}>Refer to {prospect.mode}</button> : null}
              {prospect.status !== "CLOSED" ? <button type="button" onClick={() => advanceProspect(prospect, "CLOSED")}>Close</button> : null}
            </div>
          </article>)}
        </div>
      </section>
      <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Local implementation preview</strong><p>Rank selection, staff upgrades and prospect records are session-only. The Supabase migration provides a persistence foundation; connecting it requires an authoritative persisted franchise identity and rank source. Referrals do not add players to Classic rosters or Draft ownership.</p></div></div>
      <p className="recruitment-feedback" role="status">{message}</p>
    </section>
  );
}
