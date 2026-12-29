import { useState } from "react";

type NavigationProps = {
  activePath: string;
  onNavigate: (path: string) => void;
};

const desktopItems = [
  { path: "/", label: "Dashboard", icon: "⌂" },
  { path: "/drl/team", label: "Team Management", icon: "♟" },
  { path: "/drl/competition", label: "Competition", icon: "◎" },
  { path: "/hq", label: "Franchise Development", icon: "▦" },
  { path: "/hq/treasury", label: "Finances", icon: "$" },
  { path: "/hq/workforce", label: "Staff & Operations", icon: "♙" },
  { path: "/hq/progression", label: "Rankings", icon: "♜" },
  { path: "/hq/administration", label: "Club Administration", icon: "⚙" },
] as const;

const mobileItems = [
  { path: "/", label: "Home", icon: "⌂" },
  { path: "/drl/team", label: "Team", icon: "♟" },
  { path: "/drl/competition", label: "Compete", icon: "◎" },
  { path: "/hq", label: "Develop", icon: "▦" },
] as const;

const moreItems = [
  { path: "/hq/treasury", label: "Finances", description: "Treasury, bills and financial records" },
  { path: "/hq/workforce", label: "Staff & Operations", description: "Recruitment and franchise workforce" },
  { path: "/hq/progression", label: "Rankings", description: "Franchise rank and progression" },
  { path: "/account", label: "Settings", description: "Account and profile settings" },
] as const;

function isActive(activePath: string, path: string) {
  if (path === "/" || path === "/hq") return activePath === path;
  if (path === "/drl/team") return activePath === "/drl/team";
  if (path === "/drl/competition") return activePath === "/drl/competition" || activePath === "/drl";
  return activePath === path || activePath.startsWith(path + "/");
}

export default function Navigation({ activePath, onNavigate }: NavigationProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = moreItems.some((item) => isActive(activePath, item.path));

  function go(path: string) {
    setMoreOpen(false);
    onNavigate(path);
  }

  return (
    <>
      <nav className="primary-navigation primary-navigation-desktop" aria-label="Primary navigation">
        {desktopItems.map((item) => {
          const active = isActive(activePath, item.path);
          return (
            <button key={item.path} type="button" className={active ? "nav-item nav-item-active" : "nav-item"}
              onClick={() => go(item.path)} aria-current={active ? "page" : undefined} title={item.label}>
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <nav className="primary-navigation primary-navigation-mobile" aria-label="Mobile navigation">
        {mobileItems.map((item) => {
          const active = isActive(activePath, item.path);
          return (
            <button key={item.path} type="button" className={active ? "nav-item nav-item-active" : "nav-item"}
              onClick={() => go(item.path)} aria-current={active ? "page" : undefined} title={item.label}>
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
        <button type="button" className={moreActive || moreOpen ? "nav-item nav-item-active nav-more-trigger" : "nav-item nav-more-trigger"}
          onClick={() => setMoreOpen((open) => !open)} aria-expanded={moreOpen} aria-controls="mobile-more-navigation">
          <span className="nav-icon" aria-hidden="true">•••</span><span className="nav-label">More</span>
        </button>
      </nav>

      {moreOpen ? (
        <div className="nav-more-layer">
          <button className="nav-more-backdrop" type="button" aria-label="Close more navigation" onClick={() => setMoreOpen(false)} />
          <section className="nav-more-panel" id="mobile-more-navigation" aria-label="More navigation">
            <div className="nav-more-heading"><div><span className="eyebrow">DFM WORKSPACES</span><h2>More</h2></div>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close menu">×</button>
            </div>
            {moreItems.map((item) => {
              const active = isActive(activePath, item.path);
              return <button key={item.path} type="button" className={active ? "nav-more-item active" : "nav-more-item"} aria-current={active ? "page" : undefined} onClick={() => go(item.path)}>
                <span><strong>{item.label}</strong><small>{item.description}</small></span><span aria-hidden="true">→</span>
              </button>;
            })}
          </section>
        </div>
      ) : null}
    </>
  );
}
