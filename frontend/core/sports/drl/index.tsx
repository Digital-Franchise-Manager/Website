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
          }}>← Mode selector</button>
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
        <button className="back-link" type="button" onClick={() => changeView("gateway")}>← Mode selector</button>
        <RecruitmentCentre />
      </>
    );
  }

  return (
    <section className="page-content">
      <div className="section-heading">
        <div>
          <p className="eyebrow">DIGITAL FRANCHISE MANAGER</p>
          <h2>Choose your mode</h2>
          <p className="intro-copy">Select one of the available DFM environments. Franchise HQ is currently locked.</p>
        </div>
      </div>
      <div className="competition-grid dfm-mode-selector" aria-label="DFM mode selector">
        <article className="competition-card hq-mode-card" aria-disabled="true">
          <span className="card-kicker">DFM / FRANCHISE MANAGEMENT</span>
          <div className="competition-mark" aria-hidden="true">HQ</div>
          <h3>Franchise HQ</h3>
          <p>Manage your franchise identity, governance, workforce, finances, stadium and facilities.</p>
          <div className="feature-list">
            <span>Franchise operations and administration</span>
            <span>Stadium and precinct management</span>
            <span>Commercial, workforce and development</span>
          </div>
          <button className="primary-action" type="button" disabled aria-disabled="true">Currently locked</button>
        </article>
        <article className="competition-card classic-card">
          <span className="card-kicker">DRL / CLASSIC MODE</span>
          <div className="competition-mark" aria-hidden="true">C</div>
          <h3>DRL Classic Cup</h3>
          <p>Salary-cap fantasy competition with its own squads, player prices, trades, Bank and leagues.</p>
          <div className="feature-list">
            <span>13 starters, 4 interchange, 4 emergencies</span>
            <span>Classic Bank and pricing</span>
            <span>Independent leagues and rankings</span>
          </div>
          <button className="primary-action" type="button" onClick={() => changeView("classic")}>Enter Classic Cup</button>
        </article>
        <article className="competition-card draft-card">
          <span className="card-kicker">DRL / DRAFT MODE</span>
          <div className="competition-mark" aria-hidden="true">D</div>
          <h3>DRL Draft Premiership</h3>
          <p>Player-allocation competition with its own Draft Room, picks, waivers, free agents and leagues.</p>
          <div className="feature-list">
            <span>13 starters, 4 interchange</span>
            <span>Optional emergencies selected from INT</span>
            <span>Independent Draft leagues and rankings</span>
          </div>
          <button className="primary-action" type="button" onClick={() => changeView("draft")}>Enter Draft Premiership</button>
        </article>
      </div>
    </section>
  );
}
