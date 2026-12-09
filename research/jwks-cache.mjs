import {keys,issuers} from "./oidc.mjs";
const JWKS_TTL=24*3600000;
export async function renewPublicKeys(db,{getKeys=keys}={}){
 const results=await Promise.allSettled(issuers.map(async issuer=>{
  const list=await getKeys(issuer,true);const expires=Date.now()+JWKS_TTL;
  await db.prepare("INSERT OR REPLACE INTO workload_jwks(issuer,keys_json,expires_ms) VALUES(?,?,?)").bind(issuer,JSON.stringify(list),expires).run();
  console.info(JSON.stringify({event:"oidc_jwks_renewed",issuer,count:list.length,expires}));
  return {issuer,count:list.length,expires};
 }));
 if(results.some(r=>r.status==="rejected"))throw Error("jwks_refresh_incomplete");
 return results.map(r=>r.value);
}
export async function trustedKeys(db,issuer,force=false){
 if(!force){const row=await db.prepare("SELECT keys_json FROM workload_jwks WHERE issuer=? AND expires_ms>?").bind(issuer,Date.now()).first();if(row){const j=JSON.parse(row.keys_json);if(Array.isArray(j)&&j.length)return j;}}
 const list=await keys(issuer,true);const now=Date.now();await db.prepare("INSERT OR REPLACE INTO workload_jwks(issuer,keys_json,expires_ms) VALUES(?,?,?)").bind(issuer,JSON.stringify(list),now+JWKS_TTL).run();return list;
}
