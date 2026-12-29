type NavigationProps = { activePath: string; onNavigate: (path: string) => void };

const items = [
  { path: "/hq", label: "Franchise HQ", icon: "⌂" },
  { path: "/inbox", label: "Inbox", icon: "✉" },
  { path: "/drl/match-centre", label: "Match Centre", icon: "◉" },
  { path: "/drl/competitions", label: "Competition", icon: "🏆" },
] as const;

function isActive(activePath: string, path: string) {
  if (path === "/hq") return activePath === "/hq" || activePath.startsWith("/hq/");
  if (path === "/inbox") return activePath === "/inbox";
  if (path === "/drl/match-centre") return activePath === "/drl/match-centre";
  return activePath === "/drl/competitions" || activePath === "/drl";
}

export default function Navigation({ activePath, onNavigate }: NavigationProps) {
  return <nav className="primary-navigation" aria-label="Quick navigation">
    {items.map(item => {
      const active = isActive(activePath, item.path);
      return <button key={item.path} type="button" className={active ? "nav-item nav-item-active" : "nav-item"} onClick={() => onNavigate(item.path)} aria-current={active ? "page" : undefined} title={item.label}>
        <span className="nav-icon" aria-hidden="true">{item.icon}</span><span className="nav-label">{item.label}</span>
      </button>;
    })}
  </nav>;
}
