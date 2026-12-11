// Explicit offline development benchmark only. No production user content or automatic paid model calls.
// Codex authors and critics run in separate isolated read-only sessions. Screenshots are actual shared renderer exports.
import {spawn} from "node:child_process";import {mkdir,readFile,writeFile,copyFile} from "node:fs/promises";import {resolve,join} from "node:path";import {createHash,randomBytes} from "node:crypto";import {z} from "zod";
import {prepare} from "../lib/presentation.mjs";import {portableFromPresentation} from "../lib/delivery.mjs";import {renderWork} from "./headless-render.mjs";import {visualGuide} from "../lib/visual-guide.mjs";import {directBrief} from "../lib/creative-brief.mjs";import {weights} from "../lib/creative-gate.mjs";
import {cvaDomains} from "../lib/cva-domains.mjs";
const out=resolve(process.argv[2]||"/tmp/world2-evolution-run"),id=process.argv[3]||"B01",rounds=Number(process.env.VIS_ROUNDS||2);
if(!Number.isInteger(rounds)||rounds<1||rounds>3)throw Error("VIS_ROUNDS must be 1–3");
const corpus=JSON.parse(await readFile(new URL("../test/fixtures/evolution-development-100.json",import.meta.url))).tasks,task=corpus.find(t=>t.id===id);if(!task)throw Error("Only the checked-in synthetic development corpus is accepted");
await mkdir(out,{recursive:true});await writeFile(join(out,"task.json"),JSON.stringify(task,null,2));
const directions=directBrief({domain:task.domain,intent:cvaDomains[task.domain].intents[0],mode:task.mode,audience:"General readers",question:task.prompt,facts:task.invariants,uncertainties:[]});
const guide={direction:directions,artboard:visualGuide("creative",undefined,"artboard"),authoring:visualGuide("creative",undefined,"authoring"),generative:visualGuide("creative",undefined,"generative"),mode:visualGuide(task.mode==="brief"?"document":task.mode),review:"Author genuine subject-specific compositions; preserve all evidence; select the best actual result after independent visual review."};
const authorSchema={type:"object",additionalProperties:false,properties:{concepts:{type:"array",items:{type:"object",additionalProperties:false,properties:{concept:{type:"string"},argumentsJson:{type:"string"}},required:["concept","argumentsJson"]}}},required:["concepts"]};
const scoreShape=Object.fromEntries(Object.keys(weights).map(k=>[k,{type:"integer"}]));
const reviewSchema={type:"object",additionalProperties:false,properties:{ratings:{type:"array",items:{type:"object",additionalProperties:false,properties:{id:{type:"string"},scores:{type:"object",additionalProperties:false,properties:scoreShape,required:Object.keys(weights)},factError:{type:"boolean"},reason:{type:"string"},repair:{type:"string"}},required:["id","scores","factError","reason","repair"]}}},required:["ratings"]};
const validReview=z.object({ratings:z.array(z.object({id:z.string(),scores:z.object(Object.fromEntries(Object.keys(weights).map(k=>[k,z.number().int().min(1).max(5)]))).strict(),factError:z.boolean(),reason:z.string().min(1),repair:z.string().min(1)}).strict())}).strict();
async function codex(dir,prompt,schema,images=[],seconds=180){
 await mkdir(dir,{recursive:true});await writeFile(join(dir,"schema.json"),JSON.stringify(schema));const file=join(dir,"response.json");
 return new Promise((ok,fail)=>{const p=spawn("codex",["-a","never","exec","--sandbox","read-only","--ephemeral","--skip-git-repo-check",...images.flatMap(i=>["-i",i]),"--output-schema",join(dir,"schema.json"),"-o",file,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});let err="";p.stdout.resume();p.stderr.on("data",b=>err=(err+b).slice(-12000));const timer=setTimeout(()=>p.kill("SIGTERM"),seconds*1000);p.on("error",e=>{clearTimeout(timer);fail(e)});p.on("exit",async(code,signal)=>{clearTimeout(timer);await writeFile(join(dir,"session.log"),err);if(code!==0)return fail(Error("Codex exit "+code+" "+signal));try{ok(JSON.parse(await readFile(file,"utf8")))}catch(e){fail(e)}})});
}
const score=s=>Object.entries(weights).reduce((v,[k,w])=>v+w*s[k]/5,0);let best=null,history=[];
for(let round=1;round<=rounds;round++){
 const dir=join(out,"round-"+round),author=join(dir,"author"),reviewer=join(dir,"reviewer"),render=join(dir,"render");
 await mkdir(author,{recursive:true});await mkdir(reviewer,{recursive:true});await mkdir(render,{recursive:true});
 await writeFile(join(author,"task.json"),JSON.stringify(task));await writeFile(join(author,"guide.json"),JSON.stringify(guide));
 if(best){await writeFile(join(author,"feedback.json"),JSON.stringify({prior:best.args,review:best.review,score:best.score,previousFailures:history.at(-1)?.failed??[]}));await copyFile(best.file,join(author,"previous.png"))}
 const count=round===1?3:1;
 let authored;
 try{authored=await codex(author,`Read only task.json and guide.json${best?", plus feedback.json and attached previous actual image":""}. Produce exactly ${count} ${round===1?"structurally different original visual concepts":"revised composition addressing actual critique"}. Return concept and argumentsJson, a string containing valid create_${task.mode} arguments with exactly one artboard (plus story/explorer when required). Use artboard.marks, not canonical document.elements; the compact authoring grammar has different keys. All quantitative count marks require areas of at least 100 × 100 canvas units. Do not use arbitrary code or external assets. Use the real typed grammar. Keep all exact supplied facts and illustrative labels. Follow the domain-specific directions and acceptance checks. Choose a distinctive subject-derived silhouette, generative structure, space, material or movement if appropriate; not merely a colored chart or card stack. Never interpret decorative geometry as measured quantities. For exact counts prefer fixed lattice (native repeat with rows/columns) or meaningful unit marks. For brief, include all necessary content in canvas. Distinct concepts must differ structurally, not just color. No other file access. `,authorSchema,best?["previous.png"]:[]);}
 catch(e){history.push({round,status:"author-failed",error:e.message});await writeFile(join(out,"history.json"),JSON.stringify(history,null,2));break;}
 const rows=[];
 for(let i=0;i<count;i++){
  const item=authored.concepts?.[i],cid="c"+(i+1);try{
   if(!item||typeof item.argumentsJson!=="string")throw Error("Missing candidate");
   const args=JSON.parse(item.argumentsJson);if(!args.artboard||args.document||args.plan||args.director)throw Error("Use the supplied artboard grammar, not canonical document elements");const p=prepare(task.mode,args),work=portableFromPresentation(p);
   const signature=JSON.stringify(work.document.elements.map(e=>[e.kind,e.x,e.y,e.w,e.h,e.commands,e.arrangement,e.mapping,e.field,e.scene?.type]));if(rows.some(r=>r.signature===signature))throw Error("Duplicate structural composition");
   const file=join(render,cid+".png"),result=await renderWork({work,format:"png"},{executablePath:process.env.CHROME_PATH||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"});await writeFile(file,Buffer.from(result.data,"base64"));await writeFile(join(render,cid+".json"),JSON.stringify(work,null,2));
   rows.push({id:cid,concept:item.concept,args,signature,file,sha256:result.sha256,warnings:p.quality.warnings,status:"rendered"});
  }catch(e){rows.push({id:cid,status:"failed",error:e.message.slice(0,1800)})}
 }
 // Include the prior best, blind to version/author, in revision review. A weak revision never replaces the better original.
 const rendered=rows.filter(r=>r.status==="rendered"),pool=[...rendered,...(best?[{...best,id:"prior"}]:[])],packet=[];
 for(const c of pool){const blind=randomBytes(8).toString("hex");await copyFile(c.file,join(reviewer,blind+".png"));packet.push({id:blind,file:blind+".png",candidate:c});}
 // Randomize image order; no version/author information in reviewer packet.
 for(let i=packet.length-1;i>0;i--){const j=randomBytes(1)[0]%(i+1);[packet[i],packet[j]]=[packet[j],packet[i]];}
 await writeFile(join(reviewer,"packet.json"),JSON.stringify({task,images:packet.map(({id,file})=>({id,file}))}));
 let ratings=[];
 if(packet.length)try{const response=validReview.parse(await codex(reviewer,"Read packet.json only. Judge all attached actual images blind, against the same supplied task. Use integer 1–5 scores for accuracy, originality, composition, impact, clarity, narrative, modeValue, technical. 5 is exceptional professional quality. Do not reward decoration at the expense of facts. factError is boolean, true only for actual unsupported/wrong facts. Describe concrete visual defects and a specific repair. If a dynamic task is shown as a still, review ONLY its still; do not infer full motion or interaction. Return one rating per exact randomized image ID. No other file access.",reviewSchema,packet.map(x=>x.file),120));if(response.ratings.length!==packet.length||new Set(response.ratings.map(r=>r.id)).size!==packet.length||response.ratings.some(r=>!packet.some(p=>p.id===r.id)))throw Error("Incomplete or unknown review IDs");ratings=response.ratings;}
 catch(e){await writeFile(join(reviewer,"failure.json"),JSON.stringify({error:e.message}));}
 const scored=packet.flatMap(p=>{const review=ratings.find(r=>r.id===p.id);return review?[{...p.candidate,review,score:score(review.scores),blindId:p.id}]:[]});
 const prior=best,eligible=scored.filter(r=>!r.review.factError).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));if(ratings.length)best=eligible[0]??null;
 const report={round,scope:"One independent AI still-image review per round, no human or formal benchmark acceptance",requested:count,rendered:rendered.length,selectionChanged:!!(best&&(!prior||best.sha256!==prior.sha256)),revisionAccepted:!!(round>1&&best&&prior&&best.sha256!==prior.sha256),failed:rows.filter(r=>r.status==="failed"),scores:scored.map(({id,score,sha256,review,concept,blindId})=>({id,score,sha256,review,concept,blindId})),best:best?{score:best.score,sha256:best.sha256,id:best.id}:null};
 history.push(report);await writeFile(join(dir,"result.json"),JSON.stringify(report,null,2));await writeFile(join(out,"history.json"),JSON.stringify(history,null,2));console.log("ROUND",round,"RENDERED",rendered.length,"/",count,"SCORES",JSON.stringify(report.scores.map(x=>({id:x.id,score:x.score,factError:x.review.factError}))),"BEST",best?.score??null);
 if(!best||!ratings.length)break;
}
console.log("EVOLUTION LOOP FINISHED",history.length,"rounds; formal gate not evaluated by this small sample");