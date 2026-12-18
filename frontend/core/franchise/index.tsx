export default function FranchiseOverview() {
  const modules = [
    ["Identity", "Franchise name, brand and public identity."],
    ["Sports Complex", "Stadium, field, stands and facilities."],
    ["Assets", "Property, hospitality, retail and transport."],
    ["Staff", "Roles, assignments and administration."],
    ["Finances", "Franchise treasury and transaction history."],
    ["Community", "Fanbase, partnerships and communications."],
  ];

  return (
    <section className="page-content">
      <div className="section-heading"><div><p className="eyebrow">ORGANISATION MANAGEMENT</p><h2>Franchise HQ</h2></div><span className="state-label">Structure preview</span></div>
      <div className="franchise-banner"><div><p className="eyebrow">FRANCHISE PROFILE</p><h2>Your franchise starts here.</h2><p>Establish a durable identity before expanding your organisation.</p></div><div className="initial-badge">FC</div></div>
      <div className="module-grid">
        {modules.map(([name, description], index) => (
          <article className="module-card" key={name}>
            <span className="module-number">0{index + 1}</span>
            <h3>{name}</h3>
            <p>{description}</p>
            <span className="state-label">Planned module</span>
          </article>
        ))}
      </div>
      <p className="footnote">No franchise record, funds, facility level or progression values are being simulated or stored in this preview.</p>
    </section>
  );
}
