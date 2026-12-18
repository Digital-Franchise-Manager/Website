import type { FranchiseProfileProps } from "./franchise.types";

export default function FranchiseProfile({ franchise, onEdit }: FranchiseProfileProps) {
  const initials = franchise.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <section className="franchise-workflow" aria-labelledby="franchise-profile-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FRANCHISE PROFILE</p>
          <h2 id="franchise-profile-title">Your organisation preview</h2>
        </div>
        <span className="state-label">Unsaved preview</span>
      </div>

      <div className="franchise-profile-panel">
        <div className="initial-badge" aria-hidden="true">{initials || "FC"}</div>
        <div className="franchise-profile-copy">
          <p className="eyebrow">DISPLAY NAME</p>
          <h3>{franchise.displayName}</h3>
          <p>
            This is the public-facing name preview. No franchise identifier,
            ownership assignment or official creation date has been issued.
          </p>
        </div>
      </div>

      <div className="franchise-next-steps">
        <h3>Next stages</h3>
        <ul>
          <li>Connect the approved authenticated application service.</li>
          <li>Verify ownership and access through the trusted server boundary.</li>
          <li>Persist the franchise record only after the integration is approved.</li>
        </ul>
      </div>

      <button className="secondary-action" type="button" onClick={onEdit}>
        Edit franchise name
      </button>

      <p className="footnote">
        Session-only preview. Refreshing or leaving this page clears the draft.
      </p>
    </section>
  );
}
