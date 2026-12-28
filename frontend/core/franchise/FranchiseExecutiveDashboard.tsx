import { useCallback, useEffect, useState } from "react";
import { supabase } from "../identity/supabase.client";
import "./franchise-executive-dashboard.css";

type HqState = {
  experience: number;
  rank: number;
  balance_minor: number;
  rank_definitions: Array<{ rank: number; name: string; required_xp: number }>;
  catalog: Array<{ key: string; name: string; kind: string; category: string; required_rank: number; purchase_price_minor: number }>;
  holdings: Array<{ item_key: string; level: number; status: string; operational_at: string | null; purchased_at: string }>;
  staff_roles: Array<{ role_key: string; name: string; required_rank: number; weekly_salary_minor: number }>;
  staff: Array<{ role_key: string; name: string; status: string; hired_at: string; weekly_salary_minor: number }>;
  ledger: Array<{ entry_type: string; amount_minor: number; description: string; created_at: string }>;
  weekly_summary: { income_minor: number; expense_minor: number; net_minor: number };
};

function money(value: number): string {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(value / 100);
}

function dateLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-AU", { dateStyle: "medium" }).format(date);
}

export default function FranchiseExecutiveDashboard() {
  const [state, setState] = useState<HqState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (manual = false) => {
    if (!supabase) {
      setError("Franchise HQ data is unavailable because the public Supabase client is not configured.");
      setLoading(false);
      return;
    }
    if (manual) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      // This RPC is the authoritative HQ state projection. It also marks elapsed
      // construction inventory operational, so this is not a strictly read-only call.
      const { data, error: rpcError } = await supabase.rpc("dfm_franchise_hq_state");
      if (rpcError) throw rpcError;
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("The HQ service returned an unexpected response.");
      }
      setState(data as HqState);
    } catch {
      setError("The live Franchise HQ state could not be loaded. Confirm your account has completed franchise onboarding and try again.");
      setState(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <section className="hq-dashboard" aria-busy="true"><p className="hq-eyebrow">FRANCHISE HQ</p><h2>Executive Dashboard</h2><p className="hq-dashboard-muted">Loading your authoritative franchise position…</p></section>;

  return <section className="hq-dashboard" aria-labelledby="hq-dashboard-title">
    <div className="hq-dashboard-heading">
      <div><p className="hq-eyebrow">FRANCHISE HQ · EXECUTIVE OFFICE</p><h2 id="hq-dashboard-title">Executive Dashboard</h2><p className="hq-dashboard-muted">Your franchise operating position, sourced from the authenticated HQ service.</p></div>
      <button type="button" className="hq-dashboard-refresh" onClick={() => void load(true)} disabled={refreshing}>{refreshing ? "Refreshing…" : "Refresh position"}</button>
    </div>
    {error ? <div className="hq-dashboard-message" role="alert"><strong>Live data unavailable</strong><p>{error}</p><p className="hq-dashboard-muted">No preview values are substituted for live financial or progression data.</p></div> : null}
    {state ? <>
      <div className="hq-dashboard-status"><span className="hq-live-dot" /> LIVE AUTHORITATIVE HQ DATA <span>·</span> Refreshed {new Intl.DateTimeFormat("en-AU", { timeStyle: "short" }).format(new Date())}</div>
      <div className="hq-dashboard-metrics">
        <article><span>DEVELOPMENT RANK</span><strong>Rank {state.rank}</strong><small>{state.rank_definitions.find(item => item.rank === state.rank)?.name ?? "Current rank"}</small></article>
        <article><span>EXPERIENCE</span><strong>{state.experience.toLocaleString("en-AU")} XP</strong><small>Server-recorded experience</small></article>
        <article><span>HQ TREASURY POSITION</span><strong>{money(state.balance_minor)}</strong><small>Authoritative balance</small></article>
        <article><span>ACTIVE STAFF</span><strong>{state.staff.length}</strong><small>Current appointments</small></article>
      </div>
      <div className="hq-dashboard-columns">
        <section className="hq-dashboard-panel"><div className="hq-dashboard-panel-heading"><h3>Weekly operating position</h3><span>HQ finance</span></div><dl className="hq-dashboard-finance"><div><dt>Commercial income</dt><dd>{money(state.weekly_summary.income_minor)}</dd></div><div><dt>Operating expenses</dt><dd>{money(state.weekly_summary.expense_minor)}</dd></div><div className="hq-dashboard-net"><dt>Net weekly position</dt><dd>{money(state.weekly_summary.net_minor)}</dd></div></dl><p className="hq-dashboard-footnote">This summary is supplied by the existing HQ finance engine. It is not Stadium Finance, Classic Bank or Draft Allocation.</p></section>
        <section className="hq-dashboard-panel"><div className="hq-dashboard-panel-heading"><h3>Franchise holdings</h3><span>{state.holdings.length} recorded</span></div>{state.holdings.length ? <ul className="hq-dashboard-list">{state.holdings.slice(0, 6).map(item => <li key={item.item_key}><span><strong>{state.catalog.find(entry => entry.key === item.item_key)?.name ?? item.item_key}</strong><small>Level {item.level}</small></span><span className={item.status === "operational" ? "hq-state-operational" : "hq-state-pending"}>{item.status.replaceAll("_", " ")}</span></li>)}</ul> : <p className="hq-dashboard-empty">No catalogue holdings have been recorded.</p>}</section>
        <section className="hq-dashboard-panel"><div className="hq-dashboard-panel-heading"><h3>Workforce</h3><span>{state.staff.length} active</span></div>{state.staff.length ? <ul className="hq-dashboard-list">{state.staff.slice(0, 6).map(person => <li key={person.role_key}><span><strong>{person.name}</strong><small>Appointed {dateLabel(person.hired_at)}</small></span><span>{money(person.weekly_salary_minor)} / wk</span></li>)}</ul> : <p className="hq-dashboard-empty">No active staff appointments are recorded.</p>}</section>
        <section className="hq-dashboard-panel"><div className="hq-dashboard-panel-heading"><h3>Recent ledger activity</h3><span>Latest {state.ledger.length}</span></div>{state.ledger.length ? <ul className="hq-dashboard-list">{state.ledger.slice(0, 6).map((entry, index) => <li key={entry.created_at + entry.entry_type + index}><span><strong>{entry.description}</strong><small>{dateLabel(entry.created_at)}</small></span><span className={entry.amount_minor < 0 ? "hq-amount-negative" : "hq-amount-positive"}>{money(entry.amount_minor)}</span></li>)}</ul> : <p className="hq-dashboard-empty">No ledger entries are available yet.</p>}</section>
      </div>
      <p className="hq-dashboard-footnote">The dashboard displays only fields returned by the existing HQ state RPC. Modules without server-backed workflows remain unavailable rather than being represented by sample data.</p>
    </> : null}
  </section>;
}
