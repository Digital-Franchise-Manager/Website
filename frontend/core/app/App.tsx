import { useState } from "react";
import Navigation, { type SectionId } from "./navigation/Navigation";
import FranchiseOverview from "../franchise";
import IdentityOverview from "../identity";
import ProtectedRoute from "../identity/ProtectedRoute";
import DrlGateway from "../sports/drl";
import StadiumPage from "../stadium/StadiumPage";

const sectionTitles: Record<SectionId, string> = {
  overview: "Command centre",
  franchise: "Franchise HQ",
  drl: "Digital Rugby League",
  account: "Account",
  stadium: "Stadium Management",
};

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand-lockup" href="#overview" onClick={() => setActiveSection("overview")}>
          <span className="brand-mark">DFM</span>
          <span className="brand-name">DIGITAL FRANCHISE MANAGER</span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <Navigation active={activeSection} onNavigate={setActiveSection} />
        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>Foundation build</span>
          <span className="version-tag">0.1</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">DIGITAL FRANCHISE MANAGER</p>
            <h1>{sectionTitles[activeSection]}</h1>
          </div>
          <div className="topbar-meta">
            <span className="environment-label">FOUNDATION</span>
            <button className="avatar-button" type="button" aria-label="Open account" onClick={() => setActiveSection("account")}>DF</button>
          </div>
        </header>

        {activeSection === "overview" ? (
          <section className="page-content">
            <div className="welcome-panel">
              <div className="welcome-copy">
                <p className="eyebrow">YOUR ORGANISATION. YOUR COMPETITIONS.</p>
                <h2>Build your franchise.<br /><span>Compete on your terms.</span></h2>
                <p className="welcome-description">
                  One home for franchise management and independent digital sports competitions.
                </p>
              </div>
              <div className="welcome-emblem" aria-hidden="true"><span>DFM</span><i /></div>
            </div>

            <div className="section-heading">
              <div><p className="eyebrow">PLATFORM AREAS</p><h2>Choose your workspace</h2></div>
              <span className="muted-copy">Foundation preview</span>
            </div>

            <div className="workspace-grid">
              <button className="workspace-card" onClick={() => setActiveSection("franchise")} type="button">
                <span className="card-kicker">01 / ORGANISATION</span><span className="card-icon">⌂</span>
                <strong>Franchise HQ</strong>
                <span className="card-description">Identity, facilities, assets, staff and franchise operations.</span>
                <span className="card-link">Open workspace <b>↗</b></span>
              </button>
              <button className="workspace-card" onClick={() => setActiveSection("drl")} type="button">
                <span className="card-kicker">02 / SPORTS</span><span className="card-icon">◎</span>
                <strong>Digital Rugby League</strong>
                <span className="card-description">Enter the separate Classic Cup and Draft Premiership systems.</span>
                <span className="card-link">Open gateway <b>↗</b></span>
              </button>
              <button className="workspace-card workspace-card-muted" onClick={() => setActiveSection("account")} type="button">
                <span className="card-kicker">03 / PERSONAL</span><span className="card-icon">◉</span>
                <strong>Account & identity</strong>
                <span className="card-description">Account security and private profile settings.</span>
                <span className="card-link">View account <b>↗</b></span>
              </button>
            </div>

            <div className="notice-panel">
              <span className="notice-symbol">i</span>
              <div><strong>Development foundation</strong><p>Authentication and private account-profile provisioning are implemented. Production environment configuration and the franchise API integration must still be verified before the platform is considered operational.</p></div>
            </div>
          </section>
        ) : null}

        {activeSection === "franchise" ? (
          <ProtectedRoute><FranchiseOverview /></ProtectedRoute>
        ) : null}
        {activeSection === "drl" ? <DrlGateway /> : null}
        {activeSection === "account" ? <IdentityOverview /> : null}
        {activeSection === "stadium" ? <ProtectedRoute><section className="page-content"><StadiumPage /></section></ProtectedRoute> : null}
      </main>
    </div>
  );
}
