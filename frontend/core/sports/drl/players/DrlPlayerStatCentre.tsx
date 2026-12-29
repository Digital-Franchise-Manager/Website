import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../identity/AuthProvider";
import { loadDrlPlayerCatalogue } from "./player-pool.service";
import type { DrlPlayer } from "./player-pool.types";

type MetricKey = "average" | "totalPoints" | "value" | "tpc" | "ppm" | "be";
type SortKey = "name" | "club" | "position" | MetricKey;
const metricLabels: Record<MetricKey, string> = {
  average: "Average",
  totalPoints: "Total points",
  value: "Value",
  tpc: "TPC",
  ppm: "PPM",
  be: "BE",
};
const positions = ["WFB", "CTR", "HLF", "EDG", "MID", "HOK"] as const;

function money(value: number | null): string {
  return value == null ? "—" : value.toLocaleString("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });
}

export default function DrlPlayerStatCentre({ mode }: { mode?: "classic" | "draft" }) {
  const { session } = useAuth();
  const [players, setPlayers] = useState<readonly DrlPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState("all");
  const [club, setClub] = useState("all");
  const [minValue, setMinValue] = useState("");
  const [maxValue, setMaxValue] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [descending, setDescending] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      setPlayers([]);
      setLoading(false);
      setError("Sign in to access the player catalogue.");
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void loadDrlPlayerCatalogue(session, controller.signal)
      .then(result => { if (!controller.signal.aborted) setPlayers(result.players); })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Player catalogue unavailable."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [session?.access_token]);

  const clubs = useMemo(() => [...new Set(players.map(player => player.squadName).filter((value): value is string => Boolean(value)))].sort(), [players]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const min = minValue.trim() === "" ? null : Number(minValue);
    const max = maxValue.trim() === "" ? null : Number(maxValue);
    const result = players.filter(player =>
      (!term || player.name.toLowerCase().includes(term)) &&
      (position === "all" || player.positions.includes(position)) &&
      (club === "all" || player.squadName === club) &&
      (min === null || (player.price !== null && player.price >= min)) &&
      (max === null || (player.price !== null && player.price <= max))
    );
    const compare = (a: DrlPlayer, b: DrlPlayer) => {
      let left: string | number = "";
      let right: string | number = "";
      if (sort === "name") { left = a.name; right = b.name; }
      else if (sort === "club") { left = a.squadName ?? ""; right = b.squadName ?? ""; }
      else if (sort === "position") { left = a.positions[0] ?? ""; right = b.positions[0] ?? ""; }
      else if (sort === "value") { left = a.price ?? -1; right = b.price ?? -1; }
      else return a.name.localeCompare(b.name);
      const order = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
      return descending ? -order : order;
    };
    return result.sort(compare);
  }, [players, search, position, club, minValue, maxValue, sort, descending]);

  const showClassicPricing = mode !== "draft";
  const profile = players.find(player => player.id === profileId) ?? null;
  const comparison = selectedIds.map(id => players.find(player => player.id === id)).filter((player): player is DrlPlayer => Boolean(player));
  const reset = () => { setSearch(""); setPosition("all"); setClub("all"); setMinValue(""); setMaxValue(""); setSort("name"); setDescending(false); setSelectedIds([]); setProfileId(null); };
  const toggleCompare = (id: string) => setSelectedIds(current => current.includes(id) ? current.filter(value => value !== id) : current.length < 3 ? [...current, id] : current);

  return <section className="drl-stat-centre" aria-labelledby="drl-player-stat-centre-title">
    <div className="drl-module-heading">
      <div><p className="eyebrow">DFM / PLAYER PERFORMANCE</p><h2 id="drl-player-stat-centre-title">Stat Centre</h2><p>{mode ? (mode === "classic" ? "Classic Cup" : "Draft Premiership") + " player catalogue" : "Competition-wide player catalogue"}</p></div>
      <span className="state-label">JARVIS catalogue</span>
    </div>
    <p className="drl-stat-centre-intro">Search every available player, narrow the list by position or club, and inspect player records. Statistical fields remain unavailable until the authorised match-statistics and pricing-history read model is connected.</p>
    <div className="drl-stat-filters">
      <label className="drl-stat-search"><span>Player search</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search player name" autoComplete="off" /></label>
      <label><span>Position</span><select value={position} onChange={event => setPosition(event.target.value)}><option value="all">All positions</option>{positions.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <label><span>Club</span><select value={club} onChange={event => setClub(event.target.value)}><option value="all">All NRL clubs</option>{clubs.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      {showClassicPricing ? <><label><span>Minimum Classic value (AUD)</span><input inputMode="numeric" type="number" min="0" value={minValue} onChange={event => setMinValue(event.target.value)} placeholder="No minimum" /></label>
      <label><span>Maximum Classic value (AUD)</span><input inputMode="numeric" type="number" min="0" value={maxValue} onChange={event => setMaxValue(event.target.value)} placeholder="No maximum" /></label></> : null}
      <label><span>Sort by</span><select value={sort} onChange={event => setSort(event.target.value as SortKey)}><option value="name">Player name</option><option value="club">Club</option><option value="position">Position</option>{showClassicPricing ? <option value="value">Classic value</option> : null}<option value="average" disabled>Average · source pending</option><option value="totalPoints" disabled>Total points · source pending</option><option value="tpc" disabled>TPC · source pending</option><option value="ppm" disabled>PPM · source pending</option><option value="be" disabled>BE · source pending</option></select></label>
      <button type="button" className="secondary-action" onClick={() => setDescending(value => !value)} aria-label={descending ? "Sort ascending" : "Sort descending"}>{descending ? "Descending ↓" : "Ascending ↑"}</button>
      <button type="button" className="secondary-action" onClick={reset}>Reset filters</button>
    </div>
    <div className="drl-stat-metric-filters" aria-label="Additional statistical filters">
      {(["Average", "Total points", "PPM", ...(showClassicPricing ? ["TPC", "BE"] as const : [])] as const).map(label => <label key={label}><span>{label} filter</span><input type="number" disabled placeholder="Awaiting verified source" aria-label={`${label} filter unavailable until source integration`} /></label>)}
    </div>
    <div className="drl-stat-metric-strip" aria-label="Available statistics">
      {Object.entries(metricLabels).filter(([key]) => showClassicPricing || !["value", "tpc", "be"].includes(key)).map(([key, label]) => <div key={key}><span>{label}</span><strong>{key === "value" ? "Available" : "Pending"}</strong></div>)}
    </div>
    {loading ? <p className="drl-module-empty" role="status">Loading the verified player catalogue…</p> : error ? <p className="drl-module-empty" role="alert">{error}</p> : <div className="drl-stat-table-wrap">
      <div className="drl-stat-table-heading"><strong>{filtered.length} players</strong><span>{players.length} catalogue records · {selectedIds.length}/3 selected for comparison</span></div>
      <div className="drl-stat-table-scroll"><table className="drl-stat-table">
        <thead><tr><th scope="col">Compare</th><th scope="col">Player</th><th scope="col">Position</th><th scope="col">Club</th><th scope="col">AVG</th><th scope="col">Total points</th>{showClassicPricing ? <><th scope="col">Value</th><th scope="col">TPC</th></> : null}<th scope="col">PPM</th>{showClassicPricing ? <th scope="col">BE</th> : null}</tr></thead>
        <tbody>{filtered.map(player => <tr key={player.id}>
          <td><input type="checkbox" aria-label={`Compare ${player.name}`} checked={selectedIds.includes(player.id)} disabled={!selectedIds.includes(player.id) && selectedIds.length >= 3} onChange={() => toggleCompare(player.id)} /></td>
          <td><button type="button" className="drl-stat-player-link" onClick={() => setProfileId(player.id)}>{player.name}</button></td>
          <td>{player.positions.join(" / ") || "—"}</td><td>{player.squadShortName ?? player.squadName ?? "—"}</td>
          <td>—</td><td>—</td>{showClassicPricing ? <><td>{money(player.price)}</td><td>—</td></> : null}<td>—</td>{showClassicPricing ? <td>—</td> : null}
        </tr>)}</tbody>
      </table>
      {filtered.length === 0 ? <p className="drl-module-empty">No players match the selected filters.</p> : null}
      </div>
    </div>}
    <div className="drl-stat-data-note"><strong>Statistics source boundary</strong><p>Player identity, current club, eligible positions and current value are read from the authenticated JARVIS player catalogue. Average, total points and PPM are not included in that response and are not calculated or estimated here. Classic pricing metrics are shown only in the Classic Stat Centre; Draft does not expose Classic value, TPC or BE.</p></div>
    {comparison.length ? <section className="drl-stat-panel" aria-labelledby="drl-stat-compare-title"><div className="drl-stat-panel-heading"><h3 id="drl-stat-compare-title">Player comparison</h3><button type="button" className="secondary-action" onClick={() => setSelectedIds([])}>Clear comparison</button></div><div className="drl-stat-compare-grid">{comparison.map(player => <article key={player.id}><strong>{player.name}</strong><span>{player.positions.join(" / ") || "Position unavailable"} · {player.squadName ?? "Club unavailable"}</span>{showClassicPricing ? <b>{money(player.price)}</b> : null}<small>Performance statistics pending source integration</small><button type="button" onClick={() => setProfileId(player.id)}>Open profile</button></article>)}</div></section> : null}
    {profile ? <div className="drl-stat-modal-backdrop" role="presentation" onClick={() => setProfileId(null)}><section className="drl-stat-profile" role="dialog" aria-modal="true" aria-labelledby="drl-stat-profile-title" onClick={event => event.stopPropagation()}><div className="drl-stat-panel-heading"><div><p className="eyebrow">PLAYER PROFILE</p><h3 id="drl-stat-profile-title">{profile.name}</h3></div><button type="button" className="secondary-action" onClick={() => setProfileId(null)}>Close</button></div><dl><div><dt>Position</dt><dd>{profile.positions.join(" / ") || "Unavailable"}</dd></div><div><dt>Club</dt><dd>{profile.squadName ?? "Unavailable"}</dd></div>{showClassicPricing ? <div><dt>Classic current value</dt><dd>{money(profile.price)}</dd></div> : null}<div><dt>Status</dt><dd>{profile.status}</dd></div><div><dt>Average</dt><dd>Awaiting statistics source</dd></div><div><dt>Total points</dt><dd>Awaiting statistics source</dd></div>{showClassicPricing ? <div><dt>TPC</dt><dd>Awaiting price-history source</dd></div> : null}<div><dt>PPM</dt><dd>Awaiting statistics source</dd></div>{showClassicPricing ? <div><dt>BE</dt><dd>Awaiting pricing-engine source</dd></div> : null}</dl><p>Match-by-match history will appear when the verified player statistics read model is connected.</p></section></div> : null}
  </section>;
}
