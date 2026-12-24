import { useMemo, useState } from "react";
import { BUILDING_CATALOGUE, getBuildingPlannerCapacity, type PlannerCategory } from "../../../../backend/core/franchise/workforce/building-planner.engine";
const categories: {id:PlannerCategory;title:string;description:string}[] = [
 {id:"facilities",title:"Facilities",description:"Buildings and operational facilities"},
 {id:"assets",title:"Assets",description:"Physical equipment and franchise assets"},
 {id:"infrastructure",title:"Infrastructure",description:"Precinct access and essential services"}
];
export default function BuildingPlanner() {
 const [category,setCategory]=useState<PlannerCategory>("facilities");
 const [franchiseRank,setFranchiseRank]=useState(1);
 const [fanbase,setFanbase]=useState("0");
 const [plannerCount,setPlannerCount]=useState(1);
 const capacity=getBuildingPlannerCapacity(franchiseRank);
 const catalogue=useMemo(()=>BUILDING_CATALOGUE.filter(item=>item.category===category),[category]);
 return <section className="workforce-panel building-planner">
  <div className="workforce-panel-heading"><div><span className="eyebrow">FRANCHISE DEVELOPMENT</span><h3>Building Planner</h3><p className="building-planner-intro">Select a category to review available and locked construction opportunities.</p></div><span>HQ PROJECT DESK</span></div>
  <div className="building-planner-preview-controls">
   <label>Franchise rank preview<select value={franchiseRank} onChange={e=>{setFranchiseRank(Number(e.target.value));setPlannerCount(1);}}>{[1,2,3,4,5,6,7].map(rank=><option key={rank} value={rank}>Rank {rank}</option>)}</select></label>
   <label>Fanbase preview<input type="number" min="0" value={fanbase} onChange={e=>setFanbase(e.target.value)}/></label>
   <label>Building Planners available<select value={plannerCount} onChange={e=>setPlannerCount(Number(e.target.value))}>{Array.from({length:capacity.plannerSlots},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}</select></label>
   <div className="building-capacity"><span>Concurrent project capacity</span><b>{capacity.activeProjectLimit}</b><small>Rank 1: 1 · Rank 3: 2 · Rank 5: 3</small></div>
  </div>
  <div className="building-category-grid">{categories.map(item=><button type="button" key={item.id} className={category===item.id?"building-category active":"building-category"} onClick={()=>setCategory(item.id)}><b>{item.title}</b><small>{item.description}</small></button>)}</div>
  <div className="workforce-panel-heading"><div><span className="eyebrow">PROJECT CATALOGUE</span><h3>{categories.find(item=>item.id===category)?.title}</h3></div><span>{catalogue.length} catalogue entries</span></div>
  <div className="building-catalogue-grid">{catalogue.map(item=>{
   const rankKnown=item.requiredFranchiseRank!==null,fanbaseKnown=item.requiredFanbase!==null;
   const locked=!rankKnown||!fanbaseKnown||franchiseRank<(item.requiredFranchiseRank??Infinity)||Number(fanbase)<(item.requiredFanbase??Infinity);
   return <article key={item.id} className={locked?"building-catalogue-card locked":"building-catalogue-card"}>
    <div className="building-preview-art"><span>{item.category.toUpperCase()}</span><div className="building-art-mark">DFM</div>{locked&&<div className="building-lock" aria-label="Locked project"><span aria-hidden="true">▣</span><b>LOCKED</b></div>}</div>
    <div className="building-catalogue-copy"><h4>{item.title}</h4><p>{item.description}</p>
     <dl><div><dt>Price</dt><dd>{item.price===null?"Not configured":money(item.price)}</dd></div><div><dt>Build time</dt><dd>{item.buildTimeDays===null?"Not configured":item.buildTimeDays+" days"}</dd></div><div><dt>Rank required</dt><dd>{item.requiredFranchiseRank===null?"Not configured":"Rank "+item.requiredFranchiseRank}</dd></div><div><dt>Fanbase required</dt><dd>{item.requiredFanbase===null?"Not configured":item.requiredFanbase.toLocaleString("en-AU")}</dd></div></dl>
     <p className="building-unavailable">{item.isUpgrade?"Upgrade this item from its own facility management screen.":"Project start is disabled until approved price, build time and fanbase requirements are configured."}</p>
     <button type="button" disabled>Start project — configuration required</button>
    </div>
   </article>;
  })}</div>
  <div className="building-planner-rule"><b>Construction rules</b><ul><li>New construction starts through the Clubhouse or upgraded HQ using an appointed Building Planner.</li><li>Upgrades to existing facilities or assets start from that facility's own management screen.</li><li>Planner hiring capacity and concurrent project capacity increase at franchise Ranks 3 and 5.</li><li>Construction cannot affect player ability, team performance, match results or fantasy scoring.</li></ul></div>
  <p className="workforce-footnote">Preview only. Live franchise rank and fanbase are not connected. Prices, durations and asset-specific fanbase thresholds are unapproved, so project starts are disabled rather than inventing values.</p>
 </section>;
}
function money(value:number){return new Intl.NumberFormat("en-AU",{style:"currency",currency:"AUD",maximumFractionDigits:0}).format(value);}
