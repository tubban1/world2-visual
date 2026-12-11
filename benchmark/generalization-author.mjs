// Independent model authors choose all geometry, palette, operators and motion.
// Only ordinary synthetic requests are supplied. No authored fallback examples.
import {spawn} from "node:child_process";
import {mkdir,readFile,writeFile,copyFile} from "node:fs/promises";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {z} from "zod";
import {createServer} from "../lib/server.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
const out=resolve(process.argv[2]||".generalization-20"),tasks=JSON.parse(await readFile(new URL("../test/fixtures/generalization-20.json",import.meta.url)));
const concurrency=Math.min(4,Math.max(1,Number(process.env.VIS_AUTHOR_CONCURRENCY||4))),batchSize=Math.min(5,Math.max(1,Number(process.env.VIS_AUTHOR_BATCH||4)));
const validator=fileURLToPath(new URL("./preflight-public.mjs",import.meta.url)),guideRoot=join(out,"guide");
await mkdir(guideRoot,{recursive:true});await writeFile(join(out,"tasks.json"),JSON.stringify(tasks,null,2));
const [a,b]=InMemoryTransport.createLinkedPair(),server=createServer(),client=new Client({name:"independent-author-benchmark",version:"1"});
await server.connect(a);await client.connect(b);
const call=async(section,extra)=>{const r=await client.callTool({name:"get_visual_guide",arguments:{topic:"creative",section,...extra}});if(r.isError)throw Error(r.content[0].text);return r.structuredContent.example};
try{
 const list=(await client.listTools()).tools;await writeFile(join(guideRoot,"public-tools.json"),JSON.stringify(list,null,2));
 for(const grammar of ["artboard","document"]){
  for(const mode of ["brief","story","explorer"]){const k=await call("authoring-kit",{kit:{mode,grammar}});await writeFile(join(guideRoot,grammar+"-"+mode+".json"),JSON.stringify(k));}
  const k=await call("authoring-kit",{kit:{mode:"brief",grammar}});
  for(const op of k.availableOperators){const g=await call("authoring-kit",{kit:{mode:"brief",grammar,operators:[op]}});await writeFile(join(guideRoot,grammar+"-"+op+".schema.json"),JSON.stringify(g.operators[op]));}
 }
 const refs=await client.callTool({name:"get_visual_guide",arguments:{topic:"creative",section:"references"}});await writeFile(join(guideRoot,"reference-principles.json"),JSON.stringify(refs.structuredContent));
 const schema={type:"object",additionalProperties:false,properties:{works:{type:"array",items:{type:"object",additionalProperties:false,properties:{id:{type:"string"},concept:{type:"string"},argumentsJson:{type:"string"}},required:["id","concept","argumentsJson"]}}},required:["works"]};
 const envelope=z.object({works:z.array(z.object({id:z.string(),concept:z.string(),argumentsJson:z.string()}).strict())}).strict();
 const rows=new Map(),attempts=[];let publishing=Promise.resolve();
 function publish(){publishing=publishing.then(async()=>{const data=tasks.map(t=>rows.get(t.id)??{id:t.id,domain:t.domain,mode:t.mode,ok:false,error:"Not attempted"});await writeFile(join(out,"authored.json"),JSON.stringify(data,null,2));await writeFile(join(out,"author-report.json"),JSON.stringify({scope:"20 new ordinary synthetic prompts across ten domains; independent Codex sessions, actual MCP kit and preflight, no topic-specific author code or fallback; not hidden holdout or actual ChatGPT host.",total:tasks.length,attempted:rows.size,valid:data.filter(r=>r.ok).length,attempts},null,2))});return publishing;}
 async function session(dir,packet,feedback){
  await mkdir(dir,{recursive:true});await writeFile(join(dir,"packet.json"),JSON.stringify(packet.map(({id,mode,prompt})=>({id,mode,prompt})),null,2));await writeFile(join(dir,"schema.json"),JSON.stringify(schema));if(feedback)await writeFile(join(dir,"feedback.json"),JSON.stringify(feedback,null,2));
  const prompt="You are an independent creative technologist using the real World2 Visual grammar. Read packet.json. Make one exceptional, original, subject-specific visual work per request. You choose the visual concept, composition, geometry, color, material and operators; no fixed template. Preserve all facts, meaningful states and actual controls. Do not use charts or dashboard layouts by habit. Choose the artboard or document grammar yourself. Read the mode root and only the operator schemas you need from "+JSON.stringify(guideRoot)+". Every file there is actual MCP discovery data; the operator filenames are <grammar>-<kind>.schema.json. Do not inspect other artwork, code, or previous tasks. No external resources, arbitrary code or invented claims. Before returning each work validate the exact JSON with the read-only validator: node "+JSON.stringify(validator)+" MODE <<'JSON'\n{...}\nJSON\nReplace MODE with brief/story/explorer; correct errors, keep original facts. This is the only additional code you may execute. For Story put steps inside the artboard/document, for Explorer use real variables and bindings. Use all required user content, strong focal structure and purposeful aesthetics. "+(feedback?"Read feedback.json and repair the failed work without discarding facts. ":"")+"Output every exact ID, your original concept and argumentsJson (one complete public create argument JSON string).";
  return new Promise((ok,bad)=>{const file=join(dir,"response.json"),p=spawn("codex",["-a","never","exec","--sandbox","read-only","--ephemeral","--skip-git-repo-check","--output-schema",join(dir,"schema.json"),"-o",file,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});let err="";p.stdout.resume();p.stderr.on("data",b=>err=(err+b).slice(-10000));const timer=setTimeout(()=>p.kill("SIGTERM"),240000);p.on("error",e=>{clearTimeout(timer);bad(e)});p.on("exit",async(code)=>{clearTimeout(timer);await writeFile(join(dir,"session.log"),err);if(code!==0)return bad(Error("Author exit "+code+" "+err.slice(-300)));try{ok(envelope.parse(JSON.parse(await readFile(file))).works)}catch(e){bad(e)}})});
 }
 const groups=[];for(let i=0;i<tasks.length;i+=batchSize)groups.push(tasks.slice(i,i+batchSize));let next=0;
 async function worker(){while(next<groups.length){const idx=next++;let packet=groups[idx],feedback;
  for(let attempt=1;attempt<=2&&packet.length;attempt++){let works=[],failure;try{works=await session(join(out,"authors","batch-"+idx,"attempt-"+attempt),packet,feedback)}catch(e){failure=e.message}
   const retry=[],errors=[];for(const t of packet){const base={id:t.id,domain:t.domain,mode:t.mode};let args;try{if(failure)throw Error(failure);const w=works.filter(w=>w.id===t.id);if(w.length!==1)throw Error("Missing/duplicate task ID");args=JSON.parse(w[0].argumentsJson);if(!args.artboard&&!args.document)throw Error("Original authored artboard or document required, not a data-template director");const p=await call("preflight",{draft:{mode:t.mode,arguments:args}});if(!p.ok)throw Error(JSON.stringify(p.issues));rows.set(t.id,{...base,ok:true,args,concept:w[0].concept,attempt,preflight:p});}catch(e){const error=e.message.slice(0,2500);rows.set(t.id,{...base,ok:false,error,attempt});retry.push(t);errors.push({id:t.id,error,args:args??null});}}
   attempts.push({batch:idx,attempt,total:packet.length,valid:packet.length-retry.length,failure:failure??null});console.log("AUTHOR",idx,attempt,"VALID",packet.length-retry.length,"/",packet.length,"COVERAGE",rows.size,"/",tasks.length);await publish();packet=retry;feedback=errors;
  }
 }}
 await Promise.all(Array.from({length:concurrency},worker));await publish();console.log("AUTHOR COMPLETE",rows.size,"/",tasks.length,"VALID",[...rows.values()].filter(r=>r.ok).length);
}finally{await client.close();await server.close()}
