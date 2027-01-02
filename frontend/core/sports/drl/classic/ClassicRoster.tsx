import { useMemo, useState } from "react";
import { createRosterSlots, DRL_POSITIONS, type RosterEntry } from "../roster/roster.types";
import { validateRosterDraft } from "../roster/roster.service";
import { getAssistantCoachAdvice } from "../roster/assistant-coach.service";
import PlayerPool from "../players/PlayerPool";
import type { DrlPlayer } from "../players/player-pool.types";

const EMPTY_CARD_PATH = "M 400.6 19 C 342 19 262 40 191 78 L 157 98 C 150 125 132 153 101 174 L 64 198 L 64 935 C 64 965 79 990 105 1004 C 178 1046 299 1081 432 1145 C 565 1081 686 1046 759 1004 C 785 990 800 965 800 935 L 800 198 L 763 174 C 732 153 714 125 707 98 L 673 78 C 602 40 522 19 463 19 Z";

type EmptySlotCardProps = {
  label: string;
  playerId: string;
  selected: boolean;
  onClick: () => void;
};

function EmptySlotCard({ label, playerId, selected, onClick }: EmptySlotCardProps) {
  return (
    <button
      type="button"
      className={`roster-slot-card${selected ? " roster-slot-card-active" : ""}${playerId ? " roster-slot-card-filled" : ""}`}
      aria-label={playerId ? `${label}: ${playerId}. Select to change active slot` : `Select empty ${label} position`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <svg className="roster-slot-card-shape" viewBox="0 0 864 1152" preserveAspectRatio="none" aria-hidden="true">
        <path d={EMPTY_CARD_PATH} />
      </svg>
      <span className="roster-slot-card-plus" aria-hidden="true">{playerId ? "✓" : "+"}</span>
      <span className="roster-slot-card-label">{label}</span>
      {playerId && <span className="roster-slot-card-player">{playerId}</span>}
    </button>
  );
}

export default function ClassicRoster() {
  const [entries, setEntries] = useState<RosterEntry[]>(() => createRosterSlots(true));
  const [activeSlotId, setActiveSlotId] = useState<string | null>("starter-HOK-1");
  const validation = useMemo(() => validateRosterDraft(entries, "classic"), [entries]);
  const coachAdvice = useMemo(() => getAssistantCoachAdvice(entries, "classic"), [entries]);

  function update(id: string, field: "playerId" | "position", value: string) {
    setEntries(current => current.map(entry => entry.id === id ? { ...entry, [field]: value } as RosterEntry : entry));
  }

  function assignPlayer(player: DrlPlayer) {
    setEntries(current => {
      if (current.some(entry => entry.playerId === player.id)) return current;
      const target = current.find(entry => entry.id === activeSlotId && !entry.playerId.trim())
        ?? current.find(entry => !entry.playerId.trim());
      if (!target) return current;
      setActiveSlotId(null);
      return current.map(entry => entry.id === target.id ? { ...entry, playerId: player.id } as RosterEntry : entry);
    });
  }

  function clearRoster() {
    setEntries(createRosterSlots(true));
    setActiveSlotId("starter-HOK-1");
  }

  const starters = entries.filter(entry => entry.slot === "STARTER");
  const interchange = entries.filter(entry => entry.slot === "INT");
  const emergencies = entries.filter(entry => entry.slot === "EMG");
  const starterRows = [
    { className: "roster-formation-row roster-row-hok", entries: starters.filter(entry => entry.position === "HOK") },
    { className: "roster-formation-row roster-row-mid", entries: starters.filter(entry => entry.position === "MID") },
    { className: "roster-formation-row roster-row-edg", entries: starters.filter(entry => entry.position === "EDG") },
    { className: "roster-formation-row roster-row-hlf", entries: starters.filter(entry => entry.position === "HLF") },
    { className: "roster-formation-row roster-row-ctr", entries: starters.filter(entry => entry.position === "CTR") },
    { className: "roster-formation-row roster-row-wfb", entries: starters.filter(entry => entry.position === "WFB") },
  ] as const;

  function renderSlot(entry: RosterEntry) {
    const label = entry.slot === "STARTER"
      ? entry.position
      : entry.slot === "INT"
        ? `INT${entry.id.split("-").at(-1)}`
        : `EMG${entry.id.split("-").at(-1)}`;
    return (
      <EmptySlotCard
        key={entry.id}
        label={label}
        playerId={entry.playerId}
        selected={activeSlotId === entry.id}
        onClick={() => setActiveSlotId(entry.id)}
      />
    );
  }

  return <section className="page-content roster-page">
    <div className="section-heading"><div><p className="eyebrow">DRL / CLASSIC CUP</p><h2>Classic roster selection</h2></div><span className="state-label">Local draft</span></div>
    <p className="intro-copy">Build the Classic 21-player roster. Select an empty card to choose the position you want to fill, then select an eligible player from the player pool.</p>
    <div className="roster-summary"><div><strong>{validation.playerCount}/21</strong><span>Players assigned</span></div><div><strong>13</strong><span>Starters</span></div><div><strong>4 + 4</strong><span>INT / EMG</span></div></div>

    <PlayerPool mode="classic" selectedIds={entries.map(entry => entry.playerId).filter(Boolean)} onSelect={assignPlayer} />

    <section className="roster-section roster-formation-section" aria-labelledby="classic-starting-side-title">
      <div className="roster-section-heading"><h3 id="classic-starting-side-title">Starting side</h3><span>13 positions</span></div>
      <div className="roster-formation" aria-label="Starting thirteen positional formation">
        {starterRows.map(row => (
          <div className={row.className} key={row.className}>
            {row.entries.map(renderSlot)}
          </div>
        ))}
      </div>
    </section>

    <section className="roster-section" aria-labelledby="classic-interchange-title">
      <div className="roster-section-heading"><h3 id="classic-interchange-title">Interchange</h3><span>4 slots</span></div>
      <div className="roster-bench-grid">{interchange.map(renderSlot)}</div>
    </section>

    <section className="roster-section" aria-labelledby="classic-emergencies-title">
      <div className="roster-section-heading"><h3 id="classic-emergencies-title">Emergencies</h3><span>4 slots</span></div>
      <div className="roster-bench-grid">{emergencies.map(renderSlot)}</div>
    </section>

    <p className="roster-slot-hint" role="status">{activeSlotId ? "Choose a player from the Player Pool to fill the highlighted slot." : "Select another empty card to choose your next roster position."}</p>
    <div className={validation.valid ? "roster-validation roster-valid" : "roster-validation"} role="status"><strong>{validation.valid ? "Draft composition complete" : "Roster needs attention"}</strong>{validation.errors.length ? <ul>{validation.errors.map(error => <li key={error}>{error}</li>)}</ul> : <p>All 21 slots are assigned and the starting position counts are satisfied.</p>}</div>
    <section className="assistant-coach-panel" aria-labelledby="classic-assistant-coach-title">
      <div className="assistant-coach-heading"><div><p className="eyebrow">ROSTER ADVISORY</p><h3 id="classic-assistant-coach-title">Assistant Coach</h3></div><span className="state-label">Classic / Current roster</span></div>
      <p className="assistant-coach-intro">Team optimisation advice based only on the players and positions entered in this Classic roster.</p>
      <ul className="assistant-coach-insights">{coachAdvice.map((item, index) => <li className={`assistant-coach-insight assistant-coach-${item.priority}`} key={index}><span aria-hidden="true">{item.priority === "action" ? "!" : item.priority === "review" ? "↗" : "i"}</span><p>{item.message}</p></li>)}</ul>
    </section>
    <div className="roster-actions"><button className="secondary-action" type="button" onClick={clearRoster}>Clear roster</button></div>
    <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Roster preview only</strong><p>Players are loaded from JARVIS through an authenticated server-side catalogue. Roster changes remain local and are not submitted or saved in this batch.</p></div></div>
  </section>;
}
