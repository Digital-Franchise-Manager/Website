import { useMemo, useState } from "react";
import {
  createInitialFranchiseProgression,
  isProgressionActionAvailable,
  purchaseOfficeHqUpgrade,
  purchaseProperty,
  upgradeProperty,
  hireBuildingDeveloper,
  redevelopPub,
  promoteClubPresident,
  type FranchiseProgressionState,
  type PropertyId,
  type PubRedevelopment,
} from "../../../backend/core/franchise/progression/franchise-progression.engine";
import "./franchise-progression.css";

const propertyDescriptions: Record<PropertyId, string> = {
  headquarters: "Your physical headquarters develops through seven distinct building stages.",
  field: "The original playing field has its own independent development level.",
  "car-park": "Parking capacity and presentation progress independently of other assets.",
  gym: "Unlocks at User Rank 2 and can then be acquired as a separate facility.",
  pub: "Available for purchase from Rank 2 once the Office HQ upgrade is owned.",
  motel: "The existing local motel can be redeveloped into a luxury hotel.",
  stadium: "A separately owned venue with independently levelled stands, corners and pitch.",
  "medical-centre": "A dedicated franchise medical facility.",
  "merchandise-store": "A retail asset for official franchise merchandise.",
  restaurant: "A separately managed restaurant property.",
  apartments: "Large modern apartment development.",
  "physiotherapy-centre": "A dedicated physiotherapy facility.",
};
const actionLabels: Partial<Record<PropertyId, string>> = {
  gym: "Purchase Gym", pub: "Purchase Pub", motel: "Purchase Motel", stadium: "Purchase Stadium",
  "medical-centre": "Build Medical Centre", "merchandise-store": "Purchase Store",
  restaurant: "Purchase Restaurant", apartments: "Build Apartments",
  "physiotherapy-centre": "Build Physiotherapy Centre",
};
const rankThreeItems = [
  "Large and Extra Large Grandstands + corner sections",
  "Motel → Luxury Hotel redevelopment",
  "Additional Squad Bus + Fan Bus",
  "Medical Centre",
  "Pub → Leagues Club (optional attached Restaurant)",
  "Merchandise Store",
  "LED Scoreboards",
  "Team Mascot",
  "Cheerleading Squad",
  "Club Administrator → Club President",
];

export default function FranchiseProgression() {
  const [state, setState] = useState<FranchiseProgressionState>(() => createInitialFranchiseProgression());
  const [previewRank, setPreviewRank] = useState(1);
  const [message, setMessage] = useState("Starting assets are active. Rank unlocks are shown as a preview.");
  const view = useMemo(() => ({ ...state, userRank: previewRank }), [state, previewRank]);

  function run(action: () => FranchiseProgressionState) {
    try { setState(action); setMessage("Progression preview updated."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Action could not be completed."); }
  }
  const hq = view.properties.find((item) => item.id === "headquarters")!;
  const properties = view.properties;

  return (
    <section className="progression-workspace" aria-labelledby="progression-title">
      <div className="section-heading">
        <div><p className="eyebrow">FRANCHISE DEVELOPMENT</p><h2 id="progression-title">Assets & progression</h2></div>
        <span className="state-label">Session preview</span>
      </div>
      <div className="progression-hero">
        <div><p className="eyebrow">USER RANK</p><strong>RANK {previewRank}</strong><p>Rank unlocks are separate from each building's own level.</p></div>
        <div className="rank-preview-controls" aria-label="Preview user rank">
          {[1, 2, 3].map((rank) => <button type="button" key={rank} className={previewRank === rank ? "rank-preview-active" : ""} onClick={() => setPreviewRank(rank)}>Rank {rank}</button>)}
        </div>
      </div>
      <div className="progression-section-title"><h3>Starting properties</h3><span>Each property levels independently</span></div>
      <div className="progression-property-grid">
        {properties.filter((p) => ["headquarters", "field", "car-park"].includes(p.id)).map((p) => (
          <article className="progression-property-card" key={p.id}>
            <div className="property-card-top"><span className="property-pin">{p.locationPin ? "PINNED" : "NO PIN"}</span><span className="property-level">LVL {p.level}{p.maxLevel ? ` / ${p.maxLevel}` : ""}</span></div>
            <h4>{p.name}</h4><p>{propertyDescriptions[p.id]}</p>
            {p.id === "headquarters" ? <button type="button" disabled={p.level >= 7} onClick={() => run(() => upgradeProperty(state, "headquarters"))}>Upgrade HQ level</button> : <button type="button" onClick={() => run(() => upgradeProperty(state, p.id))}>Upgrade {p.name}</button>}
          </article>
        ))}
      </div>
      <div className="progression-section-title"><h3>Unlocks & acquisitions</h3><span>Rank-gated opportunities</span></div>
      <div className="progression-property-grid">
        {properties.filter((p) => !["headquarters", "field", "car-park"].includes(p.id)).map((p) => (
          <article className={p.status === "locked" && !isProgressionActionAvailable(view, p.id as never) ? "progression-property-card progression-locked" : "progression-property-card"} key={p.id}>
            <div className="property-card-top"><span className="property-pin">{p.locationPin ? "OWNED · PINNED" : "NOT OWNED"}</span><span className="property-level">LVL {p.level}</span></div>
            <h4>{p.name}</h4><p>{propertyDescriptions[p.id]}</p>
            {actionLabels[p.id] ? <button type="button" disabled={!isProgressionActionAvailable(view, p.id as never)} onClick={() => run(() => purchaseProperty({ ...state, userRank: previewRank }, p.id))}>{p.status === "owned" ? "Owned" : actionLabels[p.id]}</button> : <span className="progression-status">{p.status === "locked" ? "Locked" : p.status}</span>}
          </article>
        ))}
      </div>
      <div className="progression-section-title"><h3>Rank 3 management unlocks</h3><span>Requires Office HQ milestone</span></div>
      <div className="progression-actions">
        <button type="button" disabled={!isProgressionActionAvailable(view, "office-hq")} onClick={() => run(() => purchaseOfficeHqUpgrade({ ...state, userRank: previewRank }))}>Purchase Office HQ upgrade</button>
        <button type="button" disabled={!isProgressionActionAvailable(view, "building-developer")} onClick={() => run(() => hireBuildingDeveloper({ ...state, userRank: previewRank }))}>{state.buildingDeveloperHired ? "Building Developer hired" : "Hire Building Developer"}</button>
        <button type="button" disabled={!isProgressionActionAvailable(view, "club-president")} onClick={() => run(() => promoteClubPresident({ ...state, userRank: previewRank }))}>{state.clubPresidentPromoted ? "Club President appointed" : "Promote Club Administrator"}</button>
      </div>
      <div className="progression-panel">
        <h3>Pub redevelopment designer</h3>
        <p>Requires an owned Pub, Office HQ and hired Building Developer. Choose how the Pub site becomes a Leagues Club.</p>
        <div className="progression-actions">
          {(["replace", "add", "join-on"] as PubRedevelopment[]).map((option) => <button key={option} type="button" disabled={properties.find((p) => p.id === "pub")?.status !== "owned" || !state.officeHqPurchased || !state.buildingDeveloperHired} onClick={() => run(() => redevelopPub(state, option, option === "join-on"))}>{option === "replace" ? "Replace" : option === "add" ? "Add" : "Join On"}</button>)}
        </div>
        <p className="progression-note">The Restaurant attachment is optional. The Pub remains a separately owned property until redevelopment is completed.</p>
      </div>
      <div className="progression-panel">
        <h3>Stadium upgrade eligibility</h3>
        <p>Purchase the Stadium first. All grandstands, corner sections and the pitch must each reach LVL 5, with User Rank 3 and Office HQ owned.</p>
        <div className="stadium-level-summary"><span>Grandstands <b>LVL {state.stadiumFacilities.grandstands}</b></span><span>Corners <b>LVL {state.stadiumFacilities.corners}</b></span><span>Pitch <b>LVL {state.stadiumFacilities.pitch}</b></span></div>
        <strong className="progression-status">{canPurchaseStadiumUpgradeSafe(view) ? "Stadium upgrade available" : "Stadium upgrade requirements not met"}</strong>
      </div>
      <div className="progression-panel">
        <h3>Rank 3 match-day assets</h3>
        <div className="progression-check-list">{rankThreeItems.map((item) => <span key={item}>{item}</span>)}</div>
      </div>
      <p className="progression-feedback" role="status">{message}</p>
      <p className="progression-note">This is a local, non-persistent preview. User Rank, purchases, staff appointments and upgrades are not yet saved to JARVIS. The Club President delegation policy is recorded, but automated business execution requires the authenticated server-side operations layer.</p>
    </section>
  );
}
function canPurchaseStadiumUpgradeSafe(state: FranchiseProgressionState): boolean {
  return state.userRank >= 3 && state.officeHqPurchased && state.properties.find((p) => p.id === "stadium")?.status === "owned"
    && state.stadiumFacilities.grandstands >= 5 && state.stadiumFacilities.corners >= 5 && state.stadiumFacilities.pitch >= 5;
}
