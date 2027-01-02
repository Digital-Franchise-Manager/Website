import { useMemo, useState } from "react";
import { createRosterSlots, DRL_POSITIONS, type DrlPosition, type RosterEntry } from "../roster/roster.types";
import { validateRosterDraft } from "../roster/roster.service";
import { getAssistantCoachAdvice } from "../roster/assistant-coach.service";
import PlayerPool from "../players/PlayerPool";
import type { DrlPlayer } from "../players/player-pool.types";

const EMPTY_CARD_PATH = "M 400.6 19 C 342 19 262 40 191 78 L 157 98 C 150 125 132 153 101 174 L 64 198 L 64 935 C 64 965 79 990 105 1004 C 178 1046 299 1081 432 1145 C 565 1081 686 1046 759 1004 C 785 990 800 965 800 935 L 800 198 L 763 174 C 732 153 714 125 707 98 L 673 78 C 602 40 522 19 463 19 Z";

type EmptySlotCardProps = {
  label: string;
  player?: DrlPlayer;
  selected: boolean;
  onClick: () => void;
};

function EmptySlotCard({ label, player, selected, onClick }: EmptySlotCardProps) {
  return (
    <button
      type="button"
      className={`roster-slot-card${selected ? " roster-slot-card-active" : ""}${player ? " roster-slot-card-filled" : ""}`}
      aria-label={player ? `${label}: ${player.name}. Select to change player` : `Select empty ${label} position`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <svg className="roster-slot-card-shape" viewBox="0 0 864 1152" preserveAspectRatio="none" aria-hidden="true">
        <path d={EMPTY_CARD_PATH} />
      </svg>
      <span className="roster-slot-card-label">{label}</span>
      {player?.photoUrl ? <img className="roster-slot-card-photo" src={player.photoUrl} alt="" loading="lazy" /> : null}
      {player ? (
        <span className="roster-slot-card-player">{player.name}</span>
      ) : (
        <span className="roster-slot-card-plus" aria-hidden="true">+</span>
      )}
    </button>
  );
}

const STARTER_ROWS: readonly { id: string; positions: readonly DrlPosition[] }[] = [
  { id: "back-three", positions: ["WFB", "WFB", "WFB"] as unknown as readonly DrlPosition[] },
  { id: "centres", positions: ["CTR", "CTR"] },
  { id: "halves", positions: ["HLF", "HLF"] },
  { id: "edges", positions: ["EDG", "EDG"] },
  { id: "middles", positions: ["MID", "MID", "MID"] },
  { id: "hooker", positions: ["HOK"] },
];

export default function ClassicRoster() {
  const [entries, setEntries] = useState<RosterEntry[]>(() => createRosterSlots(true));
  const [activeSlotId, setActiveSlotId] = useState<string | null>("starter-HOK-1");
  const [playersById, setPlayersById] = useState<Record<string, DrlPlayer>>({});
  const validation = useMemo(() => validateRosterDraft(entries, "classic"), [entries]);
  const coachAdvice = useMemo(() => getAssistantCoachAdvice(entries, "classic"), [entries]);

  const selectedIds = useMemo(
    () => entries.map(entry => entry.playerId).filter(Boolean),
    [entries],
  );

  function selectSlot(id: string) {
    setActiveSlotId(id);
  }

  function assignPlayer(player: DrlPlayer) {
    if (entries.some(entry => entry.playerId === player.id)) return;
    const target = entries.find(entry => entry.id === activeSlotId)
      ?? entries.find(entry => !entry.playerId.trim());
    if (!target) return;
    setEntries(current => current.map(entry =>
      entry.id === target.id ? { ...entry, playerId: player.id } as RosterEntry : entry
    ));
    setPlayersById(current => ({ ...current, [player.id]: player }));
    setActiveSlotId(null);
  }

  function clearSlot(id: string) {
    const entry = entries.find(item => item.id === id);
    if (!entry?.playerId) return;
    setEntries(current => current.map(item =>
      item.id === id ? { ...item, playerId: "" } as RosterEntry : item
    ));
    setPlayersById(current => {
      const next = { ...current };
      delete next[entry.playerId];
      return next;
    });
    setActiveSlotId(id);
  }

  function clearRoster() {
    setEntries(createRosterSlots(true));
    setPlayersById({});
    setActiveSlotId("starter-HOK-1");
  }

  function slotPlayer(entry: RosterEntry) {
    return entry.playerId ? playersById[entry.playerId] : undefined;
  }

  function renderSlot(entry: RosterEntry, label: string) {
    const player = slotPlayer(entry);
    return (
      <div className="roster-slot-wrap" key={entry.id}>
        <EmptySlotCard
          label={label}
          player={player}
          selected={activeSlotId === entry.id}
          onClick={() => selectSlot(entry.id)}
        />
        {player ? (
          <button className="roster-slot-remove" type="button" onClick={() => clearSlot(entry.id)} aria-label={`Remove ${player.name} from ${label}`}>×</button>
        ) : null}
      </div>
    );
  }

  const starters = entries.filter(entry => entry.slot === "STARTER");
  const interchange = entries.filter(entry => entry.slot === "INT");
  const emergencies = entries.filter(entry => entry.slot === "EMG");
  const starterRows = STARTER_ROWS.map(row => ({
    ...row,
    entries: row.positions.map(position => starters.find(entry => entry.position === position && (
      row.positions.filter(value => value === position).length === 1 ||
      entry.id === `starter-${position}-${starters.filter(candidate => candidate.position === position).indexOf(entry) + 1}`
    ))).filter((entry): entry is RosterEntry => Boolean(entry)),
  }));

  return (
    <main className="classic-roster-page">
      <section className="classic-roster-intro">
        <div>
          <p className="eyebrow">CLASSIC CUP</p>
          <h2>Classic roster selection</h2>
          <p>Build the Classic 21-player roster. Select a shield card, then choose a player from the verified catalogue.</p>
        </div>
        <button type="button" className="secondary-action" onClick={clearRoster}>Clear roster</button>
      </section>

      <section className="roster-formation-section" aria-label="Classic starting thirteen formation">
        <header className="roster-section-heading">
          <h3>Starting XIII</h3>
          <span>{starters.filter(entry => entry.playerId).length} / 13</span>
        </header>
        <div className="roster-formation">
          {starterRows.map(row => (
            <div className={`roster-formation-row roster-row-${row.id}`} key={row.id}>
              {row.entries.map(entry => renderSlot(entry, entry.position || "STARTER"))}
            </div>
          ))}
        </div>
      </section>

      <section className="roster-formation-section roster-bench-section" aria-label="Interchange players">
        <header className="roster-section-heading">
          <h3>Interchange</h3>
          <span>{interchange.filter(entry => entry.playerId).length} / 4</span>
        </header>
        <div className="roster-bench-grid">
          {interchange.map((entry, index) => renderSlot(entry, `INT ${index + 1}`))}
        </div>
      </section>

      <section className="roster-formation-section roster-bench-section" aria-label="Emergency players">
        <header className="roster-section-heading">
          <h3>Emergencies</h3>
          <span>{emergencies.filter(entry => entry.playerId).length} / 4</span>
        </header>
        <div className="roster-bench-grid">
          {emergencies.map((entry, index) => renderSlot(entry, `EMG ${index + 1}`))}
        </div>
      </section>

      <PlayerPool mode="classic" onSelect={assignPlayer} selectedIds={selectedIds} />

      <section className="assistant-coach-panel" aria-labelledby="classic-assistant-coach">
        <div className="assistant-coach-heading">
          <div><p className="eyebrow">ROSTER ADVISORY</p><h3 id="classic-assistant-coach">Assistant Coach</h3></div>
          <span className="state-label">STRUCTURE REVIEW</span>
        </div>
        <p className="assistant-coach-intro">Structural feedback based on your selected players and roster positions.</p>
        <ul className="assistant-coach-insights">
          {coachAdvice.map((insight, index) => (
            <li className={`assistant-coach-insight assistant-coach-${insight.priority}`} key={`${insight.priority}-${index}`}>
              <span aria-hidden="true">{insight.priority === "action" ? "!" : insight.priority === "review" ? "↻" : "✓"}</span>
              <p>{insight.message}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`roster-validation-panel${validation.valid ? " is-valid" : ""}`} aria-live="polite">
        <strong>{validation.valid ? "Roster structure complete" : "Roster needs attention"}</strong>
        <span>{validation.playerCount} / 21 players assigned</span>
        {!validation.valid ? <ul>{validation.errors.slice(0, 5).map(error => <li key={error}>{error}</li>)}</ul> : null}
      </section>
    </main>
  );
}
