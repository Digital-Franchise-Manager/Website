export type SectionId = "overview" | "franchise" | "stadium" | "drl" | "account";

const items: { id: SectionId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "franchise", label: "Franchise HQ", icon: "▦" },
  { id: "stadium", label: "Stadium", icon: "▥" },
  { id: "drl", label: "Digital Rugby League", icon: "◎" },
  { id: "account", label: "Account", icon: "◉" },
];

type Props = {
  active: SectionId;
  onNavigate: (section: SectionId) => void;
};

export default function Navigation({ active, onNavigate }: Props) {
  return (
    <nav className="primary-navigation" aria-label="Primary navigation">
      {items.map((item) => (
        <button
          className={active === item.id ? "nav-item nav-item-active" : "nav-item"}
          key={item.id}
          onClick={() => onNavigate(item.id)}
          type="button"
          aria-current={active === item.id ? "page" : undefined}
        >
          <span className="nav-icon" aria-hidden="true">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
