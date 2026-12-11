// Explicit chart fixtures exercise the standard chart contract, not automatic routing.
// Never import this adapter from production code or natural-language benchmark authors.
import {prepare} from "../../lib/presentation.mjs";
export function chartFixtureArgs(name,args){
 if(!["create_brief","create_story","create_explorer"].includes(name)||!args||args.chartDecision||args.plan)return args;
 try{const p=prepare(name.slice(7),args),docs=[p.document,...(p.candidateSet??[]).map(c=>c.document),...(p.portrait?[p.portrait]:[])];if(docs.some(d=>d.elements.some(e=>e.kind==="chart"||e.kind==="engine"&&e.scene.type==="series")))return {...args,chartDecision:{reason:"domain-standard",explanation:"This regression fixture explicitly exercises standard chart encoding and its axes."}};}catch{}
 return args;
}
