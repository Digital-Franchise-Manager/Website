import { useState } from "react";

type Props = { onAccess: () => void };

const features = [
  {
    number: "01",
    code: "ORGANISATION",
    title: "Franchise HQ",
    copy: "Build and manage the organisation behind your team — from people and identity to finance and long-term development.",
    mark: "HQ",
  },
  {
    number: "02",
    code: "INFRASTRUCTURE",
    title: "Stadium & facilities",
    copy: "Shape your home ground, plan grandstands and amenities, and develop the facilities that support your franchise.",
    mark: "ST",
  },
  {
    number: "03",
    code: "COMPETITION",
    title: "Digital Rugby League",
    copy: "Enter dedicated rugby league competitions with separate Classic and Draft systems, rules and operations.",
    mark: "DRL",
  },
  {
    number: "04",
    code: "COMMUNICATION",
    title: "Coaches Lounge",
    copy: "Bring franchise and competition conversations into a dedicated place for messages, updates and requests.",
    mark: "CL",
  },
];

export default function PublicLanding({ onAccess }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  function access() {
    setMenuOpen(false);
    onAccess();
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main className="public-site">
      <a className="public-skip-link" href="#main-content">Skip to content</a>
      <header className="public-header">
        <a className="public-brand" href="#home" aria-label="Digital Franchise Manager home" onClick={closeMenu}>
          <span className="public-brand-mark" aria-hidden="true"><span>DFM</span></span>
          <span className="public-brand-name">DIGITAL FRANCHISE<br />MANAGER</span>
        </a>

        <button
          className={menuOpen ? "public-menu-toggle is-open" : "public-menu-toggle"}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>

        <nav id="public-navigation" className={menuOpen ? "public-navigation public-navigation-open" : "public-navigation"} aria-label="Main navigation">
          <a href="#platform" onClick={closeMenu}>Platform</a>
          <a href="#workspaces" onClick={closeMenu}>Workspaces</a>
          <a href="#competitions" onClick={closeMenu}>Competitions</a>
          <button className="public-signin" type="button" onClick={access}>Sign in <span aria-hidden="true">↗</span></button>
        </nav>
      </header>

      <section className="public-hero" id="home" aria-labelledby="public-hero-title">
        <div className="public-hero-grid" aria-hidden="true" />
        <div className="public-hero-glow" aria-hidden="true" />
        <div className="public-hero-inner" id="main-content">
          <div className="public-hero-content">
            <p className="public-eyebrow"><span className="public-eyebrow-line" /> THE DIGITAL FRANCHISE PLATFORM</p>
            <h1 id="public-hero-title">Build your franchise.<br /><em>Own your future.</em></h1>
            <p className="public-hero-copy">
              One connected platform to develop your sporting organisation, manage your facilities and compete across digital sport.
            </p>
            <div className="public-hero-actions">
              <button className="public-button-primary" type="button" onClick={access}>Enter DFM <span aria-hidden="true">↗</span></button>
              <a className="public-button-secondary" href="#platform">Discover the platform <span aria-hidden="true">↓</span></a>
            </div>
            <div className="public-hero-meta" aria-label="Platform principles">
              <span><b>01</b> BUILD</span>
              <span><b>02</b> MANAGE</span>
              <span><b>03</b> COMPETE</span>
            </div>
          </div>

          <div className="public-hero-art" aria-hidden="true">
            <div className="public-crest-frame">
              <div className="public-crest">
                <div className="public-crest-top">DIGITAL FRANCHISE</div>
                <div className="public-crest-monogram">DFM</div>
                <div className="public-crest-rule" />
                <div className="public-crest-bottom">MANAGER</div>
              </div>
            </div>
            <span className="public-art-note public-art-note-top">EST. / DIGITAL SPORT</span>
            <span className="public-art-note public-art-note-bottom">BUILD WHAT COMES NEXT.</span>
            <span className="public-art-cross public-art-cross-one">+</span>
            <span className="public-art-cross public-art-cross-two">+</span>
          </div>
        </div>
        <div className="public-hero-index"><span>DFM / 001</span><span>FRANCHISE MANAGEMENT SYSTEM</span></div>
      </section>

      <section className="public-intro public-section" id="platform">
        <div className="public-section-label"><span>01</span> THE PLATFORM</div>
        <div className="public-intro-copy">
          <h2>More than a team.<br /><em>An entire franchise.</em></h2>
          <p>
            Digital Franchise Manager connects the work that happens behind the scenes with the competition on the field. Establish your franchise, develop its facilities and manage its sporting operations through clearly defined workspaces.
          </p>
          <button className="public-text-link" type="button" onClick={access}>Explore your DFM workspace <span aria-hidden="true">↗</span></button>
        </div>
        <div className="public-intro-stamp" aria-hidden="true"><span>DFM</span><small>ONE PLATFORM<br />CONNECTED OPERATIONS</small></div>
      </section>

      <section className="public-workspaces public-section" id="workspaces">
        <div className="public-section-heading">
          <div>
            <p className="public-eyebrow"><span className="public-eyebrow-line" /> BUILT AROUND YOUR FRANCHISE</p>
            <h2>Every part has<br /><em>its place.</em></h2>
          </div>
          <p>Purpose-built workspaces keep your organisation, facilities, competitions and communications clear and connected.</p>
        </div>

        <div className="public-feature-grid">
          {features.map((feature) => (
            <article className="public-feature-card" key={feature.number}>
              <div className="public-feature-top"><span>{feature.number} / {feature.code}</span><span aria-hidden="true">↗</span></div>
              <div className="public-feature-mark" aria-hidden="true">{feature.mark}</div>
              <h3>{feature.title}</h3>
              <p>{feature.copy}</p>
              <button className="public-feature-link" type="button" onClick={access}>Explore workspace <span aria-hidden="true">↗</span></button>
            </article>
          ))}
        </div>
      </section>

      <section className="public-competitions public-section" id="competitions">
        <div className="public-section-label"><span>02</span> DIGITAL RUGBY LEAGUE</div>
        <div className="public-competition-heading">
          <h2>Two formats.<br /><em>Independent by design.</em></h2>
          <p>Classic and Draft are separate competition experiences. Each keeps its own rules, roster systems and league operations — never blended into one mode.</p>
        </div>
        <div className="public-mode-grid">
          <article className="public-mode-card public-mode-classic">
            <div className="public-mode-card-head"><span className="public-mode-tag">DRL / CLASSIC</span><span className="public-mode-number">01</span></div>
            <div className="public-mode-mark" aria-hidden="true">C</div>
            <h3>Classic Cup</h3>
            <p>Classic scoring, Classic Bank, awards, newsroom, ladders and league operations.</p>
            <span className="public-mode-footer">THE CLASSIC COMPETITION SYSTEM</span>
          </article>
          <article className="public-mode-card public-mode-draft">
            <div className="public-mode-card-head"><span className="public-mode-tag">DRL / DRAFT</span><span className="public-mode-number">02</span></div>
            <div className="public-mode-mark" aria-hidden="true">D</div>
            <h3>Draft Premiership</h3>
            <p>Draft scoring, draft order, waivers, awards, newsroom, ladders and league operations.</p>
            <span className="public-mode-footer">THE DRAFT COMPETITION SYSTEM</span>
          </article>
        </div>
        <p className="public-competition-note"><span aria-hidden="true">◆</span> Separate systems. Dedicated competition experiences.</p>
      </section>

      <section className="public-cta">
        <div>
          <p className="public-eyebrow"><span className="public-eyebrow-line" /> YOUR FRANCHISE STARTS HERE</p>
          <h2>Make your next<br /><em>move count.</em></h2>
          <p>Step into the platform and take control of your franchise journey.</p>
        </div>
        <button className="public-button-primary public-cta-button" type="button" onClick={access}>Access DFM <span aria-hidden="true">↗</span></button>
      </section>

      <footer className="public-footer">
        <a className="public-brand" href="#home" aria-label="Digital Franchise Manager home">
          <span className="public-brand-mark" aria-hidden="true"><span>DFM</span></span>
          <span className="public-brand-name">DIGITAL FRANCHISE<br />MANAGER</span>
        </a>
        <span className="public-footer-copy">© {new Date().getFullYear()} Digital Franchise Manager</span>
        <a className="public-back-top" href="#home">Back to top ↑</a>
      </footer>
    </main>
  );
}
