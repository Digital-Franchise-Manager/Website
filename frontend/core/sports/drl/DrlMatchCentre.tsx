import { useMemo, useState } from "react";
import { validateDrlReadModelEnvelope, type DrlDataState } from "../../../../packages/contracts/src/sports/drl/shared/competition-data";
import type { DrlCompetitionMode, DrlCompetitionSection } from "./DrlCompetitionNavigation";
import type { DrlCompetitionReadModels } from "./CompetitionReadWorkspace";

const views: readonly { id: "fixture" | "matchups" | "live-match" | "results"; label: string }[] = [
  { id: "fixture", label: "Fixtures" },
  { id: "matchups", label: "Matchups" },
  { id: "live-match", label: "Live Match" },
  { id: "results", label: "Results" },
];
type Row = Record<string, unknown>;
function value(row: Row, key: string): unknown { return row[key]; }
function asText(input: unknown, fallback = "Not supplied"): string {
  return typeof input === "string" && input.trim() ? input : fallback;
}
function asNumber(input: unknown): number | null {
  return typeof input === "number" && Number.isFinite(input) ? input : null;
}
function dateLabel(input: unknown): string {
  if (typeof input !== "string" || !Number.isFinite(Date.parse(input))) return "Schedule not published";
  return new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Australia/Sydney" }).format(new Date(input));
}
function statusLabel(input: unknown): string {
  const status = asText(input, "status unavailable").replaceAll("_", " ");
  return status.replace(/\b\w/g, letter => letter.toUpperCase());
}
function heading(section: DrlCompetitionSection): string {
  return views.find(view => view.id === section)?.label ?? "Match Centre";
}
function recordSummary(section: DrlCompetitionSection, row: Row, matchById: Map<string, Row>): {
  key: string; round: number | null; home: string; away: string; homeScore: number | null; awayScore: number | null;
  status: string; date: string; venue: string; publication: string;
} {
  const match = section === "results" && typeof row.matchId === "string" ? matchById.get(row.matchId) : row;
  const source = match ?? row;
  const round = asNumber(value(source, "round"));
  const home = asText(value(source, "homeTeamName") ?? value(source, "homeTeamId"), "Home team TBC");
  const away = asText(value(source, "awayTeamName") ?? value(source, "awayTeamId"), "Away team TBC");
  const resultHome = asNumber(value(row, "homeScore")) ?? asNumber(value(source, "homeScore"));
  const resultAway = asNumber(value(row, "awayScore")) ?? asNumber(value(source, "awayScore"));
  const status = section === "results" ? (asText(value(row, "publicationStatus"), asText(value(source, "status"), "Result status unavailable"))) : statusLabel(value(source, "status"));
  return {
    key: asText(value(row, "fixtureId") ?? value(row, "matchId") ?? value(row, "resultId") ?? value(row, "round"), String(value(row, "homeTeamId") ?? value(row, "matchId") ?? "match-record")),
    round, home, away, homeScore: resultHome, awayScore: resultAway, status,
    date: dateLabel(value(source, "scheduledAt") ?? value(row, "recordedAt")),
    venue: asText(value(source, "venueName") ?? value(source, "venueId"), "Venue TBC"),
    publication: asText(value(row, "publicationStatus"), "Publication status not supplied"),
  };
}
function stateMessage(state: DrlDataState): string {
  switch (state) {
    case "empty": return "No match records have been published for this competition yet.";
    case "stale": return "The latest match snapshot is stale. Results are withheld until the source is refreshed.";
    case "unavailable": return "The authorised match-data source is not connected or is unavailable.";
    case "error": return "The match-data request could not be verified. No unverified data is displayed.";
    case "available": return "Verified match data is available.";
  }
}
export default function DrlMatchCentre({ mode, section, competitionId, readModels, onSectionChange }: {
  mode: DrlCompetitionMode;
  section: DrlCompetitionSection;
  competitionId?: string | null;
  readModels?: DrlCompetitionReadModels;
  onSectionChange: (section: DrlCompetitionSection) => void;
}) {
  const [query, setQuery] = useState("");
  const [round, setRound] = useState("all");
  const envelope = readModels?.[section as keyof DrlCompetitionReadModels];
  const matchEnvelope = readModels?.match;
  let state: DrlDataState = "unavailable";
  let records: readonly unknown[] = [];
  let message = competitionId ? "No read-model response has been supplied for this Match Centre view." : "A verified competition scope has not been supplied. Match Centre is read-only.";
  try {
    if (competitionId && envelope) {
      validateDrlReadModelEnvelope(envelope);
      if (envelope.competitionId !== competitionId || envelope.mode !== mode) {
        state = "error"; message = "The returned data does not match this competition scope and has been rejected.";
      } else {
        state = envelope.state; message = stateMessage(state);
        if (state === "available") records = envelope.records;
      }
    } else if (competitionId) state = "unavailable";
  } catch {
    state = "error"; message = "The match-data response failed contract validation and has been rejected.";
  }
  const matches = useMemo(() => {
    if (!matchEnvelope || !competitionId) return new Map<string, Row>();
    try {
      validateDrlReadModelEnvelope(matchEnvelope);
      if (matchEnvelope.competitionId !== competitionId || matchEnvelope.mode !== mode || matchEnvelope.state !== "available") return new Map<string, Row>();
      return new Map(matchEnvelope.records.filter((item): item is Row => Boolean(item && typeof item === "object")).map(item => [asText(item.matchId, ""), item] as const));
    } catch { return new Map<string, Row>(); }
  }, [matchEnvelope, competitionId, mode]);
  const allRows = useMemo(() => records.filter((item): item is Row => Boolean(item && typeof item === "object"))
    .map(item => recordSummary(section, item, matches)), [records, section, matches]);
  const rows = useMemo(() => allRows
    .filter(item => round === "all" || String(item.round) === round)
    .filter(item => !query.trim() || [item.home, item.away, item.status, item.venue].some(text => text.toLowerCase().includes(query.trim().toLowerCase())))
    .sort((a, b) => (a.round ?? 9999) - (b.round ?? 9999) || a.home.localeCompare(b.home)), [allRows, round, query]);
  const rounds = [...new Set(allRows.map(item => item.round).filter((item): item is number => item !== null))].sort((a, b) => a - b);
  const liveCount = rows.filter(item => item.status.toLowerCase().replaceAll(" ", "_") === "in_progress").length;
  return <section className="drl-match-centre" aria-labelledby="drl-match-centre-title">
    <div className="drl-match-centre-hero">
      <div><p className="eyebrow">DFM / {mode === "classic" ? "CLASSIC CUP" : "DRAFT PREMIERSHIP"}</p><h2 id="drl-match-centre-title">Match Centre</h2><p>Fixtures, matchups, live coverage and confirmed results.</p></div>
      <span className={liveCount ? "drl-match-live-indicator is-live" : "drl-match-live-indicator"}>{liveCount ? "LIVE MATCH" : "MATCH DATA"}</span>
    </div>
    <nav className="drl-match-centre-tabs" aria-label="Match Centre sections">
      {views.map(view => <button key={view.id} type="button" className={section === view.id ? "active" : ""} aria-current={section === view.id ? "page" : undefined} onClick={() => onSectionChange(view.id)}>{view.label}</button>)}
    </nav>
    <div className="drl-match-centre-toolbar">
      <label><span>Search teams or venues</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search Match Centre" /></label>
      <label><span>Round</span><select value={round} onChange={event => setRound(event.target.value)}><option value="all">All rounds</option>{rounds.map(item => <option key={item} value={String(item)}>Round {item}</option>)}</select></label>
      <button type="button" className="secondary-action" onClick={() => { setQuery(""); setRound("all"); }}>Reset filters</button>
    </div>
    <div className="drl-match-centre-status"><span className={state === "available" ? "is-available" : ""}>{state === "available" ? "Verified snapshot" : statusLabel(state)}</span><p>{message}</p>{envelope && state === "available" ? <small>Updated {dateLabel(envelope.lastUpdatedAt ?? envelope.generatedAt)} · Source revision {envelope.source.sourceRevision}</small> : null}</div>
    {state === "available" && rows.length ? <div className="drl-match-card-grid">{rows.map((item, index) => <article className="drl-match-card" key={item.key + "-" + index}>
      <div className="drl-match-card-top"><span>ROUND {item.round ?? "—"}</span><span className="drl-match-status">{statusLabel(item.status)}</span></div>
      <div className="drl-match-card-teams"><div><strong>{item.home}</strong><span>HOME</span></div><div className="drl-match-score">{item.homeScore === null ? "—" : item.homeScore}<i>:</i>{item.awayScore === null ? "—" : item.awayScore}</div><div><strong>{item.away}</strong><span>AWAY</span></div></div>
      <div className="drl-match-card-meta"><span>{item.date}</span><span>{item.venue}</span></div>
      <div className="drl-match-card-footer"><span>{item.publication.replaceAll("_", " ")}</span><span>{mode === "classic" ? "CLASSIC CUP" : "DRAFT PREMIERSHIP"}</span></div>
    </article>)}</div> : state === "available" ? <div className="drl-match-empty" role="status"><strong>No matches match these filters.</strong><p>Try another round or clear the search to see the full competition schedule.</p></div> : <div className="drl-match-empty" role="status"><strong>{heading(section)} data is not currently available.</strong><p>{message}</p></div>}
    <p className="drl-match-centre-boundary">Match Centre is a read-only competition view. Live clocks, play-by-play events and player tracking appear only when an approved live-data feed is connected.</p>
  </section>;
}
