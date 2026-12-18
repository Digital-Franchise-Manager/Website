export default function DrlGateway() {
  return (
    <section className="page-content">
      <div className="section-heading"><div><p className="eyebrow">SPORTS / RUGBY LEAGUE</p><h2>Choose your competition</h2></div><span className="state-label">Gateway preview</span></div>
      <p className="intro-copy">Both competition formats use shared rugby-league player and match data while keeping their competition rules, ownership and operating histories separate.</p>
      <div className="competition-grid">
        <article className="competition-card classic-card">
          <span className="card-kicker">DRL / CLASSIC MODE</span><div className="competition-mark">C</div>
          <h3>Classic Cup</h3><p>Salary-cap fantasy competition with its own squads, player prices, trades, Bank and leagues.</p>
          <div className="feature-list"><span>Squad management</span><span>Trades & Classic Bank</span><span>Leagues & rankings</span></div>
          <span className="state-label">Independent engine planned</span>
        </article>
        <article className="competition-card draft-card">
          <span className="card-kicker">DRL / DRAFT MODE</span><div className="competition-mark">D</div>
          <h3>Draft Premiership</h3><p>Player-allocation competition with its own Draft Room, picks, waivers, free agents and leagues.</p>
          <div className="feature-list"><span>Draft Room & pick history</span><span>Waivers & free agents</span><span>Leagues & rankings</span></div>
          <span className="state-label">Independent engine planned</span>
        </article>
      </div>
      <div className="notice-panel"><span className="notice-symbol">i</span><div><strong>Shared data does not mean shared competition state</strong><p>Classic pricing and Bank will never be exposed in Draft. Draft player exclusivity and transactions remain league-specific.</p></div></div>
    </section>
  );
}
