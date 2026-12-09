import {storageCall} from "../lib/telemetry.mjs";
import {prepare} from "../lib/presentation.mjs";
import {tasks,arms} from "../research/lab/tasks.mjs";
const allowed=["invite","action","taskId","arm","document"];
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST")return res.status(405).json({error:"method"});
 if(!String(req.headers["content-type"]??"").includes("application/json"))return res.status(415).json({error:"content_type"});
 const b=req.body;
 if(!b||typeof b!=="object"||Array.isArray(b)||Object.keys(b).some(k=>!allowed.includes(k))||Buffer.byteLength(JSON.stringify(b))>17000||!/^[a-f0-9]{64}$/.test(b.invite??""))return res.status(400).json({error:"invalid_request"});
 const {action,...data}=b;if(!["claim","submit"].includes(action))return res.status(400).json({error:"action"});
 if(action==="submit"){
 const t=tasks.find(t=>t.id===b.taskId);if(!t||!arms.includes(b.arm))return res.status(400).json({error:"assignment"});
 const mode=b.arm.startsWith("story")?"story":"brief",style=b.arm.endsWith("sketch")?"sketch":"clean";
 try{if(!b.document||b.document.style!==style||b.document.language!=="en")throw Error("arm");const p=prepare(mode,{document:b.document,...(mode==="story"?{story:{voice:"silent"}}:{})});
 if(p.document.sources.some(s=>s.id!=="fixture"||s.excerpt!==t.source)||!p.document.sources.some(s=>s.id==="fixture"))throw Error("fixture only");
 if(/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|api[_ -]?key|密码|密钥)\s*[:=]\s*\S+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i.test(JSON.stringify(p.document)))throw Error("sensitive");
 data.document=p.document;
 }catch{return res.status(400).json({error:"invalid_benchmark_artifact"})}
 }
 const r=await storageCall(req.headers["x-vercel-oidc-token"],"/lab/"+action,data,{timeout:6000});
 return r?res.status(r.status).json(r.data):res.status(503).json({error:"unavailable"});
}
