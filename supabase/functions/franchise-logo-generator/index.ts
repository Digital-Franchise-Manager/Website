import { createClient } from "npm:@supabase/supabase-js@2";
import { jsonResponse, preflightResponse } from "../_shared/http-response.ts";

const MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const BUCKET = "dfm-franchise-logos";
const allowedOrigin = Deno.env.get("DFM_ALLOWED_ORIGIN");
const json = (status:number, body:unknown) => jsonResponse(status,body);
function originAllowed(req:Request):boolean { const origin=req.headers.get("origin"); return !origin || Boolean(allowedOrigin && origin===allowedOrigin); }
function safeText(value:unknown,max:number):string { return typeof value==="string"?value.trim().slice(0,max):""; }
function validColour(value:string):boolean { return /^#[0-9a-f]{6}$/i.test(value); }
function xml(value:string):string { return value.replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[char]??char)); }
function composeLogo(imageBase64:string,primaryName:string,secondaryName:string,primaryColour:string,secondaryColour:string):string {
 const primary=xml(primaryName.slice(0,60)),secondary=xml(secondaryName.slice(0,60));
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#ffffff"/><image x="80" y="20" width="864" height="700" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,' + imageBase64 + '" /><text x="512" y="805" text-anchor="middle" font-family="Arial,sans-serif" font-size="46" font-weight="800" fill="' + primaryColour + '" textLength="850" lengthAdjust="spacingAndGlyphs">' + primary + '</text><text x="512" y="920" text-anchor="middle" font-family="Arial,sans-serif" font-size="82" font-weight="900" fill="' + secondaryColour + '" textLength="900" lengthAdjust="spacingAndGlyphs">' + secondary + '</text></svg>';
}
function makePrompt(input:{brief:string;primaryName:string;secondaryName:string;primaryColour:string;secondaryColour:string;tertiaryColour:string;badge:string;shape:string;mascot:string;showName:string},variant:number):string {
 const layout=input.badge==="yes"
  ? `Create a distinctive ${input.shape} rugby league franchise shield crest. The shield silhouette is the primary outer composition and the mascot/emblem is integrated into the crest.`
  : "Do not use a badge, crest, roundel or shield. Place the mascot or original generated artwork prominently ABOVE the typography, with clear separation.";
 const mascot=input.mascot==="yes"?`Make the registered franchise mascot “${input.secondaryName}” the dominant visual subject.`:"Use original sporting emblem artwork; the mascot does not need to dominate.";
 const names="Do not render any lettering, words, numbers or text in the artwork. The application will apply the exact franchise names as clean, correctly-spelled typography.";
 const palette=`Use this exact brand palette as closely as possible: primary ${input.primaryColour}, secondary ${input.secondaryColour}, tertiary ${input.tertiaryColour}. Avoid unrelated colours.`;
 return `Create a professional, production-quality Australian rugby league franchise logo concept. Concept variation ${variant} of 9: use a clearly different silhouette, mascot pose, emblem treatment and visual balance from the other concepts. ${layout} ${mascot} ${names} ${palette} ${input.brief} Crisp vector-like edges, strong silhouette, clean negative space, legible at small sizes, centred composition, no mockup, no merchandise, no watermark, no surrounding scene. Square image.`;
}

Deno.serve(async(req:Request):Promise<Response>=>{
 if(req.method==="OPTIONS") return preflightResponse();
 if(req.method!=="POST") return json(405,{error:"method_not_allowed"});
 if(!originAllowed(req)) return json(403,{error:"origin_not_allowed"});
 const authorization=req.headers.get("authorization");
 if(!authorization?.startsWith("Bearer ")) return json(401,{error:"authentication_required"});
 const url=Deno.env.get("SUPABASE_URL"), anon=Deno.env.get("SUPABASE_ANON_KEY");
 const account=Deno.env.get("CLOUDFLARE_ACCOUNT_ID"), token=Deno.env.get("CLOUDFLARE_API_TOKEN");
 if(!url||!anon||!account||!token) return json(503,{error:"logo_generation_service_not_configured"});
 let body:Record<string,unknown>;
 try { const raw=await req.text(); if(new TextEncoder().encode(raw).byteLength>4096) return json(413,{error:"request_too_large"}); body=JSON.parse(raw); }
 catch { return json(400,{error:"invalid_json"}); }
 if(body.action!=="generate") return json(400,{error:"unsupported_action"});
 const badge=body.badge==="yes"?"yes":"no",shape=safeText(body.shieldShape,24)||"classic",mascot=body.mascotProminent==="yes"?"yes":"no",showName="yes",brief=safeText(body.prompt,900);
 const userClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:authorization}}});
 const {data:userData,error:userError}=await userClient.auth.getUser(authorization.slice(7));
 if(userError||!userData.user||userData.user.is_anonymous) return json(401,{error:"authentication_required"});
 const metadata=userData.user.user_metadata??{};
 const primaryName=safeText(metadata.franchise_primary_name,60),secondaryName=safeText(metadata.franchise_secondary_name,60);
 const primaryColour=safeText(metadata.franchise_primary_colour,7),secondaryColour=safeText(metadata.franchise_secondary_colour,7);
 const tertiaryColour=safeText(metadata.franchise_tertiary_colour,7)||"#FFFFFF";
 if(!primaryName||!secondaryName||!validColour(primaryColour)||!validColour(secondaryColour)||!validColour(tertiaryColour)) return json(400,{error:"valid_franchise_identity_required"});
 const {data:reservation,error:reserveError}=await userClient.rpc("dfm_reserve_franchise_logo_generation",{p_prompt:brief});
 if(reserveError||!Array.isArray(reservation)||!reservation[0]) return json(409,{error:reserveError?.message?.includes("generation_limit")?"generation_limit_reached":"generation_reservation_failed"});
 const generationId=String(reservation[0].generation_id),attempt=Number(reservation[0].attempt_number);
 const paths:string[]=[];
 try {
  const concepts=[];
  for(let index=1;index<=9;index++){
   const prompt=makePrompt({brief,primaryName,secondaryName,primaryColour,secondaryColour,tertiaryColour,badge,shape,mascot,showName},index);
   const form=new FormData(); form.set("prompt",prompt); form.set("width","1024"); form.set("height","1024");
   const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${MODEL}`,{
    method:"POST",headers:{Authorization:`Bearer ${token}`},body:form
   });
   if(!response.ok) throw new Error("image_model_request_failed");
   const payload=await response.json() as {success?:boolean;result?:{image?:string};errors?:unknown[]};
   const image=payload.result?.image;
   if(!payload.success||typeof image!=="string"||!image) throw new Error("image_model_response_invalid");
   const svg=composeLogo(image,primaryName,secondaryName,primaryColour,secondaryColour);
   const binary=new TextEncoder().encode(svg);
   if(binary.byteLength>5*1024*1024) throw new Error("generated_image_too_large");
   const conceptId=crypto.randomUUID(),path=`${userData.user.id}/${generationId}/${conceptId}.svg`;
   const {error:uploadError}=await userClient.storage.from(BUCKET).upload(path,binary,{contentType:"image/svg+xml",upsert:false});
   if(uploadError) throw new Error("logo_asset_storage_failed");
   paths.push(path); concepts.push({id:conceptId,path,prompt:brief});
  }
  const {error:completeError}=await userClient.rpc("dfm_complete_franchise_logo_generation",{p_generation_id:generationId,p_concepts:concepts});
  if(completeError) throw new Error("logo_generation_save_failed");
  return json(200,{generation:{id:generationId,attemptNumber:attempt,concepts}});
 } catch {
  if(paths.length) await userClient.storage.from(BUCKET).remove(paths);
  await userClient.rpc("dfm_fail_franchise_logo_generation",{p_generation_id:generationId});
  return json(503,{error:"logo_generation_failed_retry_available"});
 }
});
