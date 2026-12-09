import {z} from "zod";
import {scenes,validateScene} from "./scenes.mjs";
const txt=(n)=>z.string().trim().min(1).max(n);
const source=z.object({id:txt(40),label:txt(240),excerpt:z.string().max(1000).optional()}).strict();
const refs=z.array(txt(40)).max(8).default([]);
const tone=z.enum(["neutral","positive","warning","negative"]).default("neutral");
const entry=z.object({label:txt(140),detail:z.string().max(380).optional(),tone,refs}).strict();
const point=z.object({label:txt(70),value:z.number().finite(),refs}).strict();
const base={title:txt(120),refs};
const blocks=z.discriminatedUnion("type",[
z.object({...base,type:z.literal("metrics"),items:z.array(z.object({label:txt(100),value:txt(100),detail:z.string().max(250).optional(),tone,refs}).strict()).min(1).max(6)}).strict(),
z.object({...base,type:z.literal("chart"),chart:z.enum(["bar","line"]),unit:z.string().max(32).optional(),points:z.array(point).min(2).max(18)}).strict(),
z.object({...base,type:z.literal("flow"),items:z.array(entry).min(2).max(12)}).strict(),
z.object({...base,type:z.literal("timeline"),items:z.array(entry).min(2).max(12)}).strict(),
z.object({...base,type:z.literal("compare"),items:z.array(entry).min(2).max(8)}).strict(),
z.object({...base,type:z.literal("risks"),items:z.array(entry).min(1).max(10)}).strict(),
z.object({...base,type:z.literal("story"),items:z.array(entry).min(2).max(12)}).strict(),
z.object({...base,type:z.literal("notes"),items:z.array(entry).min(1).max(12)}).strict(),
...scenes
]);
export const briefSchema=z.object({title:txt(140),summary:txt(650),audience:z.string().max(80).optional(),style:z.enum(["sketch","clean"]).default("sketch"),blocks:z.array(blocks).min(1).max(8),sources:z.array(source).max(30).default([])}).strict();
export function validateBrief(input){
  const b=briefSchema.parse(input);
  if(JSON.stringify(b).length>42000)throw new Error("Brief exceeds 42,000 characters.");
  const ids=new Set(b.sources.map(s=>s.id));if(ids.size!==b.sources.length)throw new Error("Duplicate source IDs.");
  for(const k of b.blocks){validateScene(k);for(const item of [k,...(k.items??k.points??[]),...(k.nodes??[]),...(k.edges??[]),...(k.series??[])])for(const ref of item.refs)if(!ids.has(ref))throw new Error("Unknown source reference: "+ref);}
  return b;
}
export function extractText(text){
 if(typeof text!=="string"||text.length>80000||!text.trim())throw new Error("Supply non-empty text, up to 80,000 characters.");
 const lines=text.split(/\r?\n/).filter(l=>l.trim());const picked=[];
 for(let i=0;i<lines.length&&picked.length<12;i++){
   const l=lines[i].trim();
   if(/^(?:#{1,6}\s|[-*•]\s|\d+[.)]\s)|(?:风险|阻塞|结论|下一步|失败|完成|risk|blocked|summary|next steps|failed|completed)/i.test(l)){
     picked.push({line:i+1,excerpt:l.slice(0,350)});
   }
 }
 if(!picked.length) for(let i=0;i<Math.min(lines.length,8);i++)picked.push({line:i+1,excerpt:lines[i].slice(0,350)});
 return {nonEmptyLines:lines.length,candidates:picked,method:"Deterministic excerpt selection; not semantic summarization. Non-empty-line positions; excerpts may be truncated. Agent must verify context and summarize."};
}
export const demo=validateBrief({title:"From complex output to a clear decision",summary:"Illustrative project status: 3 of 4 checks passed; deployment is waiting for DNS verification.",audience:"Project lead",style:"sketch",sources:[{id:"example",label:"Illustrative data only",excerpt:"4 checks: 3 passed, 1 pending."}],blocks:[
{type:"metrics",title:"At a glance",items:[{label:"Checks passed",value:"3 / 4",tone:"positive",refs:["example"]},{label:"Open issue",value:"DNS",tone:"warning",refs:["example"]}]},
{type:"chart",title:"Illustrative checks by stage",chart:"bar",unit:"checks",points:[{label:"Build",value:1},{label:"Tests",value:1},{label:"Deploy",value:1},{label:"DNS",value:0}]},
{type:"story",title:"What happens next",items:[{label:"Build",detail:"Code compiles.",tone:"positive"},{label:"Test",detail:"Validate the behavior.",tone:"positive"},{label:"Deploy",detail:"Publish the endpoint.",tone:"positive"},{label:"Verify DNS",detail:"Confirm public routing before launch.",tone:"warning"}]}
]});