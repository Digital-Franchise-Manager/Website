import { useState } from "react";
import ClassicRoster from "./classic/ClassicRoster";
import DraftRoster from "./draft/DraftRoster";

type CompetitionView = "gateway" | "classic" | "draft";

export default function DrlGateway({ onOpenCoachesLounge }: { onOpenCoachesLounge?: () => void }) {
  const [view, setView] = useState<CompetitionView>("gateway");
  if (view === "classic") return <><div className="drl-workspace-actions"><button className="back-link" type="button" onClick={() => setView("gateway")}>← Competitions</button><button className="secondary-action" type="button" onClick={onOpenCoachesLounge}>Competition Inbox</button></div><ClassicRoster /></>;
  if (view === "draft") return <><div className="drl-workspace-actions"><button className="back-link" type="button" onClick={() => setView("gateway")}>← Competitions</button><button className="secondary-action" type="button" onClick={onOpenCoachesLounge}>Competition Inbox</button></div><DraftRoster /></>;
  return (
    <section className="page-content">
      <div className="section-heading"><div><p className="eyebrow">SPORTS / RUGBY LEAGUE</p><h2>Choose your competition</h2></div><button className="secondary-action" type="button" onClick={onOpenCoachesLounge}>Coaches Lounge Inbox</button></div>
      <p className="intro-copy">Both competition formats use shared rugby-league player and match data while keeping their competition rules, ownership and operating histories separate.</p>
      <div className="competition-grid">
        <article className="competition-card classic-card"><span className="card-kicker">DRL / CLASSIC MODE</span><div className="competition-mark">C</div><h3>Classic Cup</h3><p>Salary-cap fantasy competition with its own squads, player prices, trades, Bank and leagues.</p><div className="feature-list"><span>13 starters, 4 interchange, 4 emergencies</span><span>Classic Bank and pricing</span><span>Independent leagues and rankings</span></div><button className="primary-action" type="button" onClick={() => setView("classic")}>Open Classic roster</button></article>
        <article className="competition-card draft-card"><span className="card-kicker">DRL / DRAFT MODE</span><div className="competition-mark">D</div><h3>Draft Premiership</h3><p>Player-allocation competition with its own Draft Room, picks, waivers, free agents and leagues.</p><div className="feature-list"><span>13 starters, 4 interchange</span><span>Optional emergencies selected from INT</span><span>Independent Draft leagues and rankings</span></div><button className="primary-action" type="button" onClick={() => setView("draft")}>Open Draft roster</button></article>
      </div>
      <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Independent competition state</strong><p>Classic pricing and Bank are not available in Draft. Draft player exclusivity and transactions remain league-specific.</p></div></div>
    </section>
  );
}
