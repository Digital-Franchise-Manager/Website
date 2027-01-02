import { useMemo, useState } from "react";
import { createRosterSlots, type DrlPosition, type RosterEntry } from "../roster/roster.types";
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

const STARTER_ROWS: readonly { id: string; slotIds: readonly string[] }[] = [
  { id: "back-three", slotIds: ["starter-WFB-1", "starter-WFB-2", "starter-WFB-3"] },
  { id: "centres", slotIds: ["starter-CTR-1", "starter-CTR-2"] },
  { id: "halves", slotIds: ["starter-HLF-1", "starter-HLF-2"] },
  { id: "edges", slotIds: ["starter-EDG-1", "starter-EDG-2"] },
  { id: "middles", slotIds: ["starter-MID-1", "starter-MID-2", "starter-MID-3"] },
  { id: "hooker", slotIds: ["starter-HOK-1"] },
];  const starterRows = STARTER_ROWS.map(row => ({
    ...row,
    entries: row.slotIds.map(id => starters.find(entry => entry.id === id)).filter((entry): entry is RosterEntry => Boolean(entry)),
  }));
