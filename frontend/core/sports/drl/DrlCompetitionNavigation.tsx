import type { ReactNode } from "react";

export type DrlCompetitionMode = "classic" | "draft";
export type DrlCompetitionSection = "team" | "results" | "transactions" | "standings" | "settings" | "venues" | "match" | "stats" | "live-match" | "fixture" | "matchups";
type DrlPrimaryArea = "team" | "match-centre" | "marketplace" | "standings" | "settings" | "stat-centre";

const areas: { id: DrlPrimaryArea; label: string; description: string }[] = [
  { id: "team", label: "Team View & Roster", description: "Your complete roster, player cards, selections, player profiles and Assistant Coach." },
  { id: "match-centre", label: "Match Centre", description: "Fixtures, head-to-head matchups, live matches and completed results." },
  { id: "marketplace", label: "Marketplace", description: "Player marketplace, recruitment, waivers, trades and Recruitment Scout." },
  { id: "standings", label: "Standings", description: "Competition ladder and league positions." },
  { id: "stat-centre", label: "Stat Centre", description: "Competition-scoped player, team and match statistics." },
  { id: "settings", label: "Settings", description: "Competition and team preferences." },
];

function areaFor(section: DrlCompetitionSection): DrlPrimaryArea {
  if (section === "team") return "team";
  if (section === "stats") return "stat-centre";
  if (section === "transactions" || section === "venues") return "marketplace";
  if (section === "fixture" || section === "matchups" || section === "live-match" || section === "results" || section === "match") return "match-centre";
  return section === "standings" ? "standings" : "settings";
}

export function DrlCompetitionNavigation({ mode, active, onChange, onOpenInbox }: {
  mode: DrlCompetitionMode;
  active: DrlCompetitionSection;
  onChange: (section: DrlCompetitionSection) => void;
  onOpenInbox?: () => void;
}) {
  const modeLabel = mode === "classic" ? "CLASSIC CUP" : "DRAFT PREMIERSHIP";
  const selectedArea = areaFor(active);
  return (
    <nav className="drl-competition-navigation" aria-label={`${modeLabel} navigation`}>
      <div className="drl-competition-navigation-heading"><span className="eyebrow">{modeLabel}</span><span className="drl-competition-navigation-count">6 areas</span></div>
      <div className="drl-competition-navigation-items">
        {areas.map(area => {
          const selected = selectedArea === area.id;
          const target: DrlCompetitionSection = area.id === "match-centre" ? "fixture" : area.id === "marketplace" ? "transactions" : area.id === "standings" ? "standings" : area.id === "stat-centre" ? "stats" : "settings";
          return <button key={area.id} type="button" className={selected ? "drl-competition-nav-item active" : "drl-competition-nav-item"} onClick={() => onChange(target)} aria-current={selected ? "page" : undefined} title={area.description}><span>{area.label}</span><span className="drl-competition-nav-arrow" aria-hidden="true">→</span></button>;
        })}
        <button type="button" className="drl-competition-nav-item" onClick={onOpenInbox}><span>Inbox</span><span className="drl-competition-nav-arrow" aria-hidden="true">→</span></button>
      </div>
    </nav>
  );
}

export function DrlUnavailableWorkspace({ mode, section, children }: { mode: DrlCompetitionMode; section: DrlCompetitionSection; children?: ReactNode }) {
  const item = areas.find(entry => areaFor(section) === entry.id)!;
  const modeName = mode === "classic" ? "Classic Cup" : "Draft Premiership";
  return <section className="drl-module-workspace" aria-labelledby="drl-module-title"><div className="drl-module-heading"><div><p className="eyebrow">DRL / {mode === "classic" ? "CLASSIC" : "DRAFT"}</p><h2 id="drl-module-title">{item.label}</h2><p>{item.description}</p></div><span className="state-label">Integration pending</span></div>{children ?? <div className="drl-module-empty" role="status"><strong>{item.label} is not connected yet.</strong><p>This {modeName} workspace is reserved for verified competition data and authorised actions. No sample scores, player statistics, standings or transactions are being fabricated.</p></div>}</section>;
}
