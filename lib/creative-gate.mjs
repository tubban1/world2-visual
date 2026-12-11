import {z} from "zod";
export const weights=Object.freeze({accuracy:20,originality:20,composition:15,impact:15,clarity:10,narrative:10,modeValue:5,technical:5});
const scores=z.object(Object.fromEntries(Object.keys(weights).map(k=>[k,z.number().int().min(1).max(5)]))).strict();
const nonempty=z.string().trim().min(1).max(1000);
const artifact=z.object({id:nonempty,sha256:z.string().regex(/^[a-f0-9]{64}$/),mode:z.enum(["brief","story","explorer"]),checks:z.object({facts:z.boolean(),security:z.boolean(),render:z.boolean(),behavior:z.boolean()}).strict()}).strict();
const review=z.object({artifactId:nonempty,sha256:z.string().regex(/^[a-f0-9]{64}$/),reviewerId:nonempty,kind:z.enum(["human","agent"]),blind:z.literal(true),actualRender:z.literal(true),scores,reason:nonempty,flags:z.array(nonempty).max(20)}).strict();
export function evaluateCreativeGate(raw){
 const {artifacts,reviews,authorId}=z.object({artifacts:z.array(artifact).min(1),reviews:z.array(review),authorId:nonempty}).strict().parse(raw);
 if(new Set(artifacts.map(a=>a.id)).size!==artifacts.length)throw Error("Duplicate artifact ID");
 if(reviews.some(r=>!artifacts.some(a=>a.id===r.artifactId&&a.sha256===r.sha256)))throw Error("Review does not match artifact digest");
 const rows=artifacts.map(a=>{
  const matching=reviews.filter(r=>r.artifactId===a.id);
  if(matching.some(r=>r.reviewerId===authorId)||new Set(matching.map(r=>r.reviewerId)).size!==matching.length)throw Error("Reviewer conflict or duplicate");
  const values=matching.map(r=>Object.entries(weights).reduce((s,[k,w])=>s+r.scores[k]*w/5,0));
  return {id:a.id,reviewCount:matching.length,humanCount:matching.filter(r=>r.kind==="human").length,score:values.length?values.reduce((a,b)=>a+b,0)/values.length:null,minReview:values.length?Math.min(...values):null,veto:Object.values(a.checks).some(v=>!v)||matching.some(r=>r.flags.length>0)};
 });
 const complete=rows.every(r=>r.reviewCount>=2),mean=complete?rows.reduce((s,r)=>s+r.score,0)/rows.length:null;
 const veto=rows.some(r=>r.veto),eligible=complete&&!veto&&mean>=85&&rows.every(r=>r.minReview>=80);
 return {status:veto?"FAIL_VETO":!complete?"INCOMPLETE":!eligible?"FAIL_SCORE":rows.some(r=>r.humanCount===0)?"AI_THRESHOLD_ONLY":"PASS",mean,rows,limits:"Review evidence is externally supplied; the evaluator checks declared independence and digest linkage, not reviewer identity or visual quality itself. Static modeValue assesses fitness for static reading, not animation."};
}
