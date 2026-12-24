import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../identity/AuthProvider";
import { loadDrlPlayerCatalogue } from "./player-pool.service";
import type { DrlPlayer } from "./player-pool.types";

type Props = { mode: "classic" | "draft"; onSelect: (player: DrlPlayer) => void; selectedIds: readonly string[]; };
export default function PlayerPool({ mode, onSelect, selectedIds }: Props) {
  const { session } = useAuth();
  const [players, setPlayers] = useState<readonly DrlPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [club, setClub] = useState("all");
  const [position, setPosition] = useState("all");
  const [status, setStatus] = useState("all");
  useEffect(() => {
    if (!session) { setPlayers([]); setLoading(false); setError("Sign in to access the player catalogue."); return; }
    const controller = new AbortController();
    setLoading(true); setError(null);
    void loadDrlPlayerCatalogue(session, controller.signal).then(result => {
      if (!controller.signal.aborted) setPlayers(result.players);
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Player catalogue unavailable.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [session?.access_token]);
  const clubs = useMemo(() => [...new Set(players.map(player => player.squadName).filter((value): value is string => Boolean(value)))].sort(), [players]);
  const positions = useMemo(() => [...new Set(players.flatMap(player => player.positions))].sort(), [players]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return players.filter(player =>
      (!term || player.name.toLowerCase().includes(term) || (player.squadName ?? "").toLowerCase().includes(term)) &&
      (club === "all" || player.squadName === club) &&
      (position === "all" || player.positions.includes(position)) &&
      (status === "all" || player.status.toLowerCase() === status)
    );
  }, [players, search, club, position, status]);
  return <section className="player-pool" aria-label={`${mode} player catalogue`}>
    <div className="player-pool-heading"><div><p className="eyebrow">JARVIS / VERIFIED PLAYER CATALOGUE</p><h3>Player pool</h3><p>{loading ? "Loading player records…" : error ?? `${filtered.length} of ${players.length} players`}</p></div><span className="state-label">{mode === "classic" ? "CLASSIC CUP" : "DRAFT PREMIERSHIP"}</span></div>
    <div className="player-pool-filters">
      <label className="player-search"><span>Search players</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name or club" autoComplete="off" /></label>
      <label><span>Club</span><select value={club} onChange={event => setClub(event.target.value)}><option value="all">All clubs</option>{clubs.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label><span>Position code</span><select value={position} onChange={event => setPosition(event.target.value)}><option value="all">All positions</option>{positions.map(value => <option key={value} value={value}>Code {value}</option>)}</select></label>
      <label><span>Status</span><select value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option><option value="playing">Playing</option><option value="not-playing">Not playing</option><option value="injured">Injured</option><option value="suspended">Suspended</option></select></label>
    </div>
    {loading ? <p className="player-pool-empty" role="status">Retrieving player catalogue…</p> : error ? <p className="player-pool-error" role="alert">{error}</p> : filtered.length === 0 ? <p className="player-pool-empty">No players match these filters.</p> : <div className="player-pool-list">{filtered.map(player => {
      const selected = selectedIds.includes(player.id);
      return <article className="player-pool-row" key={player.id}>
        {player.photoUrl ? <img className="player-pool-photo" src={player.photoUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="player-pool-photo player-photo-placeholder" aria-hidden="true">{player.name.split(/\s+/).map(part => part[0]).slice(0,2).join("")}</span>}
        <div className="player-pool-identity"><strong>{player.name}</strong><span>{player.squadShortName ?? player.squadName ?? "Club unavailable"} · {player.positions.map(code => `Code ${code}`).join(" / ") || "Position unconfirmed"}</span><small>{player.status}{player.isBye ? " · Bye" : ""}{player.isLocked ? " · Locked" : ""}</small></div>
        <div className="player-pool-price">{player.price == null ? "—" : `$${player.price.toLocaleString("en-AU")}`}</div>
        <button type="button" className={selected ? "player-select-button selected" : "player-select-button"} disabled={selected || player.isLocked} onClick={() => onSelect(player)}>{selected ? "Selected" : player.isLocked ? "Locked" : "Select"}</button>
      </article>;
    })}</div>}
  </section>;
}
