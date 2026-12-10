import {z} from "zod";
import {datasetSchema,mappingSchema,countEligible} from "./data-art.mjs";
import {validateComposition} from "./composition.mjs";
import {inspectComposition} from "./quality.mjs";
import {safeRepair} from "./safe-repair.mjs";
const txt=n=>z.string().trim().min(1).max(n);
export const directorSchema=z.object({title:txt(140),summary:txt(650),dataset:datasetSchema,sources:z.array(z.object({id:txt(48),label:txt(240),excerpt:z.string().max(1200).optional()}).strict()).max(30).default([]),preference:z.enum(["auto","technical","editorial","ink","playful"]).default("auto"),preferMapping:mappingSchema.optional(),language:z.enum(["en","zh","de","fr"]).default("en")}).strict();
export const directorReportSchema=z.object({method:z.literal("bounded-data-heuristic"),selected:z.string(),candidates:z.array(z.object({id:z.string(),mapping:mappingSchema,concept:z.string(),score:z.number(),warnings:z.number().int(),fit:z.number(),preference:z.number(),repairChanges:z.number().int()}).strict()),limits:z.string()}).strict();
const themes={
 technical:{paper:"#0C182B",ink:"#F1F6F2",font:"mono",texture:"dot",colors:["#72D9E2","#7E9CE8","#E8BD78"]},
 editorial:{paper:"#F4EBDD",ink:"#302923",font:"serif",texture:"grain",colors:["#966A46","#53766C","#A67B68"]},
 ink:{paper:"#F4F0E3",ink:"#253C36",font:"serif",texture:"grain",colors:["#435D50","#778F84","#8C7256"]},
 playful:{paper:"#FFF0D8",ink:"#302A3D",font:"system",texture:"none",colors:["#C65950","#278F86","#7956B0"]}
};
const concepts={trend_flow:"Observed current",network_constellation:"Constellation of supplied links",value_topography:"Landscape of signed values",uncertainty_ink:"Ink ranges",particle_count:"Exact living mosaic"};
const natural={trend_flow:"technical",network_constellation:"technical",value_topography:"editorial",uncertainty_ink:"ink",particle_count:"playful"};
export function directVisual(raw){
 const a=directorSchema.parse(raw),d=a.dataset,types=d.type==="network"?[["network_constellation","radial"],["network_constellation","grid"]]:[["value_topography","radial"],...(d.ordered?[["trend_flow","radial"]]:[]),...(d.rows.some(r=>r.interval)?[["uncertainty_ink","radial"]]:[]),...(countEligible(d)?[["particle_count","radial"]]:[])];
 if(a.preferMapping&&!types.some(([m])=>m===a.preferMapping))throw Error("Requested mapping not supported by supplied data");
 const candidates=types.map(([mapping,layout],i)=>{
  const style=a.preference==="auto"?natural[mapping]:a.preference,{colors,...art}=themes[style],id=mapping+"-"+layout;
  const canvas={width:960,height:640},elements=[{id:"headline",kind:"text",x:44,y:30,w:872,h:80,text:concepts[mapping],size:42,weight:"bold"},{id:"data",kind:"dataArt",x:36,y:132,w:888,h:452,label:d.label,dataset:d.id,mapping,layout,colors},{id:"note",kind:"text",x:44,y:590,w:872,h:38,text:d.status==="illustrative"?"Illustrative data":d.status==="scenario"?"Hypothetical scenario":"Supplied data; not independently verified",size:21,tone:"muted",repairable:true}];
  const initial=validateComposition({title:a.title,summary:a.summary,language:a.language,style:"clean",art,canvas,datasets:[d],sources:a.sources,elements});
  const repaired=safeRepair(initial),document=repaired.document,warnings=inspectComposition(document).warnings.length;
  // No beauty score: eligibility is a hard constraint; fit is a transparent content-type preference.
  const fit=(mapping==="uncertainty_ink"&&d.type==="series"&&d.rows.some(r=>r.interval)?12:mapping==="trend_flow"&&d.ordered?10:mapping==="network_constellation"?10:mapping==="particle_count"?8:6),preference=(a.preferMapping===mapping?25:0)+(a.preference!=="auto"&&natural[mapping]===a.preference?3:0),score=fit+preference-warnings*2;
  return {document,report:{id,mapping,concept:concepts[mapping]+(d.type==="network"?" / "+layout:""),score,warnings,fit,preference,repairChanges:repaired.report.changes.length}};
 });
 candidates.sort((a,b)=>b.report.score-a.report.score||a.report.id.localeCompare(b.report.id));const selected=candidates[0];
 return {document:selected.document,directorReport:{method:"bounded-data-heuristic",selected:selected.report.id,candidates:candidates.map(c=>c.report),limits:"Scores compare supported mappings, explicit preference and geometric warnings, not subjective beauty or factual verification. No language-model invocation; arbitrary prose concepts remain agent-authored."}};
}
