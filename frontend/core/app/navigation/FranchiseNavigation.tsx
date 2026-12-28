import { FRANCHISE_HQ_ROUTES, type FranchiseHqRoute } from "../../franchise/hqRoutes";

export default function FranchiseNavigation({ activePath, onNavigate }: {
  activePath: string;
  onNavigate: (path: string) => void;
}) {
  return <nav className="franchise-subnavigation" aria-label="Franchise HQ navigation">
    <span className="franchise-subnavigation-title">FRANCHISE HQ</span>
    {FRANCHISE_HQ_ROUTES.map((item: FranchiseHqRoute) => {
      const active = item.pattern ? item.pattern.test(activePath) : item.path === activePath;
      return <button key={item.id} type="button" className={active ? "franchise-subnav-item active" : "franchise-subnav-item"} aria-current={active ? "page" : undefined} onClick={() => onNavigate(item.path)}>
        <span>{item.label}</span><small>{item.description}</small>
      </button>;
    })}
  </nav>;
}
