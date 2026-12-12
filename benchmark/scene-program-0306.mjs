// Fresh independent Codex sessions, one packet per treatment/domain; no fixtures or
// repair substitutions. Same model config and budget across the four arms.
// The experimental unit is the packet, not an independent replicate per work.
import {spawn,execFileSync} from "node:child_process";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {homedir} from "node:os";
import {join,resolve} from "node:path";
import {createHash} from "node:crypto";
import {createServer} from "../lib/server.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
const root=resolve(process.argv[2]),guide=join(root,"guide"),pilot=JSON.parse(await readFile("docs/examples/creative-intelligence/baseline/tasks.json")).filter(t=>["H05","H13","H18","H25"].includes(t.id));
const holdout=JSON.parse(await readFile("benchmark/fixtures/holdout-0301.json"));
const cases=holdout.filter(t=>["motion","interaction"].includes(t.domain)).map(t=>({id:t.id,group:"D",tasks:[t]}));
const all=cases.flatMap(p=>p.tasks),rows=new Map(),first=new Map();await mkdir(guide,{recursive:true});await writeFile(join(root,"tasks.json"),JSON.stringify(all,null,2));
const [a,b]=InMemoryTransport.createLinkedPair(),server=createServer(),client=new Client({name:"scene-program-0306",version:"1"});await server.connect(a);await client.connect(b);
const call=async(section,extra={})=>{const r=await client.callTool({name:"get_visual_guide",arguments:{topic:"creative",section,...extra}});if(r.isError)throw Error(r.content[0].text);return r.structuredContent.example;};
for(const grammar of ["artboard","document"]){for(const mode of ["brief","story","explorer"]){const k=await call("authoring-kit",{kit:{mode,grammar}});await writeFile(join(guide,grammar+"-"+mode+".json"),JSON.stringify(k));}const k=await call("authoring-kit",{kit:{mode:"brief",grammar}});for(const op of k.availableOperators){const g=await call("authoring-kit",{kit:{grammar,operators:[op]}});await writeFile(join(guide,grammar+"-"+op+".json"),JSON.stringify(g.operators[op]));}}
const skills=(await Promise.all(["visual-director","visual-author"].map(n=>readFile("skills/"+n+"/SKILL.md","utf8")))).join("\n");
const model=process.env.VIS_AUTHOR_MODEL||"gpt-6-luna",effort=process.env.VIS_AUTHOR_EFFORT||"low";
const budget=Number(process.env.VIS_AUTHOR_TIMEOUT||90000),concurrency=Number(process.env.VIS_AUTHOR_CONCURRENCY||3);
let next=0,publish=Promise.resolve(),quota=false;
const save=()=>publish=publish.then(async()=>{const data=all.map(t=>rows.get(t.id)??{...t,ok:false,error:"Not attempted"});await writeFile(join(root,"authored.json"),JSON.stringify(data,null,2));await writeFile(join(root,"first-pass.json"),JSON.stringify(all.map(t=>first.get(t.id)??{...t,ok:false,error:"Not attempted"}),null,2));console.log("COVERAGE",rows.size,"/",all.length,"VALID",data.filter(x=>x.ok).length);});
// Isolate unrelated MCPs via per-invocation overrides; never edit the user's config.
const configured=JSON.parse(execFileSync("codex",["mcp","list","--json"],{encoding:"utf8",stdio:["ignore","pipe","ignore"]}));
const explicit=new Set([...((await readFile(join(homedir(),".codex","config.toml"),"utf8")).matchAll(/^\[mcp_servers\.([a-zA-Z0-9_-]+)\]\s*$/gm))].map(m=>m[1]));
const names=(Array.isArray(configured)?configured.filter(x=>x.enabled&&explicit.has(x.name)).map(x=>x.name):Object.keys(configured).filter(n=>explicit.has(n))).filter(n=>typeof n==="string"&&/^[a-zA-Z0-9_-]+$/.test(n));
const isolation=[...names.flatMap(n=>["-c","mcp_servers."+n+".enabled=false"]),"--disable","apps","--disable","plugins","--disable","remote_plugin","--disable","skill_search"];
const verified=JSON.parse(execFileSync("codex",[...isolation,"mcp","list","--json"],{encoding:"utf8",stdio:["ignore","pipe","ignore"]}));if(Array.isArray(verified)&&verified.some(x=>names.includes(x.name)&&x.enabled))throw Error("MCP isolation precheck failed");
const workSchema={type:"object",additionalProperties:false,properties:{concept:{type:"string"},argumentsJson:{type:"string"}},required:["concept","argumentsJson"]};
const brief=await call("authoring-kit",{kit:{mode:"brief",grammar:"artboard"}});
const advanced=Object.fromEntries(await Promise.all(["dataArt","repeat"].map(async k=>[k,(await call("authoring-kit",{kit:{grammar:"artboard",operators:[k]}})).operators[k]])));
const conciseAdvanced=JSON.stringify({dataArt:advanced.dataArt,repeat:advanced.repeat});
await writeFile(join(guide,"syntax.json"),JSON.stringify({syntax:brief.syntax,guidance:brief.guidance},null,2));
async function run(packet,attempt=1,feedback=[]){
 const dir=join(root,"authors",packet.id,"attempt-"+attempt);await mkdir(dir,{recursive:true});
 const taskFile=join(dir,"tasks.json");await writeFile(taskFile,JSON.stringify(packet.tasks.map(({id,mode,prompt})=>({id,mode,prompt})),null,2));
 const tasks=packet.tasks.map(({id,mode,prompt})=>({id,mode,prompt}));
 const responseSchema={type:"object",additionalProperties:false,properties:Object.fromEntries(tasks.map(t=>[t.id,workSchema])),required:tasks.map(t=>t.id)};
 const schemaFile=join(dir,"output.schema.json");await writeFile(schemaFile,JSON.stringify(responseSchema));
 const k=await call("authoring-kit",{kit:{mode:tasks[0].mode,grammar:"artboard"}});
 const prompt="Independent author. Exact user task: "+JSON.stringify(tasks[0])+"\nOutput the required task property. argumentsJson is a JSON STRING encoding {artboard:{title,summary,canvas:{width,height},art:{paper,ink},marks:[...]}}. Never put mode, kind, id, box at artboard root. Use only the requested mode. Canvas min 600x360, all boxes within canvas. Use 6-digit colors. Author a meaningful original composition, preserve every supplied fact. Actual mark syntax: "+JSON.stringify(k.syntax)+". Paths with box use normalized local 0–100 coordinates; without box use absolute coordinates. Count boxes at least 100x100. Actual compact state program: "+JSON.stringify(k.sceneProgram)+". Put sequence/scenario inside artboard, omit outer explorer when scenario is used. Show all marks at least once. For Story with actual deformation, you may instead use explicit artboard.steps and outer story direction or manual semantic events; never combine sequence with manual semantic events. Never fake motion by changing labels or silently substitute different objects. If a required operation is unavailable, report the limitation in concept instead of pretending it works. No external tool calls or code execution. Exact dataArt/repeat schema: "+conciseAdvanced+"\n"+(feedback.length?"Repair the failed original submission, preserving facts: "+JSON.stringify(feedback):"");

 if(feedback.length)await writeFile(join(dir,"feedback.json"),JSON.stringify(feedback,null,2));
 const file=join(dir,"response.json"),start=Date.now();
 let error=null,works=[];
 try{
  const raw=await new Promise((ok,bad)=>{const proc=spawn("codex",["-a","never",...isolation,"exec","-m",model,"-c",'model_reasoning_effort="'+effort+'"',"--sandbox","read-only","--ephemeral","--skip-git-repo-check","--json","--output-schema",schemaFile,"-o",file,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});let err="",buffer="",externalCount=0;
const inspect=line=>{try{const e=JSON.parse(line);if(e.item&&["mcp_tool_call","web_search","command_execution"].includes(e.item.type)&&["item.started","item.completed"].includes(e.type))externalCount++;}catch{}};
proc.stdout.on("data",b=>{buffer+=b;let i;while((i=buffer.indexOf("\n"))>=0){inspect(buffer.slice(0,i));buffer=buffer.slice(i+1);}});
proc.stderr.on("data",b=>err=(err+b).slice(-16000));const timer=setTimeout(()=>proc.kill("SIGTERM"),budget);proc.on("error",e=>{clearTimeout(timer);bad(e)});proc.on("close",async(code,signal)=>{clearTimeout(timer);await writeFile(join(dir,"session.log"),err);inspect(buffer);await writeFile(join(dir,"external-calls.json"),JSON.stringify({eventCount:externalCount}));if(externalCount)return bad(Error("External tool activity: invalid independent author run"));if(code!==0)return bad(Error("Codex exit "+code+" "+signal+" "+err.slice(-1000)));try{ok(JSON.parse((await readFile(file,"utf8")).trim()))}catch(e){bad(e)}});});
  if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Missing response object");works=Object.entries(raw).map(([id,v])=>({id,...v}));
 }catch(e){error=e.message.slice(0,1500);if(/usage limit|rate limit|insufficient_quota|quota exceeded|not available for.*account|Error loading config.toml|External tool activity/i.test(error))quota=true;}
 for(const t of packet.tasks){let result={...t,packet:packet.id,attempt,elapsedMs:Date.now()-start,ok:false};try{if(error)throw Error(error);const w=works.filter(w=>w.id===t.id);if(w.length!==1)throw Error("Missing/duplicate work");const concept=w[0].concept,args=JSON.parse(w[0].argumentsJson);if(!args||typeof args!=="object"||(!args.artboard&&!args.document))throw Error("Missing original artwork");result.args=args;result.concept=concept;const p=await call("preflight",{draft:{mode:t.mode,...args}});result.preflight=p;if(!p.ok)throw Error(JSON.stringify(p.issues));const cr=await client.callTool({name:"create_"+t.mode,arguments:args});if(cr.isError)throw Error(cr.content[0].text);result.ok=true;result.version=cr._meta["world2/rendererVersion"];}catch(e){result.error=e.message.slice(0,1500);}rows.set(t.id,result);if(attempt===1)first.set(t.id,result);}
 console.log(packet.id,packet.tasks.filter(t=>rows.get(t.id).ok).length,"/",packet.tasks.length,error??"");await save();
 if(attempt===1&&!quota){const failed=packet.tasks.filter(t=>!rows.get(t.id).ok);if(failed.length)await run({...packet,tasks:failed},2,failed.map(t=>{const r=rows.get(t.id);return {id:t.id,args:r.args??null,error:r.error};}));}
}
try{await Promise.all(Array.from({length:concurrency},async()=>{while(!quota&&next<cases.length)await run(cases[next++]);}));await save();await writeFile(join(root,"first-pass.json"),JSON.stringify(all.map(t=>first.get(t.id)??{...t,ok:false,error:"Not attempted"}),null,2));const report={model,effort,budget,isolatedMcpCount:names.length,packetCount:cases.length,attempted:rows.size,total:all.length,quota,taskDigest:createHash("sha256").update(JSON.stringify(all)).digest("hex"),scope:"Targeted retest of six previously failed motion and interaction prompts. Independent session per work, compact grammar, one correction attempt. Not directly controlled against old harness; structural and render checks only.",groups:Object.fromEntries(["A","B","C","D","holdout"].map(g=>{const tasks=all.filter(t=>g==="holdout"?t.id.startsWith("U"):t.group===g);return [g,{total:tasks.length,attempted:tasks.filter(t=>rows.has(t.id)).length,firstValid:tasks.filter(t=>first.get(t.id)?.ok).length,valid:tasks.filter(t=>rows.get(t.id)?.ok).length}]}))};await writeFile(join(root,"author-report.json"),JSON.stringify(report,null,2));console.log("FINAL",JSON.stringify(report));}finally{await client.close();await server.close();}
