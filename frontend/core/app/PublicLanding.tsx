import { useState } from "react";

type Props = { onAccess: () => void };

const features = [
  { number: "01", title: "Franchise management", copy: "Bring your organisation, staff, finances and development plans together in one workspace." },
  { number: "02", title: "Precinct development", copy: "Build a portfolio of franchise-owned properties and manage their progression over time." },
  { number: "03", title: "Stadium operations", copy: "Plan venue development, seating, facilities and the infrastructure behind your club." },
  { number: "04", title: "Digital competitions", copy: "Take part in dedicated sporting competitions with distinct competition formats." }
];

export default function PublicLanding({ onAccess }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  function access() {
    setMenuOpen(false);
    onAccess();
  }

  return (
    <main className="public-site">
      <header className="public-header">
        <a className="public-brand" href="#home" aria-label="Digital Franchise Manager home">
          <span className="public-brand-mark">DFM</span>
          <span className="public-brand-name">DIGITAL FRANCHISE<br />MANAGER</span>
        </a>
        <button className="public-menu-toggle" type="button" aria-expanded={menuOpen}
          aria-controls="public-navigation" aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}>
          <span /><span /><span />
        </button>
        <nav id="public-navigation" className={menuOpen ? "public-navigation public-navigation-open" : "public-navigation"} aria-label="Public navigation">
          <a href="#platform" onClick={() => setMenuOpen(false)}>Platform</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#competitions" onClick={() => setMenuOpen(false)}>Competitions</a>
          <button className="public-signin" type="button" onClick={access}>Sign in <span aria-hidden="true">↗</span></button>
        </nav>
      </header>

      <section className="public-hero" id="home">
        <div className="public-hero-grid" aria-hidden="true" />
        <div className="public-hero-content">
          <p className="public-eyebrow"><span /> THE DIGITAL FRANCHISE PLATFORM</p>
          <h1>Build your franchise.<br /><em>Shape your legacy.</em></h1>
          <p className="public-hero-copy">A connected platform for managing your sporting organisation, developing your franchise and competing across digital sport.</p>
          <div className="public-hero-actions">
            <button className="public-button-primary" type="button" onClick={access}>Enter DFM <span aria-hidden="true">↗</span></button>
            <a className="public-button-secondary" href="#platform">Explore the platform <span aria-hidden="true">↓</span></a>
          </div>
          <div className="public-proof-row">
            <span><b>01</b> ONE FRANCHISE</span>
            <span><b>02</b> CONNECTED OPERATIONS</span>
            <span><b>03</b> DIGITAL COMPETITION</span>
          </div>
        </div>
        <div className="public-hero-art" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-emblem"><span>DFM</span><i>SPORT / BUSINESS / DEVELOPMENT</i></div>
          <div className="hero-coordinate hero-coordinate-top">EST. / DIGITAL SPORT</div>
          <div className="hero-coordinate hero-coordinate-bottom">BUILD WHAT COMES NEXT.</div>
        </div>
        <div className="public-hero-index">DFM / 001 — FRANCHISE MANAGEMENT</div>
      </section>

      <section className="public-intro public-section" id="platform">
        <div className="public-section-label"><span>01</span> THE PLATFORM</div>
        <div className="public-intro-copy">
          <h2>More than a team.<br /><em>An entire franchise.</em></h2>
          <p>Digital Franchise Manager brings franchise development and sporting competition into one structured environment. Manage the organisation behind the team while building the facilities and operations that support its future.</p>
        </div>
      </section>

      <section className="public-features public-section" id="features">
        <div className="public-section-heading">
          <div><p className="public-eyebrow">CONNECTED FRANCHISE OPERATIONS</p><h2>One platform.<br /><em>Four key areas.</em></h2></div>
          <p>Purpose-built workspaces give each part of your franchise a clear place to operate and grow.</p>
        </div>
        <div className="public-feature-grid">
          {features.map((feature) => (
            <article className="public-feature-card" key={feature.number}>
              <div className="public-feature-top"><span>{feature.number} / DFM</span><span aria-hidden="true">↗</span></div>
              <div className="public-feature-symbol" aria-hidden="true">{["▦", "⌖", "▤", "◎"][Number(feature.number) - 1]}</div>
              <h3>{feature.title}</h3>
              <p>{feature.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="public-competitions public-section" id="competitions">
        <div className="public-section-label"><span>02</span> DIGITAL RUGBY LEAGUE</div>
        <div className="public-competition-heading">
          <h2>Two formats.<br /><em>Independent by design.</em></h2>
          <p>Digital Rugby League keeps its Classic and Draft competition systems distinct, with dedicated rules, operations and competition experiences.</p>
        </div>
        <div className="public-mode-grid">
          <article className="public-mode-card public-mode-classic">
            <span className="public-mode-tag">DRL / CLASSIC</span><div className="public-mode-mark">C</div>
            <h3>Classic Cup</h3><p>Classic scoring, Classic Bank, awards, newsroom, ladders and league operations.</p>
            <span className="public-mode-footer">CLASSIC COMPETITION SYSTEM</span>
          </article>
          <article className="public-mode-card public-mode-draft">
            <span className="public-mode-tag">DRL / DRAFT</span><div className="public-mode-mark">D</div>
            <h3>Draft Premiership</h3><p>Draft scoring, draft order, waivers, awards, newsroom, ladders and league operations.</p>
            <span className="public-mode-footer">DRAFT COMPETITION SYSTEM</span>
          </article>
        </div>
      </section>

      <section className="public-cta">
        <div><p className="public-eyebrow">YOUR FRANCHISE STARTS HERE</p><h2>Ready to build<br /><em>what comes next?</em></h2></div>
        <button className="public-button-primary" type="button" onClick={access}>Access DFM <span aria-hidden="true">↗</span></button>
      </section>

      <footer className="public-footer">
        <a className="public-brand" href="#home"><span className="public-brand-mark">DFM</span><span className="public-brand-name">DIGITAL FRANCHISE<br />MANAGER</span></a>
        <span>© {new Date().getFullYear()} Digital Franchise Manager</span>
        <a href="#home">Back to top ↑</a>
      </footer>
    </main>
  );
}
