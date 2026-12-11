// Per-request selection of actually reviewed artwork. Does not itself judge pixels.
import {z} from "zod";
import {weights} from "./creative-gate.mjs";
export const aestheticDimensions=Object.freeze(["composition","color","form","material","depth","rhythm","originality"]);
const id=z.string().min(1).max(160),digest=z.string().regex(/^[a-f0-9]{64}$/),scope=z.enum(["still","motion","interaction","multimedia"]);
const aesthetic=z.object(Object.fromEntries(aestheticDimensions.map(k=>[k,z.number().int().min(1).max(5).nullable()]))).strict();
const review=z.object({reviewerId:id,sha256:digest,scope,scores:z.object(Object.fromEntries(Object.keys(weights).map(k=>[k,z.number().int().min(1).max(5)]))).strict(),aesthetic,factError:z.boolean(),reason:z.string().min(1).max(2000)}).strict();
const candidate=z.object({id,sha256:digest,authorId:id,scope,checks:z.object({facts:z.boolean(),render:z.boolean(),behavior:z.boolean(),security:z.boolean()}).strict(),reviews:z.array(review).max(8)}).strict();
export function selectCreativeDelivery(raw){
 const input=z.object({requiredAesthetics:z.array(z.enum(aestheticDimensions)).min(4).max(7),scope,candidates:z.array(candidate).max(12)}).strict().parse(raw);
 if(new Set(input.requiredAesthetics).size!==input.requiredAesthetics.length||!["composition","color","form","originality"].every(k=>input.requiredAesthetics.includes(k)))throw Error("Required core aesthetic dimensions missing or repeated");
 if(new Set(input.candidates.map(c=>c.id)).size!==input.candidates.length)throw Error("Duplicate candidates");
 const rows=input.candidates.map(c=>{
 const valid=c.reviews.filter(r=>r.sha256===c.sha256&&r.scope===input.scope&&r.reviewerId!==c.authorId);
 const conflicts=valid.length!==c.reviews.length||new Set(valid.map(r=>r.reviewerId)).size!==valid.length;
 const scores=valid.map(r=>Object.entries(weights).reduce((a,[k,w])=>a+w*r.scores[k]/5,0));
 const mean=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null;
 const weak=input.requiredAesthetics.filter(k=>valid.some(r=>r.aesthetic[k]===null||r.aesthetic[k]<4));
 const veto=c.reviews.some(r=>r.factError)||Object.values(c.checks).some(x=>!x);
 const status=veto?"REJECTED":conflicts||c.scope!==input.scope||valid.length<2?"UNREVIEWED":weak.length||Math.min(...scores)<85?"REVISE":"AI_QUALITY_THRESHOLD";
 return {id:c.id,sha256:c.sha256,status,mean,weak,reviewCount:valid.length};
 });
 const selected=rows.filter(r=>r.status==="AI_QUALITY_THRESHOLD").sort((a,b)=>b.mean-a.mean||a.id.localeCompare(b.id))[0]??null;
 return {status:selected?"AI_QUALITY_THRESHOLD":"NO_QUALIFIED_WORK",selected,rows,scope:input.scope,limits:"Declared independent reviews only; not verified identities, human acceptance, or a production delivery guarantee."};
}
