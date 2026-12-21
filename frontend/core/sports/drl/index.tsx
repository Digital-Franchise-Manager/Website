import { useState } from "react";
import ClassicRoster from "./classic/ClassicRoster";
import DraftRoster from "./draft/DraftRoster";
import RecruitmentCentre from "./recruitment/RecruitmentCentre";

type CompetitionView = "gateway" | "classic" | "draft" | "recruitment";

export default function DrlGateway() {
  const [view, setView] = useState<CompetitionView>("gateway");
  if (view === "classic") return <><button className="back-link" type="button" onClick={() => setView("gateway")}>← Competitions</button><ClassicRoster /></>;
  if (view === "draft") return <><button className="back-link" type="button" onClick={() => setView("gateway")}>← Competitions</button><DraftRoster /></>;
  if (view === "recruitment") return <><button className="back-link" type="button" onClick={() => setView("gateway")}>← DRL overview</button><RecruitmentCentre /></>;
  return (
    <section className="page-content">
      <div className="section-heading"><div><p className="eyebrow">SPORTS / RUGBY LEAGUE</p><h2>Digital Rugby League</h2></div><span className="state-label">DRL gateway</span></div>
      <p className="intro-copy">Enter either independent competition or access shared DRL operations. Recruitment supports both modes without combining their competition rules, player ownership or transaction histories.</p>
      <div className="competition-grid">
        <article className="competition-card classic-card"><span className="card-kicker">DRL / CLASSIC MODE</span><div className="competition-mark">C</div><h3>Classic Cup</h3><p>Salary-cap fantasy competition with its own squads, player prices, trades, Bank and leagues.</p><div className="feature-list"><span>13 starters, 4 interchange, 4 emergencies</span><span>Classic Bank and pricing</span><span>Independent leagues and rankings</span></div><button className="primary-action" type="button" onClick={() => setView("classic")}>Open Classic roster</button></article>
        <article className="competition-card draft-card"><span className="card-kicker">DRL / DRAFT MODE</span><div className="competition-mark">D</div><h3>Draft Premiership</h3><p>Player-allocation competition with its own Draft Room, picks, waivers, free agents and leagues.</p><div className="feature-list"><span>13 starters, 4 interchange</span><span>Optional emergencies selected from INT</span><span>Independent Draft leagues and rankings</span></div><button className="primary-action" type="button" onClick={() => setView("draft")}>Open Draft roster</button></article>
      </div>
      <section className="recruitment-entry">
        <div><p className="eyebrow">SHARED DRL DEPARTMENT</p><h3>Recruitment Centre</h3><p>Scout, shortlist and refer prospects for Classic or Draft through one DRL-wide recruitment workflow.</p></div>
        <button className="primary-action" type="button" onClick={() => setView("recruitment")}>Open Recruitment</button>
      </section>
      <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Independent competition state</strong><p>Classic pricing and Bank are not available in Draft. Draft player exclusivity and transactions remain league-specific. Recruitment referrals do not execute competition transactions.</p></div></div>
    </section>
  );
}
