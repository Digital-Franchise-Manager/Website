import type { DrlPlayer } from "./player-pool.types";

type Props = {
  player: DrlPlayer;
  selected: boolean;
  onSelect: (player: DrlPlayer) => void;
};

const MASTER_CARD_PATH = "M 400.6 19 C 342 19 262 40 191 78 L 157 98 C 150 125 132 153 101 174 L 64 198 L 64 935 C 64 965 79 990 105 1004 C 178 1046 299 1081 432 1145 C 565 1081 686 1046 759 1004 C 785 990 800 965 800 935 L 800 198 L 763 174 C 732 153 714 125 707 98 L 673 78 C 602 40 522 19 463 19 Z";
const STAT_LABELS = ["AUD", "TPM", "EPC", "BE", "AVG", "MIN", "PTS", "GP", "POD", "TTI", "TTO", "PR"];

export default function DrlPlayerCard({ player, selected, onSelect }: Props) {
  return (
    <article className="drl-player-card" aria-label={`${player.name} player card`}>
      <svg className="drl-player-card-shape" viewBox="0 0 864 1152" preserveAspectRatio="none" aria-hidden="true">
        <path className="drl-player-card-outline" d={MASTER_CARD_PATH} />
      </svg>
      <div className="drl-player-card-content">
        <div className="drl-player-card-upper">
          <div className="drl-player-card-crest" aria-label="DRL logo">DRL</div>
          <div className="drl-player-card-photo">
            {player.photoUrl
              ? <img src={player.photoUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
              : <span>{player.name.split(/\\s+/).map(part => part[0]).slice(0, 2).join("")}</span>}
          </div>
          <div className="drl-player-card-identity">
            <strong>{player.name}</strong>
            <span>{player.squadShortName ?? player.squadName ?? "Club unavailable"}</span>
            <small>{player.positions.join(" / ") || "Position unconfirmed"}</small>
          </div>
        </div>
        <div className="drl-player-card-lower">
          <div className="drl-player-card-meta">
            <span>{player.status}{player.isBye ? " · Bye" : ""}{player.isLocked ? " · Locked" : ""}</span>
            <strong>{player.price == null ? "Value unavailable" : `$${player.price.toLocaleString("en-AU")}`}</strong>
          </div>
          <div className="drl-player-card-stats" aria-label="Player statistics">
            {STAT_LABELS.map(label => <div className="drl-player-card-stat" key={label}><span>{label}</span><strong>—</strong></div>)}
          </div>
          <button type="button" className={selected ? "drl-player-card-action selected" : "drl-player-card-action"} disabled={selected || player.isLocked} onClick={() => onSelect(player)}>
            {selected ? "Selected" : player.isLocked ? "Locked" : "Select player"}
          </button>
        </div>
      </div>
    </article>
  );
}
