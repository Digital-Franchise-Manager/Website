import type { FranchiseNavigationItem } from "./navigation.types";

const items: readonly FranchiseNavigationItem[] = [
  { id: "overview", label: "Franchise overview", description: "Identity, rank and operations" },
  { id: "stadium", label: "Stadium & facilities", description: "Home ground and precinct assets" },\n  { id: "workforce", label: "Workforce", description: "Recruitment, staff and payroll" }
];

export default function FranchiseNavigation({ active, onNavigate }: {
  active: FranchiseNavigationItem["id"];
  onNavigate: (item: FranchiseNavigationItem["id"]) => void;
}) {
  return <nav className="franchise-subnavigation" aria-label="Franchise HQ navigation">
    <span className="franchise-subnavigation-title">FRANCHISE HQ</span>
    {items.map(item => <button key={item.id} type="button" className={active === item.id ? "franchise-subnav-item active" : "franchise-subnav-item"} aria-current={active === item.id ? "page" : undefined} onClick={() => onNavigate(item.id)}>
      <span>{item.label}</span><small>{item.description}</small>
    </button>)}
  </nav>;
}
