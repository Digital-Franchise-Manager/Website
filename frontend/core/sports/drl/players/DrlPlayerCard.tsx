import type { DrlPlayer } from "./player-pool.types";

type Props = {
  player: DrlPlayer;
  selected: boolean;
  onSelect: (player: DrlPlayer) => void;
};

const MASTER_CARD_PATH = "M 400.6 19 C 342 19 262 40 191 78 L 157 98 C 150 125 132 153 101 174 L 64 198 L 64 935 C 64 965 79 990 105 1004 C 178 1046 299 1081 432 1145 C 565 1081 686 1046 759 1004 C 785 990 800 965 800 935 L 800 198 L 763 174 C 732 153 714 125 707 98 L 673 78 C 602 40 522 19 463 19 Z";
const DFM_CARD_STATS = ["AUD", "TPM", "EPC", "BE", "AVG", "MIN", "PTS", "GP", "POD", "TTI", "TTO", "PR"] as const;

function initials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase() ?? "").join("");
}

export default function DrlPlayerCard({ player, selected, onSelect }: Props) {
  const clubLogo = player.clubLogoUrl;
  const originLogo = player.stateOfOriginLogoUrl;
  const rlwcLogo = player.rlwcSideLogoUrl;
  const rating = player.overallSkillLevel;
  const primaryPosition = player.primaryPosition ?? player.positions[0] ?? "—";
  const secondaryPosition = player.secondaryPosition ?? player.positions.find(position => position !== primaryPosition);
  const available = player.availability === "available" || player.status.toLowerCase() === "playing";
  const availabilityLabel = player.availabilityLabel ?? (player.isLocked ? "Locked" : player.isBye ? "Bye" : available ? "Available" : player.status);\n  const games = player.nrlGamesPlayed;\n  const tier = games == null ? "unclassified" : games <= 1 ? "rookie" : games <= 49 ? "prospect" : games <= 99 ? "contender" : games <= 149 ? "established" : games <= 199 ? "veteran" : games <= 249 ? "champion" : games <= 299 ? "icon" : "legend";

  return (
    <article className={`drl-player-card drl-player-card--${tier}${selected ? " is-selected" : ""}`} aria-label={`${player.name} player card`}>
      <svg className="drl-player-card-shape" viewBox="0 0 864 1152" preserveAspectRatio="none" aria-hidden="true">\n        <defs><linearGradient id="dfm-card-mint-lime-gradient" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#45e0c1"/><stop offset="48%" stopColor="#a9ef22"/><stop offset="100%" stopColor="#48e3bd"/></linearGradient></defs>
        <path className="drl-player-card-outline" d={MASTER_CARD_PATH} />
      </svg>
      <div className="drl-player-card-artwork" aria-hidden="true" />\n      <div className="drl-player-card-content">
        <img className="drl-player-card-crest" src="/assets/images/identity/drl_main_logo.jpg" alt="Digital Rugby League crest" />

        <div className="drl-player-card-identity">
          <strong>{player.name}</strong>
          {player.isCaptain ? <span className="drl-player-card-captain" aria-label="Captain">C</span> : null}
        </div>

        <div className="drl-player-card-photo" aria-label={`${player.name} player photograph`}>
          {player.photoUrl
            ? <img src={player.photoUrl} alt={player.name} loading="lazy" referrerPolicy="no-referrer" />
            : <span>{initials(player.name)}</span>}
        </div>

        <div className="drl-player-card-logos" aria-label="Player representation">
          <div className="drl-player-card-logo-slot drl-player-card-club-logo">
            {clubLogo ? <img src={clubLogo} alt={player.squadName ?? "NRL club"} loading="lazy" /> : <span>{player.squadAbbreviation ?? player.squadShortName ?? "CLUB"}</span>}
          </div>
          <div className="drl-player-card-logo-slot drl-player-card-origin-logo">
            {originLogo ? <img src={originLogo} alt="State of Origin team" loading="lazy" /> : null}
          </div>
          <div className="drl-player-card-logo-slot drl-player-card-rlwc-logo">
            {rlwcLogo ? <img src={rlwcLogo} alt="Last represented Rugby League World Cup side" loading="lazy" /> : null}
          </div>
        </div>

        <div className="drl-player-card-rating">
          <strong>{rating == null ? "—" : rating}</strong>
          <span>DRL OVERALL<br />SKILL LEVEL</span>
        </div>
        <div className="drl-player-card-position">
          <strong>{primaryPosition}</strong>
          {secondaryPosition ? <><i aria-hidden="true" /><span>{secondaryPosition}</span></> : null}
        </div>

        <div className="drl-player-card-stats" aria-label="Player statistics">
          {DFM_CARD_STATS.map(stat => (
            <div className="drl-player-card-stat" key={stat}>
              <span>{stat}</span>
              <strong aria-label={`${stat} value unavailable`}>—</strong>
            </div>
          ))}
        </div>

        <button
          type="button"
          className={`drl-player-card-availability${selected ? " selected" : available ? " available" : " unavailable"}`}
          disabled={selected || player.isLocked}
          onClick={() => onSelect(player)}
          aria-label={selected ? `${player.name} selected` : `Select ${player.name}; availability: ${availabilityLabel}`}
          title={availabilityLabel}
        >
          <span aria-hidden="true">{selected || available ? "✓" : "!"}</span>
          <span className="drl-player-card-sr-only">{selected ? "Selected" : player.isLocked ? "Locked" : "Select player"}</span>
        </button>
      </div>
    </article>
  );
}
