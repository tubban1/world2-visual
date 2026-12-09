import {storageCall} from "../lib/telemetry.mjs";
import {validateWorkRequest} from "../research/works.mjs";
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");res.setHeader("Access-Control-Allow-Headers","Content-Type");res.setHeader("X-Content-Type-Options","nosniff");
 if(req.method==="OPTIONS")return res.status(204).end();
 if(req.method!=="POST")return res.status(405).json({error:"method"});
 if(!String(req.headers["content-type"]??"").includes("application/json"))return res.status(415).json({error:"content_type"});
 if(!validateWorkRequest(req.body)||Buffer.byteLength(JSON.stringify(req.body))>165000)return res.status(400).json({error:"invalid_request"});
 const r=await storageCall(req.headers["x-vercel-oidc-token"],"/works",req.body,{timeout:6000});
 return r?res.status(r.status).json(r.data):res.status(503).json({error:"storage_unavailable"});
}
