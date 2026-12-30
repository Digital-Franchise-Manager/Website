import { useEffect, useState } from "react";
import type { SectionId } from "./navigation/navigation.types";
import FranchiseOverview from "../franchise";
import IdentityOverview from "../identity";
import ProtectedRoute from "../identity/ProtectedRoute";
import DrlGateway from "../sports/drl";
import DrlMatchCentre from "../sports/drl/DrlMatchCentre";
import type { DrlCompetitionMode, DrlCompetitionSection } from "../sports/drl/DrlCompetitionNavigation";
import StadiumPage from "../stadium/StadiumPage";
import CoachesLounge from "../coaches-lounge/CoachesLounge";
import PublicLanding from "./PublicLanding";
import WorkforceManagement from "../franchise/workforce/WorkforceManagement";
import LogoStudio from "../franchise/logo-studio/LogoStudio";
import StatCentre from "../franchise/StatCentre";
import ConstructionStudio from "../franchise/ConstructionStudio";
import { isFranchiseHqPath, normaliseAppPath, resolveFranchiseHqRoute } from "../franchise/hqRoutes";
import { useAuth } from "../identity/AuthProvider";
import BottomNavigation from "./BottomNavigation";

type AppSection = SectionId | "coaches" | "workforce" | "match-centre";
const sectionPaths: Record<AppSection, string> = { overview: "/", franchise: "/hq", stadium: "/stadium", drl: "/drl", account: "/account", coaches: "/inbox", workforce: "/hq/workforce", "match-centre": "/match-centre" };
function sectionFromPath(path: string): AppSection | null {
  const normalised = normaliseAppPath(path);
  const exact = (Object.entries(sectionPaths) as [AppSection, string][]).find(([, route]) => route === normalised)?.[0];
  if (exact) return exact;
  if (normalised === "/inbox") return "coaches";
  if (normalised === "/competition" || normalised.startsWith("/competition/")) return "drl";
  if (normalised === "/match-centre") return "match-centre";
  if (normalised.startsWith("/drl/")) return "drl";
  if (isFranchiseHqPath(normalised)) return normalised === "/hq/workforce" ? "workforce" : "franchise";
  return null;
}
const sectionTitles: Record<AppSection, string> = { overview: "DFM overview", franchise: "Franchise HQ", drl: "Digital Rugby League", account: "Account", stadium: "Stadium", coaches: "Coaches Lounge", workforce: "Workforce Management", "match-centre": "Match Centre" };
const contextLabels: Record<AppSection, string> = { overview: "PLATFORM OVERVIEW", franchise: "HQ TREASURY", stadium: "STADIUM FINANCES", drl: "CHOOSE COMPETITION MODE", account: "ACCOUNT", coaches: "MESSAGES", workforce: "FRANCHISE WORKFORCE", "match-centre": "LIVE MATCH" };

function AuthenticatedWorkspace({ userId }: { userId: string }) {
  const [activePath, setActivePath] = useState(() => window.location.pathname || "/");
  const [activeSection, setActiveSection] = useState<AppSection>(() => sectionFromPath(window.location.pathname || "/") ?? "overview");
  const [drlView, setDrlView] = useState<"gateway" | "classic" | "draft" | "recruitment">("gateway");
  const [selectedDrlMode, setSelectedDrlMode] = useState<DrlCompetitionMode>("classic");
  const [matchCentreSection, setMatchCentreSection] = useState<DrlCompetitionSection>("fixture");
  function navigatePath(nextPath: string) {
    const normalised = normaliseAppPath(nextPath);
    if (window.location.pathname !== normalised) window.history.pushState({}, "", normalised);
    setActivePath(normalised); setActiveSection(sectionFromPath(normalised) ?? "overview");
  }
  function navigate(section: AppSection) {
    navigatePath(sectionPaths[section]);
  }
  useEffect(() => {
    function syncLocation() {
      const path = window.location.pathname || "/";
      setActivePath(path); setActiveSection(sectionFromPath(path) ?? "overview");
    }
    window.addEventListener("popstate", syncLocation);
    return () => window.removeEventListener("popstate", syncLocation);
  }, []);
  const hqRoute = resolveFranchiseHqRoute(activePath);
  const routeImplemented = sectionFromPath(activePath) !== null && (!hqRoute || hqRoute.status === "implemented-preview");
  const pageTitle = hqRoute?.label ?? sectionTitles[activeSection];
  const activeContext = activeSection === "drl" ? drlView === "classic" ? "CLASSIC BANK · LOCAL PREVIEW" : drlView === "draft" ? "DRAFT ALLOCATION · NO BANK" : drlView === "recruitment" ? "DRL RECRUITMENT" : contextLabels.drl : activeSection === "match-centre" ? selectedDrlMode === "classic" ? "CLASSIC CUP · MATCH CENTRE" : "DRAFT PREMIERSHIP · MATCH CENTRE" : contextLabels[activeSection];
  const breadcrumb = hqRoute && activePath !== "/hq" ? `Franchise HQ / ${hqRoute.label}` : activeSection === "stadium" ? "Franchise HQ / Stadium" : activeSection === "coaches" ? "Platform / Coaches Lounge" : `Platform / ${sectionTitles[activeSection]}`;
  return <div className="app-shell">
    <main className="main-panel">
      <header className="topbar">
        <div className="topbar-heading"><button className="brand-lockup brand-home-button" type="button" onClick={() => navigate("overview")} aria-label="Return to DFM overview"><span className="brand-mark">DFM</span><span className="brand-name">DIGITAL FRANCHISE MANAGER</span></button><div className="topbar-title-group"><p className="breadcrumb">{breadcrumb}</p><h1>{pageTitle}</h1></div></div>
        <div className="topbar-meta"><span className="environment-label">LOCAL PREVIEW</span><span className="context-label"><span className="context-indicator" />{activeContext}</span><button className="avatar-button" type="button" aria-label="Open account" onClick={() => navigate("account")}>◉</button></div>
      </header>
      {!routeImplemented ? <section className="page-content route-placeholder" aria-labelledby="route-placeholder-title"><p className="eyebrow">DFM v3.0 ROUTE</p><h2 id="route-placeholder-title">This workspace is specified, but not implemented yet.</h2><p className="intro-copy">The route <code>{activePath}</code> is part of the DFM-WAS-001 architecture target. Its production workflow, server contracts and permissions must be implemented and verified before it is presented as operational.</p><p className="footnote">Local preview — no live workflow or data operation is available at this destination.</p><button className="secondary-action" type="button" onClick={() => navigate("overview")}>Return to DFM overview</button></section> : null}
      {routeImplemented && activeSection === "overview" ? <section className="page-content landing-page">
        <div className="landing-hero"><div className="landing-hero-copy"><p className="eyebrow landing-eyebrow">ONE PLATFORM. YOUR FRANCHISE. YOUR GAME.</p><h2>Build your world.<br /><span>Run your franchise.</span></h2><p className="landing-description">Digital Franchise Manager brings franchise operations and digital sports competitions together in one organised platform.</p><div className="landing-actions"><button className="landing-primary" type="button" onClick={() => navigate("franchise")}>Explore Franchise HQ <span aria-hidden="true">↗</span></button><button className="landing-secondary" type="button" onClick={() => navigate("drl")}>Enter Digital Rugby League <span aria-hidden="true">→</span></button></div></div><div className="landing-visual" aria-hidden="true"><div className="landing-orbit landing-orbit-outer" /><div className="landing-orbit landing-orbit-inner" /><div className="landing-monogram">DFM</div><span className="landing-visual-caption">DIGITAL FRANCHISE<br />MANAGER</span><span className="landing-accent landing-accent-one" /><span className="landing-accent landing-accent-two" /></div><div className="landing-hero-index"><span>01</span><span>PLATFORM OVERVIEW</span></div></div>
        <div className="landing-section-intro"><div><p className="eyebrow">THE DFM ECOSYSTEM</p><h2>Everything starts with your franchise.</h2></div><p>Move between your organisation, facilities and competitions without mixing their separate operations.</p></div>
        <div className="landing-feature-grid">
          <button className="landing-feature-card" type="button" onClick={() => navigate("franchise")}><span className="landing-feature-top"><span>01 / ORGANISATION</span><span className="landing-feature-icon" aria-hidden="true">⌂</span></span><span className="landing-feature-title">Franchise HQ</span><span className="landing-feature-description">Establish and manage your franchise identity, people, assets and operations.</span><span className="landing-feature-link">Explore Franchise HQ <b aria-hidden="true">↗</b></span></button>
          <button className="landing-feature-card" type="button" onClick={() => navigate("stadium")}><span className="landing-feature-top"><span>02 / FRANCHISE FACILITIES</span><span className="landing-feature-icon" aria-hidden="true">▥</span></span><span className="landing-feature-title">Stadium Management</span><span className="landing-feature-description">Manage your franchise stadium, grandstands, amenities and facilities within Franchise HQ.</span><span className="landing-feature-link">Open Franchise HQ stadium <b aria-hidden="true">↗</b></span></button>
          <button className="landing-feature-card" type="button" onClick={() => navigate("drl")}><span className="landing-feature-top"><span>03 / COMPETITION</span><span className="landing-feature-icon" aria-hidden="true">◎</span></span><span className="landing-feature-title">Digital Rugby League</span><span className="landing-feature-description">Access the independent Classic Cup and Draft Premiership experiences.</span><span className="landing-feature-link">Enter DRL <b aria-hidden="true">↗</b></span></button>
          <button className="landing-feature-card" type="button" onClick={() => navigate("coaches")}><span className="landing-feature-top"><span>04 / COMMUNICATIONS</span><span className="landing-feature-icon" aria-hidden="true">✉</span></span><span className="landing-feature-title">Coaches Lounge</span><span className="landing-feature-description">Review personal, franchise and competition messages, trade requests and match alerts.</span><span className="landing-feature-link">Open Coaches Lounge <b aria-hidden="true">↗</b></span></button>
        </div>
        <div className="landing-competition-strip"><div><p className="eyebrow">TWO DISTINCT GAME MODES</p><h2>Classic stays Classic. Draft stays Draft.</h2><p>Each competition mode has its own rules, roster management and competition systems.</p></div><div className="landing-mode-tags"><span>CLASSIC CUP</span><span>DRAFT PREMIERSHIP</span></div></div>
        <p className="landing-disclaimer">DFM is under development. Some areas are previews and may not yet be connected to live platform data or operational services.</p>
      </section> : null}
      {routeImplemented && activeSection === "franchise" && hqRoute?.id === "logo-studio" ? <ProtectedRoute><LogoStudio /></ProtectedRoute> : null}
      {routeImplemented && activeSection === "franchise" && hqRoute?.id === "stat-centre" ? <ProtectedRoute><StatCentre /></ProtectedRoute> : null}
      {routeImplemented && activeSection === "franchise" && hqRoute?.id === "construction" ? <ProtectedRoute><section className="page-content"><ConstructionStudio franchiseId={userId} /></section></ProtectedRoute> : null}
      {routeImplemented && activeSection === "franchise" && hqRoute?.id === "dashboard" ? <ProtectedRoute><FranchiseOverview /><section className="page-content"><div className="hq-construction-entry"><div><p className="eyebrow">FRANCHISE PROPERTY DEVELOPMENT</p><h2>Explore your 3D precinct</h2><p>Open the interactive construction editor and detailed rugby league facility masterplan.</p></div><button type="button" className="secondary-action" onClick={() => navigatePath("/hq/construction")}>Open Construction & Development ↗</button></div></section></ProtectedRoute> : null}
      {routeImplemented && activeSection === "franchise" && hqRoute?.id !== "logo-studio" && hqRoute?.id !== "stat-centre" && hqRoute?.id !== "construction" && hqRoute?.id !== "dashboard" ? <ProtectedRoute><FranchiseOverview /></ProtectedRoute> : null}
      {routeImplemented && activeSection === "workforce" ? <ProtectedRoute><WorkforceManagement /></ProtectedRoute> : null}
      {routeImplemented && activeSection === "drl" ? <DrlGateway initialView={activePath === "/competition/classic" ? "classic" : activePath === "/competition/draft" ? "draft" : "gateway"} onOpenCoachesLounge={() => navigate("coaches")} onContextChange={view => { setDrlView(view); if (view === "classic" || view === "draft") setSelectedDrlMode(view); navigatePath(view === "classic" || view === "draft" ? `/competition/${view}` : "/competition"); }} /> : null}
      {routeImplemented && activeSection === "match-centre" ? <section className="page-content"><div className="drl-workspace-actions"><button className="back-link" type="button" onClick={() => navigatePath("/competition")}>← Choose competition</button><span className="state-label">{selectedDrlMode === "classic" ? "CLASSIC CUP" : "DRAFT PREMIERSHIP"}</span></div><DrlMatchCentre mode={selectedDrlMode} section={matchCentreSection} onSectionChange={setMatchCentreSection} /></section> : null}
      {routeImplemented && activeSection === "account" ? <IdentityOverview /> : null}
      {routeImplemented && activeSection === "stadium" ? <ProtectedRoute><section className="page-content"><StadiumPage /></section></ProtectedRoute> : null}
      {routeImplemented && activeSection === "coaches" ? <CoachesLounge /> : null}
    </main>
    <BottomNavigation activePath={activePath} onNavigate={navigatePath} />
  </div>;
}
export default function App() {
  const { session, isLoading } = useAuth();
  if (isLoading) return <div className="public-loading" role="status">Preparing your DFM experience…</div>;
  if (!session) return <PublicLanding />;
  return <ProtectedRoute><AuthenticatedWorkspace userId={session.user.id} /></ProtectedRoute>;
}
