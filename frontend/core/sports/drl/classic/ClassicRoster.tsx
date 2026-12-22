import { useMemo, useState } from "react";
import { createRosterSlots, DRL_POSITIONS, type RosterEntry } from "../roster/roster.types";
import { validateRosterDraft } from "../roster/roster.service";
import { getAssistantCoachAdvice } from "../roster/assistant-coach.service";

export default function ClassicRoster() {
  const [entries, setEntries] = useState<RosterEntry[]>(() => createRosterSlots(true));
  const validation = useMemo(() => validateRosterDraft(entries, "classic"), [entries]);
  const coachAdvice = useMemo(() => getAssistantCoachAdvice(entries, "classic"), [entries]);
  function update(id: string, field: "playerId" | "position", value: string) {
    setEntries((current) => current.map((entry) => entry.id === id ? { ...entry, [field]: value } as RosterEntry : entry));
  }
  function clearRoster() { setEntries(createRosterSlots(true)); }
  const sections = [{ title: "Starting XIII", slot: "STARTER" }, { title: "Interchange", slot: "INT" }, { title: "Emergencies", slot: "EMG" }] as const;
  return <section className="page-content roster-page">
    <div className="section-heading"><div><p className="eyebrow">DRL / CLASSIC CUP</p><h2>Classic roster selection</h2></div><span className="state-label">Local draft</span></div>
    <p className="intro-copy">Build the Classic 21-player roster. Starting positions are fixed to the competition composition; interchange and emergency players remain separate roster slots.</p>
    <div className="roster-summary"><div><strong>{validation.playerCount}/21</strong><span>Players assigned</span></div><div><strong>13</strong><span>Starters</span></div><div><strong>4 + 4</strong><span>INT / EMG</span></div></div>
    {sections.map((section) => <section className="roster-section" key={section.slot}><div className="roster-section-heading"><h3>{section.title}</h3><span>{entries.filter((entry) => entry.slot === section.slot).length} slots</span></div>
      <div className="roster-table">{entries.filter((entry) => entry.slot === section.slot).map((entry) => <div className="roster-row" key={entry.id}><label htmlFor={`classic-${entry.id}`}>{entry.slot === "STARTER" ? entry.position : `${entry.slot} ${entry.id.split("-").at(-1)}`}</label><input id={`classic-${entry.id}`} value={entry.playerId} onChange={(event) => update(entry.id, "playerId", event.target.value)} placeholder="Player ID / name" autoComplete="off" /><select aria-label={`Position for ${entry.id}`} value={entry.position} onChange={(event) => update(entry.id, "position", event.target.value)}><option value="">Select position</option>{DRL_POSITIONS.map((position) => <option key={position} value={position}>{position}</option>)}</select></div>)}</div>
    </section>)}
    <div className={validation.valid ? "roster-validation roster-valid" : "roster-validation"} role="status"><strong>{validation.valid ? "Draft composition complete" : "Roster needs attention"}</strong>{validation.errors.length ? <ul>{validation.errors.map((error) => <li key={error}>{error}</li>)}</ul> : <p>All 21 slots are assigned and the starting position counts are satisfied.</p>}</div>
    <section className="assistant-coach-panel" aria-labelledby="classic-assistant-coach-title">
      <div className="assistant-coach-heading"><div><p className="eyebrow">ROSTER ADVISORY</p><h3 id="classic-assistant-coach-title">Assistant Coach</h3></div><span className="state-label">Classic / Current roster</span></div>
      <p className="assistant-coach-intro">Team optimisation advice based only on the players and positions entered in this Classic roster.</p>
      <ul className="assistant-coach-insights">{coachAdvice.map((item, index) => <li className={`assistant-coach-insight assistant-coach-${item.priority}`} key={index}><span aria-hidden="true">{item.priority === "action" ? "!" : item.priority === "review" ? "↗" : "i"}</span><p>{item.message}</p></li>)}</ul>
    </section>
    <div className="roster-actions"><button className="secondary-action" type="button" onClick={clearRoster}>Clear roster</button></div>
    <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Not submitted or saved</strong><p>This is a local roster draft. Player identity, current eligibility, salary-cap rules, account ownership and JARVIS persistence require a trusted server-side player pool and API integration. No data is sent or saved.</p></div></div>
  </section>;
}
