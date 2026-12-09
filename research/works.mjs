const response=(status,body)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const hex=v=>Array.from(v,x=>x.toString(16).padStart(2,"0")).join("");
const hash=async v=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))));
const id=v=>typeof v==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(v);
const token=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
const ver=v=>Number.isInteger(v)&&v>=1&&v<=20;
const cipher=b=>typeof b.nonce==="string"&&/^[A-Za-z0-9+/]{16}$/.test(b.nonce)&&typeof b.ciphertext==="string"&&b.ciphertext.length>=24&&b.ciphertext.length<=160000&&b.ciphertext.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(b.ciphertext);
const keys=(b,k)=>Object.keys(b).every(x=>k.includes(x));
export function validateWorkRequest(b){
 if(!b||typeof b!=="object"||Array.isArray(b)||!id(b.id)||!token(b.token))return false;
 switch(b.action){
 case "create":return keys(b,["action","id","token","capability","nonce","ciphertext"])&&token(b.capability)&&cipher(b);
 case "append":return keys(b,["action","id","token","expected","nonce","ciphertext"])&&ver(b.expected)&&b.expected<20&&cipher(b);
 case "list":case "delete":return keys(b,["action","id","token"]);
 case "read":return keys(b,["action","id","token","version"])&&ver(b.version);
 default:return false}
}
export async function workRoute(db,b){
 if(!validateWorkRequest(b))return response(400,{error:"invalid_request"});
 const h=await hash(b.token);
 if(b.action==="create"){
  const c=await hash(b.capability);
  // Only a recent successful MCP call can initiate a work. Creation is idempotent for the same ID/token.
  const prior=await db.prepare("SELECT id FROM visual_works WHERE id=? AND token_hash=? AND expires_at>datetime('now')").bind(b.id,h).first();
  if(prior)return response(200,{ok:true,id:b.id,version:1});
  const out=await db.batch([
    db.prepare("INSERT OR IGNORE INTO visual_works(id,token_hash,creation_hash,expires_at) SELECT ?,?,?,datetime('now','+90 days') WHERE EXISTS(SELECT 1 FROM research_capabilities WHERE token_hash=? AND expires_at>datetime('now')) AND (SELECT COUNT(*) FROM visual_works)<100").bind(b.id,h,c,c),
    db.prepare("INSERT OR IGNORE INTO visual_work_versions(work_id,version,nonce,ciphertext) SELECT id,1,?,? FROM visual_works WHERE id=? AND token_hash=? AND creation_hash=? AND expires_at>datetime('now')").bind(b.nonce,b.ciphertext,b.id,h,c)
  ]);
  return out[1].meta.changes===1?response(200,{ok:true,id:b.id,version:1}):response(409,{error:"creation_unavailable"});
 }
 const work=await db.prepare("SELECT id,expires_at FROM visual_works WHERE id=? AND token_hash=? AND expires_at>datetime('now')").bind(b.id,h).first();
 // No existence oracle for unknown or unauthorized IDs.
 if(!work)return response(404,{error:"work_unavailable"});
 if(b.action==="list"){const r=await db.prepare("SELECT version,created_at FROM visual_work_versions WHERE work_id=? ORDER BY version DESC").bind(b.id).all();return response(200,{id:b.id,expiresAt:work.expires_at,versions:r.results})}
 if(b.action==="read"){const r=await db.prepare("SELECT version,nonce,ciphertext,created_at FROM visual_work_versions WHERE work_id=? AND version=?").bind(b.id,b.version).first();return r?response(200,r):response(404,{error:"version_unavailable"})}
 if(b.action==="append"){
  const r=await db.prepare("INSERT INTO visual_work_versions(work_id,version,nonce,ciphertext) SELECT id,?,?,? FROM visual_works WHERE id=? AND token_hash=? AND expires_at>datetime('now') AND (SELECT MAX(version) FROM visual_work_versions WHERE work_id=?)=?").bind(b.expected+1,b.nonce,b.ciphertext,b.id,h,b.id,b.expected).run();
  return r.meta.changes===1?response(200,{ok:true,version:b.expected+1}):response(409,{error:"version_conflict"});
 }
 const r=await db.prepare("DELETE FROM visual_works WHERE id=? AND token_hash=?").bind(b.id,h).run();return response(200,{ok:true,deleted:r.meta.changes===1});
}
