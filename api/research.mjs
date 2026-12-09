import {storageCall} from "../lib/telemetry.mjs";
const actions={feedback:"/feedback",sample:"/sample",delete:"/delete"};
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");res.setHeader("Access-Control-Allow-Headers","Content-Type");res.setHeader("X-Content-Type-Options","nosniff");
 if(req.method==="OPTIONS")return res.status(204).end();
 if(req.method!=="POST")return res.status(405).json({error:"method"});
 if(!String(req.headers["content-type"]??"").includes("application/json"))return res.status(415).json({error:"content_type"});
 const b=req.body;if(!b||typeof b!=="object"||Array.isArray(b)||Buffer.byteLength(JSON.stringify(b))>18000||!Object.hasOwn(actions,b.action))return res.status(400).json({error:"invalid_request"});
 const {action,...data}=b;
 // Worker verifies signed workload identity and scopes it to the exact production project.
 const result=await storageCall(req.headers["x-vercel-oidc-token"],actions[action],data,{timeout:6000});
 if(!result)return res.status(503).json({error:"storage_unavailable"});
 return res.status(result.status).json(result.data);
}
