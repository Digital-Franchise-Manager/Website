export default function IdentityOverview() {
  return (
    <section className="page-content">
      <div className="section-heading"><div><p className="eyebrow">PRIVATE ACCOUNT AREA</p><h2>Account & identity</h2></div></div>
      <div className="notice-panel">
        <span className="notice-symbol">i</span>
        <div><strong>Identity services are not connected</strong><p>Registration, email verification, recovery and profile storage will be implemented after the identity contracts and JARVIS security model are approved.</p></div>
      </div>
      <div className="info-grid">
        <article className="info-card"><span className="card-kicker">AUTHENTICATION</span><h3>Secure access</h3><p>Sign-in, verification, session refresh and recovery.</p><span className="state-label">Planned</span></article>
        <article className="info-card"><span className="card-kicker">PROFILE</span><h3>Private profile</h3><p>Account details remain separate from public franchise identity.</p><span className="state-label">Planned</span></article>
      </div>
    </section>
  );
}
