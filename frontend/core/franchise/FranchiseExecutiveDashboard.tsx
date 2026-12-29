import { useState } from "react";
import "./franchise-executive-dashboard.css";

export default function FranchiseExecutiveDashboard() {
  const [detailsVisible, setDetailsVisible] = useState(false);

  return (
    <section className="hq-dashboard" aria-labelledby="hq-dashboard-title">
      <div className="hq-dashboard-heading">
        <div>
          <p className="hq-eyebrow">FRANCHISE HQ · EXECUTIVE OFFICE</p>
          <h2 id="hq-dashboard-title">Executive Dashboard</h2>
          <p className="hq-dashboard-muted">Your franchise operating position and development workspace.</p>
        </div>
      </div>

      <section className="hq-dashboard-message" role="status">
        <strong>Live dashboard data is temporarily paused</strong>
        <p>
          The existing HQ state endpoint also updates elapsed construction inventory.
          It is therefore not a read-only dashboard request and must not run automatically
          when this page opens.
        </p>
        <p className="hq-dashboard-muted">
          No balances, rankings, staff counts, holdings or financial figures are being
          invented or substituted while a dedicated read-only dashboard contract is unavailable.
        </p>
        <button
          type="button"
          className="hq-dashboard-refresh"
          aria-expanded={detailsVisible}
          onClick={() => setDetailsVisible(value => !value)}
        >
          {detailsVisible ? "Hide technical detail" : "Why is live data paused?"}
        </button>
        {detailsVisible ? (
          <div className="hq-dashboard-technical">
            <p><strong>Current dependency:</strong> <code>dfm_franchise_hq_state()</code></p>
            <p>
              Repository security review confirms this RPC can change construction status.
              A dedicated read-only projection must be verified before it is used for
              automatic dashboard loading.
            </p>
            <p>Production database and infrastructure have not been changed.</p>
          </div>
        ) : null}
      </section>

      <div className="hq-dashboard-next">
        <p className="hq-eyebrow">NEXT IMPLEMENTATION</p>
        <h3>Connect the executive view to a read-only HQ contract</h3>
        <p>
          The next backend stage must return owner-scoped dashboard fields without
          settling finance, changing inventory, posting ledger entries or mutating
          any other franchise state.
        </p>
      </div>
    </section>
  );
}
