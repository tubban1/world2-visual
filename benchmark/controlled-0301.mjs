// Fresh independent Codex sessions, one packet per treatment/domain; no fixtures or
// repair substitutions. Same model config and budget across the four arms.
// The experimental unit is the packet, not an independent replicate per work.
import {spawn} from "node:child_process";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {createHash} from "node:crypto";
import {createServer} from "../lib/server.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
const root=resolve(process.argv[2]),guide=join(root,"guide"),pilot=JSON.parse(await readFile("docs/examples/creative-intelligence/baseline/tasks.json")).filter(t=>["H05","H13","H18","H25"].includes(t.id));
const holdout=JSON.parse(await readFile("benchmark/fixtures/holdout-0301.json"));
const cases=[...["A","B","C","D"].map(group=>({id:"pilot-"+group,group,tasks:pilot.map(t=>({...t,id:t.id+"-"+group,group}))})),...Array.from(new Set(holdout.map(t=>t.domain))).map(domain=>({id:"holdout-"+domain,group:"D",tasks:holdout.filter(t=>t.domain===domain)}))];
const all=cases.flatMap(p=>p.tasks),rows=new Map();await mkdir(guide,{recursive:true});await writeFile(join(root,"tasks.json"),JSON.stringify(all,null,2));
const [a,b]=InMemoryTransport.createLinkedPair(),server=createServer(),client=new Client({name:"controlled-0301",version:"1"});await server.connect(a);await client.connect(b);
const call=async(section,extra={})=>{const r=await client.callTool({name:"get_visual_guide",arguments:{topic:"creative",section,...extra}});if(r.isError)throw Error(r.content[0].text);return r.structuredContent.example;};
for(const grammar of ["artboard","document"]){for(const mode of ["brief","story","explorer"]){const k=await call("authoring-kit",{kit:{mode,grammar}});await writeFile(join(guide,grammar+"-"+mode+".json"),JSON.stringify(k));}const k=await call("authoring-kit",{kit:{mode:"brief",grammar}});for(const op of k.availableOperators){const g=await call("authoring-kit",{kit:{grammar,operators:[op]}});await writeFile(join(guide,grammar+"-"+op+".json"),JSON.stringify(g.operators[op]));}}
const skills=(await Promise.all(["visual-director","visual-author"].map(n=>readFile("skills/"+n+"/SKILL.md","utf8")))).join("\n");
const model=process.env.VIS_AUTHOR_MODEL||"gpt-6-luna",effort=process.env.VIS_AUTHOR_EFFORT||"low";
const budget=Number(process.env.VIS_AUTHOR_TIMEOUT||90000),concurrency=Number(process.env.VIS_AUTHOR_CONCURRENCY||3);
let next=0,publish=Promise.resolve(),quota=false;
const save=()=>publish=publish.then(async()=>{const data=all.map(t=>rows.get(t.id)??{...t,ok:false,error:"Not attempted"});await writeFile(join(root,"authored.json"),JSON.stringify(data,null,2));console.log("COVERAGE",rows.size,"/",all.length,"VALID",data.filter(x=>x.ok).length);});
async function run(packet){
 const dir=join(root,"authors",packet.id);await mkdir(dir,{recursive:true});
 const taskFile=join(dir,"tasks.json");await writeFile(taskFile,JSON.stringify(packet.tasks.map(({id,mode,prompt})=>({id,mode,prompt})),null,2));
 const prompt="You are an independent visual author. Read tasks.json. Use actual World2 Visual authoring schemas in "+guide+"; read <grammar>-<mode>.json and only needed <grammar>-<kind>.json. Choose an original composition per request. Preserve facts, no invented data, meaningful motion and controls. Return ONE JSON object directly, no markdown, as {works:[{id:string,concept:string,args:{artboard:ROOT or document:ROOT, story/explorer settings as appropriate}}]}. args must be an object, not encoded JSON, no mode or arguments wrapper. No external resources or arbitrary code; only read task and schema files. Do not look at other works. Be concise."+(["B","D"].includes(packet.group)?"\nExplicit skill instructions:\n"+skills:"")+(["C","D"].includes(packet.group)?"\nActual MCP prompt:\n"+(await client.getPrompt({name:"create_visual",arguments:{request:"Use the exact user briefs in tasks.json."}})).messages[0].content.text:"");
 const file=join(dir,"response.json"),start=Date.now();
 let error=null,works=[];
 try{
  const raw=await new Promise((ok,bad)=>{const proc=spawn("codex",["-a","never","exec","-m",model,"-c",'model_reasoning_effort="'+effort+'"',"--sandbox","read-only","--ephemeral","--skip-git-repo-check","-o",file,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});let err="";proc.stdout.resume();proc.stderr.on("data",b=>err=(err+b).slice(-16000));const timer=setTimeout(()=>proc.kill("SIGTERM"),budget);proc.on("error",e=>{clearTimeout(timer);bad(e)});proc.on("exit",async(code,signal)=>{clearTimeout(timer);await writeFile(join(dir,"session.log"),err);if(code!==0)return bad(Error("Codex exit "+code+" "+signal+" "+err.slice(-1000)));try{ok(JSON.parse((await readFile(file,"utf8")).trim()))}catch(e){bad(e)}});});
  if(!Array.isArray(raw.works))throw Error("Missing works array");works=raw.works;
 }catch(e){error=e.message.slice(0,1500);if(/usage limit|rate limit|insufficient_quota|quota exceeded|not available for.*account/i.test(error))quota=true;}
 for(const t of packet.tasks){let result={...t,packet:packet.id,elapsedMs:Date.now()-start,ok:false};try{if(error)throw Error(error);const w=works.filter(w=>w.id===t.id);if(w.length!==1)throw Error("Missing/duplicate work");const {args,concept}=w[0];if(!args||typeof args!=="object"||(!args.artboard&&!args.document))throw Error("Missing original artwork");result.args=args;result.concept=concept;const p=await call("preflight",{draft:{mode:t.mode,...args}});result.preflight=p;if(!p.ok)throw Error(JSON.stringify(p.issues));const cr=await client.callTool({name:"create_"+t.mode,arguments:args});if(cr.isError)throw Error(cr.content[0].text);result.ok=true;result.version=cr._meta["world2/rendererVersion"];}catch(e){result.error=e.message.slice(0,1500);}rows.set(t.id,result);}
 console.log(packet.id,packet.tasks.filter(t=>rows.get(t.id).ok).length,"/",packet.tasks.length,error??"");await save();
}
try{await Promise.all(Array.from({length:concurrency},async()=>{while(!quota&&next<cases.length)await run(cases[next++]);}));await save();const report={model,effort,budget,packetCount:cases.length,attempted:rows.size,total:all.length,quota,taskDigest:createHash("sha256").update(JSON.stringify(all)).digest("hex"),scope:"One independent session per treatment/domain packet; first pass only, no rescue; not individual independent replicates or human review.",groups:Object.fromEntries(["A","B","C","D","holdout"].map(g=>{const tasks=all.filter(t=>g==="holdout"?t.id.startsWith("U"):t.group===g);return [g,{total:tasks.length,attempted:tasks.filter(t=>rows.has(t.id)).length,valid:tasks.filter(t=>rows.get(t.id)?.ok).length}]}))};await writeFile(join(root,"author-report.json"),JSON.stringify(report,null,2));console.log("FINAL",JSON.stringify(report));}finally{await client.close();await server.close();}
