import { useMemo, useState } from "react";
import { createRosterSlots, DRL_POSITIONS, type RosterEntry } from "../roster/roster.types";
import { validateRosterDraft } from "../roster/roster.service";
import { getAssistantCoachAdvice } from "../roster/assistant-coach.service";
import PlayerPool from "../players/PlayerPool";
import type { DrlPlayer } from "../players/player-pool.types";

export default function DraftRoster() {
  const [entries, setEntries] = useState<RosterEntry[]>(() => createRosterSlots(false));
  const validation = useMemo(() => validateRosterDraft(entries, "draft"), [entries]);
  const coachAdvice = useMemo(() => getAssistantCoachAdvice(entries, "draft"), [entries]);
  function update(id: string, field: "playerId" | "position", value: string) {
    setEntries(current => current.map(entry => entry.id === id ? { ...entry, [field]: value } as RosterEntry : entry));
  }
  function assignPlayer(player: DrlPlayer) {
    setEntries(current => {
      if (current.some(entry => entry.playerId === player.id)) return current;
      const slot = current.find(entry => !entry.playerId.trim());
      return slot ? current.map(entry => entry.id === slot.id ? { ...entry, playerId: player.id } as RosterEntry : entry) : current;
    });
  }
  function toggleEmergency(id: string, checked: boolean) {
    setEntries(current => current.map(entry => entry.id === id && entry.slot === "INT" ? { ...entry, emergencySelected: checked } : entry));
  }
  function clearRoster() { setEntries(createRosterSlots(false)); }
  const sections = [{ title: "Starting XIII", slot: "STARTER" }, { title: "Interchange & optional emergencies", slot: "INT" }] as const;
  return <section className="page-content roster-page">
    <div className="section-heading"><div><p className="eyebrow">DRL / DRAFT PREMIERSHIP</p><h2>Draft roster selection</h2></div><span className="state-label">Local draft</span></div>
    <p className="intro-copy">Build the independent 17-player Draft roster. The four interchange players can optionally be marked as emergencies; Draft has no separate EMG slots.</p>
    <div className="roster-summary"><div><strong>{validation.playerCount}/17</strong><span>Players assigned</span></div><div><strong>13</strong><span>Starters</span></div><div><strong>{entries.filter(entry => entry.slot === "INT" && entry.emergencySelected).length}/4</strong><span>INT emergencies</span></div></div>
    <PlayerPool mode="draft" selectedIds={entries.map(entry => entry.playerId).filter(Boolean)} onSelect={assignPlayer} />
    {sections.map(section => <section className="roster-section" key={section.slot}><div className="roster-section-heading"><h3>{section.title}</h3><span>{entries.filter(entry => entry.slot === section.slot).length} slots</span></div>
      <div className="roster-table">{entries.filter(entry => entry.slot === section.slot).map(entry => <div className="roster-row" key={entry.id}><label htmlFor={`draft-${entry.id}`}>{entry.slot === "STARTER" ? entry.position : `INT ${entry.id.split("-").at(-1)}`}</label><input id={`draft-${entry.id}`} value={entry.playerId} onChange={event => update(entry.id, "playerId", event.target.value)} placeholder="Player ID / name" autoComplete="off" /><select aria-label={`Position for ${entry.id}`} value={entry.position} onChange={event => update(entry.id, "position", event.target.value)}><option value="">Select position</option>{DRL_POSITIONS.map(position => <option key={position} value={position}>{position}</option>)}</select>{entry.slot === "INT" ? <label className="emergency-toggle"><input type="checkbox" checked={Boolean(entry.emergencySelected)} onChange={event => toggleEmergency(entry.id, event.target.checked)} /> Emergency</label> : null}</div>)}</div>
    </section>)}
    <div className={validation.valid ? "roster-validation roster-valid" : "roster-validation"} role="status"><strong>{validation.valid ? "Draft composition complete" : "Roster needs attention"}</strong>{validation.errors.length ? <ul>{validation.errors.map(error => <li key={error}>{error}</li>)}</ul> : <p>All 17 slots are assigned and the starting position counts are satisfied.</p>}</div>
    <section className="assistant-coach-panel" aria-labelledby="draft-assistant-coach-title">
      <div className="assistant-coach-heading"><div><p className="eyebrow">ROSTER ADVISORY</p><h3 id="draft-assistant-coach-title">Assistant Coach</h3></div><span className="state-label">Draft / Current roster</span></div>
      <p className="assistant-coach-intro">Team optimisation advice based only on the players and positions entered in this Draft roster.</p>
      <ul className="assistant-coach-insights">{coachAdvice.map((item, index) => <li className={`assistant-coach-insight assistant-coach-${item.priority}`} key={index}><span aria-hidden="true">{item.priority === "action" ? "!" : item.priority === "review" ? "↗" : "i"}</span><p>{item.message}</p></li>)}</ul>
    </section>
    <div className="roster-actions"><button className="secondary-action" type="button" onClick={clearRoster}>Clear roster</button></div>
    <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Roster preview only</strong><p>Players are loaded from JARVIS through an authenticated server-side catalogue. Draft roster changes remain local and are not submitted or saved in this batch.</p></div></div>
  </section>;
}
