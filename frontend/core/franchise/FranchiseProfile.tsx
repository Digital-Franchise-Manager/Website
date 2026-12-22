import type { FranchiseProfileProps } from "./franchise.types";
import { StatusPill } from "../../components/ui/Primitives";

export default function FranchiseProfile({ franchise, onEdit }: FranchiseProfileProps) {
  const initials = `${franchise.primaryName} ${franchise.secondaryName}`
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
        <StatusPill tone="preview">Unsaved Preview</StatusPill>
      </div>

      <div className="franchise-profile-panel">
        <div className="initial-badge" aria-hidden="true">{initials || "FC"}</div>
        <div className="franchise-profile-copy">
          <p className="eyebrow">PUBLIC IDENTITY</p>
          <h3>{franchise.displayName}</h3>
          <p>Abbreviation: {franchise.abbreviation}</p>
          <p>Primary: {franchise.primaryColour} · Secondary: {franchise.secondaryColour}</p>
          <p>No franchise identifier, ownership assignment or official creation date has been issued.</p>
        </div>
      </div>

      <div className="franchise-next-steps">
        <h3>Next stages</h3>
        <ul>
          <li>Connect the approved authenticated application session.</li>
          <li>Submit the identity through the trusted server boundary.</li>
          <li>Verify ownership and official persistence through JARVIS.</li>
        </ul>
      </div>

      <button className="secondary-action" type="button" onClick={onEdit}>
        Edit franchise identity
      </button>

      <p className="footnote">
        Session-only preview. Refreshing or leaving this page clears the draft.
      </p>
    </section>
  );
}
