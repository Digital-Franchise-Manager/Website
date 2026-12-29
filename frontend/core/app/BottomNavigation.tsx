export const DFM_QUICK_NAVIGATION = [
  { id: "hq", label: "Franchise HQ", path: "/hq", icon: "⌂" },
  { id: "inbox", label: "Inbox", path: "/inbox", icon: "✉" },
  { id: "match-centre", label: "Match Centre", path: "/match-centre", icon: "◉" },
  { id: "competition", label: "Competition", path: "/competition", icon: "◎" },
] as const;

type BottomNavigationProps = {
  activePath: string;
  onNavigate: (path: string) => void;
};

function isActive(path: string, activePath: string): boolean {
  if (path === "/hq") return activePath === "/hq" || activePath.startsWith("/hq/");
  if (path === "/competition") return activePath === "/competition" || activePath === "/drl" || activePath.startsWith("/drl/");
  return activePath === path;
}

export default function BottomNavigation({ activePath, onNavigate }: BottomNavigationProps) {
  return <nav className="primary-navigation" aria-label="Main navigation">
    {DFM_QUICK_NAVIGATION.map((item) => {
      const active = isActive(item.path, activePath);
      return <button
        key={item.id}
        className={active ? "nav-item nav-item-active" : "nav-item"}
        type="button"
        aria-current={active ? "page" : undefined}
        onClick={() => onNavigate(item.path)}
      >
        <span className="nav-icon" aria-hidden="true">{item.icon}</span>
        <span className="nav-label">{item.label}</span>
      </button>;
    })}
  </nav>;
}
