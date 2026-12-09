const response=(status,body)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
export async function labRoute(db,path,b){
 if(!b||typeof b!=="object"||Array.isArray(b)||typeof b.invite!=="string"||!/^[a-f0-9]{64}$/.test(b.invite))return response(403,{error:"invalid_invite"});
 const h=await hash(b.invite);
 const row=await db.prepare("SELECT task_id,arm,producer,claimed_at,submitted_at FROM lab_invites WHERE token_hash=? AND expires_at>datetime('now')").bind(h).first();
 if(!row)return response(403,{error:"invalid_or_expired_invite"});
 if(path==="/lab/claim"){
 if(Object.keys(b).some(k=>k!=="invite"))return response(400,{error:"invalid_request"});
 if(row.submitted_at)return response(409,{error:"already_submitted"});
 await db.prepare("UPDATE lab_invites SET claimed_at=coalesce(claimed_at,datetime('now')) WHERE token_hash=? AND expires_at>datetime('now')").bind(h).run();
 return response(200,{ok:true,taskId:row.task_id,arm:row.arm,producer:row.producer});
 }
 if(path==="/lab/submit"){
 if(Object.keys(b).some(k=>!["invite","taskId","arm","document"].includes(k))||b.taskId!==row.task_id||b.arm!==row.arm||!row.claimed_at||row.submitted_at||!b.document||typeof b.document!=="object")return response(409,{error:"assignment_mismatch_or_used"});
 const doc=JSON.stringify(b.document);if(doc.length>14000)return response(413,{error:"artifact_too_large"});
 const sid=crypto.randomUUID();
 // Conditional insert and completion are atomic; duplicate submissions cannot create multiple rows.
 const results=await db.batch([db.prepare("INSERT OR IGNORE INTO lab_submissions(id,task_id,arm,producer,document_json) SELECT ?,task_id,arm,producer,? FROM lab_invites WHERE token_hash=? AND claimed_at IS NOT NULL AND submitted_at IS NULL AND expires_at>datetime('now')").bind(sid,doc,h),db.prepare("UPDATE lab_invites SET submitted_at=datetime('now') WHERE token_hash=? AND EXISTS(SELECT 1 FROM lab_submissions WHERE id=?)").bind(h,sid)]);
 if(!results[0].meta.changes)return response(409,{error:"already_submitted"});
 return response(200,{ok:true,submissionId:sid,status:"pending"});
 }
 return response(404,{error:"not_found"});
}
