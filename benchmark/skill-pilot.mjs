// Controlled developer pilot: same engine, model, user briefs and budget.
// Skill content is explicitly loaded for experimental isolation, not proof of
// marketplace installation or automatic skill selection.
import {spawn} from "node:child_process";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {z} from "zod";
import {createServer} from "../lib/server.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
const candidate=resolve("."),out=resolve(process.argv[2]||".skill-pilot"),guide=join(out,"guide");
const frozen=JSON.parse(await readFile(process.env.VIS_TASKS||".quality-baseline/tasks.json")),tasks=frozen.filter(t=>["H05","H13","H18","H25"].includes(t.id));
const groups=["A","B","C","D"],cases=tasks.flatMap(t=>groups.map(group=>({...t,id:t.id+"-"+group,originalId:t.id,group})));
await mkdir(guide,{recursive:true});await writeFile(join(out,"tasks.json"),JSON.stringify(cases,null,2));
const [a,b]=InMemoryTransport.createLinkedPair(),server=createServer(),client=new Client({name:"skill-pilot",version:"1"});await server.connect(a);await client.connect(b);
const call=async(section,extra={})=>{const r=await client.callTool({name:"get_visual_guide",arguments:{topic:"creative",section,...extra}});if(r.isError)throw Error(r.content[0].text);return r.structuredContent.example};
try{
for(const grammar of ["artboard","document"]){for(const mode of ["brief","story","explorer"]){const k=await call("authoring-kit",{kit:{mode,grammar}});await writeFile(join(guide,grammar+"-"+mode+".json"),JSON.stringify(k))}const k=await call("authoring-kit",{kit:{mode:"brief",grammar}});for(const op of k.availableOperators){const g=await call("authoring-kit",{kit:{mode:"brief",grammar,operators:[op]}});await writeFile(join(guide,grammar+"-"+op+".json"),JSON.stringify(g.operators[op]));}}
const skills=await Promise.all(["visual-director","visual-author","visual-critic","visual-refiner","visual-responsive"].map(n=>readFile(join(candidate,"skills",n,"SKILL.md"),"utf8")));
const schema={type:"object",additionalProperties:false,properties:{concept:{type:"string"},argumentsJson:{type:"string"}},required:["concept","argumentsJson"]};
const rows=new Map();let writing=Promise.resolve();const publish=()=>writing=writing.then(async()=>{const r=cases.map(t=>rows.get(t.id)??{id:t.id,mode:t.mode,domain:t.domain,group:t.group,ok:false,error:"Not attempted"});await writeFile(join(out,"authored.json"),JSON.stringify(r,null,2));console.log("COVERAGE",rows.size,"/",cases.length,"VALID",r.filter(x=>x.ok).length);});
async function author(t,attempt,feedback){
 const dir=join(out,"authors",t.id,"attempt-"+attempt);await mkdir(dir,{recursive:true});await writeFile(join(dir,"schema.json"),JSON.stringify(schema));const output=join(dir,"response.json");
 const promptBase="You are an independent visual author. Return one complete World2 Visual public create envelope with artboard or document (not director). Preserve the user's facts. Choose your own composition. Read the actual MCP schema files at "+guide+": <grammar>-"+t.mode+".json for root and mode, <grammar>-<operator>.json for each operator. Read only the schemas you use. Do not read other tasks or artwork; do not execute code or use external resources. The outer harness will validate the draft, so return promptly. Choose meaningful motion or real controls when requested. No hardcoded template. Output JSON with concept and argumentsJson.";
 let extra="";
 if(t.group==="B"||t.group==="D")extra+="\nExperimental skill instructions (explicitly supplied):\n"+skills.slice(0,2).join("\n");
 if(t.group==="C"||t.group==="D"){const p=await client.getPrompt({name:"create_visual",arguments:{request:t.prompt}});extra+="\nActual MCP prompt:\n"+p.messages[0].content.text;}
 const prompt=promptBase+"\nUser request: "+t.prompt+"\nMode: "+t.mode+extra+(feedback?"\nPrevious draft and exact validation error; correct only what needs correction while preserving the concept:\n"+JSON.stringify(feedback):"");
 const start=Date.now();
 return new Promise((ok,bad)=>{const p=spawn("codex",["-a","never","exec","--sandbox","read-only","--ephemeral","--skip-git-repo-check","--output-schema",join(dir,"schema.json"),"-o",output,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});p.stdout.resume();let err="";p.stderr.on("data",b=>err=(err+b).slice(-16000));const timeout=setTimeout(()=>p.kill("SIGTERM"),120000);p.once("error",e=>{clearTimeout(timeout);bad(e)});p.once("exit",async(code,signal)=>{clearTimeout(timeout);await writeFile(join(dir,"session.log"),err);if(code!==0)return bad(Error("Codex exit "+code+" "+signal+" "+err.slice(-300)));try{const r=z.object({concept:z.string(),argumentsJson:z.string()}).strict().parse(JSON.parse(await readFile(output)));ok({concept:r.concept,args:JSON.parse(r.argumentsJson),elapsedMs:Date.now()-start})}catch(e){bad(e)}})});
}
let next=0;async function worker(){for(;;){const i=next++;if(i>=cases.length)return;const t=cases[i];let feedback=null,history=[];for(let attempt=1;attempt<=2;attempt++){try{const r=await author(t,attempt,feedback);if(!r.args.artboard&&!r.args.document)throw Error("Missing original artwork");const p=await call("preflight",{draft:{mode:t.mode,arguments:r.args}});history.push({attempt,elapsedMs:r.elapsedMs,valid:p.ok,issues:p.issues??[]});if(!p.ok){feedback={args:r.args,issues:p.issues};throw Error(JSON.stringify(p.issues))}rows.set(t.id,{...t,ok:true,...r,attempt,history,preflight:p});break}catch(e){history.push({attempt,error:e.message.slice(0,1200)});rows.set(t.id,{...t,ok:false,error:e.message.slice(0,1200),history});if(!feedback)feedback={error:e.message.slice(0,600)}}}console.log(t.id,rows.get(t.id).ok?"VALID":"FAILED");await publish();}}
await Promise.all(Array.from({length:4},worker));await publish();
}finally{await client.close();await server.close()}
