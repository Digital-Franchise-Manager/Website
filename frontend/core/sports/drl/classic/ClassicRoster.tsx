import { useMemo, useState } from "react";
import { createRosterSlots, type RosterEntry } from "../roster/roster.types";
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
    if (entries.some(entry => entry.playerId === player.id)) return;
    const target = entries.find(entry => entry.id === activeSlotId && !entry.playerId.trim())
      ?? entries.find(entry => !entry.playerId.trim());
    if (!target) return;
    setEntries(current => current.map(entry => entry.id === target.id ? { ...entry, playerId: player.id } as RosterEntry : entry));
    setActiveSlotId(null);
  }
