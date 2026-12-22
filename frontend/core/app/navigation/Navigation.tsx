export type SectionId = "overview" | "franchise" | "stadium" | "drl" | "account";

type Props = {
  active: SectionId | null;
  onNavigate: (section: SectionId) => void;
};

export default function Navigation({ active, onNavigate }: Props) {
  const items: { id: SectionId; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "franchise", label: "Franchise HQ", icon: "▦" },
    { id: "stadium", label: "Stadium", icon: "▤" },
    { id: "drl", label: "DRL", icon: "◎" },
    { id: "account", label: "Account", icon: "◉" },
  ];

  return (
    <nav className="primary-navigation" aria-label="Primary navigation">
      {items.map((item) => (
        <button
          key={item.id}
          className={active === item.id ? "nav-item nav-item-active" : "nav-item"}
          onClick={() => onNavigate(item.id)}
          type="button"
          aria-current={active === item.id ? "page" : undefined}
          title={item.label}
        >
          <span className="nav-icon" aria-hidden="true">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
