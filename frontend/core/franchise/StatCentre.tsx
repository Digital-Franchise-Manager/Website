import { useState } from "react";
import DrlPlayerStatCentre from "../sports/drl/players/DrlPlayerStatCentre";

type StatScope = "players" | "teams" | "matches" | "franchises";
const scopes: { id: StatScope; label: string; description: string }[] = [
  { id: "players", label: "Player Statistics", description: "Player performance, appearances, points, form and positional comparisons." },
  { id: "teams", label: "Team Statistics", description: "Team performance, scoring, defence, form and head-to-head comparisons." },
  { id: "matches", label: "Match Statistics", description: "Match events, score progression, team totals and player contributions." },
  { id: "franchises", label: "Franchise Statistics", description: "Franchise records, competition history, achievements and season performance." },
];

export default function StatCentre() {
  const [scope, setScope] = useState<StatScope>("players");
  const active = scopes.find(item => item.id === scope)!;
  return (
    <section className="page-content" aria-labelledby="dfm-stat-centre-title">
      <div className="section-heading">
        <div><p className="eyebrow">DFM DATA & ANALYTICS</p><h2 id="dfm-stat-centre-title">Stat Centre</h2></div>
        <span className="state-label">Read-only workspace</span>
      </div>
      <p className="intro-copy">A central statistics destination for player, team, match and franchise performance. Competition-owned statistics remain scoped to the selected competition; franchise reporting does not combine or alter Classic and Draft records.</p>
      <div className="drl-competition-navigation-items" role="group" aria-label="Statistics categories">
        {scopes.map(item => <button key={item.id} type="button" className={scope === item.id ? "drl-competition-nav-item active" : "drl-competition-nav-item"} onClick={() => setScope(item.id)} aria-pressed={scope === item.id}><span>{item.label}</span><span aria-hidden="true">→</span></button>)}
      </div>
      {scope === "players" ? <DrlPlayerStatCentre /> : <section className="drl-module-workspace" aria-labelledby="dfm-stat-scope-title">
        <div className="drl-module-heading"><div><p className="eyebrow">STATISTICS / {active.label.toUpperCase()}</p><h3 id="dfm-stat-scope-title">{active.label}</h3><p>{active.description}</p></div><span className="state-label">Source not connected</span></div>
        <div className="drl-module-empty" role="status">
          <strong>Verified statistics are not currently available in this workspace.</strong>
          <p>When the authorised read-only statistics source is connected, this area will show sourced records, competition and season filters, ranking tables and player or team comparisons. No sample figures or fabricated rankings are displayed.</p>
        </div>
      </section>}
      <p className="footnote">Statistics are informational only. This workspace does not execute trades, change rosters, award points or modify franchise or competition records.</p>
    </section>
  );
}
