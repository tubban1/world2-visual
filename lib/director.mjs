import {z} from "zod";
import {datasetSchema,mappingSchema,countEligible} from "./data-art.mjs";
import {validateComposition,compositionSchema} from "./composition.mjs";
import {inspectComposition} from "./quality.mjs";
import {projectChannels} from "./visual-channels.mjs";
import {safeRepair} from "./safe-repair.mjs";
const txt=n=>z.string().trim().min(1).max(n);
const dataDirectorSchema=z.object({title:txt(140),summary:txt(650),dataset:datasetSchema,sources:z.array(z.object({id:txt(48),label:txt(240),excerpt:z.string().max(1200).optional()}).strict()).max(30).default([]),preference:z.enum(["auto","technical","editorial","ink","playful","artistic"]).default("auto"),preferMapping:mappingSchema.optional(),language:z.enum(["en","zh","de","fr"]).default("en")}).strict();
// Agent owns semantic interpretation and invents actual compositions; engine compares candidates.
export const proseDirectorSchema=z.object({type:z.literal("concepts"),brief:txt(650),requiredLabels:z.array(txt(100)).min(1).max(12),candidates:z.array(z.object({id:txt(48),concept:txt(160),document:compositionSchema}).strict()).min(2).max(4)}).strict();
export const directorSchema=z.union([dataDirectorSchema,proseDirectorSchema]);
export const candidateSetSchema=z.array(z.object({id:txt(48),concept:txt(160),document:compositionSchema}).strict()).min(2).max(6);
export const directorReportSchema=z.object({method:z.enum(["bounded-data-heuristic","agent-concept-heuristic"]),selected:z.string(),candidates:z.array(z.object({id:z.string(),mapping:mappingSchema.optional(),concept:z.string(),score:z.number(),warnings:z.number().int(),fit:z.number(),preference:z.number(),repairChanges:z.number().int()}).strict()),limits:z.string()}).strict();
const themes={
 artistic:{paper:"#10232C",ink:"#F4EADB",font:"serif",texture:"none",colors:["#69BFB5","#E9B775","#9BB8DE","#DC8D91","#C4C49A","#BEA4C9"]},
 technical:{paper:"#0C182B",ink:"#F1F6F2",font:"mono",texture:"dot",colors:["#72D9E2","#7E9CE8","#E8BD78"]},
 editorial:{paper:"#F4EBDD",ink:"#302923",font:"serif",texture:"grain",colors:["#966A46","#53766C","#A67B68"]},
 ink:{paper:"#F4F0E3",ink:"#253C36",font:"serif",texture:"grain",colors:["#435D50","#778F84","#8C7256"]},
 playful:{paper:"#FFF0D8",ink:"#302A3D",font:"system",texture:"none",colors:["#C65950","#278F86","#7956B0"]}
};
const concepts={trend_flow:"Observed current",change_relief:"Engraved changes",network_constellation:"Constellation of supplied links",value_topography:"Landscape of signed values",uncertainty_ink:"Ink ranges",particle_count:"Exact living mosaic",fiber_count:"Data in continuous fibers"};
const natural={trend_flow:"technical",change_relief:"artistic",network_constellation:"technical",value_topography:"editorial",uncertainty_ink:"ink",particle_count:"playful",fiber_count:"artistic"};
export function compareConcepts(raw){
 const a=proseDirectorSchema.parse(raw),ids=new Set(a.candidates.map(c=>c.id));if(ids.size!==a.candidates.length||JSON.stringify(a).length>170000)throw Error("Invalid candidate IDs or size");
 const candidates=a.candidates.map(c=>{const d=validateComposition(projectChannels(validateComposition(c.document)));if(d.steps.length)throw Error("Concept director compares static briefs");const labels=d.elements.flatMap(e=>e.kind==="text"||e.kind==="bubble"?[e.text]:[]);if(a.requiredLabels.some(l=>!labels.includes(l)))throw Error("Missing explicit required label in "+c.id);return {...c,document:d}});
 // Exact datasets and evidence must match. Literal label check does not prove semantic equivalence.
 const signatures=candidates.map(c=>JSON.stringify(c.document.elements.map(e=>[e.kind,e.x,e.y,e.w,e.h,e.kind==="vector"?e.commands:e.kind==="repeat"?e.arrangement:e.kind==="dataArt"?e.mapping:e.kind==="field"?e.field:null])));if(new Set(signatures).size!==signatures.length)throw Error("Concepts must differ structurally, not just palette");const evidence=JSON.stringify([candidates[0].document.datasets,candidates[0].document.sources]);if(candidates.some(c=>JSON.stringify([c.document.datasets,c.document.sources])!==evidence))throw Error("Concepts must preserve the same datasets and sources");
 const scored=candidates.map(c=>{const repaired=safeRepair(c.document),document=repaired.document,q=inspectComposition(document),fit=0,preference=0;return {document,report:{id:c.id,concept:c.concept,score:100-q.warnings.length*5,fit,preference,warnings:q.warnings.length,repairChanges:repaired.report.changes.length}}});
 scored.sort((a,b)=>b.report.score-a.report.score||a.report.id.localeCompare(b.report.id));return {document:scored[0].document,candidateSet:scored.map(c=>({id:c.report.id,concept:c.report.concept,document:c.document})),directorReport:{method:"agent-concept-heuristic",selected:scored[0].report.id,candidates:scored.map(c=>c.report),limits:"Host agent authored the concepts; engine checks exact shared evidence, required visible labels, safe repair and geometric warnings. Ties use stable ID, not artistic superiority. All candidates can be viewed and chosen in the app. Independent visual review is required; no semantic or beauty proof."}};
}
export function directVisual(raw){
 const a=directorSchema.parse(raw);if(a.type==="concepts")return compareConcepts(a);const d=a.dataset,types=d.type==="network"?[["network_constellation","organic"],["network_constellation","radial"],["network_constellation","grid"]]:[["value_topography","radial"],...(d.ordered?[["trend_flow","radial"],["change_relief","radial"]]:[]),...(d.rows.some(r=>r.interval)?[["uncertainty_ink","radial"]]:[]),...(countEligible(d)?[["particle_count","radial"],["fiber_count","radial"]]:[])];
 if(a.preferMapping&&!types.some(([m])=>m===a.preferMapping))throw Error("Requested mapping not supported by supplied data");
 const candidates=types.map(([mapping,layout],i)=>{
  const style=a.preference==="auto"?natural[mapping]:a.preference,{colors,...art}=themes[style],id=mapping+"-"+layout;
  const canvas={width:960,height:640},elements=[{id:"headline",kind:"text",x:44,y:30,w:872,h:80,text:mapping==="fiber_count"?a.title:concepts[mapping],size:42,weight:"bold"},{id:"data",kind:"dataArt",x:36,y:132,w:888,h:452,label:d.label,dataset:d.id,mapping,layout,...(mapping==="fiber_count"?{fiberStyle:"loom"}:{}),colors:mapping==="fiber_count"?themes.artistic.colors:colors},{id:"note",kind:"text",x:44,y:590,w:872,h:38,text:d.status==="illustrative"?"Illustrative data":d.status==="scenario"?"Hypothetical scenario":"Supplied data; not independently verified",size:21,tone:"muted",repairable:true}];
  const initial=validateComposition({title:a.title,summary:a.summary,language:a.language,style:"clean",art,canvas,datasets:[d],sources:a.sources,elements});
  const repaired=safeRepair(initial),document=repaired.document,warnings=inspectComposition(document).warnings.length;
  // No beauty score: eligibility is a hard constraint; fit is a transparent content-type preference.
  const fit=(mapping==="uncertainty_ink"&&d.type==="series"&&d.rows.some(r=>r.interval)?12:mapping==="trend_flow"&&d.ordered?10:mapping==="change_relief"?9:mapping==="network_constellation"?(layout==="organic"?12:10):mapping==="fiber_count"?8:mapping==="particle_count"?8:6),preference=(a.preferMapping===mapping?25:0)+(a.preference!=="auto"&&natural[mapping]===a.preference?3:0),score=fit+preference-warnings*2;
  return {document,report:{id,mapping,concept:concepts[mapping]+(d.type==="network"?" / "+layout:""),score,warnings,fit,preference,repairChanges:repaired.report.changes.length}};
 });
 candidates.sort((a,b)=>b.report.score-a.report.score||a.report.id.localeCompare(b.report.id));const selected=candidates[0];
 return {document:selected.document,...(candidates.length>1?{candidateSet:candidates.map(c=>({id:c.report.id,concept:c.report.concept,document:c.document}))}:{}),directorReport:{method:"bounded-data-heuristic",selected:selected.report.id,candidates:candidates.map(c=>c.report),limits:"Scores compare supported mappings, explicit preference and geometric warnings, not subjective beauty or factual verification. No language-model invocation; arbitrary prose concepts remain agent-authored."}};
}
