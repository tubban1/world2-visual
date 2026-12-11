import {z} from "zod";
import {weights} from "./creative-gate.mjs";
export const domainTargets=Object.freeze({information:15,art:15,science:10,data:10,motion:10,knowledge:10,interaction:10,space:10,simulation:5,multimedia:5});
const id=z.string().min(1).max(160),digest=z.string().regex(/^[a-f0-9]{64}$/),domain=z.enum(Object.keys(domainTargets));
const mode=z.enum(["brief","story","explorer"]);
const scores=z.object(Object.fromEntries(Object.keys(weights).map(k=>[k,z.number().int().min(1).max(5)]))).strict();
const task=z.object({id,domain,mode,prompt:z.string().min(1).max(3000),invariants:z.array(z.string().min(1).max(600)).min(1).max(30),authorId:id,partition:z.enum(["development","holdout"])}).strict();
const item=z.object({taskId:id,sha256:digest,authorId:id,checks:z.object({facts:z.boolean(),security:z.boolean(),render:z.boolean(),behavior:z.boolean(),regression:z.boolean()}).strict(),reviews:z.array(z.object({reviewerId:id,sha256:digest,kind:z.enum(["human","agent"]),blind:z.literal(true),scope:z.enum(["still","motion","interaction","multimedia"]),scores,factError:z.boolean(),reason:z.string().min(1).max(2000)}).strict()),comparisons:z.array(z.object({opponent:z.enum(["chatgpt","claude","codex","previous"]),reviewerId:id,artifactSha256:digest,opponentSha256:digest,blind:z.literal(true),preferred:z.enum(["candidate","opponent","tie"]),reason:z.string().min(1).max(2000)}).strict())}).strict();
export const benchmarkManifest=z.object({version:id,developerIds:z.array(id).min(1),tasks:z.array(task).min(1).max(200)}).strict();
export const benchmarkEvidence=z.object({manifest:benchmarkManifest,items:z.array(item).max(200)}).strict();
const weighted=s=>Object.entries(weights).reduce((n,[k,w])=>n+w*s[k]/5,0);
export function evaluateEvolutionGate(raw){
 const {manifest,items}=benchmarkEvidence.parse(raw),tasks=manifest.tasks,taskMap=new Map(tasks.map(t=>[t.id,t])),itemMap=new Map(items.map(x=>[x.taskId,x]));
 if(taskMap.size!==tasks.length||itemMap.size!==items.length||items.some(x=>!taskMap.has(x.taskId)))throw Error("Duplicate or unknown task evidence");
 const issues=[],rows=[],dev=new Set(manifest.developerIds);
 for(const t of tasks){
  const x=itemMap.get(t.id);
  if(t.partition==="holdout"&&dev.has(t.authorId))throw Error("Holdout author is a developer: "+t.id);
  if(!x){rows.push({id:t.id,domain:t.domain,partition:t.partition,score:null,reviewCount:0,complete:false,veto:false});continue;}
  const ids=new Set(x.reviews.map(r=>r.reviewerId));
  if(ids.size!==x.reviews.length||x.reviews.some(r=>r.sha256!==x.sha256||r.reviewerId===x.authorId||r.reviewerId===t.authorId||dev.has(r.reviewerId)))throw Error("Reviewer conflict or wrong artifact digest: "+t.id);
  const scope=t.domain==="multimedia"?"multimedia":t.mode==="story"?"motion":t.mode==="explorer"?"interaction":"still";
  const scoped=x.reviews.filter(r=>r.scope===scope);
  if(x.comparisons.some(c=>c.artifactSha256!==x.sha256||c.opponentSha256===x.sha256||c.reviewerId===x.authorId||c.reviewerId===t.authorId||dev.has(c.reviewerId)))throw Error("Invalid comparison provenance: "+t.id);
  if(new Set(x.comparisons.map(c=>c.opponent+":"+c.reviewerId)).size!==x.comparisons.length)throw Error("Duplicate comparison: "+t.id);
  const scores=scoped.map(r=>weighted(r.scores)),veto=Object.values(x.checks).some(v=>!v)||x.reviews.some(r=>r.factError);
  rows.push({id:t.id,domain:t.domain,partition:t.partition,score:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null,reviewCount:scoped.length,human:scoped.some(r=>r.kind==="human"),complete:scoped.length>=2&&scoped.some(r=>r.kind==="human"),veto});
 }
 const domains=Object.fromEntries(Object.entries(domainTargets).map(([d,required])=>{const selected=rows.filter(r=>r.domain===d),complete=selected.filter(r=>r.complete),holdout=selected.filter(r=>r.partition==="holdout");return [d,{required,total:selected.length,complete:complete.length,holdout:holdout.length,mean:complete.length===selected.length&&selected.length?selected.reduce((s,r)=>s+r.score,0)/selected.length:null}]}));
 const devRows=rows.filter(r=>r.partition==="development"),holdout=rows.filter(r=>r.partition==="holdout");
 // The 100 development target and independent additional holdout must not be conflated.
 for(const [d,n] of Object.entries(domainTargets))if(devRows.filter(r=>r.domain===d).length<n)issues.push("Missing development coverage: "+d);
 for(const d of Object.keys(domainTargets))if(!holdout.some(r=>r.domain===d))issues.push("Missing holdout domain: "+d);
 if(rows.some(r=>!r.complete))issues.push("Missing two scoped independent reviews including human reviewer");
 const comparisonRows=items.flatMap(x=>x.comparisons.filter(c=>c.opponent!=="previous").map(c=>({...c,taskId:x.taskId})));
 const opponentCoverage=Object.fromEntries(["chatgpt","claude","codex"].map(a=>[a,new Set(comparisonRows.filter(c=>c.opponent===a).map(c=>c.taskId)).size]));
 // Every task needs at least one native comparator; all 3 families must be represented.
 if(rows.some(r=>!comparisonRows.some(c=>c.taskId===r.id))||Object.values(opponentCoverage).some(n=>!n))issues.push("Native comparison coverage incomplete");
 const complete=issues.length===0,scored=rows.filter(r=>r.complete),mean=complete?scored.reduce((s,r)=>s+r.score,0)/scored.length:null,flagship=complete?scored.filter(r=>r.score>=90).length/scored.length:null;
 // Equal weight per task prevents repeated comparisons on one task gaming the rate. Ties = half win.
 const taskWins=rows.map(r=>comparisonRows.filter(c=>c.taskId===r.id)).filter(a=>a.length).map(a=>a.reduce((s,c)=>s+(c.preferred==="candidate"?1:c.preferred==="tie"?.5:0),0)/a.length);
 const winRate=taskWins.length===rows.length?taskWins.reduce((a,b)=>a+b,0)/taskWins.length:null;
 const veto=rows.some(r=>r.veto),quality=complete&&mean>=85&&flagship>=.30&&rows.every(r=>r.score>=70)&&Object.values(domains).every(d=>d.mean>=80)&&winRate>=.70;
 return {status:veto?"FAIL_VETO":!complete?"INCOMPLETE":!quality?"FAIL_SCORE":"PASS",mean,flagship,winRate,opponentCoverage,domains,rows,issues,limits:"Manifest and digests bind declared evidence; independent reviewer identity, confidentiality of holdouts and actual media review require operational controls. No scores fabricated for missing reviews."};
}
