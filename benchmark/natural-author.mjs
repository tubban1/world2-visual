// Full fixed development corpus. Independent author sessions; no hand-authored artwork,
// no production user content, no fallback substitution. All attempts and failures retained.
import {spawn} from "node:child_process";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {z} from "zod";
import {prepare} from "../lib/presentation.mjs";
import {directBrief} from "../lib/creative-brief.mjs";
import {cvaDomains} from "../lib/cva-domains.mjs";
import {visualGuide} from "../lib/visual-guide.mjs";
import {artboardMarkKinds} from "../lib/artboard.mjs";
const root=resolve(process.argv[2]||".natural-eval");
const tasks=JSON.parse(await readFile(new URL("../test/fixtures/evolution-development-100.json",import.meta.url))).tasks;
const concurrency=Number(process.env.VIS_AUTHOR_CONCURRENCY||3),batchSize=Number(process.env.VIS_AUTHOR_BATCH||5);
if(!Number.isInteger(concurrency)||concurrency<1||concurrency>4||!Number.isInteger(batchSize)||batchSize<1||batchSize>5)throw Error("Invalid bounded author settings");
await mkdir(root,{recursive:true});await writeFile(join(root,"tasks.json"),JSON.stringify(tasks,null,2));
const schema={type:"object",additionalProperties:false,properties:{works:{type:"array",items:{type:"object",additionalProperties:false,properties:{id:{type:"string"},concept:{type:"string"},argumentsJson:{type:"string"}},required:["id","concept","argumentsJson"]}}},required:["works"]};
const envelope=z.object({works:z.array(z.object({id:z.string(),concept:z.string(),argumentsJson:z.string()}).strict())}).strict();
const artboardGuide=visualGuide("creative",undefined,"artboard");
const guide={artboard:{description:artboardGuide.description,example:artboardGuide.example},marks:Object.fromEntries(artboardMarkKinds.filter(k=>k!=="native").map(k=>[k,visualGuide("creative",undefined,"artboard-mark:"+k).schema])),generative:visualGuide("creative",undefined,"generative"),data:visualGuide("creative",undefined,"data"),story:visualGuide("story"),explorer:visualGuide("explorer")};
const preflight=fileURLToPath(new URL("./preflight-artboard.mjs",import.meta.url));
const rows=new Map(),attempts=[],priorFailures=new Map();
const seed=process.env.VIS_REPLAY_SOURCE;if(seed){const prior=JSON.parse(await readFile(seed));for(const t of tasks){const r=prior.find(x=>x.id===t.id);if(r?.ok){prepare(t.mode,r.args);rows.set(t.id,{...r,origin:"unchanged-replay"});}else if(r?.error)priorFailures.set(t.id,r.error);}}
const groups=[];for(const d of Object.keys(cvaDomains)){let ts=tasks.filter(t=>t.domain===d&&!rows.has(t.id));for(let i=0;i<ts.length;i+=batchSize)groups.push(ts.slice(i,i+batchSize))}
let publishing=Promise.resolve();
function publish(){publishing=publishing.then(async()=>{
 const data=tasks.map(t=>rows.get(t.id)??{id:t.id,domain:t.domain,mode:t.mode,ok:false,error:"Not attempted"});
 await writeFile(join(root,"authored.json"),JSON.stringify(data,null,2));await writeFile(join(root,"author-report.json"),JSON.stringify({scope:"Independent author sessions on fixed development prompts; optionally preserves previously valid unchanged replay inputs. Validation retries; not actual ChatGPT host or aesthetic acceptance.",total:tasks.length,attempted:rows.size,valid:data.filter(r=>r.ok).length,attempts},null,2));
});return publishing;}
async function session(dir,packet,feedback){
 await mkdir(dir,{recursive:true});
 await writeFile(join(dir,"packet.json"),JSON.stringify(packet.map(t=>({id:t.id,prompt:t.prompt,mode:t.mode,invariants:t.invariants,direction:directBrief({domain:t.domain,intent:cvaDomains[t.domain].intents[0],audience:"General readers",question:t.prompt,facts:t.invariants,uncertainties:[],mode:t.mode})})),null,2));
 await writeFile(join(dir,"guide.json"),JSON.stringify(guide));await writeFile(join(dir,"schema.json"),JSON.stringify(schema));
 if(feedback)await writeFile(join(dir,"feedback.json"),JSON.stringify(feedback,null,2));
 const prompt="You are an independent visual artist using World2 Visual, given ordinary user requests. Read packet.json and guide.json; "+(feedback?"repair the failed submissions using feedback.json. ":"")+"Produce one complete original work per exact task ID, preserving all supplied facts. Return works with id, concept, argumentsJson (valid JSON string of create_MODE arguments). Use EXACTLY {artboard:{title,summary,canvas,art,marks,...},story?:...,explorer?:...}. NEVER output document, director, plan or native marks. All marks must follow guide.marks[kind]. All geometry boxes are absolute [x,y,w,h]. Text color omitted uses art.ink; explicit color must contrast with paper or its explicit background. Use #RRGGBB; omit fill or fill:none for open stroked paths. Count boxes must be at least 100x100. Keep each complete artwork within the canvas. For complex data use dataArt directly and exact dataset.  Story: put steps INSIDE artboard (not story), at least two {title,note,show:[existing mark IDs]}; story:{voice:silent,direction:cinematic} produces a semantic timeline. Distinct steps must actually show different states, not just captions. Explorer: use explorer.variables/formulas/bindings; count mark compiles to repeat, so binding field is repeatCount, NOT count. For dataArt use datasetValue and index. All count opacity >=0.8. All box widths/heights >=8. For dataArt OMIT layout except network_constellation layout:organic; series layouts only radial or grid. motif_collection requires its exact motif config. Use simple rect/ellipse when a complex path is not needed. Use the domain direction, a subject-specific expressive silhouette, complex but coherent visual language, negative space and purposeful movement. No boilerplate three-card layouts, no charts by habit. Select precise quantitative encoding when needed, with exact values and illustrative labels. Decorative fields never represent facts. Do not invent causal/physical claims. All coordinate bounds and schema restrictions apply. No external assets or arbitrary code. Read only packet, guide, feedback; do not inspect earlier benchmark artwork or author scripts. Return ALL requested IDs. Keep each document concise but complete. Omit tracking, leading, font, weight, and text color unless specifically required, to use professional safe defaults. No art.palette key. Use art.paper and art.ink, both valid hex colors. Use the validated dataArt marks for numeric data. Before submitting, run the supplied read-only preflight validator using the EXACT JSON you plan to submit, e.g. node "+JSON.stringify(preflight)+" brief <<'JSON'\n{...}\nJSON . Use the matching mode for each task. Fix all validation errors. The validator is the only additional local code you may run. Do not read other project files or modify files.";
 const file=join(dir,"response.json");return new Promise((ok,bad)=>{let err="";const proc=spawn("codex",["-a","never","exec","--sandbox","read-only","--ephemeral","--skip-git-repo-check","--output-schema",join(dir,"schema.json"),"-o",file,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});proc.stdout.resume();proc.stderr.on("data",b=>err=(err+b).slice(-10000));const timer=setTimeout(()=>proc.kill("SIGTERM"),210000);proc.once("error",e=>{clearTimeout(timer);bad(e)});proc.once("exit",async(code)=>{clearTimeout(timer);await writeFile(join(dir,"session.log"),err);if(code!==0)return bad(Error("Author session exit "+code+" "+err.slice(-350)));try{ok(envelope.parse(JSON.parse(await readFile(file,"utf8"))).works)}catch(e){bad(e)}})});
}
let next=0;async function worker(){for(;;){const i=next++;if(i>=groups.length)return;let packet=groups[i],feedback=packet.flatMap(t=>priorFailures.has(t.id)?[{id:t.id,error:priorFailures.get(t.id)}]:[]);if(!feedback.length)feedback=undefined;
 for(let round=1;round<=2&&packet.length;round++){
  const dir=join(root,"authors","batch-"+String(i+1).padStart(2,"0"),"attempt-"+round);let works=[],failure=null;
  try{works=await session(dir,packet,feedback)}catch(e){failure=e.message.slice(0,1500)}
  const retry=[],errors=[];for(const t of packet){const base={id:t.id,domain:t.domain,mode:t.mode};const matches=works.filter(w=>w.id===t.id);let args;
   try{if(failure)throw Error(failure);if(matches.length!==1)throw Error("Missing or duplicate task ID");args=JSON.parse(matches[0].argumentsJson);if(!args.artboard||args.document||args.plan||args.director)throw Error("Use exactly one compact artboard, not document/plan/director");prepare(t.mode,args);rows.set(t.id,{...base,ok:true,args,concept:matches[0].concept,attempt:round});}
   catch(e){const error=e.message.slice(0,2500);rows.set(t.id,{...base,ok:false,error,attempt:round});retry.push(t);errors.push({id:t.id,error,args:args??null});}
  }
  attempts.push({batch:i+1,round,requested:packet.length,valid:packet.length-retry.length,failure});console.log("AUTHOR",i+1,"ROUND",round,"VALID",packet.length-retry.length,"/",packet.length,"TOTAL",rows.size,"VALID TOTAL",[...rows.values()].filter(x=>x.ok).length,failure??"");
  // Serialize snapshot writes; each call captures the latest shared map.
  await publish();packet=retry;feedback=errors;
 }
}}
await Promise.all(Array.from({length:concurrency},worker));await publish();
console.log("AUTHOR COMPLETE",rows.size,"/",tasks.length,"valid",[...rows.values()].filter(r=>r.ok).length);
