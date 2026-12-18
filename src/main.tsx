import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import StadiumPage from './features/stadium/StadiumPage';

type Context = 'franchise' | 'hq' | 'drl' | 'classic' | 'draft' | 'account';
type Page = 'precinct' | 'hq' | 'chat' | 'stadium' | 'facilities' | 'assets' | 'staff' | 'finances' | 'sports' | 'gateway' | 'classic-overview' | 'classic-squad' | 'classic-trades' | 'classic-bank' | 'classic-leagues' | 'classic-rankings' | 'classic-awards' | 'draft-overview' | 'draft-squad' | 'draft-room' | 'draft-waivers' | 'draft-leagues' | 'draft-rankings' | 'draft-awards' | 'account' | 'notifications';

type NavItem = { id: Page; label: string; icon: string };

const franchiseNav: NavItem[] = [
  { id: 'chat', label: 'Chat', icon: '◌' },
  { id: 'stadium', label: 'Stadium', icon: '▥' },
  { id: 'facilities', label: 'Facilities', icon: '⌂' },
  { id: 'assets', label: 'Assets', icon: '▦' },
  { id: 'staff', label: 'Staff', icon: '♙' },
  { id: 'finances', label: 'Finances', icon: '＄' },
  { id: 'sports', label: 'Sports', icon: '◎' },
];
const classicNav: NavItem[] = [
  { id: 'classic-overview', label: 'Overview', icon: '⌂' },
  { id: 'classic-squad', label: 'Squad', icon: '♙' },
  { id: 'classic-trades', label: 'Trades', icon: '⇄' },
  { id: 'classic-bank', label: 'Bank', icon: '＄' },
  { id: 'classic-leagues', label: 'Leagues', icon: '▤' },
  { id: 'classic-rankings', label: 'Rankings', icon: '↗' },
  { id: 'classic-awards', label: 'Awards', icon: '✧' },
];
const draftNav: NavItem[] = [
  { id: 'draft-overview', label: 'Overview', icon: '⌂' },
  { id: 'draft-squad', label: 'Squad', icon: '♙' },
  { id: 'draft-room', label: 'Draft Room', icon: '▦' },
  { id: 'draft-waivers', label: 'Waivers', icon: '⇄' },
  { id: 'draft-leagues', label: 'Leagues', icon: '▤' },
  { id: 'draft-rankings', label: 'Rankings', icon: '↗' },
  { id: 'draft-awards', label: 'Awards', icon: '✧' },
];

const pageTitles: Record<Page, string> = {
  precinct: 'Franchise Precinct', hq: 'DFM HQ', chat: 'Franchise Chat', stadium: 'Stadium',
  facilities: 'Facilities', assets: 'Commercial Assets', staff: 'Staff & Administration',
  finances: 'Franchise Treasury', sports: 'Sports Directory', gateway: 'Digital Rugby League',
  'classic-overview': 'Classic Cup', 'classic-squad': 'Classic Squad', 'classic-trades': 'Trade Centre',
  'classic-bank': 'Classic Bank', 'classic-leagues': 'Classic Leagues', 'classic-rankings': 'Classic Rankings',
  'classic-awards': 'Classic Awards', 'draft-overview': 'Draft Premiership', 'draft-squad': 'Draft Roster',
  'draft-room': 'Draft Room', 'draft-waivers': 'Waivers', 'draft-leagues': 'Draft Leagues',
  'draft-rankings': 'Draft Rankings', 'draft-awards': 'Draft Awards', account: 'Account Settings',
  notifications: 'Notifications',
};

function App() {
  const [context, setContext] = useState<Context>('franchise');
  const [page, setPage] = useState<Page>('precinct');
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = useMemo(() => {
    if (context === 'classic') return classicNav;
    if (context === 'draft') return draftNav;
    if (context === 'franchise') return franchiseNav;
    if (context === 'hq') return [{ id: 'hq' as Page, label: 'HQ Overview', icon: '⌂' }, { id: 'notifications' as Page, label: 'Activity & Alerts', icon: '◉' }];
    if (context === 'drl') return [{ id: 'gateway' as Page, label: 'Competition Gateway', icon: '◎' }];
    return [{ id: 'account' as Page, label: 'Account Overview', icon: '♙' }, { id: 'notifications' as Page, label: 'Notifications', icon: '◉' }];
  }, [context]);

  const changeContext = (next: Context) => {
    setContext(next);
    setSelectedObject(null);
    setMobileMenuOpen(false);
    const destinations: Record<Context, Page> = {
      franchise: 'precinct', hq: 'hq', drl: 'gateway', classic: 'classic-overview', draft: 'draft-overview', account: 'account',
    };
    setPage(destinations[next]);
  };

  const navigate = (next: Page) => {
    setPage(next);
    setSelectedObject(null);
    setMobileMenuOpen(false);
    if (next.startsWith('classic-')) setContext('classic');
    else if (next.startsWith('draft-')) setContext('draft');
    else if (['gateway'].includes(next)) setContext('drl');
    else if (['hq', 'notifications'].includes(next) && context === 'hq') setContext('hq');
    else if (next === 'account') setContext('account');
    else if (['precinct', 'chat', 'stadium', 'facilities', 'assets', 'staff', 'finances', 'sports'].includes(next)) setContext('franchise');
  };

  const title = pageTitles[page];

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand-lockup" onClick={() => changeContext('franchise')} aria-label="Go to Franchise Precinct">
          <span className="brand-mark">D<span>F</span>M</span>
          <span className="brand-divider" />
          <span className="brand-name">DIGITAL FRANCHISE<br /><b>MANAGER</b></span>
        </button>
        <div className="topbar-right">
          <div className="franchise-chip"><span className="club-crest">SC</span><span><b>Grassroots Club</b><small>LEVEL 01 · ESTABLISHING</small></span></div>
          <div className="rank-chip"><span className="rank-icon">✦</span><span><small>FRANCHISE RANK</small><b>UNRANKED</b></span></div>
          <button className="icon-button" aria-label="Notifications" onClick={() => { navigate('notifications'); setNoticeOpen(false); }}><span>◉</span><i className="notification-dot" /></button>
          <button className="icon-button" aria-label="Account" onClick={() => changeContext('account')}>♙</button>
          <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle navigation">☰</button>
        </div>
      </header>

      <div className="workspace">
        <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
          <div className="context-switcher">
            <span className="eyebrow">WORKSPACE</span>
            <button className={context === 'hq' ? 'context-button active' : 'context-button'} onClick={() => changeContext('hq')}><span>⌂</span> DFM HQ</button>
            <button className={context === 'franchise' ? 'context-button active' : 'context-button'} onClick={() => changeContext('franchise')}><span>▦</span> Franchise</button>
            <button className={['drl','classic','draft'].includes(context) ? 'context-button active' : 'context-button'} onClick={() => changeContext('drl')}><span>◎</span> Digital Rugby League</button>
            <button className={context === 'account' ? 'context-button active' : 'context-button'} onClick={() => changeContext('account')}><span>♙</span> Account</button>
          </div>
          <div className="sidebar-rule" />
          <div className="sidebar-section">
            <span className="eyebrow">{context === 'classic' ? 'CLASSIC CUP' : context === 'draft' ? 'DRAFT PREMIERSHIP' : context === 'franchise' ? 'FRANCHISE PRECINCT' : context === 'drl' ? 'DRL COMPETITIONS' : context === 'hq' ? 'HEADQUARTERS' : 'YOUR ACCOUNT'}</span>
            {context === 'franchise' && <button className={page === 'precinct' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('precinct')}><span>⌖</span> Precinct Overview</button>}
            {navItems.map(item => <button key={item.id} className={page === item.id ? 'nav-link active' : 'nav-link'} onClick={() => navigate(item.id)}><span>{item.icon}</span>{item.label}</button>)}
            {context === 'drl' && <><button className="nav-link competition-link" onClick={() => changeContext('classic')}><span>◈</span> Classic Cup</button><button className="nav-link competition-link" onClick={() => changeContext('draft')}><span>◇</span> Draft Premiership</button></>}
          </div>
          <div className="sidebar-footer">
            <div className="status-line"><span className="status-pulse" /> SYSTEM STATUS <b>DESIGN PREVIEW</b></div>
            <small>DFM INTERFACE FOUNDATION · V0.1</small>
          </div>
        </aside>

        <main className="main-content">
          <div className="page-heading">
            <div>
              <div className="breadcrumb"><span>DFM</span><i>/</i><span>{context === 'classic' ? 'DRL' : context === 'draft' ? 'DRL' : context.toUpperCase()}</span><i>/</i><b>{title}</b></div>
              <h1>{title}</h1>
              <p>{page === 'precinct' ? 'Your club. Your ground. Your legacy starts here.' : getSubtitle(page)}</p>
            </div>
            <div className="heading-actions">
              <button className="secondary-button" onClick={() => setNoticeOpen(!noticeOpen)}> <span>◷</span> Activity</button>
              <button className="primary-button" onClick={() => page === 'precinct' ? navigate('stadium') : changeContext('franchise')}>{page === 'precinct' ? 'Manage precinct' : 'Return to precinct'} <span>↗</span></button>
            </div>
          </div>

          {noticeOpen && <div className="notice-banner"><b>Activity centre</b><span>You're viewing a design preview. Live notifications will appear here when connected to the platform services.</span><button onClick={() => setNoticeOpen(false)}>Dismiss</button></div>}

          {page === 'precinct' ? <Precinct onSelect={setSelectedObject} /> :
            page === 'gateway' ? <Gateway onChoose={changeContext} /> :
            page === 'stadium' ? <StadiumPage /> :
            page === 'hq' ? <HQ onNavigate={navigate} /> :
            page.startsWith('classic-') ? <Competition mode="classic" page={page} onNavigate={navigate} /> :
            page.startsWith('draft-') ? <Competition mode="draft" page={page} onNavigate={navigate} /> :
            page === 'notifications' ? <EmptyPanel title="Notifications" text="Competition updates, franchise activity and important account notices will be collected here." /> :
            page === 'account' ? <AccountPanel /> :
            <SectionPage page={page} onNavigate={navigate} onSelect={setSelectedObject} />}
        </main>
      </div>

      {selectedObject && <ObjectPanel name={selectedObject} onClose={() => setSelectedObject(null)} onManage={() => { setSelectedObject(null); navigate(selectedObject === 'Playing field' || selectedObject.includes('Stand') ? 'stadium' : selectedObject.toLowerCase().includes('asset') ? 'assets' : selectedObject.toLowerCase().includes('staff') ? 'staff' : selectedObject.toLowerCase().includes('finance') || selectedObject.toLowerCase().includes('treasury') ? 'finances' : 'facilities'); }} />}
      <nav className="mobile-bottom-nav" aria-label="Primary navigation">
        <button className={context === 'hq' ? 'selected' : ''} onClick={() => changeContext('hq')}><span>⌂</span><small>HQ</small></button>
        <button className={context === 'franchise' ? 'selected' : ''} onClick={() => changeContext('franchise')}><span>▦</span><small>Franchise</small></button>
        <button className={['drl','classic','draft'].includes(context) ? 'selected' : ''} onClick={() => changeContext('drl')}><span>◎</span><small>DRL</small></button>
        <button className={context === 'account' ? 'selected' : ''} onClick={() => changeContext('account')}><span>♙</span><small>Account</small></button>
      </nav>
    </div>
  );
}

function getSubtitle(page: Page) {
  const copy: Partial<Record<Page, string>> = {
    hq: 'A central view of your franchise and its progression.',
    stadium: 'Develop your home ground, one section at a time.',
    facilities: 'Build the infrastructure that supports your club.',
    assets: 'Manage the commercial portfolio around your franchise.',
    staff: 'Recruit and organise the people behind your club.',
    finances: 'Your franchise finances, separate from all fantasy competition banks.',
    sports: 'Explore the sports and competitions available across DFM.',
    gateway: 'Choose your competition mode. Each has its own rules and environment.',
    'classic-overview': 'The salary-cap fantasy competition experience.',
    'draft-overview': 'A separate player-ownership competition experience.',
  };
  return copy[page] ?? 'Manage your franchise experience.';
}

function Precinct({ onSelect }: { onSelect: (name: string) => void }) {
  const objects = [
    { name: 'Playing field', cls: 'field-pin', label: 'PLAYING FIELD', meta: 'Ground' },
    { name: 'North Stand', cls: 'north-pin', label: 'NORTH STAND', meta: 'Stadium' },
    { name: 'Clubhouse', cls: 'club-pin', label: 'CLUBHOUSE', meta: 'Facilities' },
    { name: 'Training ground', cls: 'training-pin', label: 'TRAINING GROUND', meta: 'Facilities' },
    { name: 'Car park', cls: 'parking-pin', label: 'CAR PARK', meta: 'Infrastructure' },
  ];
  return (
    <div className="precinct-layout">
      <section className="precinct-main">
        <div className="precinct-toolbar"><div><span className="live-indicator" /> PRECINCT OVERVIEW <span className="toolbar-divider">/</span> LEVEL 01</div><span className="view-tag">ISOMETRIC VIEW · CONCEPT</span></div>
        <div className="precinct-scene">
          <div className="scene-glow" />
          <svg className="precinct-svg" viewBox="0 0 900 540" role="img" aria-label="Conceptual isometric view of a grassroots rugby club precinct with a playing field, clubhouse, stand, training ground and car park">
            <defs>
              <linearGradient id="grass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#467d43"/><stop offset="1" stopColor="#244c2c"/></linearGradient>
              <linearGradient id="building" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#53615a"/><stop offset="1" stopColor="#26312b"/></linearGradient>
              <linearGradient id="roof" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9eaaa0"/><stop offset="1" stopColor="#59675e"/></linearGradient>
              <filter id="shadow"><feGaussianBlur stdDeviation="12"/></filter>
            </defs>
            <ellipse cx="455" cy="426" rx="360" ry="52" fill="#000" opacity=".35" filter="url(#shadow)"/>
            <path d="M80 265 L450 55 L835 267 L462 493 Z" fill="#1b2720" stroke="#526052" strokeWidth="2"/>
            <path d="M105 265 L450 75 L810 269 L463 468 Z" fill="#34483a"/>
            <path d="M115 264 L450 88 L794 269 L462 453 Z" fill="url(#grass)" stroke="#8bb66c" strokeOpacity=".5" strokeWidth="2"/>
            <path d="M115 264 L450 88 L794 269 L462 453 Z" fill="none" stroke="#d6e7c8" strokeWidth="2" opacity=".85"/>
            <path d="M450 88 L462 453 M115 264 L794 269" stroke="#d6e7c8" strokeWidth="2" opacity=".7"/>
            <path d="M165 238 L450 88 L744 245 L462 398 Z" fill="none" stroke="#d6e7c8" strokeWidth="1.5" opacity=".6"/>
            <path d="M450 88 L450 151 M450 390 L450 453" stroke="#d6e7c8" strokeWidth="1.5" opacity=".65"/>
            <path d="M137 276 L456 108 L770 273" fill="none" stroke="#a8e6cf" strokeWidth="1" opacity=".45"/>
            <path d="M160 278 L450 127 L744 280 L462 430 Z" fill="none" stroke="#d6e7c8" strokeWidth="1" opacity=".35"/>
            <path d="M450 88 L462 453" stroke="#f7f7ed" strokeWidth="2" opacity=".6"/>
            <path d="M115 264 L450 88 L450 104 L130 273 Z" fill="#d4e2cb" opacity=".1"/>
            <path d="M570 157 L705 230 L705 271 L570 199 Z" fill="#26322b" stroke="#89968c"/>
            <path d="M570 157 L705 230 L705 245 L570 172 Z" fill="#7d8c80"/>
            <path d="M590 177 L690 231 L690 250 L590 197 Z" fill="#3c4a40"/>
            <path d="M590 177 L690 231" stroke="#c6d3c5" strokeWidth="2"/>
            <path d="M584 193 L584 224 M610 207 L610 238 M636 221 L636 252 M662 235 L662 266" stroke="#aab8a9" strokeWidth="3"/>
            <path d="M208 176 L278 137 L334 167 L264 207 Z" fill="url(#roof)" stroke="#b7c5b9"/>
            <path d="M208 176 L264 207 L264 245 L208 214 Z" fill="#354239"/>
            <path d="M264 207 L334 167 L334 205 L264 245 Z" fill="#202b24"/>
            <path d="M224 181 L278 151 L317 171 L264 200 Z" fill="#a8e6cf" opacity=".18"/>
            <path d="M224 181 L278 151 L317 171 L264 200 Z" fill="none" stroke="#d8e5d9" opacity=".5"/>
            <path d="M224 191 L224 211 M245 202 L245 223 M286 206 L286 226" stroke="#9ba99d" strokeWidth="2"/>
            <path d="M500 311 L590 263 L650 295 L560 344 Z" fill="#68786c"/>
            <path d="M500 311 L560 344 L560 363 L500 330 Z" fill="#39483d"/>
            <path d="M560 344 L650 295 L650 314 L560 363 Z" fill="#26342b"/>
            <path d="M517 312 L588 275 L631 298" stroke="#d6e4d5" strokeWidth="2" opacity=".6"/>
            <path d="M160 335 L245 290 L303 321 L218 367 Z" fill="#59675d"/>
            <path d="M160 335 L218 367 L218 382 L160 350 Z" fill="#344138"/>
            <path d="M218 367 L303 321 L303 336 L218 382 Z" fill="#26332b"/>
            <path d="M182 336 L244 304 L279 322" stroke="#d1dbd1" strokeWidth="2" opacity=".5"/>
            <path d="M320 393 L398 351 L449 379 L371 422 Z" fill="#3b4840"/>
            <path d="M320 393 L371 422 L371 435 L320 406 Z" fill="#202a23"/>
            <path d="M371 422 L449 379 L449 392 L371 435 Z" fill="#2b382f"/>
            <path d="M325 397 L398 359 L443 382" stroke="#8fa28f" strokeWidth="2"/>
            <g opacity=".8"><path d="M90 290 L112 278 M103 301 L125 289 M760 318 L784 305 M776 328 L800 315" stroke="#a9b89e" strokeWidth="4" strokeLinecap="round"/></g>
            <g fill="#b7f000" opacity=".75"><circle cx="185" cy="251" r="3"/><circle cx="733" cy="285" r="3"/><circle cx="456" cy="464" r="3"/></g>
          </svg>
          {objects.map(object => <button key={object.name} className={`scene-pin ${object.cls}`} onClick={() => onSelect(object.name)}><span className="pin-dot" /><span><b>{object.label}</b><small>{object.meta}</small></span></button>)}
          <div className="scene-legend"><span><i className="legend-built" /> BUILT</span><span><i className="legend-available" /> AVAILABLE LAND</span><span><i className="legend-locked" /> LOCKED</span></div>
        </div>
        <div className="precinct-caption"><span>Grassroots community club</span><span>Concept layout · selectable precinct objects</span></div>
      </section>
      <aside className="precinct-side">
        <div className="panel-card club-card">
          <div className="club-card-top"><div className="large-crest">SC</div><span className="level-pill">LEVEL 01</span></div>
          <span className="eyebrow">YOUR FRANCHISE</span><h2>Grassroots Club</h2><p>Establish your foundations. Build a home for your community.</p>
          <div className="progress-row"><span>Franchise progression</span><b>—</b></div><div className="progress-track"><span style={{ width: '8%' }} /></div>
          <small className="muted-note">Progress will be calculated from confirmed franchise records.</small>
        </div>
        <div className="panel-card">
          <div className="card-heading"><h3>Precinct overview</h3><button className="text-action" onClick={() => onSelect('Precinct overview')}>Details ↗</button></div>
          <div className="stat-grid">
            <div><span>Stadium capacity</span><b>—</b><small>Not configured</small></div>
            <div><span>Facilities</span><b>03</b><small>Concept assets</small></div>
            <div><span>Commercial assets</span><b>00</b><small>Not acquired</small></div>
            <div><span>Development parcels</span><b>04</b><small>Visual placeholders</small></div>
          </div>
        </div>
        <div className="panel-card next-card">
          <span className="eyebrow">RECOMMENDED NEXT STEP</span><div className="next-icon">▥</div><h3>Develop your home ground</h3><p>Review the playing field, stands and essential stadium components.</p><button className="outline-button full-width" onClick={() => onSelect('Playing field')}>Explore stadium <span>→</span></button>
        </div>
      </aside>
    </div>
  );
}

function ObjectPanel({ name, onClose, onManage }: { name: string; onClose: () => void; onManage: () => void }) {
  return <div className="drawer-backdrop" onClick={onClose}><aside className="object-drawer" onClick={event => event.stopPropagation()}><div className="drawer-top"><span className="eyebrow">PRECINCT OBJECT</span><button className="close-button" onClick={onClose}>×</button></div><div className="drawer-object-icon">⌖</div><h2>{name}</h2><p className="drawer-description">This object is part of your Level 1 grassroots precinct design.</p><div className="detail-list"><div><span>Development level</span><b>Level 01</b></div><div><span>Condition</span><b className="status-text">Concept preview</b></div><div><span>Capacity</span><b>Not configured</b></div><div><span>Upgrade availability</span><b>To be confirmed</b></div><div><span>Requirements</span><b>Server data pending</b></div></div><div className="drawer-note">Management actions and financial values will become available when the relevant backend contracts are connected.</div><button className="primary-button full-width" onClick={onManage}>Open management screen <span>↗</span></button></aside></div>;
}

function Gateway({ onChoose }: { onChoose: (context: Context) => void }) {
  return <div className="gateway-grid">
    <div className="gateway-intro"><span className="eyebrow">DIGITAL RUGBY LEAGUE</span><h2>Two ways to<br /><em>compete.</em></h2><p>Choose your competition format. Classic and Draft operate as separate competition environments.</p></div>
    <button className="mode-card classic-mode" onClick={() => onChoose('classic')}><div className="mode-top"><span className="mode-symbol">C</span><span className="mode-status">ACTIVE DESIGN</span></div><div><span className="eyebrow">SALARY-CAP FANTASY</span><h2>Classic Cup</h2><p>Build a squad, manage your fantasy bank and compete through the season.</p></div><div className="mode-footer"><span>ENTER CLASSIC</span><b>↗</b></div></button>
    <button className="mode-card draft-mode" onClick={() => onChoose('draft')}><div className="mode-top"><span className="mode-symbol">D</span><span className="mode-status">ACTIVE DESIGN</span></div><div><span className="eyebrow">PLAYER OWNERSHIP</span><h2>Draft Premiership</h2><p>Draft your roster, manage exclusive player ownership and compete head-to-head.</p></div><div className="mode-footer"><span>ENTER DRAFT</span><b>↗</b></div></button>
    <div className="gateway-footnote">Competition screens are design previews. Scoring, player information, availability and outcomes must come from authoritative backend services.</div>
  </div>;
}

function HQ({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return <div className="content-stack"><div className="welcome-banner"><div><span className="eyebrow">FRANCHISE COMMAND</span><h2>Build something<br /><em>worth belonging to.</em></h2><p>Your headquarters brings the important parts of your franchise together.</p></div><div className="welcome-mark">DFM<span>01</span></div></div><div className="metric-grid"><Metric label="Franchise level" value="01" note="Grassroots" /><Metric label="Franchise rank" value="—" note="Not ranked" /><Metric label="Reputation" value="—" note="Awaiting records" /><Metric label="Fanbase" value="—" note="Awaiting records" /></div><div className="two-column"><div className="panel-card"><div className="card-heading"><h3>Franchise overview</h3><span className="subtle-tag">FOUNDATION</span></div><div className="overview-row"><span>Franchise value</span><b>Not available</b></div><div className="overview-row"><span>Asset value</span><b>Not available</b></div><div className="overview-row"><span>Membership</span><b>Not configured</b></div><div className="overview-row"><span>Treasury</span><b>Not connected</b></div></div><div className="panel-card"><div className="card-heading"><h3>Quick access</h3></div><QuickLink label="Manage stadium" desc="Ground and seating development" onClick={() => onNavigate('stadium')} /><QuickLink label="Manage facilities" desc="Training and club infrastructure" onClick={() => onNavigate('facilities')} /><QuickLink label="Franchise finances" desc="Treasury and transaction history" onClick={() => onNavigate('finances')} /></div></div></div>;
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) { return <div className="metric-card"><span>{label}</span><b>{value}</b><small>{note}</small></div>; }
function QuickLink({ label, desc, onClick }: { label: string; desc: string; onClick: () => void }) { return <button className="quick-link" onClick={onClick}><span><b>{label}</b><small>{desc}</small></span><i>↗</i></button>; }

function SectionPage({ page, onNavigate, onSelect }: { page: Page; onNavigate: (page: Page) => void; onSelect: (name: string) => void }) {
  const data: Record<string, { intro: string; cards: { title: string; desc: string; icon: string }[] }> = {
    chat: { intro: 'Keep your franchise community connected. Private conversations and public community features will use separate privacy controls.', cards: [{ title: 'Franchise chat', desc: 'Community conversations and updates.', icon: '◌' }, { title: 'Direct messages', desc: 'Private one-to-one conversations.', icon: '✉' }, { title: 'Coaches Lounge', desc: 'Connect with the wider DFM community.', icon: '◎' }] },
    stadium: { intro: 'Your home ground is a collection of independently managed sections and components.', cards: [{ title: 'Playing field', desc: 'Regulation field geometry and turf condition.', icon: '▧' }, { title: 'North Stand', desc: 'Independent stand development.', icon: '▥' }, { title: 'South Stand', desc: 'Independent stand development.', icon: '▥' }, { title: 'East Stand', desc: 'Independent stand development.', icon: '▥' }, { title: 'West Stand', desc: 'Independent stand development.', icon: '▥' }, { title: 'Construction catalogue', desc: 'Review eligible stadium projects.', icon: '⌂' }] },
    facilities: { intro: 'Develop the infrastructure that supports players, staff and the local community.', cards: [{ title: 'Training ground', desc: 'Outdoor training infrastructure.', icon: '⌖' }, { title: 'High performance centre', desc: 'Performance and conditioning.', icon: '✧' }, { title: 'Medical centre', desc: 'Medical and recovery facilities.', icon: '+' }, { title: 'Indoor Sports Centre', desc: 'Venue and court management. Basketball gameplay is future scope.', icon: '▦' }] },
    assets: { intro: 'Commercial properties are managed independently from the franchise sporting facilities.', cards: [{ title: 'Sports bar', desc: 'Local pub through to large leagues club.', icon: '▤' }, { title: 'Restaurant', desc: 'Takeaway through to premium restaurant.', icon: '♨' }, { title: 'Accommodation', desc: 'Customer and player accommodation.', icon: '⌂' }, { title: 'Property portfolio', desc: 'Residential and commercial property.', icon: '▦' }] },
    staff: { intro: 'A unified staff directory with clear departments, contracts and assignments.', cards: [{ title: 'Coaching staff', desc: 'Coaching roles and appointments.', icon: '♙' }, { title: 'Operations staff', desc: 'Club operations and administration.', icon: '⚙' }, { title: 'Medical & performance', desc: 'Health, recovery and performance teams.', icon: '+' }, { title: 'Commercial & media', desc: 'Commercial, partnerships and communications.', icon: '◉' }] },
    finances: { intro: 'The Franchise Treasury is separate from the DRL Classic fantasy Bank. Values and transactions require server confirmation.', cards: [{ title: 'Income breakdown', desc: 'Revenue by confirmed transaction source.', icon: '↗' }, { title: 'Expenditure breakdown', desc: 'Operating costs and commitments.', icon: '↘' }, { title: 'Transaction ledger', desc: 'Auditable financial activity and reversals.', icon: '≡' }, { title: 'Financial reports', desc: 'Period-based franchise reporting.', icon: '▤' }] },
    sports: { intro: 'Access the sports directory and enter the active competition environments.', cards: [{ title: 'Digital Rugby League', desc: 'Classic Cup and Draft Premiership.', icon: '◎' }, { title: 'AFL', desc: 'Sport directory destination.', icon: '◈' }, { title: 'Cricket', desc: 'Sport directory destination.', icon: '◈' }, { title: 'Soccer', desc: 'Sport directory destination.', icon: '◈' }] },
  };
  const section = data[page] ?? data.stadium;
  return <div className="content-stack"><div className="section-intro"><span className="eyebrow">FRANCHISE MANAGEMENT</span><p>{section.intro}</p></div><div className="feature-grid">{section.cards.map((card, index) => <button className="feature-card" key={card.title} onClick={() => page === 'sports' ? onNavigate('gateway') : onSelect(card.title)}><span className="feature-icon">{card.icon}</span><span className="feature-number">0{index + 1}</span><h3>{card.title}</h3><p>{card.desc}</p><span className="feature-arrow">Explore ↗</span></button>)}</div><div className="design-note"><span>i</span><p><b>Design preview</b> — These interface destinations are being established before the corresponding service contracts are connected. No financial or competition action is currently executed.</p></div></div>;
}

function Competition({ mode, page, onNavigate }: { mode: 'classic' | 'draft'; page: Page; onNavigate: (page: Page) => void }) {
  const isClassic = mode === 'classic';
  const accent = isClassic ? 'CLASSIC CUP' : 'DRAFT PREMIERSHIP';
  const tabs = isClassic ? classicNav : draftNav;
  return <div className="content-stack">
    <div className={`competition-hero ${isClassic ? 'classic-hero' : 'draft-hero'}`}><div><span className="eyebrow">DIGITAL RUGBY LEAGUE / {accent}</span><h2>{isClassic ? 'The season starts with your squad.' : 'Build a roster. Own the contest.'}</h2><p>{isClassic ? 'Select your players, manage your fantasy bank and follow your competition.' : 'Draft exclusive player ownership and manage your league roster.'}</p><span className="preview-label">DESIGN PREVIEW · NOT CONNECTED TO LIVE COMPETITION DATA</span></div><div className="competition-monogram">{isClassic ? 'C' : 'D'}</div></div>
    <div className="metric-grid three-metrics"><Metric label={isClassic ? 'Round score' : 'Roster status'} value="—" note="Awaiting competition data" /><Metric label={isClassic ? 'Team value' : 'Active leagues'} value="—" note="Not available" /><Metric label={isClassic ? 'Trades remaining' : 'Next fixture'} value="—" note="Not available" /></div>
    <div className="panel-card"><div className="card-heading"><h3>{isClassic ? 'Classic Cup destinations' : 'Draft Premiership destinations'}</h3><span className="subtle-tag">SEPARATE MODE</span></div><div className="competition-links">{tabs.map(tab => <button key={tab.id} className="competition-tile" aria-current={page === tab.id ? "page" : undefined} onClick={() => onNavigate(tab.id)}><span>{tab.icon}</span><b>{tab.label}</b><i>↗</i></button>)}</div></div>
    <div className="design-note"><span>i</span><p><b>{isClassic ? 'Classic rules boundary:' : 'Draft rules boundary:'}</b> {isClassic ? 'Player prices, break-even, salary cap and fantasy Bank belong only to Classic.' : 'Draft uses exclusive player ownership. Classic pricing, Magic Number, break-even and salary-cap Bank are not displayed here.'} All competition outcomes must be backend-authoritative.</p></div>
  </div>;
}

function AccountPanel() {
  return <div className="content-stack"><div className="section-intro"><span className="eyebrow">ACCOUNT & PRIVACY</span><p>Manage private account details separately from your public franchise identity.</p></div><div className="feature-grid">{[{title:'Profile settings',desc:'Personal account information and preferences.',icon:'♙'},{title:'Security',desc:'Password, sessions and account protection.',icon:'⌑'},{title:'Privacy controls',desc:'Visibility, data export and deletion requests.',icon:'◉'},{title:'Accessibility',desc:'Appearance, motion and readable interface options.',icon:'◐'}].map((item,index)=><div className="feature-card" key={item.title}><span className="feature-icon">{item.icon}</span><span className="feature-number">0{index+1}</span><h3>{item.title}</h3><p>{item.desc}</p><span className="feature-arrow">Configuration pending</span></div>)}</div></div>;
}
function EmptyPanel({ title, text }: { title: string; text: string }) { return <div className="empty-panel"><span className="empty-icon">◌</span><h2>{title}</h2><p>{text}</p><span className="subtle-tag">DESIGN PLACEHOLDER</span></div>; }

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
