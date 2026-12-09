import {snapshot} from "./public-jwks.mjs";
// Only the exact production Vercel project is trusted. No account-wide or long-lived credential.
const owner="tubbans-projects-c58b36e6",project="world2-visual",projectId="prj_jnO8yCdAXidbhEApyjn7DidqJI4x",ownerId="team_QN3H1ExnSFCPFiJPh0qLyUJ0";
const issuers=["https://oidc.vercel.com/"+owner,"https://oidc.vercel.com"];
const dec=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),x=>x.charCodeAt(0));
const json=s=>JSON.parse(new TextDecoder().decode(dec(s)));
let jwks=new Map();
async function keys(issuer,force=false){
 const k=jwks.get(issuer);if(!force&&k&&k.exp>Date.now())return k.keys;
 if(!force&&Date.now()<snapshot.expiresAt&&snapshot.issuers[issuer]?.length)return snapshot.issuers[issuer];
 try{
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2500);
 let r;try{r=await fetch(issuer+"/.well-known/jwks",{signal:controller.signal,redirect:"error"});}finally{clearTimeout(timer)}
 if(!r.ok)throw Error("jwks_http");const data=await r.json();if(!Array.isArray(data.keys))throw Error("jwks_format");
 jwks.set(issuer,{keys:data.keys,exp:Date.now()+300000});return data.keys;
 }catch(e){
 // Network-failure-only bounded fallback, never trust caller-provided keys.
 // Successful authoritative refresh overrides the snapshot, including rotations.
 if(Date.now()<snapshot.expiresAt&&snapshot.issuers[issuer]?.length){console.warn(JSON.stringify({event:"oidc_public_key_snapshot_fallback"}));jwks.set(issuer,{keys:snapshot.issuers[issuer],exp:Math.min(Date.now()+60000,snapshot.expiresAt)});return snapshot.issuers[issuer];}
 throw e;
 }
}
export async function authorize(req,{now=Math.floor(Date.now()/1000),getKeys=keys,onReject=()=>{}}={}){
 const reject=reason=>{onReject(reason);return false};
 let stage="parse";try{const a=req.headers.get("authorization")??"";if(a.length>8192||!a.startsWith("Bearer "))return reject("header");
 const t=a.slice(7).split(".");if(t.length!==3)return reject("format");const h=json(t[0]),c=json(t[1]);
 if(h.alg!=="RS256"||typeof h.kid!=="string"||h.kid.length>200)return reject("algorithm");
 if(!issuers.includes(c.iss))return reject("issuer");
 if(c.aud!=="https://vercel.com/"+owner)return reject("audience");
 if(c.sub!=="owner:"+owner+":project:"+project+":environment:production")return reject("subject");
 if(c.project_id!==projectId)return reject("project_id");
 if(c.owner_id!==ownerId)return reject("owner_id");
 if(c.environment!=="production")return reject("environment");
 if(!Number.isFinite(c.exp)||c.exp<=now)return reject("expired");
 if(!Number.isFinite(c.iat)||c.iat>now+60||c.iat>=c.exp)return reject("issued_at");
 if(c.nbf!==undefined&&(!Number.isFinite(c.nbf)||c.nbf>now+60))return reject("not_before");
 stage="jwks";let k=(await getKeys(c.iss)).find(k=>k.kid===h.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256"));if(!k)k=(await getKeys(c.iss,true)).find(k=>k.kid===h.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256"));if(!k)return reject("key_id");
 stage="import";const key=await crypto.subtle.importKey("jwk",k,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 stage="signature";return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,dec(t[2]),new TextEncoder().encode(t[0]+"."+t[1]))||reject("signature");
 }catch{return reject("exception_"+stage)}
}
