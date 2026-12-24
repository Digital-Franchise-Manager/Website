import { useState } from 'react';
import DfmIcon, { type DfmIconName } from '../../../components/ui/DfmIcon';
import {
  STADIUM_FINANCE_CONTROLS,
  STADIUM_FINANCE_DOMAINS,
  STADIUM_FINANCE_PERIODS,
  STADIUM_FINANCE_RECORDS,
  type StadiumFinanceDomainId,
} from './financeModel';

type FinanceConfigurationProps = {
  onSelect: (name: string) => void;
};

export default function FinanceConfiguration({ onSelect }: FinanceConfigurationProps) {
  const [activeDomain, setActiveDomain] = useState<StadiumFinanceDomainId | 'all'>('all');
  const visibleDomains = activeDomain === 'all'
    ? STADIUM_FINANCE_DOMAINS
    : STADIUM_FINANCE_DOMAINS.filter(domain => domain.id === activeDomain);

  return (
    <div className="finance-configuration">
      <section className="finance-readiness">
        <div>
          <span className="eyebrow">FINANCIAL CONTROL STATUS</span>
          <b>Ledger not connected</b>
          <small>Stadium financial records are not configured. No balances, budget figures, income, expenditure or forecasts are being represented as real.</small>
        </div>
        <span className="finance-readiness-icon"><DfmIcon name="finance" size={26} /></span>
      </section>

      <div className="finance-metrics">
        <Metric label="Approved operating budget" value="—" note="No approved budget period" />
        <Metric label="Recorded income" value="—" note="No verified income entries" />
        <Metric label="Recorded expenditure" value="—" note="No verified expense entries" />
        <Metric label="Unreconciled items" value={String(STADIUM_FINANCE_RECORDS.length)} note="No ledger connected" />
      </div>

      <section className="finance-period-panel">
        <div className="finance-section-heading">
          <div><span className="eyebrow">BUDGET CONTROL</span><h4>Operating period</h4></div>
          <span>PERIOD NOT CONFIGURED</span>
        </div>
        {STADIUM_FINANCE_PERIODS.map(period => (
          <div className="finance-period-row" key={period.id}>
            <div><b>{period.label}</b><small>{period.status} · Dates not supplied</small></div>
            <div><span>Approved budget</span><b>—</b></div>
            <span className="finance-state">{period.approvalReference}</span>
          </div>
        ))}
      </section>

      <section className="finance-domain-panel">
        <div className="finance-section-heading">
          <div><span className="eyebrow">FINANCIAL WORKSPACES</span><h4>Financial management domains</h4></div>
          <span>{visibleDomains.length} / {STADIUM_FINANCE_DOMAINS.length} DOMAINS</span>
        </div>
        <div className="finance-filter-strip" aria-label="Filter financial domains">
          <button type="button" className={activeDomain === 'all' ? 'active' : ''} onClick={() => setActiveDomain('all')}>All domains</button>
          {STADIUM_FINANCE_DOMAINS.map(domain => (
            <button type="button" key={domain.id} className={activeDomain === domain.id ? 'active' : ''} onClick={() => setActiveDomain(domain.id)}>{domain.title}</button>
          ))}
        </div>
        <div className="finance-domain-grid">
          {visibleDomains.map((domain, index) => (
            <button type="button" className="finance-domain-card" key={domain.id} onClick={() => onSelect(domain.title)}>
              <span className="finance-domain-icon"><DfmIcon name={financeIconFor(domain.id)} size={24} /></span>
              <span className="finance-domain-index">0{index + 1}</span>
              <b>{domain.title}</b>
              <small>{domain.description}</small>
              <span className="finance-domain-count">{domain.controls.length} CONTROL AREAS</span>
              <i>Open control definition ↗</i>
            </button>
          ))}
        </div>
      </section>

      <section className="finance-ledger-panel">
        <div className="finance-section-heading">
          <div><span className="eyebrow">STADIUM GENERAL LEDGER</span><h4>Transaction register</h4></div>
          <span>{STADIUM_FINANCE_RECORDS.length} RECORDS</span>
        </div>
        <div className="finance-empty-state">
          <span className="finance-empty-icon"><DfmIcon name="finance" size={25} /></span>
          <b>No financial records connected</b>
          <small>Budget entries, income, expenditure, maintenance costs and capital acquisitions will appear here only after a secure, server-authoritative ledger integration is approved.</small>
        </div>
      </section>

      <section className="finance-governance-panel">
        <div className="finance-section-heading">
          <div><span className="eyebrow">FINANCIAL GOVERNANCE</span><h4>Approval and reporting controls</h4></div>
          <span>REQUIRES CONFIGURATION</span>
        </div>
        <div className="finance-governance-grid">
          {STADIUM_FINANCE_CONTROLS.map(control => (
            <div className="finance-governance-item" key={control.title}>
              <span>○</span>
              <div><b>{control.title}</b><small>{control.detail}</small></div>
              <em>{control.status}</em>
            </div>
          ))}
        </div>
      </section>

      <div className="stadium-compliance-note">
        <span>i</span>
        <p><b>Financial integrity:</b> actuals, forecasts, approvals and reconciliations must be calculated and enforced by trusted server-side services. Client-side screens must never create or authorise ledger entries, change balances, or imply payment completion.</p>
      </div>
    </div>
  );
}

function financeIconFor(id: string): DfmIconName {
  const icons: Record<string, DfmIconName> = {
    "operating-budget": "finance", revenue: "shopping-cart", "operating-expenditure": "asset",
    "maintenance-expenditure": "maintenance", "asset-acquisition": "stadium", reporting: "scoreboard",
  };
  return icons[id] ?? "finance";
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="stadium-metric"><span>{label}</span><b>{value}</b><small>{note}</small></div>;
}
