// Strict visual appearance gate for observed stills/keyframes. Never substitutes
// for motion, interaction, accessibility, security, holdout or human release evidence.
import {z} from "zod";
import {weights} from "./creative-gate.mjs";
import {aestheticDimensions} from "./creative-delivery.mjs";
const scoreShape=z.object(Object.fromEntries(Object.keys(weights).map(k=>[k,z.number().int().min(1).max(5)]))).strict();
const aesthetic=z.object(Object.fromEntries(aestheticDimensions.map(k=>[k,z.number().int().min(1).max(5).nullable()]))).strict();
export const appearanceRating=z.object({reviewerId:z.string().min(1),digest:z.string().regex(/^[a-f0-9]{64}$/),scores:scoreShape,aesthetic,factError:z.boolean(),reason:z.string().min(1),repair:z.string().min(1)}).strict();
export function requiredDimensions(domain){return ["composition","color","form","originality",...(["art"].includes(domain)?["material"]:[]),...(["space"].includes(domain)?["depth"]:[]),...(["motion","multimedia"].includes(domain)?["rhythm"]:[])];}
export function evaluateAppearance({domain,digest,ratings,rendered,issues=[]}){
 const parsed=z.array(appearanceRating).parse(ratings),required=requiredDimensions(domain),unique=new Set(parsed.map(r=>r.reviewerId)),score=r=>Object.entries(weights).reduce((s,[k,w])=>s+r.scores[k]*w/5,0);
 const scores=parsed.map(score),mean=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null,min=scores.length?Math.min(...scores):null,weak=required.filter(k=>parsed.some(r=>r.aesthetic[k]===null||r.aesthetic[k]<4));
 const veto=parsed.some(r=>r.factError)||!rendered||issues.length>0;
 const status=veto?"REJECTED":parsed.length<2||unique.size!==parsed.length||parsed.some(r=>r.digest!==digest)?"INCOMPLETE":min<85||weak.length?"REVISE":"AI_APPEARANCE_THRESHOLD";
 return {status,mean,min,weak,required,reviewCount:parsed.length,factError:parsed.some(r=>r.factError),issues};
}
export function chooseRevision(prior,next){
 if(!prior)return next?.status==="REJECTED"||next?.status==="INCOMPLETE"?null:next;
 if(!next||next.status==="REJECTED"||next.status==="INCOMPLETE")return prior.status==="REJECTED"||prior.status==="INCOMPLETE"?null:prior;
 if(prior.status==="REJECTED"||prior.status==="INCOMPLETE")return next;
 if(next.status==="AI_APPEARANCE_THRESHOLD"&&prior.status!=="AI_APPEARANCE_THRESHOLD")return next;
 if(prior.status==="AI_APPEARANCE_THRESHOLD"&&next.status!=="AI_APPEARANCE_THRESHOLD")return prior;
 // Conservative: a revision may not reduce the weaker review or worsen required dimensions.
 return next.min>=prior.min&&next.mean>prior.mean&&next.weak.every(k=>prior.weak.includes(k))?next:prior;
}
