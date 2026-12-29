import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useAuth } from "../../identity/AuthProvider";
import { supabase } from "../../identity/supabase.client";
import "./logo-studio.css";

type Concept = { id: string; batch: number; imageUrl: string; prompt: string };
type Batch = { id: string; attempt_number: number; status: string; concepts: Array<{id:string;path:string;prompt:string}>; selected_concept_id: string | null };
type History = { batches: Batch[]; selectedConceptId: string | null };
const SHAPES = [
  ["classic","Traditional shield"],["angular","Angular shield"],["round","Rounded shield"],
  ["pointed","Aggressive pointed shield"],["split","Split crest"],["heritage","Heritage crest"]
] as const;

export default function LogoStudio() {
  const { user } = useAuth();
  const metadata = user?.user_metadata ?? {};
  const primaryName = String(metadata.franchise_primary_name ?? "").trim();
  const secondaryName = String(metadata.franchise_secondary_name ?? "").trim();
  const primaryColour = String(metadata.franchise_primary_colour ?? "#173D2A");
  const secondaryColour = String(metadata.franchise_secondary_colour ?? "#B7F000");
  const tertiaryColour = String(metadata.franchise_tertiary_colour ?? "#FFFFFF");
  const [hasShield,setHasShield] = useState<"yes"|"no">("yes");
  const [shieldShape,setShieldShape] = useState<string>("classic");
  const [mascotProminent,setMascotProminent] = useState<"yes"|"no">("yes");
  const [showName,setShowName] = useState<"yes"|"no">("yes");
  const [prompt,setPrompt] = useState("");
  const [history,setHistory] = useState<History>({batches:[],selectedConceptId:null});
  const [loading,setLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [loaded,setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase || !user) return;
    const {data,error:readError} = await supabase.from("dfm_franchise_logo_generations")
      .select("id,attempt_number,status,concepts,selected_concept_id").eq("user_id",user.id)
      .in("status",["complete","selected"]).order("attempt_number",{ascending:true});
    if (readError) { setError("Your saved logo concepts could not be loaded."); return; }
    const rows = (data ?? []) as Batch[];
    const hydrated = await Promise.all(rows.map(async row => ({...row,concepts:await Promise.all((row.concepts ?? []).map(async item=>{
      const {data:signed,error:signError}=await supabase.storage.from("dfm-franchise-logos").createSignedUrl(item.path,3600);
      if(signError) throw signError;
      return {...item,path:signed.signedUrl};
    }))})));
    const selected = hydrated.find(row=>row.selected_concept_id)?.selected_concept_id ?? null;
    setHistory({batches:hydrated,selectedConceptId:selected});
    setLoaded(true);
  },[user]);

  useEffect(()=>{ void refresh(); },[refresh]);

  const concepts = useMemo<Concept[]>(()=>history.batches.flatMap(batch=>
    (batch.concepts ?? []).map(item=>({id:item.id,batch:batch.attempt_number,imageUrl:item.path,prompt:item.prompt}))
  ),[history.batches]);
  const attemptsUsed = history.batches.length;
  const attemptsLeft = Math.max(0,3-attemptsUsed);

  async function generate(event:FormEvent) {
    event.preventDefault();
    if(!supabase || !user || loading || attemptsLeft===0) return;
    setLoading(true);setError("");
    try {
      const {data,error:invokeError}=await supabase.functions.invoke("franchise-logo-generator",{
        body:{
          action:"generate",prompt:prompt.trim(),badge:hasShield,
          shieldShape:hasShield==="yes"?shieldShape:null,mascotProminent,
          showName,identity:{primaryName,secondaryName,primaryColour,secondaryColour,tertiaryColour}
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
      setHistory(current=>({...current,selectedConceptId:conceptId}));
    } catch {setError("The selected logo could not be saved. Please try again.");}
    finally {setSaving(false);}
  }

  const selected = concepts.find(item=>item.id===history.selectedConceptId);
  const canGenerate = loaded && attemptsLeft>0 && !loading && Boolean(primaryName && secondaryName);

  return <section className="page-content logo-studio">
    <header className="logo-studio-heading"><div><p className="eyebrow">FRANCHISE IDENTITY / AI LOGO GENERATOR</p><h2>Create your franchise logo.</h2><p>Your registered franchise names and colours are applied automatically.</p></div><span>AI GENERATOR</span></header>
    <form className="logo-studio-brief" onSubmit={generate}>
      <div className="logo-studio-identity"><strong>YOUR REGISTERED IDENTITY</strong><div className="logo-studio-name-preview"><span>{primaryName||"Primary name"}</span><b>{secondaryName||"Secondary name"}</b></div><div className="logo-studio-swatches"><i style={{background:primaryColour}}/><i style={{background:secondaryColour}}/><i style={{background:tertiaryColour}}/></div><small>Primary name always appears above the larger secondary name.</small></div>
      <fieldset><legend>1. Does your franchise require a badge or shield?</legend><div className="logo-yes-no"><label className={hasShield==="yes"?"selected":""}><input type="radio" checked={hasShield==="yes"} onChange={()=>setHasShield("yes")}/>Yes</label><label className={hasShield==="no"?"selected":""}><input type="radio" checked={hasShield==="no"} onChange={()=>setHasShield("no")}/>No</label></div>
      {hasShield==="yes"&&<div className="logo-shape-grid">{SHAPES.map(([value,label])=><label key={value} className={shieldShape===value?"selected":""}><input type="radio" name="shield-shape" checked={shieldShape===value} onChange={()=>setShieldShape(value)}/><span className={`logo-shape logo-shape-${value}`} aria-hidden="true"/><strong>{label}</strong></label>)}</div>}
      {hasShield==="no"&&<p className="logo-rule-note">Mascot or generated artwork will sit above the typography, with the primary name above the larger secondary name.</p>}</fieldset>
      <fieldset><legend>2. Should the mascot be prominent?</legend><div className="logo-yes-no"><label className={mascotProminent==="yes"?"selected":""}><input type="radio" checked={mascotProminent==="yes"} onChange={()=>setMascotProminent("yes")}/>Yes</label><label className={mascotProminent==="no"?"selected":""}><input type="radio" checked={mascotProminent==="no"} onChange={()=>setMascotProminent("no")}/>No</label></div></fieldset>
      <fieldset><legend>3. Should the franchise names appear in the logo?</legend><div className="logo-yes-no"><label className={showName==="yes"?"selected":""}><input type="radio" checked={showName==="yes"} onChange={()=>setShowName("yes")}/>Yes</label><label className={showName==="no"?"selected":""}><input type="radio" checked={showName==="no"} onChange={()=>setShowName("no")}/>No</label></div>{showName==="no"&&<p className="logo-rule-note">The registered names remain available in the franchise identity, but the AI artwork will not include lettering.</p>}</fieldset>
      <label className="logo-prompt-label">4. Describe the logo you want <span>Optional</span><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={4} maxLength={900} placeholder="Describe the mascot, personality, sporting elements, local identity, visual style or other details you would like the AI to explore…"/></label>
      <div className="logo-generation-footer"><div><strong>Generation allowance</strong><small>{attemptsUsed} of 3 generations used · {attemptsLeft} remaining</small><div className="logo-attempt-bars">{[1,2,3].map(n=><i key={n} className={n<=attemptsUsed?"used":""}/>)}</div></div><button className="primary-action" type="submit" disabled={!canGenerate}>{loading?"Generating nine concepts…":attemptsUsed===0?"Generate 9 logos":`Try again — 9 new logos`}</button></div>
      {attemptsLeft===0&&<p className="logo-rule-note" role="status">All three generation attempts have been used. Choose one of your generated logos below to complete your franchise identity.</p>}
      {error&&<p className="logo-error" role="alert">{error}</p>}
    </form>
    {concepts.length>0&&<section className="logo-concepts"><div className="logo-concepts-heading"><div><p className="eyebrow">YOUR GENERATED LOGOS</p><h3>Choose your official franchise logo.</h3></div><span>{concepts.length} / 27 CONCEPTS</span></div>
      {history.batches.map(batch=><section className="logo-batch" key={batch.id}><h4>{batch.attempt_number===1?"Initial generation":`Retry ${batch.attempt_number-1}`}</h4><div className="logo-concept-grid">{(batch.concepts??[]).map(item=><article className={history.selectedConceptId===item.id?"logo-concept approved":"logo-concept"} key={item.id}><div className="logo-concept-preview"><img src={item.path} alt={`AI-generated franchise logo concept from generation ${batch.attempt_number}`} loading="lazy"/></div><div className="logo-concept-actions"><button type="button" disabled={saving} onClick={()=>void selectLogo(item.id)}>{history.selectedConceptId===item.id?"Selected as official logo":"Select this logo"}</button></div></article>)}</div></section>)}
      <div className={selected?"logo-selection-confirmed":"logo-selection-required"} role="status">{selected?"Your official franchise logo has been selected.": "You must select exactly one logo from the generated concepts before completing franchise identity setup."}</div>
    </section>}
    {concepts.length===0&&loaded&&<div className="logo-studio-empty"><span>✳</span><h3>Your nine AI-generated concepts will appear here.</h3><p>Answer the short questions, describe your idea if you wish, then generate your first batch.</p></div>}
    {!loaded&&<p className="logo-studio-loading">Loading your saved logo generations…</p>}
  </section>;
}
