import { useEffect, useMemo, useState } from "react";
import ThreeConstructionViewport from "./ThreeConstructionViewport";
import { DEFAULT_PRECINCT_ENVIRONMENT, PRECINCT_ENVIRONMENT_PROFILES, type PrecinctEnvironmentId } from "./precinct/environmentProfiles";
import { createFacilityObjectRegistry, resolveFacilityObject } from "./precinct/facilityRegistry";
import {
  DFM_CATALOGUE,
  acquireConstructionAsset,
  createInitialConstructionState,
  demolishConstructionAsset,
  editConstructionAsset,
  placeConstructionAsset,
  planBuildingLocation,
  type BuildingPlan,
  setConstructionMode,
  setPlacementMode,
  type AcquisitionMethod,
  type ConstructionDepartment,
  type ConstructionState,
} from "../../../backend/core/construction/construction.engine";
import { decodeConstructionSnapshot, encodeConstructionSnapshot } from "../../../backend/core/construction/construction.persistence";
import "./construction-studio.css";

const MASTERPLAN_PREVIEW_URL = "/dfm-rugby-facility-masterplan.html";

const departments: ConstructionDepartment[] = ["HOME", "FACILITY", "ASSETS", "INFRASTRUCTURE"];
const money = (value: number) => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(value);

type Props = { franchiseId: string };

export default function ConstructionStudio({ franchiseId }: Props) {
  const storageKey = `dfm-construction-v1:${franchiseId}`;
  const [state, setState] = useState<ConstructionState>(() => createInitialConstructionState(franchiseId));
  const [department, setDepartment] = useState<ConstructionDepartment>("HOME");
  const [search, setSearch] = useState("");
  const [catalogueId, setCatalogueId] = useState<string | null>(null);
  const [buildingPlan, setBuildingPlan] = useState<BuildingPlan | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [placementRotation, setPlacementRotation] = useState(0);
  const [method, setMethod] = useState<AcquisitionMethod>("PURCHASE");
  const [price, setPrice] = useState("0");
  const [deposit, setDeposit] = useState("0");
  const [monthly, setMonthly] = useState("0");
  const [term, setTerm] = useState("36");
  const [interest, setInterest] = useState("0");
  const [message, setMessage] = useState("Starter property loaded. Select a catalogue item to begin building.");
  const [hydrated, setHydrated] = useState(false);
  const [storageWritable, setStorageWritable] = useState(true);
  const [sceneTab, setSceneTab] = useState<"construction" | "masterplan">("construction");
  const [environmentId, setEnvironmentId] = useState<PrecinctEnvironmentId>(DEFAULT_PRECINCT_ENVIRONMENT);

  useEffect(() => {
    setState(createInitialConstructionState(franchiseId));
    setSelectedAssetId(null);
    setCatalogueId(null);
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const restored = decodeConstructionSnapshot(raw, franchiseId);
        if (restored.ok) {
          setState(restored.state);
          if (restored.migratedLegacy) setMessage("Previous local construction save restored and upgraded to the current snapshot format.");
        } else {
          setStorageWritable(false);
          setMessage(restored.reason);
        }
      }
    } catch {
      setStorageWritable(false);
      setMessage("Saved construction data could not be accessed. The existing browser save has been preserved.");
    }
    setHydrated(true);
  }, [franchiseId, storageKey]);

  useEffect(() => {
    if (!hydrated || !storageWritable) return;
    try { localStorage.setItem(storageKey, encodeConstructionSnapshot(state)); }
    catch {
      setStorageWritable(false);
      setMessage("Browser storage is unavailable. The current session remains editable but is not being saved.");
    }
  }, [hydrated, state, storageKey, storageWritable]);

  const activeAssets = state.assets.filter(asset => asset.status !== "DECOMMISSIONED");
  const ownedAssets = activeAssets.filter(asset => asset.ownership !== "LEASED");
  const items = useMemo(() => department === "HOME" ? [] : DFM_CATALOGUE.filter(item =>
    item.department === department &&
    (item.name.toLowerCase().includes(search.toLowerCase()) || item.category.toLowerCase().includes(search.toLowerCase()))
  ), [department, search]);
  const homeAssets = ownedAssets.filter(asset =>
    asset.name.toLowerCase().includes(search.toLowerCase()) ||
    asset.department.toLowerCase().includes(search.toLowerCase()) ||
    asset.ownership.toLowerCase().includes(search.toLowerCase())
  );
  const selectedItem = DFM_CATALOGUE.find(item => item.id === catalogueId) ?? null;
  const selectedAsset = state.assets.find(asset => asset.id === selectedAssetId) ?? null;
  const facilityRegistry = useMemo(() => createFacilityObjectRegistry(DFM_CATALOGUE), []);
  const selectedFacility = selectedAsset ? resolveFacilityObject(selectedAsset, facilityRegistry) : null;

  function updateFunds(field: "treasuryAUD" | "creditLimitAUD", value: string) {
    const amount = Math.max(0, Number(value) || 0);
    setState(current => ({ ...current, [field]: amount }));
  }

  function approveBuildingPlan() {
    if (!buildingPlan || !selectedItem || buildingPlan.itemId !== selectedItem.id) return;
    try {
      const assetId = crypto.randomUUID();
      let next = placeConstructionAsset(state, selectedItem.id, buildingPlan.position, assetId);
      next = acquireConstructionAsset(next, assetId, {
        method, amountAUD: Number(price), depositAUD: Number(deposit), monthlyAUD: Number(monthly),
        termMonths: Number(term), interestRateAnnual: Number(interest),
      }, crypto.randomUUID());
      setState(next); setSelectedAssetId(assetId); setBuildingPlan(null);
      setMessage(`${selectedItem.name} approved in ${buildingPlan.zone}; acquisition recorded in the local prototype.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Planner proposal could not be approved."); }
  }

  function requestBuildingPlan(itemId: string) {
    const item = DFM_CATALOGUE.find(entry => entry.id === itemId);
    if (!item) return;
    try {
      const plan = planBuildingLocation(state, item, placementRotation);
      setBuildingPlan(plan);
      setMessage(`${item.name}: planner proposed ${plan.zone} at (${plan.position.x} m, ${plan.position.z} m). Approve or cancel the proposal.`);
    } catch (error) { setBuildingPlan(null); setMessage(error instanceof Error ? error.message : "No compliant precinct location is available."); }
  }

  function handleMoveAt(assetId: string, x: number, z: number) {
    const asset = state.assets.find(entry => entry.id === assetId);
    if (!asset) return;
    try {
      setState(current => editConstructionAsset(current, assetId, { ...asset.position, x, z }));
      setMessage(`${asset.name} moved in the 3D property.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Asset could not be moved.");
    }
  }

    function rotateSelection() {
    if (state.mode === "BUILD" && selectedItem) {
      setPlacementRotation(current => current + Math.PI / 2);
      setMessage(`${selectedItem.name} placement rotated 90 degrees.`);
      return;
    }
    if (state.mode === "EDIT" && selectedAsset) {
      try {
        setState(current => editConstructionAsset(current, selectedAsset.id, {
          ...selectedAsset.position,
          rotation: selectedAsset.position.rotation + Math.PI / 2,
        }));
        setMessage(`${selectedAsset.name} rotated 90 degrees.`);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Asset could not be rotated.");
      }
    }
  }

  function selectAsset(assetId: string) {
    setSelectedAssetId(assetId);
    const asset = state.assets.find(entry => entry.id === assetId);
    if (!asset) return;
    if (state.mode === "DEMOLISH") setMessage(`Selected ${asset.name}. Review the details, then confirm demolition.`);
    else if (state.mode === "EDIT") setMessage(`Selected ${asset.name}. Tap a new location in the 3D property to move it.`);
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
        <span className="construction-session-label">3D EDITOR · LOCAL PROTOTYPE</span>
      </div>

      {sceneTab === "construction" && (
      <div className="construction-modebar" role="group" aria-label="Construction mode">
        {(["BUILD", "EDIT", "DEMOLISH"] as const).map(mode => (
          <button type="button" key={mode} className={state.mode === mode ? `construction-mode active mode-${mode.toLowerCase()}` : "construction-mode"} onClick={() => { setState(current => setConstructionMode(current, mode)); setSelectedAssetId(null); }}>
            {mode === "BUILD" ? "＋" : mode === "EDIT" ? "↗" : "×"} {mode}
          </button>
        ))}
        <button type="button" className="construction-mode construction-rotate" onClick={rotateSelection} disabled={!(state.mode === "BUILD" ? selectedItem : state.mode === "EDIT" ? selectedAsset : false)}>↻ ROTATE 90°</button>
        <div className="construction-placement">
          <label htmlFor="placement-mode">Placement</label>
          <select id="placement-mode" value={state.placementMode} onChange={event => setState(current => setPlacementMode(current, event.target.value as "GRID" | "FREE"))}>
            <option value="GRID">Grid snapping</option><option value="FREE">Free placement</option>
          </select>
        </div>
      </div>
      )}

      <div className="construction-layout">
        <aside className="construction-catalogue">
          <div className="construction-panel-title"><h3>{department === "HOME" ? "Franchise HOME" : "Purchase catalogue"}</h3><span>{department === "HOME" ? `${ownedAssets.length} owned assets` : `${DFM_CATALOGUE.filter(item => item.department !== "HOME").length} prototype items`}</span></div>
          <div className="construction-departments">
            {departments.map(item => <button type="button" key={item} className={department === item ? "active" : ""} onClick={() => { setDepartment(item); setCatalogueId(null); setBuildingPlan(null); }}>{item}</button>)}
          </div>
          <input className="construction-search" aria-label={department === "HOME" ? "Search owned assets" : "Search catalogue"} placeholder={department === "HOME" ? "Search owned property…" : "Search catalogue…"} value={search} onChange={event => setSearch(event.target.value)} />
          {department === "HOME" ? <div className="construction-item-list">
            {homeAssets.map(asset => <button type="button" key={asset.id} className={selectedAssetId === asset.id ? "construction-item selected" : "construction-item"} onClick={() => selectAsset(asset.id)}>
              <span className="construction-item-name">{asset.name}</span><span className="construction-item-category">{asset.department} · {asset.ownership}</span><small>{asset.status.replaceAll("_", " ")}</small>
            </button>)}
            {homeAssets.length === 0 && <p className="construction-empty">No owned assets match this search.</p>}
          </div> : <div className="construction-item-list">
            {items.map(item => <button type="button" key={item.id} className={catalogueId === item.id ? "construction-item selected" : "construction-item"} onClick={() => { setCatalogueId(item.id); requestBuildingPlan(item.id); }}>
              <span className="construction-item-name">{item.name}</span><span className="construction-item-category">{item.category}</span><small>{item.footprint.width} × {item.footprint.depth} m{item.provisionalDimensions ? " · provisional footprint" : ""}</small>
            </button>)}
            {items.length === 0 && <p className="construction-empty">No matching catalogue items.</p>}
          </div>}
          {department === "HOME" && <div className="construction-item-details"><b>Owned property portfolio</b><p>HOME contains every facility, asset and infrastructure item the franchise currently owns, including financed assets. Leased items are excluded. Select an item to inspect it in the property scene.</p></div>}
          {selectedItem && <div className="construction-item-details"><b>{selectedItem.name}</b><p>{selectedItem.description}</p><span>Construction estimate: {selectedItem.constructionDays} days</span>
            {buildingPlan && buildingPlan.itemId === selectedItem.id && <div className="building-plan-proposal" role="group" aria-label="Building planner proposal"><strong>Planner proposal</strong><p>{buildingPlan.zone}</p><p>Location: {buildingPlan.position.x} m east/west, {buildingPlan.position.z} m north/south · {Math.round(buildingPlan.rotation * 180 / Math.PI)}°</p><button type="button" onClick={approveBuildingPlan}>Approve planned location</button><button type="button" onClick={() => { setBuildingPlan(null); setMessage("Building plan cancelled. No asset was placed."); }}>Cancel plan</button></div>}</div>}
        </aside>

        <div className="construction-site-column">
          <div className="construction-scene-tabs" role="tablist" aria-label="3D property view">
            <button type="button" role="tab" aria-selected={sceneTab === "construction"} className={sceneTab === "construction" ? "active" : ""} onClick={() => setSceneTab("construction")}>Construction editor</button>
            <button type="button" role="tab" aria-selected={sceneTab === "masterplan"} className={sceneTab === "masterplan" ? "active" : ""} onClick={() => setSceneTab("masterplan")}>Detailed facility masterplan</button>
          </div>
          <div className="construction-site-toolbar">
            {sceneTab === "construction" && <label className="construction-environment-control">Environment <select aria-label="Precinct environment" value={environmentId} onChange={event => setEnvironmentId(event.target.value as PrecinctEnvironmentId)}>{PRECINCT_ENVIRONMENT_PROFILES.map(profile => <option key={profile.id} value={profile.id}>{profile.label}</option>)}</select></label>}
            <b>{sceneTab === "construction" ? "3D PROPERTY CONSTRUCTION VIEW" : "DFM DETAILED FACILITY MASTERPLAN"}</b>
            <span>{sceneTab === "construction" ? `${state.property.width} m × ${state.property.depth} m · ${activeAssets.length} active assets` : "Read-only concept viewer · two matching rugby league fields"}</span>
          </div>
          {sceneTab === "construction" ? (
          <ThreeConstructionViewport
            environmentId={environmentId}
            state={state}
            selectedItem={selectedItem}
            buildingPlan={buildingPlan}
            selectedAssetId={selectedAssetId}
            mode={state.mode}
            placementMode={state.placementMode}
            placementRotation={placementRotation}
            onBuild={() => { setMessage("Direct placement is disabled. Use the Building Planner proposal and approval."); }}
            onMove={() => { setMessage("Manual movement is disabled. Request a new compliant location through the Building Planner."); }}
            onSelect={selectAsset}
          />
          ) : (
            <div className="construction-masterplan-wrap">
              <iframe
                className="construction-masterplan-frame"
                src={MASTERPLAN_PREVIEW_URL}
                title="DFM detailed interactive rugby league facility masterplan"
                loading="lazy"
                allow="fullscreen"
              />
              <p className="construction-masterplan-note">Concept masterplan viewer. Use the Construction editor tab for catalogue purchases, placement, editing and demolition; the masterplan is a separate read-only visual reference.</p>
            </div>
          )}
          {sceneTab === "construction" && selectedAsset && selectedFacility && <section className="facility-workspace" aria-labelledby="facility-workspace-title">
            <div className="facility-workspace-heading">
              <div><span className="facility-workspace-kicker">{selectedFacility.workspaceKind.replaceAll("-", " ").toUpperCase()} WORKSPACE</span><h3 id="facility-workspace-title">{selectedFacility.workspaceTitle}</h3><p>{selectedFacility.displayName}</p></div>
              <span className="facility-workspace-state">{selectedAsset.status.replaceAll("_", " ")}</span>
            </div>
            <dl className="facility-workspace-facts"><div><dt>Facility reference</dt><dd>{selectedFacility.definitionId}</dd></div><div><dt>Instance reference</dt><dd>{selectedFacility.instanceId}</dd></div><div><dt>Footprint</dt><dd>{selectedAsset.footprint.width} × {selectedAsset.footprint.depth} m</dd></div></dl>
            <h4>Management areas</h4><div className="facility-workspace-areas">{selectedFacility.managementAreas.map(area => <div key={area}>{area}</div>)}</div>
            <p className="facility-workspace-note">Workspace structure is available. Live financial, player, staffing, pricing and operational data will appear only when their verified franchise services are connected.</p>
          </section>}
          <div className="construction-status" role="status">
            {message}
            {!storageWritable && <button type="button" className="construction-danger" onClick={() => {
              if (!window.confirm("Reset this franchise's local construction save? The existing browser save will be deleted and replaced with the current starter layout.")) return;
              try {
                localStorage.removeItem(storageKey);
                setStorageWritable(true);
                setState(createInitialConstructionState(franchiseId));
                setSelectedAssetId(null);
                setCatalogueId(null);
                setMessage("Local construction save reset to the starter property.");
              } catch {
                setMessage("The browser save could not be reset. The existing data remains untouched.");
              }
            }}>Reset invalid local save</button>}
          </div>
          <div className="construction-site-legend"><span><i className="starter" /> Starter property</span><span><i className="built" /> New development</span><span><i className="selected" /> Selected object</span></div>
        </div>

        <aside className="construction-properties">
          <div className="construction-panel-title"><h3>Property & asset details</h3></div>
          <label>Prototype treasury balance (AUD)<input type="number" min="0" step="1000" value={state.treasuryAUD} onChange={event => updateFunds("treasuryAUD", event.target.value)} /></label>
          <label>Prototype finance credit limit (AUD)<input type="number" min="0" step="1000" value={state.creditLimitAUD} onChange={event => updateFunds("creditLimitAUD", event.target.value)} /></label>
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
      <p className="construction-disclaimer">Prototype scope: the construction editor remains the authoritative local build/edit/demolish workflow. The detailed masterplan is a read-only visual reference and does not overwrite construction state. Catalogue prices and some dimensions are provisional. Treasury and finance values are local simulation inputs; demolition costs, scheduled repayments, lease billing, high-detail GLB models and server-authoritative persistence remain future work.</p>
    </section>
  );
}
