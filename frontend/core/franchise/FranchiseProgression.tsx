import { useMemo, useState } from "react";
import {
  createInitialFranchiseProgression, isProgressionActionAvailable, purchaseOfficeHqUpgrade, purchaseFranchiseHqUpgrade,
  purchaseProperty, upgradeProperty, hireBuildingDeveloper, redevelopPub,
  redevelopMotelToHotel, promoteClubPresident, purchaseMatchdayAsset,
  updateStadiumFacilityLevel, canPurchaseStadiumUpgrade,
  requestStadium, approveStadiumRequest, rejectStadiumRequest, completeStadiumAcquisition,
  type FranchiseProgressionState, type PropertyId, type PubRedevelopment,
} from "../../../backend/core/franchise/progression/franchise-progression.engine";
import "./franchise-progression.css";
import DfmIcon, { type DfmIconName } from "../../components/ui/DfmIcon";

const propertyIconNames: Record<PropertyId, DfmIconName> = {
  headquarters: "clubhouse",
  field: "rugby-field",
  "car-park": "parking",
  gym: "centre-excellence",
  pub: "leagues-club",
  motel: "hotel",
  stadium: "stadium",
  "medical-centre": "medical",
  "merchandise-store": "shopping-cart",
  restaurant: "amenity",
  apartments: "clubhouse",
  "physiotherapy-centre": "medical",
};

const propertyDescriptions: Record<PropertyId, string> = {
  headquarters: "Your headquarters progresses from Clubhouse to Franchise Office at Rank 3 and Franchise HQ at Rank 5, with seven building stages overall.",
  field: "The original playing field has its own independent development level.",
  "car-park": "Parking capacity and presentation progress independently of other assets.",
  gym: "Unlocks at User Rank 2 and can then be acquired as a separate facility.",
  pub: "Purchase eligibility begins at Rank 2, with Office HQ ownership also required.",
  motel: "The existing local motel can be redeveloped into a Luxury Hotel.",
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
  "Large and Extra Large Grandstands + corner sections", "Motel → Luxury Hotel redevelopment",
  "Additional Squad Bus + Fan Bus", "Medical Centre", "Pub → Leagues Club (optional attached Restaurant)",
  "Merchandise Store", "LED Scoreboards", "Team Mascot", "Cheerleading Squad",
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
  const pub = view.properties.find((item) => item.id === "pub")!;
  const motel = view.properties.find((item) => item.id === "motel")!;
  const stadium = view.properties.find((item) => item.id === "stadium")!;
  const owned = view.properties.filter((p) => p.status === "owned");
  return (
    <section className="progression-workspace" aria-labelledby="progression-title">
      <div className="section-heading"><div><p className="eyebrow">FRANCHISE DEVELOPMENT</p><h2 id="progression-title">Assets & progression</h2></div><span className="state-label">Session preview</span></div>
      <div className="progression-hero">
        <div><p className="eyebrow">USER RANK PREVIEW</p><strong>RANK {previewRank}</strong><p>Rank unlocks are separate from each building's own level.</p></div>
        <div className="rank-preview-controls" aria-label="Preview user rank">{[1, 2, 3, 4, 5].map((rank) => <button type="button" key={rank} className={previewRank === rank ? "rank-preview-active" : ""} onClick={() => setPreviewRank(rank)}>Rank {rank}</button>)}</div>
      </div>
      <div className="progression-section-title"><h3>Starting properties</h3><span>Each property levels independently</span></div>
      <div className="progression-property-grid">
        {owned.filter((p) => ["headquarters", "field", "car-park"].includes(p.id)).map((p) => (
          <article className="progression-property-card" key={p.id}>
            <div className="property-card-icon"><DfmIcon name={propertyIconNames[p.id]} size={25} /></div>
            <div className="property-card-top"><span className="property-pin">OWNED · PINNED</span><span className="property-level">LVL {p.level}{p.maxLevel ? ` / ${p.maxLevel}` : ""}</span></div>
            <h4>{p.name}</h4><p>{propertyDescriptions[p.id]}</p>
            <button type="button" disabled={p.id === "headquarters" && (p.level >= 7 || (p.level === 3 && !state.officeHqPurchased) || (p.level === 5 && !state.franchiseHqPurchased))} onClick={() => run(() => upgradeProperty(state, p.id))}>Upgrade {p.id === "headquarters" ? "HQ" : p.name}</button>
          </article>
        ))}
      </div>
      <div className="progression-section-title"><h3>Unlocks & acquisitions</h3><span>Rank-gated opportunities</span></div>
      <div className="progression-property-grid">
        {view.properties.filter((p) => !["headquarters", "field", "car-park"].includes(p.id)).map((p) => (
          <article className={p.status === "locked" && !isProgressionActionAvailable(view, p.id as never) ? "progression-property-card progression-locked" : "progression-property-card"} key={p.id}>
            <div className="property-card-icon"><DfmIcon name={propertyIconNames[p.id]} size={25} /></div>
            <div className="property-card-top"><span className="property-pin">{p.locationPin ? "OWNED · PINNED" : "NOT OWNED"}</span><span className="property-level">LVL {p.level}</span></div>
            <h4>{p.name}</h4><p>{propertyDescriptions[p.id]}</p>
            {actionLabels[p.id] ? (p.status === "owned"
              ? <button type="button" onClick={() => run(() => upgradeProperty(state, p.id))}>Upgrade to LVL {p.level + 1}</button>
              : <button type="button" disabled={p.id === "stadium" || !isProgressionActionAvailable(view, p.id as never)} onClick={() => run(() => purchaseProperty(view, p.id))}>{actionLabels[p.id]}</button>
            ) : <span className="progression-status">{p.status === "locked" ? "Locked" : p.status}</span>}
          </article>
        ))}
      </div>
      <div className="progression-section-title"><h3>Rank 3 management unlocks</h3><span>Office HQ milestone</span></div>
      <div className="progression-actions">
        <button type="button" disabled={!isProgressionActionAvailable(view, "office-hq")} onClick={() => run(() => purchaseOfficeHqUpgrade(view))}>{state.officeHqPurchased ? "Office HQ purchased" : "Purchase Office HQ upgrade"}</button>
        <button type="button" disabled={!isProgressionActionAvailable(view, "building-developer")} onClick={() => run(() => hireBuildingDeveloper(view))}>{state.buildingDeveloperHired ? "Building Developer hired" : "Hire Building Developer"}</button>
        <button type="button" disabled={!isProgressionActionAvailable(view, "club-president")} onClick={() => run(() => promoteClubPresident(view))}>{state.clubPresidentPromoted ? "Club President appointed" : "Promote Club Administrator"}</button>
      </div>
      <div className="progression-panel">
        <h3>Rank 5 — Franchise HQ milestone</h3>
        <p>Franchise HQ becomes available at Development Rank 5, after the Office HQ has been upgraded to LVL 5. Purchasing this upgrade replaces the Large Office HQ with the Small Franchise HQ Tower.</p>
        <div className="progression-actions">
          <button type="button" disabled={previewRank < 5 || !state.officeHqPurchased || state.properties.find((item) => item.id === "headquarters")?.level !== 5 || state.franchiseHqPurchased} onClick={() => run(() => purchaseFranchiseHqUpgrade(view))}>{state.franchiseHqPurchased ? "Franchise HQ unlocked" : "Unlock Franchise HQ (Rank 5)"}</button>
        </div>
      </div>
      <div className="progression-panel">
        <h3>Building Designer — Pub redevelopment</h3>
        <p>Requires an owned Pub, Office HQ and hired Building Developer. Choose how the Pub site becomes a Leagues Club.</p>
        <div className="progression-actions">{(["replace", "add", "join-on"] as PubRedevelopment[]).map((option) => <button key={option} type="button" disabled={pub.status !== "owned" || !state.officeHqPurchased || !state.buildingDeveloperHired} onClick={() => run(() => redevelopPub(view, option, option === "join-on"))}>{option === "replace" ? "Replace" : option === "add" ? "Add" : "Join On"}</button>)}</div>
        <p className="progression-note">Restaurant attachment is optional. The Pub site keeps its property identity and pin through redevelopment.</p>
      </div>
      <div className="progression-panel">
        <h3>Motel redevelopment</h3><p>Upgrade the owned Local Motel into a Luxury Hotel. Office HQ and a hired Building Developer are both required.</p>
        <button type="button" disabled={motel.status !== "owned" || !state.officeHqPurchased || !state.buildingDeveloperHired || state.motelRedeveloped} onClick={() => run(() => redevelopMotelToHotel(view))}>{state.motelRedeveloped ? "Luxury Hotel developed" : "Upgrade Motel to Luxury Hotel"}</button>
      </div>
      <div className="progression-panel">
        <h3>Stadium acquisition request</h3>
        <p>Stadium ownership is separate from the request. The request must be approved and acquisition completed before the property becomes owned and receives its map pin.</p>
        <p className="progression-status">Request status: {state.stadiumRequestStatus}</p>
        <div className="progression-actions">
          <button type="button" disabled={previewRank < 3 || !state.officeHqPurchased || (state.stadiumRequestStatus !== "not-requested" && state.stadiumRequestStatus !== "rejected")} onClick={() => run(() => requestStadium(view))}>Submit Stadium request</button>
          <button type="button" disabled={state.stadiumRequestStatus !== "pending"} onClick={() => run(() => approveStadiumRequest(view))}>Approve request (simulation)</button>
          <button type="button" disabled={state.stadiumRequestStatus !== "pending"} onClick={() => run(() => rejectStadiumRequest(view))}>Reject request (simulation)</button>
          <button type="button" disabled={state.stadiumRequestStatus !== "approved"} onClick={() => run(() => completeStadiumAcquisition(view))}>Complete acquisition</button>
        </div>
      </div>
      <div className="progression-panel">
        <h3>Stadium facility levels</h3><p>Large and Extra Large Grandstands and corner sections unlock at Rank 3. Each facility track is upgraded independently.</p>
        <div className="stadium-level-summary">
          {(["grandstands", "corners", "pitch"] as const).map((facility) => <span key={facility}>{facility[0].toUpperCase() + facility.slice(1)} <b>LVL {state.stadiumFacilities[facility]}</b><button type="button" disabled={stadium.status !== "owned"} onClick={() => run(() => updateStadiumFacilityLevel(view, facility, state.stadiumFacilities[facility] + 1))}>+</button></span>)}
        </div>
        <strong className="progression-status">{canPurchaseStadiumUpgrade(view) ? "Stadium upgrade available" : "Stadium upgrade requirements not met"}</strong>
        <p className="progression-note">Eligibility requires Rank 3, Office HQ ownership, an owned Stadium, and grandstands, corners and pitch at LVL 5 or above.</p>
      </div>
      <div className="progression-panel">
        <h3>Rank 3 match-day assets</h3><div className="progression-actions">
          <button type="button" disabled={!isProgressionActionAvailable(view, "squad-bus")} onClick={() => run(() => purchaseMatchdayAsset(view, "squad-bus"))}>Buy Squad Bus ({state.squadBusCount})</button>
          <button type="button" disabled={!isProgressionActionAvailable(view, "fan-bus")} onClick={() => run(() => purchaseMatchdayAsset(view, "fan-bus"))}>{state.fanBusOwned ? "Fan Bus owned" : "Buy Fan Bus"}</button>
          <button type="button" disabled={!isProgressionActionAvailable(view, "led-scoreboards")} onClick={() => run(() => purchaseMatchdayAsset(view, "led-scoreboards"))}>{state.ledScoreboardsOwned ? "LED Scoreboards owned" : "Buy LED Scoreboards"}</button>
          <button type="button" disabled={!isProgressionActionAvailable(view, "team-mascot")} onClick={() => run(() => purchaseMatchdayAsset(view, "team-mascot"))}>{state.teamMascotOwned ? "Team Mascot owned" : "Acquire Team Mascot"}</button>
          <button type="button" disabled={!isProgressionActionAvailable(view, "cheerleading-squad")} onClick={() => run(() => purchaseMatchdayAsset(view, "cheerleading-squad"))}>{state.cheerleadingSquadOwned ? "Cheerleading Squad hired" : "Recruit Cheerleading Squad"}</button>
        </div>
      </div>
      <div className="progression-panel"><h3>Hospitality expansion</h3><p>Restaurant chain and Pub venue development targets are 3, 5 and 7. Additional Pub venues increase security expenditure and crowd-management risk. Exact cost and risk formulas remain to be specified.</p></div>
      <div className="progression-panel"><h3>Rank 3 unlock register</h3><div className="progression-check-list">{rankThreeItems.map((item) => <span key={item}>{item}</span>)}</div></div>
      <p className="progression-feedback" role="status">{message}</p>
      <p className="progression-note">This is a local, non-persistent preview. Rank, purchases, staff appointments and upgrades are not saved to JARVIS. Club President delegation is recorded as a product rule; automated business execution requires an authenticated server-side operations layer.</p>
    </section>
  );
}
