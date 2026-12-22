import { useId, type ReactNode } from "react";

export type StatusTone = "success" | "pending" | "warning" | "danger" | "neutral" | "preview" | "readonly" | "final" | "unconfigured" | "provisional";

type StatusPillProps = {
  children: ReactNode;
  tone?: StatusTone;
  className?: string;
};

export function StatusPill({ children, tone = "neutral", className = "" }: StatusPillProps) {
  return <span className={`ui-status-pill ui-status-${tone} ${className}`.trim()}>{children}</span>;
}

type CardProps = {
  children: ReactNode;
  title?: string;
  eyebrow?: string;
  description?: string;
  className?: string;
};

export function Card({ children, title, eyebrow, description, className = "" }: CardProps) {
  return (
    <article className={`ui-card ${className}`.trim()}>
      {eyebrow ? <p className="ui-card-eyebrow">{eyebrow}</p> : null}
      {title ? <h3 className="ui-card-title">{title}</h3> : null}
      {description ? <p className="ui-card-description">{description}</p> : null}
      {children}
    </article>
  );
}

export function KpiTile({ label, value, note, tone = "default" }: { label: string; value: ReactNode; note?: string; tone?: "default" | "success" | "warning" }) {
  return (
    <article className={`ui-kpi-tile ui-kpi-${tone}`}>
      <span className="ui-kpi-label">{label}</span>
      <strong className="ui-kpi-value">{value}</strong>
      {note ? <small className="ui-kpi-note">{note}</small> : null}
    </article>
  );
}

export function SegmentedTabs({ options, value, onChange, label }: { options: { value: string; label: string }[]; value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div className="ui-segmented-tabs" role="tablist" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" role="tab" aria-selected={value === option.value} className={value === option.value ? "active" : ""} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ title, description, icon = "—", children }: { title: string; description: string; icon?: string; children?: ReactNode }) {
  return (
    <div className="ui-empty-state">
      <span className="ui-empty-icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}

export function Skeleton({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`ui-skeleton-group ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: Math.max(1, lines) }, (_, index) => <span className="ui-skeleton-line" key={index} />)}
    </div>
  );
}

export function Drawer({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  if (!open) return null;
  return (
    <div className="ui-drawer-layer">
      <button className="ui-drawer-backdrop" type="button" onClick={onClose} aria-label="Close panel" />
      <section className="ui-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className="ui-drawer-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close panel">×</button>
        </header>
        <div className="ui-drawer-content">{children}</div>
      </section>
    </div>
  );
}
