import { useState } from "react";
import Navigation, { type SectionId } from "./navigation/Navigation";
import PublicLanding from "./PublicLanding";
import FranchiseOverview from "../franchise";
import IdentityOverview from "../identity";
import ProtectedRoute from "../identity/ProtectedRoute";
import { useAuth } from "../identity/AuthProvider";
import DrlGateway from "../sports/drl";
import StadiumPage from "../stadium/StadiumPage";

const sectionTitles: Record<SectionId, string> = {
  overview: "Overview",
  franchise: "Franchise HQ",
  drl: "Digital Rugby League",
  account: "Account",
  stadium: "Stadium Management",
};

function AuthenticatedWorkspace() {
  const [activeSection, setActiveSection] = useState<SectionId>("franchise");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand-lockup" href="#franchise" onClick={() => setActiveSection("franchise")}>
          <span className="brand-mark">DFM</span>
          <span className="brand-name">DIGITAL FRANCHISE MANAGER</span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <Navigation active={activeSection} onNavigate={setActiveSection} />
        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>Franchise workspace</span>
          <span className="version-tag">DFM</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">DIGITAL FRANCHISE MANAGER</p>
            <h1>{sectionTitles[activeSection]}</h1>
          </div>
          <div className="topbar-meta">
            <span className="environment-label">WORKSPACE</span>
            <button className="avatar-button" type="button" aria-label="Open account" onClick={() => setActiveSection("account")}>DF</button>
          </div>
        </header>

        {activeSection === "overview" ? (
          <section className="page-content">
            <div className="welcome-panel">
              <div className="welcome-copy">
                <p className="eyebrow">YOUR ORGANISATION. YOUR COMPETITIONS.</p>
                <h2>Build your franchise.<br /><span>Compete on your terms.</span></h2>
                <p className="welcome-description">One home for franchise management and independent digital sports competitions.</p>
              </div>
              <div className="welcome-emblem" aria-hidden="true"><span>DFM</span><i /></div>
            </div>
            <div className="section-heading">
              <div><p className="eyebrow">PLATFORM AREAS</p><h2>Choose your workspace</h2></div>
              <span className="muted-copy">Franchise workspace</span>
            </div>
            <div className="workspace-grid">
              <button className="workspace-card" onClick={() => setActiveSection("franchise")} type="button">
                <span className="card-kicker">01 / ORGANISATION</span><span className="card-icon">⌂</span>
                <strong>Franchise HQ</strong><span className="card-description">Identity, facilities, assets, staff and franchise operations.</span>
                <span className="card-link">Open workspace <b>↗</b></span>
              </button>
              <button className="workspace-card" onClick={() => setActiveSection("stadium")} type="button">
                <span className="card-kicker">02 / VENUE</span><span className="card-icon">▥</span>
                <strong>Stadium</strong><span className="card-description">Stadium development, facilities and venue management.</span>
                <span className="card-link">Open workspace <b>↗</b></span>
              </button>
              <button className="workspace-card" onClick={() => setActiveSection("drl")} type="button">
                <span className="card-kicker">03 / SPORTS</span><span className="card-icon">◎</span>
                <strong>Digital Rugby League</strong><span className="card-description">Enter the separate Classic Cup and Draft Premiership systems.</span>
                <span className="card-link">Open gateway <b>↗</b></span>
              </button>
            </div>
          </section>
        ) : null}

        {activeSection === "franchise" ? <FranchiseOverview /> : null}
        {activeSection === "drl" ? <DrlGateway /> : null}
        {activeSection === "account" ? <IdentityOverview /> : null}
        {activeSection === "stadium" ? <section className="page-content"><StadiumPage /></section> : null}
      </main>
    </div>
  );
}

export default function App() {
  const { session, isLoading } = useAuth();
  const [accessRequested, setAccessRequested] = useState(false);

  if (isLoading) return <div className="public-loading" role="status">Preparing your DFM experience…</div>;
  if (!session && !accessRequested) return <PublicLanding onAccess={() => setAccessRequested(true)} />;

  return <ProtectedRoute><AuthenticatedWorkspace /></ProtectedRoute>;
}
