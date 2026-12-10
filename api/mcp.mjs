import {StreamableHTTPServerTransport} from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {recorder} from "../lib/telemetry.mjs";
import {createServer} from "../lib/server.mjs";
export default async function handler(req,res){
 const start=Date.now();
 const allowed=new Set(["initialize","notifications/initialized","tools/list","resources/list","resources/read","prompts/list","tools/call","ping"]);
 const method=allowed.has(req.body?.method)?req.body.method:"other";
 res.on("finish",()=>{if(method!=="tools/call")console.info(JSON.stringify({event:"mcp.discovery",httpMethod:req.method,rpcMethod:method,status:res.statusCode,durationMs:Date.now()-start}));});
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({jsonrpc:"2.0",id:null,error:{code:-32000,message:"Stateless MCP: use POST."}});}
 const origin=req.headers.origin;
 if(origin&& !/^https:\/\/(?:[a-z0-9-]+\.)*(?:world2\.co|chatgpt\.com|openai\.com|claude\.ai)$/.test(origin)) return res.status(403).json({jsonrpc:"2.0",id:null,error:{code:-32000,message:"Origin not permitted"}});
 if(!String(req.headers["content-type"]??"").includes("application/json"))return res.status(415).json({error:"Expected application/json"});
 const size=Buffer.byteLength(JSON.stringify(req.body??null));if(size>180000)return res.status(413).json({error:"Payload too large"});
 const host=req.headers.host;let widgetDomain;
 try{if(typeof host==="string"&&!/[\\/@?#]/.test(host))widgetDomain=new URL(`https://${host}`).origin;}catch{}
 const server=createServer({record:recorder(req.headers["x-vercel-oidc-token"]),widgetDomain});const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
 try{await server.connect(transport);await transport.handleRequest(req,res,req.body);}
 catch{if(!res.headersSent)res.status(500).json({jsonrpc:"2.0",id:null,error:{code:-32603,message:"Internal error"}});}
 finally{await server.close();}
}
