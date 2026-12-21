export type SectionId = "overview" | "franchise" | "stadium" | "drl" | "account";

type Props = {
  active: SectionId;
  onNavigate: (section: SectionId) => void;
};

export default function Navigation({ active, onNavigate }: Props) {
  const franchiseActive = active === "franchise" || active === "stadium" || active === "drl";

  return (
    <nav className="primary-navigation" aria-label="Primary navigation">
      <button
        className={active === "overview" ? "nav-item nav-item-active" : "nav-item"}
        onClick={() => onNavigate("overview")}
        type="button"
        aria-current={active === "overview" ? "page" : undefined}
      >
        <span className="nav-icon" aria-hidden="true">⌂</span>
        <span>Overview</span>
      </button>
      <div className="nav-group">
        <button
          className={franchiseActive ? "nav-item nav-item-active" : "nav-item"}
          onClick={() => onNavigate("franchise")}
          type="button"
          aria-current={active === "franchise" ? "page" : undefined}
        >
          <span className="nav-icon" aria-hidden="true">▦</span>
          <span>Franchise HQ</span>
        </button>
        <button
          className={active === "stadium" ? "nav-item nav-subitem nav-item-active" : "nav-item nav-subitem"}
          onClick={() => onNavigate("stadium")}
          type="button"
          aria-current={active === "stadium" ? "page" : undefined}
        >
          <span className="nav-subitem-marker" aria-hidden="true">↳</span>
          <span>Stadium</span>
        </button>
        <button
          className={active === "drl" ? "nav-item nav-subitem nav-item-active" : "nav-item nav-subitem"}
          onClick={() => onNavigate("drl")}
          type="button"
          aria-current={active === "drl" ? "page" : undefined}
        >
          <span className="nav-subitem-marker" aria-hidden="true">↳</span>
          <span>Digital Rugby League</span>
        </button>
      </div>
      <button
        className={active === "account" ? "nav-item nav-item-active" : "nav-item"}
        onClick={() => onNavigate("account")}
        type="button"
        aria-current={active === "account" ? "page" : undefined}
      >
        <span className="nav-icon" aria-hidden="true">◉</span>
        <span>Account</span>
      </button>
    </nav>
  );
}
