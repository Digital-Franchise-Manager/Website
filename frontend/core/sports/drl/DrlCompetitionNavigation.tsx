import type { ReactNode } from "react";

export type DrlCompetitionMode = "classic" | "draft";
export type DrlCompetitionSection =
  | "team"
  | "results"
  | "transactions"
  | "standings"
  | "settings"
  | "venues"
  | "match"
  | "stats"
  | "live-match"
  | "fixture"
  | "matchups";

const sections: { id: DrlCompetitionSection; label: string; description: string }[] = [
  { id: "team", label: "Team View", description: "Squad, selections and player roles" },
  { id: "matchups", label: "Matchups", description: "Head-to-head team and player comparisons" },
  { id: "fixture", label: "Fixture", description: "Competition schedule and rounds" },
  { id: "live-match", label: "Live Match", description: "Live match centre and event feed" },
  { id: "results", label: "Results", description: "Completed match outcomes" },
  { id: "standings", label: "Standings", description: "League ladder and ranking" },
  { id: "transactions", label: "Waivers / Trades", description: "Competition transactions" },
  { id: "stats", label: "Stats", description: "Player and team statistics" },
  { id: "match", label: "Match", description: "Match details and scorecard" },
  { id: "venues", label: "Venues", description: "Venue directory and match locations" },
  { id: "settings", label: "Settings", description: "Competition and team preferences" },
];

export function DrlCompetitionNavigation({
  mode,
  active,
  onChange,
}: {
  mode: DrlCompetitionMode;
  active: DrlCompetitionSection;
  onChange: (section: DrlCompetitionSection) => void;
}) {
  const modeLabel = mode === "classic" ? "CLASSIC CUP" : "DRAFT PREMIERSHIP";
  return (
    <nav className="drl-competition-navigation" aria-label={`${modeLabel} navigation`}>
      <div className="drl-competition-navigation-heading">
        <span className="eyebrow">{modeLabel}</span>
        <span className="drl-competition-navigation-count">11 areas</span>
      </div>
      <div className="drl-competition-navigation-items">
        {sections.map(section => (
          <button
            key={section.id}
            type="button"
            className={active === section.id ? "drl-competition-nav-item active" : "drl-competition-nav-item"}
            onClick={() => onChange(section.id)}
            aria-current={active === section.id ? "page" : undefined}
            title={section.description}
          >
            <span>{section.label}</span>
            <span className="drl-competition-nav-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

export function DrlUnavailableWorkspace({
  mode,
  section,
  children,
}: {
  mode: DrlCompetitionMode;
  section: DrlCompetitionSection;
  children?: ReactNode;
}) {
  const item = sections.find(entry => entry.id === section)!;
  const modeName = mode === "classic" ? "Classic Cup" : "Draft Premiership";
  return (
    <section className="drl-module-workspace" aria-labelledby="drl-module-title">
      <div className="drl-module-heading">
        <div>
          <p className="eyebrow">DRL / {mode === "classic" ? "CLASSIC" : "DRAFT"}</p>
          <h2 id="drl-module-title">{item.label}</h2>
          <p>{item.description}</p>
        </div>
        <span className="state-label">Integration pending</span>
      </div>
      {children ?? (
        <div className="drl-module-empty" role="status">
          <strong>{item.label} is not connected yet.</strong>
          <p>
            This {modeName} workspace is reserved for verified competition data and authorised actions.
            No sample scores, player statistics, standings or transactions are being fabricated.
          </p>
        </div>
      )}
    </section>
  );
}
