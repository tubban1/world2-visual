// Only the exact production Vercel project is trusted. No account-wide or long-lived credential.
const owner="tubbans-projects-c58b36e6",project="world2-visual",projectId="prj_jnO8yCdAXidbhEApyjn7DidqJI4x",ownerId="team_QN3H1ExnSFCPFiJPh0qLyUJ0";
const issuers=["https://oidc.vercel.com/"+owner,"https://oidc.vercel.com"];
const dec=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),x=>x.charCodeAt(0));
const json=s=>JSON.parse(new TextDecoder().decode(dec(s)));
let jwks=new Map();
async function keys(issuer,force=false){let k=jwks.get(issuer);if(!force&&k&&k.exp>Date.now())return k.keys;const r=await fetch(issuer+"/.well-known/jwks",{signal:AbortSignal.timeout(2500),redirect:"error"});if(!r.ok)throw Error("jwks");const data=await r.json();if(!Array.isArray(data.keys))throw Error("jwks");jwks.set(issuer,{keys:data.keys,exp:Date.now()+300000});return data.keys;}
export async function authorize(req,{now=Math.floor(Date.now()/1000),getKeys=keys}={}){
 try{const a=req.headers.get("authorization")??"";if(a.length>8192||!a.startsWith("Bearer "))return false;
 const t=a.slice(7).split(".");if(t.length!==3)return false;const h=json(t[0]),c=json(t[1]);
 if(h.alg!=="RS256"||typeof h.kid!=="string"||h.kid.length>200||!issuers.includes(c.iss)||c.aud!=="https://vercel.com/"+owner||c.sub!=="owner:"+owner+":project:"+project+":environment:production"||c.project_id!==projectId||c.owner_id!==ownerId||c.environment!=="production"||!Number.isFinite(c.exp)||c.exp<=now||c.exp>now+3700||!Number.isFinite(c.iat)||c.iat>now+60||(c.nbf!==undefined&&(!Number.isFinite(c.nbf)||c.nbf>now+60)))return false;
 let k=(await getKeys(c.iss)).find(k=>k.kid===h.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256"));if(!k)k=(await getKeys(c.iss,true)).find(k=>k.kid===h.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256"));if(!k)return false;
 const key=await crypto.subtle.importKey("jwk",k,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,dec(t[2]),new TextEncoder().encode(t[0]+"."+t[1]));
 }catch{return false}
}
