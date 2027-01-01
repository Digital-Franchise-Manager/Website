import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useAuth } from "../../identity/AuthProvider";
import { supabase } from "../../identity/supabase.client";
import "./logo-studio.css";

type IdentityAsset = { type: string; path: string; width: number; height: number };
type Concept = { id: string; batch: number; imageUrl: string; prompt: string; identityAssets: IdentityAsset[] };
type StoredConcept = { id:string; path:string; prompt:string; identity_assets?:Array<{type:string;path:string;width:number;height:number}> };
type Batch = { id:string; attempt_number:number; status:string; concepts:StoredConcept[]; selected_concept_id:string|null };
type History = { batches:Batch[]; selectedConceptId:string|null };
const SHAPES = [
  ["classic","Traditional shield"],["angular","Angular shield"],["round","Rounded shield"],
  ["pointed","Aggressive pointed shield"],["split","Split crest"],["heritage","Heritage crest"]
] as const;

const ASSET_LABELS:Record<string,string> = {
  primary:"Primary logo", secondary:"Secondary mark", mascot:"Mascot mark",
  lettermark:"Lettermark", wordmark:"Wordmark", simplified:"Simplified mark",
  monochrome:"One-colour mark", banner:"Banner logo", story:"Story logo", icon:"Icon logo"
};

async function renderPngDataUrl(signedUrl:string,width:number,height:number):Promise<string> {
  const response=await fetch(signedUrl);
  if(!response.ok) throw new Error("Logo asset could not be read.");
  const svg=await response.text();
  const objectUrl=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  const image=new Image();
  try {
    await new Promise<void>((resolve,reject)=>{
      image.onload=()=>resolve();
      image.onerror=()=>reject(new Error("Logo preview could not be rendered."));
      image.src=objectUrl;
    });
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    const context=canvas.getContext("2d");
    if(!context) throw new Error("PNG rendering is unavailable.");
    context.clearRect(0,0,width,height);
    context.drawImage(image,0,0,width,height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function LogoStudio() {
  const { user } = useAuth();
  const metadata = user?.user_metadata ?? {};
  const primaryName = String(metadata.franchise_primary_name ?? "").trim();
  const secondaryName = String(metadata.franchise_secondary_name ?? "").trim();
  const registeredAbbreviation = String(metadata.franchise_team_abbreviation ?? "").trim().toUpperCase();
  const primaryColour = String(metadata.franchise_primary_colour ?? "#173D2A");
  const secondaryColour = String(metadata.franchise_secondary_colour ?? "#B7F000");
  const tertiaryColour = String(metadata.franchise_tertiary_colour ?? "#FFFFFF");
  const [country,setCountry] = useState("Australia");
  const [sport,setSport] = useState("Rugby league");
  const [competition,setCompetition] = useState("");
  const [division,setDivision] = useState("");
  const [locality,setLocality] = useState("");
  const [heritage,setHeritage] = useState("");
  const [primaryLogoType,setPrimaryLogoType] = useState<"mascot-wordmark"|"mascot-wordmark-badge"|"lettermark-badge"|"lettermark">("mascot-wordmark");
  const [wordmarkPlacement,setWordmarkPlacement] = useState<"below-mascot"|"above-mascot">("below-mascot");
  const [lettermarkBadgeShape,setLettermarkBadgeShape] = useState<"circle"|"shield">("shield");
  const [shieldShape,setShieldShape] = useState<string>("classic");
  const [lettermarkOrientation,setLettermarkOrientation] = useState<"horizontal"|"vertical"|"diagonal">("horizontal");
  const [useRegisteredAbbreviation,setUseRegisteredAbbreviation] = useState(false);
  const [prompt,setPrompt] = useState("");
  const [history,setHistory] = useState<History>({batches:[],selectedConceptId:null});
  const [loading,setLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [loaded,setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase || !user) return;
    const client = supabase;
    const {data,error:readError} = await client.from("dfm_franchise_logo_generations")
      .select("id,attempt_number,status,concepts,selected_concept_id").eq("user_id",user.id)
      .in("status",["complete","selected"]).order("attempt_number",{ascending:true});
    if (readError) { setError("Your saved logo concepts could not be loaded."); setLoaded(true); return; }
    const rows = (data ?? []) as Batch[];
    const hydrated = await Promise.all(rows.map(async row => ({
      ...row,
      concepts:await Promise.all((row.concepts ?? []).map(async item=>{
        const {data:signed,error:signError}=await client.storage.from("dfm-franchise-logos").createSignedUrl(item.path,3600);
        if(signError) throw signError;
        const primaryPng=await renderPngDataUrl(signed.signedUrl,1024,1024);
        const identityAssets=row.selected_concept_id===item.id
          ? await Promise.all((item.identity_assets ?? []).map(async asset=>{
              const {data:assetSigned,error:assetError}=await client.storage.from("dfm-franchise-logos").createSignedUrl(asset.path,3600);
              if(assetError) throw assetError;
              return {...asset,path:await renderPngDataUrl(assetSigned.signedUrl,asset.width,asset.height)};
            }))
          : [];
        return {...item,path:primaryPng,identity_assets:[{type:"primary",path:primaryPng,width:1024,height:1024},...identityAssets]};
      }))
    })));
    const selected = hydrated.find(row=>row.selected_concept_id)?.selected_concept_id ?? null;
    setHistory({batches:hydrated,selectedConceptId:selected});
    setLoaded(true);
  },[user]);

  useEffect(()=>{ void refresh().catch(()=>{setError("Your saved logo assets could not be loaded.");setLoaded(true);}); },[refresh]);

  const concepts = useMemo<Concept[]>(()=>history.batches.flatMap(batch=>
    (batch.concepts ?? []).map(item=>({
      id:item.id,batch:batch.attempt_number,imageUrl:item.path,prompt:item.prompt,
      identityAssets:(item.identity_assets ?? []).map(asset=>({...asset}))
    }))
  ),[history.batches]);
  const attemptsUsed = history.batches.length;
  const attemptsLeft = Math.max(0,3-attemptsUsed);

  async function generate(event:FormEvent) {
    event.preventDefault();
    if(!supabase || !user || loading || attemptsLeft===0) return;
    if(!country.trim()||!sport.trim()||!competition.trim()) {
      setError("Enter the country, sport and domestic professional competition before generating.");
      return;
    }
    setLoading(true);setError("");
    try {
      const {data,error:invokeError}=await supabase.functions.invoke("franchise-logo-generator",{
        body:{
          action:"generate",prompt:prompt.trim(),primaryLogoType,wordmarkPlacement,
          lettermarkBadgeShape,lettermarkOrientation,useRegisteredAbbreviation,
          researchContext:{
            country:country.trim(),sport:sport.trim(),competition:competition.trim(),
            division:division.trim(),locality:locality.trim(),heritage:heritage.trim()
          }
        }
      });
      if(invokeError) throw invokeError;
      if(data?.error) throw new Error(String(data.error));
      await refresh();
    } catch(e) {
      setError(e instanceof Error?e.message:"Logo generation failed. Your attempt has not been charged.");
    } finally {setLoading(false);}
  }

  async function selectLogo(conceptId:string) {
    if(!supabase || saving) return;
    setSaving(true);setError("");
    try {
      const {error:selectError}=await supabase.rpc("dfm_select_franchise_logo",{p_concept_id:conceptId});
      if(selectError) throw selectError;
      await refresh();
    } catch {setError("The selected logo could not be saved. Please try again.");}
    finally {setSaving(false);}
  }

  async function downloadPng(asset:IdentityAsset) {
    try {
      const response=await fetch(asset.path);
      if(!response.ok) throw new Error("PNG asset could not be read.");
      const png=await response.blob();
      const url=URL.createObjectURL(png);
      const anchor=document.createElement("a");
      anchor.href=url;anchor.download=`dfm-${asset.type}.png`;
      document.body.appendChild(anchor);anchor.click();anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("The transparent PNG export could not be downloaded. Please reopen the asset and try again.");
    }
  }

  const selected = concepts.find(item=>item.id===history.selectedConceptId);
  const canGenerate = loaded && attemptsLeft>0 && !loading && Boolean(primaryName && secondaryName && country.trim() && sport.trim() && competition.trim());

  return <section className="page-content logo-studio">
    <header className="logo-studio-heading"><div><p className="eyebrow">FRANCHISE IDENTITY / RESEARCH-LED LOGO GENERATOR</p><h2>Build your franchise identity.</h2><p>Registered franchise names and colours are preserved. Domestic competition context guides the original design brief.</p></div><span>RESEARCH INTEGRATED</span></header>
    <form className="logo-studio-brief" onSubmit={generate}>
      <div className="logo-studio-identity"><strong>YOUR REGISTERED IDENTITY</strong><div className="logo-studio-name-preview"><span>{primaryName||"Primary name"}</span><b>{secondaryName||"Secondary name"}</b></div><div className="logo-studio-swatches"><i style={{background:primaryColour}}/><i style={{background:secondaryColour}}/><i style={{background:tertiaryColour}}/></div><small>Registered names and colours are applied to every identity concept.</small></div>
      <fieldset className="logo-research-fieldset"><legend>1. Domestic sporting competition</legend><p className="logo-fieldset-note">Research scope is restricted to professional clubs and franchises competing within their own country's domestic sporting structure. International representative teams, World Cups and Olympic teams are excluded.</p>
        <div className="logo-research-grid">
          <label>Country <input required maxLength={80} value={country} onChange={e=>setCountry(e.target.value)} placeholder="Country of domestic competition"/></label>
          <label>Sport <input required maxLength={80} value={sport} onChange={e=>setSport(e.target.value)} placeholder="Professional sport"/></label>
          <label>Domestic competition <input required maxLength={120} value={competition} onChange={e=>setCompetition(e.target.value)} placeholder="League or competition name"/></label>
          <label>Division / tier <input maxLength={80} value={division} onChange={e=>setDivision(e.target.value)} placeholder="Optional division or tier"/></label>
          <label>City / region <input maxLength={120} value={locality} onChange={e=>setLocality(e.target.value)} placeholder="Franchise home region"/></label>
          <label className="logo-research-wide">Local heritage and identity notes <textarea maxLength={500} rows={3} value={heritage} onChange={e=>setHeritage(e.target.value)} placeholder="Optional documented local history, landscape, community references or cultural consultation notes."/></label>
        </div>
      </fieldset>
      <fieldset className="logo-type-fieldset"><legend>2. Select your primary logo type</legend>
        <p className="logo-fieldset-note">Choose one of the four official DFM primary logo compositions. The generator applies your registered team names and colours automatically.</p>
        <div className="logo-type-options">
          <label className={primaryLogoType==="mascot-wordmark"?"logo-type-option selected":"logo-type-option"}><input type="radio" name="primary-logo-type" checked={primaryLogoType==="mascot-wordmark"} onChange={()=>setPrimaryLogoType("mascot-wordmark")}/><span className="logo-type-number">01</span><strong>Mascot + Wordmark</strong><small>Mascot always above the wordmark. Primary Name smaller, Secondary Name larger underneath. No enclosing badge.</small></label>
          <label className={primaryLogoType==="mascot-wordmark-badge"?"logo-type-option selected":"logo-type-option"}><input type="radio" name="primary-logo-type" checked={primaryLogoType==="mascot-wordmark-badge"} onChange={()=>setPrimaryLogoType("mascot-wordmark-badge")}/><span className="logo-type-number">02</span><strong>Mascot + Wordmark + Shaped Badge</strong><small>Full team name and mascot contained within a shaped badge.</small></label>
          <label className={primaryLogoType==="lettermark-badge"?"logo-type-option selected":"logo-type-option"}><input type="radio" name="primary-logo-type" checked={primaryLogoType==="lettermark-badge"} onChange={()=>setPrimaryLogoType("lettermark-badge")}/><span className="logo-type-number">03</span><strong>Lettermark + Shaped Badge</strong><small>Prominent initials or registered abbreviation with the full team name integrated into the badge.</small></label>
          <label className={primaryLogoType==="lettermark"?"logo-type-option selected":"logo-type-option"}><input type="radio" name="primary-logo-type" checked={primaryLogoType==="lettermark"} onChange={()=>setPrimaryLogoType("lettermark")}/><span className="logo-type-number">04</span><strong>Lettermark</strong><small>Standalone initials or registered abbreviation, with Primary Name and Secondary Name underneath. No enclosing badge.</small></label>
        </div>
        {primaryLogoType==="mascot-wordmark-badge"&&<div className="logo-composition-controls"><h4>Wordmark placement</h4><div className="logo-yes-no"><label className={wordmarkPlacement==="below-mascot"?"selected":""}><input type="radio" name="wordmark-placement" checked={wordmarkPlacement==="below-mascot"} onChange={()=>setWordmarkPlacement("below-mascot")}/>Wordmark below mascot</label><label className={wordmarkPlacement==="above-mascot"?"selected":""}><input type="radio" name="wordmark-placement" checked={wordmarkPlacement==="above-mascot"} onChange={()=>setWordmarkPlacement("above-mascot")}/>Wordmark above mascot</label></div><div className="logo-shape-grid">{SHAPES.map(([value,label])=><label key={value} className={shieldShape===value?"selected":""}><input type="radio" name="mascot-badge-shape" checked={shieldShape===value} onChange={()=>setShieldShape(value)}/><span className={`logo-shape logo-shape-${value}`} aria-hidden="true"/><strong>{label}</strong></label>)}</div></div>}
        {primaryLogoType==="lettermark-badge"&&<div className="logo-composition-controls"><h4>Badge shape</h4><div className="logo-yes-no"><label className={lettermarkBadgeShape==="circle"?"selected":""}><input type="radio" name="lettermark-badge-shape" checked={lettermarkBadgeShape==="circle"} onChange={()=>setLettermarkBadgeShape("circle")}/>Circular badge</label><label className={lettermarkBadgeShape==="shield"?"selected":""}><input type="radio" name="lettermark-badge-shape" checked={lettermarkBadgeShape==="shield"} onChange={()=>setLettermarkBadgeShape("shield")}/>Shield-shaped badge</label></div><h4>Lettering orientation</h4><div className="logo-yes-no">{(["horizontal","vertical","diagonal"] as const).map(value=><label key={value} className={lettermarkOrientation===value?"selected":""}><input type="radio" name="lettermark-orientation" checked={lettermarkOrientation===value} onChange={()=>setLettermarkOrientation(value)}/>{value[0].toUpperCase()+value.slice(1)}</label>)}</div></div>}
        {(primaryLogoType==="lettermark-badge"||primaryLogoType==="lettermark")&&<div className="logo-composition-controls"><h4>Lettermark text</h4><p className="logo-rule-note">Default initials are the first letters of the Primary Name and Secondary Name. You can use the registered team abbreviation instead{registeredAbbreviation? ` (${registeredAbbreviation})` : ""}.</p><label className="logo-abbreviation-choice"><input type="checkbox" checked={useRegisteredAbbreviation} disabled={!registeredAbbreviation} onChange={event=>setUseRegisteredAbbreviation(event.target.checked)}/>Use registered team abbreviation instead of initials{!registeredAbbreviation&&" (no registered abbreviation found in account metadata)"}</label></div>}
      </fieldset>
      <fieldset><legend>3. Mascot interpretation</legend><p className="logo-fieldset-note">The AI interprets your Primary and Secondary Names to create an original mascot or visual feature where appropriate. It may use an abstract, geographic, weather or heraldic feature when the team identity calls for one.</p></fieldset>
      <label className="logo-prompt-label">4. Creative direction <span>Optional</span><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={4} maxLength={900} placeholder="Describe the mascot, personality, sporting elements, local identity, visual style or other details you would like explored…"/></label>
      <div className="logo-generation-footer"><div><strong>Generation allowance</strong><small>{attemptsUsed} of 3 generations used · {attemptsLeft} remaining</small><div className="logo-attempt-bars">{[1,2,3].map(n=><i key={n} className={n<=attemptsUsed?"used":""}/>)}</div></div><button className="primary-action" type="submit" disabled={!canGenerate}>{loading?"Generating nine concepts and identity assets…":attemptsUsed===0?"Generate 9 concepts":`Try again — 9 new concepts`}</button></div>
      {attemptsLeft===0&&<p className="logo-rule-note" role="status">All three generation attempts have been used. Select one concept to complete your franchise identity.</p>}
      {error&&<p className="logo-error" role="alert">{error}</p>}
    </form>
    {concepts.length>0&&<section className="logo-concepts"><div className="logo-concepts-heading"><div><p className="eyebrow">YOUR GENERATED CONCEPTS</p><h3>Choose your official franchise identity.</h3></div><span>{concepts.length} / 27 CONCEPTS</span></div>
      {history.batches.map(batch=><section className="logo-batch" key={batch.id}><h4>{batch.attempt_number===1?"Initial generation":`Retry ${batch.attempt_number-1}`}</h4><div className="logo-concept-grid">{(batch.concepts??[]).map(item=><article className={history.selectedConceptId===item.id?"logo-concept approved":"logo-concept"} key={item.id}><div className="logo-concept-preview"><img src={item.path} alt={`Original franchise logo concept from generation ${batch.attempt_number}`} loading="lazy"/></div><div className="logo-concept-actions"><button type="button" disabled={saving} onClick={()=>void selectLogo(item.id)}>{history.selectedConceptId===item.id?"Selected as official identity":"Select this concept"}</button></div></article>)}</div></section>)}
      <div className={selected?"logo-selection-confirmed":"logo-selection-required"} role="status">{selected?"Your official franchise concept has been selected. The identity family below is ready for review.":"Select exactly one generated concept to complete franchise identity setup."}</div>
      {selected&&<section className="logo-identity-pack"><header><div><p className="eyebrow">APPROVED CONCEPT / IDENTITY FAMILY</p><h3>Ten coordinated identity assets</h3><p>Download individual transparent-canvas PNG exports. Review the generated artwork for background artefacts and cultural or trademark concerns before commercial use.</p></div></header><div className="logo-asset-grid">{selected.identityAssets.map(asset=><article className="logo-asset-card" key={asset.type}><div className="logo-asset-preview"><img src={asset.path} alt={ASSET_LABELS[asset.type]??asset.type} loading="lazy"/></div><div><strong>{ASSET_LABELS[asset.type]??asset.type}</strong><button type="button" onClick={()=>void downloadPng(asset)}>Download PNG</button></div></article>)}</div></section>}
    </section>}
    {concepts.length===0&&loaded&&<div className="logo-studio-empty"><span>✳</span><h3>Your nine research-informed concepts will appear here.</h3><p>Enter the domestic competition context, confirm the creative direction and generate your first batch.</p></div>}
    {!loaded&&<p className="logo-studio-loading">Loading your saved logo generations…</p>}
  </section>;
}
