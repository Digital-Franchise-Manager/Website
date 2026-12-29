import { useState } from "react";
import ClassicRoster from "./classic/ClassicRoster";
import DraftRoster from "./draft/DraftRoster";
import DrlPlayerStatCentre from "./players/DrlPlayerStatCentre";
import RecruitmentCentre from "./recruitment/RecruitmentCentre";
import CompetitionReadWorkspace, { type DrlCompetitionReadModels } from "./CompetitionReadWorkspace";
import DrlMatchCentre from "./DrlMatchCentre";
import ClassicTradesWorkspace from "./classic/trades/ClassicTradesWorkspace";
import DraftTradesWorkspace from "./draft/trades/DraftTradesWorkspace";
import DraftWaiversWorkspace from "./draft/waivers/DraftWaiversWorkspace";
import ClassicCompetitionSettings from "./classic/settings/ClassicCompetitionSettings";
import DraftCompetitionSettings from "./draft/settings/DraftCompetitionSettings";
import { DrlCompetitionNavigation, type DrlCompetitionSection } from "./DrlCompetitionNavigation";

export type CompetitionView = "gateway" | "classic" | "draft" | "recruitment";

type DrlGatewayProps = {
  initialView?: CompetitionView;
  onOpenCoachesLounge?: () => void;
  onContextChange?: (view: CompetitionView) => void;
  competitionIds?: Partial<Record<"classic" | "draft", string>>;
  competitionReadModels?: Partial<Record<"classic" | "draft", DrlCompetitionReadModels>>;
};

export default function DrlGateway({
  initialView = "gateway",
  onOpenCoachesLounge,
  onContextChange,
  competitionIds,
  competitionReadModels,
}: DrlGatewayProps) {
  const [view, setView] = useState<CompetitionView>(initialView);
  const [competitionSection, setCompetitionSection] = useState<DrlCompetitionSection>("team");

  function changeView(next: CompetitionView) {
    setView(next);
    onContextChange?.(next);
  }

  const mode = view === "classic" ? "classic" : "draft";
  const competitionId = competitionIds?.[mode] ?? null;
  const readModels = competitionReadModels?.[mode];

  if (view === "classic" || view === "draft") {
    return (
      <>
        <div className="drl-workspace-actions">
          <button className="back-link" type="button" onClick={() => {
            setCompetitionSection("team");
            changeView("gateway");
          }}>← Competitions</button>
          <button className="secondary-action" type="button" onClick={onOpenCoachesLounge}>Competition Inbox</button>
        </div>
        <div className="drl-competition-layout">
          <DrlCompetitionNavigation
            mode={mode}
            active={competitionSection}
            onChange={setCompetitionSection}
            onOpenInbox={onOpenCoachesLounge}
          />
          {competitionSection === "team" ? (
            mode === "classic" ? <ClassicRoster /> : <DraftRoster />
          ) : competitionSection === "transactions" ? (
            <>
              <RecruitmentCentre />
              {mode === "classic" ? <ClassicTradesWorkspace /> : (
                <>
                  <DraftTradesWorkspace />
                  <DraftWaiversWorkspace />
                </>
              )}
            </>
          ) : competitionSection === "settings" ? (
            mode === "classic" ? <ClassicCompetitionSettings /> : <DraftCompetitionSettings />
          ) : competitionSection === "stats" ? (
            <DrlPlayerStatCentre mode={mode} />
          ) : ["fixture", "matchups", "live-match", "results"].includes(competitionSection) ? (
            <DrlMatchCentre
              mode={mode}
              section={competitionSection}
              competitionId={competitionId}
              readModels={readModels}
              onSectionChange={setCompetitionSection}
            />
          ) : (
            <CompetitionReadWorkspace
              mode={mode}
              section={competitionSection}
              competitionId={competitionId}
              readModels={readModels}
            />
          )}
        </div>
      </>
    );
  }

  if (view === "recruitment") {
    return (
      <>
        <button className="back-link" type="button" onClick={() => changeView("gateway")}>← DRL overview</button>
        <RecruitmentCentre />
      </>
    );
  }

  return (
    <section className="page-content">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SPORTS / RUGBY LEAGUE</p>
          <h2>Choose your competition</h2>
        </div>
        <button className="secondary-action" type="button" onClick={onOpenCoachesLounge}>Coaches Lounge Inbox</button>
      </div>
      <p className="intro-copy">Both competition formats use shared rugby-league player and match data while keeping their competition rules, ownership and operating histories separate.</p>
      <div className="competition-grid">
        <article className="competition-card classic-card">
          <span className="card-kicker">DRL / CLASSIC MODE</span>
          <div className="competition-mark">C</div>
          <h3>Classic Cup</h3>
          <p>Salary-cap fantasy competition with its own squads, player prices, trades, Bank and leagues.</p>
          <div className="feature-list">
            <span>13 starters, 4 interchange, 4 emergencies</span>
            <span>Classic Bank and pricing</span>
            <span>Independent leagues and rankings</span>
          </div>
          <button className="primary-action" type="button" onClick={() => changeView("classic")}>Open Classic roster</button>
        </article>
        <article className="competition-card draft-card">
          <span className="card-kicker">DRL / DRAFT MODE</span>
          <div className="competition-mark">D</div>
          <h3>Draft Premiership</h3>
          <p>Player-allocation competition with its own Draft Room, picks, waivers, free agents and leagues.</p>
          <div className="feature-list">
            <span>13 starters, 4 interchange</span>
            <span>Optional emergencies selected from INT</span>
            <span>Independent Draft leagues and rankings</span>
          </div>
          <button className="primary-action" type="button" onClick={() => changeView("draft")}>Open Draft roster</button>
        </article>
      </div>
      <section className="recruitment-entry">
        <div>
          <p className="eyebrow">SHARED DRL DEPARTMENT</p>
          <h3>Recruitment Centre</h3>
          <p>Scout, shortlist and refer prospects for Classic or Draft through one DRL-wide recruitment workflow.</p>
        </div>
        <button className="primary-action" type="button" onClick={() => changeView("recruitment")}>Open Recruitment</button>
      </section>
      <div className="notice-panel">
        <span className="notice-symbol">i</span>
        <div>
          <strong>Independent competition state</strong>
          <p>Classic pricing and Bank are not available in Draft. Draft player exclusivity and transactions remain league-specific. Recruitment referrals do not execute competition transactions.</p>
        </div>
      </div>
    </section>
  );
}
