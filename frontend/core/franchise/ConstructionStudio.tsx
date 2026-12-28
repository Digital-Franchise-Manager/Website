import { useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  DFM_CATALOGUE,
  acquireConstructionAsset,
  createInitialConstructionState,
  demolishConstructionAsset,
  editConstructionAsset,
  placeConstructionAsset,
  setConstructionMode,
  setPlacementMode,
  type AcquisitionMethod,
  type ConstructionDepartment,
  type ConstructionState,
} from "../../../backend/core/construction/construction.engine";
import "./construction-studio.css";

const departments: ConstructionDepartment[] = ["HOME", "FACILITY", "ASSETS", "INFRASTRUCTURE"];
const money = (value: number) => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(value);

type Props = { franchiseId: string };

export default function ConstructionStudio({ franchiseId }: Props) {
  const storageKey = `dfm-construction-v1:${franchiseId}`;
  const [state, setState] = useState<ConstructionState>(() => createInitialConstructionState(franchiseId));
  const [department, setDepartment] = useState<ConstructionDepartment>("HOME");
  const [search, setSearch] = useState("");
  const [catalogueId, setCatalogueId] = useState<string | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [method, setMethod] = useState<AcquisitionMethod>("PURCHASE");
  const [price, setPrice] = useState("0");
  const [deposit, setDeposit] = useState("0");
  const [monthly, setMonthly] = useState("0");
  const [term, setTerm] = useState("36");
  const [interest, setInterest] = useState("0");
  const [message, setMessage] = useState("Starter property loaded. Select a catalogue item to begin building.");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(createInitialConstructionState(franchiseId));
    setSelectedAssetId(null);
    setCatalogueId(null);
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as ConstructionState;
        if (saved.franchiseId === franchiseId && Array.isArray(saved.assets)) setState(saved);
      }
    } catch {
      setMessage("Saved construction data could not be read. A fresh starter property is loaded.");
    }
    setHydrated(true);
  }, [franchiseId, storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { setMessage("Browser storage is unavailable. Export or server persistence is not yet connected."); }
  }, [hydrated, state, storageKey]);

  const items = useMemo(() => DFM_CATALOGUE.filter(item =>
    item.department === department &&
    (item.name.toLowerCase().includes(search.toLowerCase()) || item.category.toLowerCase().includes(search.toLowerCase()))
  ), [department, search]);
  const selectedItem = DFM_CATALOGUE.find(item => item.id === catalogueId) ?? null;
  const selectedAsset = state.assets.find(asset => asset.id === selectedAssetId) ?? null;
  const activeAssets = state.assets.filter(asset => asset.status !== "DECOMMISSIONED");

  function updateFunds(field: "treasuryAUD" | "creditLimitAUD", value: string) {
    const amount = Math.max(0, Number(value) || 0);
    setState(current => ({ ...current, [field]: amount }));
  }

  function siteClick(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * state.property.width;
    const z = ((event.clientY - rect.top) / rect.height - 0.5) * state.property.depth;

    try {
      if (state.mode === "BUILD") {
        if (!selectedItem) {
          setMessage("Choose an item from the catalogue before placing it.");
          return;
        }
        const assetId = crypto.randomUUID();
        let next = placeConstructionAsset(state, selectedItem.id, { x, z, rotation: 0 }, assetId);
        next = acquireConstructionAsset(next, assetId, {
          method,
          amountAUD: Number(price),
          depositAUD: Number(deposit),
          monthlyAUD: Number(monthly),
          termMonths: Number(term),
          interestRateAnnual: Number(interest),
        }, crypto.randomUUID());
        setState(next);
        setSelectedAssetId(assetId);
        setMessage(`${selectedItem.name} placed and ${method.toLowerCase()} transaction recorded.`);
      } else if (state.mode === "EDIT" && selectedAsset) {
        setState(current => editConstructionAsset(current, selectedAsset.id, { ...selectedAsset.position, x, z }));
        setMessage(`${selectedAsset.name} position updated.`);
      } else {
        setMessage(state.mode === "EDIT" ? "Select an asset first, then tap its new location." : "Select an asset to review it before demolition.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Construction action could not be completed.");
    }
  }

  function selectAsset(assetId: string) {
    setSelectedAssetId(assetId);
    const asset = state.assets.find(entry => entry.id === assetId);
    if (!asset) return;
    if (state.mode === "DEMOLISH") setMessage(`Selected ${asset.name}. Review the details, then confirm demolition.`);
    else if (state.mode === "EDIT") setMessage(`Selected ${asset.name}. Tap a new location on the site plan to move it.`);
    else setMessage(`${asset.name} · ${asset.ownership} · ${asset.status.replaceAll("_", " ")}`);
  }

  function confirmDemolition() {
    if (!selectedAsset) return;
    if (!window.confirm(`Demolish ${selectedAsset.name}? This prototype records the asset as decommissioned.`)) return;
    try {
      setState(current => demolishConstructionAsset(current, selectedAsset.id));
      setSelectedAssetId(null);
      setMessage("Asset decommissioned. A demolition-cost ledger is not yet connected.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Demolition could not be completed.");
    }
  }

  return (
    <section className="construction-studio" aria-labelledby="construction-studio-title">
      <div className="construction-heading">
        <div><span className="eyebrow">FRANCHISE PROPERTY DEVELOPMENT</span><h2 id="construction-studio-title">Construction & development</h2><p>Build, modify and manage the physical property owned by this franchise.</p></div>
        <span className="construction-session-label">LOCAL PROTOTYPE · NOT SERVER-SYNCED</span>
      </div>

      <div className="construction-modebar" role="group" aria-label="Construction mode">
        {(["BUILD", "EDIT", "DEMOLISH"] as const).map(mode => (
          <button type="button" key={mode} className={state.mode === mode ? `construction-mode active mode-${mode.toLowerCase()}` : "construction-mode"} onClick={() => { setState(current => setConstructionMode(current, mode)); setSelectedAssetId(null); }}>
            {mode === "BUILD" ? "＋" : mode === "EDIT" ? "↗" : "×"} {mode}
          </button>
        ))}
        <div className="construction-placement">
          <label htmlFor="placement-mode">Placement</label>
          <select id="placement-mode" value={state.placementMode} onChange={event => setState(current => setPlacementMode(current, event.target.value as "GRID" | "FREE"))}>
            <option value="GRID">Grid snapping</option><option value="FREE">Free placement</option>
          </select>
        </div>
      </div>

      <div className="construction-layout">
        <aside className="construction-catalogue">
          <div className="construction-panel-title"><h3>Purchase catalogue</h3><span>{DFM_CATALOGUE.length} prototype items</span></div>
          <div className="construction-departments">
            {departments.map(item => <button type="button" key={item} className={department === item ? "active" : ""} onClick={() => { setDepartment(item); setCatalogueId(null); }}>{item}</button>)}
          </div>
          <input className="construction-search" aria-label="Search catalogue" placeholder="Search catalogue…" value={search} onChange={event => setSearch(event.target.value)} />
          <div className="construction-item-list">
            {items.map(item => <button type="button" key={item.id} className={catalogueId === item.id ? "construction-item selected" : "construction-item"} onClick={() => { setCatalogueId(item.id); setMessage(`${item.name} selected. Tap the property plan to place it.`); }}>
              <span className="construction-item-name">{item.name}</span><span className="construction-item-category">{item.category}</span><small>{item.footprint.width} × {item.footprint.depth} m{item.provisionalDimensions ? " · provisional footprint" : ""}</small>
            </button>)}
            {items.length === 0 && <p className="construction-empty">No matching catalogue items.</p>}
          </div>
          {selectedItem && <div className="construction-item-details"><b>{selectedItem.name}</b><p>{selectedItem.description}</p><span>Construction estimate: {selectedItem.constructionDays} days</span></div>}
        </aside>

        <div className="construction-site-column">
          <div className="construction-site-toolbar"><b>PROPERTY SITE PLAN</b><span>{state.property.width} m × {state.property.depth} m · {activeAssets.length} active assets</span></div>
          <div className="construction-site" onClick={siteClick} role="application" aria-label="Interactive franchise property plan">
            <div className="construction-site-grid" />
            {activeAssets.map(asset => <button type="button" key={asset.id} title={asset.name} className={selectedAssetId === asset.id ? "construction-footprint selected" : "construction-footprint"} data-starter={asset.protectedStarterAsset ? "true" : "false"} style={{ left: `${50 + asset.position.x / state.property.width * 100}%`, top: `${50 + asset.position.z / state.property.depth * 100}%`, width: `${asset.footprint.width / state.property.width * 100}%`, height: `${asset.footprint.depth / state.property.depth * 100}%`, transform: `translate(-50%, -50%) rotate(${asset.position.rotation}rad)` }} onClick={event => { event.stopPropagation(); selectAsset(asset.id); }}>
              <span>{asset.name}</span>
            </button>)}
            {selectedItem && state.mode === "BUILD" && <div className="construction-placement-hint">Selected: {selectedItem.name} · tap open land to place</div>}
          </div>
          <div className="construction-status" role="status">{message}</div>
          <div className="construction-site-legend"><span><i className="starter" /> Starter property</span><span><i className="built" /> New development</span><span><i className="selected" /> Selected object</span></div>
        </div>

        <aside className="construction-properties">
          <div className="construction-panel-title"><h3>Property & asset details</h3></div>
          <label>Available franchise funds (AUD)<input type="number" min="0" step="1000" value={state.treasuryAUD} onChange={event => updateFunds("treasuryAUD", event.target.value)} /></label>
          <label>Finance credit limit (AUD)<input type="number" min="0" step="1000" value={state.creditLimitAUD} onChange={event => updateFunds("creditLimitAUD", event.target.value)} /></label>
          {state.mode === "BUILD" && <div className="construction-finance-form">
            <h4>Acquisition method</h4>
            <select value={method} onChange={event => setMethod(event.target.value as AcquisitionMethod)}><option value="PURCHASE">Outright purchase</option><option value="LEASE">Lease</option><option value="FINANCE">Finance</option></select>
            <label>Asset price / value (AUD)<input type="number" min="0" value={price} onChange={event => setPrice(event.target.value)} /></label>
            {method === "FINANCE" && <label>Deposit (AUD)<input type="number" min="0" value={deposit} onChange={event => setDeposit(event.target.value)} /></label>}
            {method !== "PURCHASE" && <><label>Monthly payment (AUD)<input type="number" min="0" value={monthly} onChange={event => setMonthly(event.target.value)} /></label><label>Term (months)<input type="number" min="1" value={term} onChange={event => setTerm(event.target.value)} /></label></>}
            {method === "FINANCE" && <label>Annual interest rate (%)<input type="number" min="0" step="0.1" value={interest} onChange={event => setInterest(event.target.value)} /></label>}
            <p className="construction-help">Catalogue prices are not configured yet. Enter a prototype quote to test the transaction flow.</p>
          </div>}
          {selectedAsset && <div className="construction-selected-details"><h4>{selectedAsset.name}</h4><p>{selectedAsset.department} · {selectedAsset.ownership}</p><dl><div><dt>Status</dt><dd>{selectedAsset.status.replaceAll("_", " ")}</dd></div><div><dt>Footprint</dt><dd>{selectedAsset.footprint.width} × {selectedAsset.footprint.depth} m</dd></div><div><dt>Position</dt><dd>{selectedAsset.position.x.toFixed(1)}, {selectedAsset.position.z.toFixed(1)}</dd></div><div><dt>Purchase value</dt><dd>{money(selectedAsset.purchasePriceAUD)}</dd></div><div><dt>Outstanding</dt><dd>{money(selectedAsset.outstandingAUD)}</dd></div></dl>
            {state.mode === "DEMOLISH" && <button type="button" className="construction-danger" disabled={selectedAsset.protectedStarterAsset} onClick={confirmDemolition}>{selectedAsset.protectedStarterAsset ? "Starter asset protected" : "Confirm demolition"}</button>}
          </div>}
          <div className="construction-asset-register"><h4>Asset register</h4><p>{activeAssets.length} active · {state.assets.length - activeAssets.length} decommissioned</p><div>{activeAssets.map(asset => <button type="button" key={asset.id} onClick={() => selectAsset(asset.id)}>{asset.name}<small>{asset.ownership}</small></button>)}</div></div>
        </aside>
      </div>
      <p className="construction-disclaimer">Prototype limitation: this first integrated workspace uses a scalable 2D site-plan interaction layer. The supplied Three.js facility scene is not yet connected to this React module. Financial quotes and balances are simulation inputs; demolition charges, scheduled repayments, lease billing and server-authoritative persistence remain to be implemented.</p>
    </section>
  );
}
