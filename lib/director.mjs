import {thresholdSchema} from "./decision-orbit.mjs";
import {structureSignature} from "./visual-structure.mjs";
import {atlasEligible} from "./magnitude-atlas.mjs";
import {z} from "zod";
import {datasetSchema,mappingSchema,countEligible} from "./data-art.mjs";
import {validateComposition,compositionSchema} from "./composition.mjs";
import {inspectComposition} from "./quality.mjs";
import {projectChannels} from "./visual-channels.mjs";
import {safeRepair} from "./safe-repair.mjs";
const txt=n=>z.string().trim().min(1).max(n);
const contextMetric=z.object({id:txt(48),label:txt(68),value:txt(36),refs:z.array(txt(48)).max(8).default([])}).strict();
const dataDirectorSchema=z.object({threshold:thresholdSchema.optional(),scopeLabel:txt(120).optional(),takeaway:txt(140).optional(),context:z.array(contextMetric).max(3).default([]),title:txt(140),summary:txt(650),dataset:datasetSchema,sources:z.array(z.object({id:txt(48),label:txt(240),excerpt:z.string().max(1200).optional()}).strict()).max(30).default([]),preference:z.enum(["auto","technical","editorial","ink","playful","artistic"]).default("auto"),preferMapping:mappingSchema.optional(),language:z.enum(["en","zh","de","fr"]).default("en")}).strict();
// Agent owns semantic interpretation and invents actual compositions; engine compares candidates.
export const proseDirectorSchema=z.object({type:z.literal("concepts"),brief:txt(650),requiredLabels:z.array(txt(100)).min(1).max(12),candidates:z.array(z.object({id:txt(48),concept:txt(160),document:compositionSchema}).strict()).min(2).max(4)}).strict();
export const directorSchema=z.union([dataDirectorSchema,proseDirectorSchema]);
export const candidateSetSchema=z.array(z.object({id:txt(48),concept:txt(160),document:compositionSchema,portrait:compositionSchema.optional()}).strict()).min(2).max(6);
export const directorReportSchema=z.object({method:z.enum(["bounded-data-heuristic","agent-concept-heuristic","magnitude-atlas-routing","decision-orbit-routing"]),selected:z.string(),candidates:z.array(z.object({id:z.string(),mapping:mappingSchema.optional(),concept:z.string(),score:z.number(),warnings:z.number().int(),fit:z.number(),preference:z.number(),repairChanges:z.number().int()}).strict()),limits:z.string()}).strict();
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
 const signatures=candidates.map(c=>structureSignature(c.document));if(new Set(signatures).size!==signatures.length)throw Error("Concepts must differ structurally, not just palette");const evidence=JSON.stringify([candidates[0].document.datasets,candidates[0].document.sources]);if(candidates.some(c=>JSON.stringify([c.document.datasets,c.document.sources])!==evidence))throw Error("Concepts must preserve the same datasets and sources");
 const scored=candidates.map(c=>{const repaired=safeRepair(c.document),document=repaired.document,q=inspectComposition(document),fit=0,preference=0;return {document,report:{id:c.id,concept:c.concept,score:100-q.warnings.length*5,fit,preference,warnings:q.warnings.length,repairChanges:repaired.report.changes.length}}});
 scored.sort((a,b)=>b.report.score-a.report.score||a.report.id.localeCompare(b.report.id));return {document:scored[0].document,candidateSet:scored.map(c=>({id:c.report.id,concept:c.report.concept,document:c.document})),directorReport:{method:"agent-concept-heuristic",selected:scored[0].report.id,candidates:scored.map(c=>c.report),limits:"Host agent authored the concepts; engine checks exact shared evidence, required visible labels, safe repair and geometric warnings. Ties use stable ID, not artistic superiority. All candidates can be viewed and chosen in the app. Independent visual review is required; no semantic or beauty proof."}};
}
function directAtlas(a){
 const d=a.dataset,language=a.language,zh=language==="zh",colors=["#3C999B","#C38E57","#648EB1","#9F7896","#719A80","#BDA17B","#7C86AF","#83AAB1"];
 const note=zh?"仅比较所列数值，不推断完整总体。":"Listed observations only; no complete population inferred.";
 const variants=[["organic",zh?"空间流层":"Continuous magnitude strata"],["grid",zh?"空间分区图":"Partition atlas"],["radial",zh?"聚合星群":"Packed constellations"]];
 const all=variants.map(([layout,concept],i)=>{
 function make(portrait=false){
 const W=portrait?600:960,H=portrait?1420:1060,M=portrait?24:40,w=W-2*M,shift=a.scopeLabel?36:0,cy=(a.context.length?258:156)+shift,bottom=H-66,art=layout==="organic"?{paper:"#10252F",ink:"#F0E7D6",font:"system",texture:"none"}:{paper:"#F3EEE3",ink:"#243A40",font:"system",texture:"none"};
 const elements=[{id:"visual-claim",kind:"text",x:M,y:24,w,h:82,text:a.takeaway??d.label,size:portrait?32:38,weight:"bold",refs:d.refs},...(a.scopeLabel?[{id:"scope-label",kind:"text",x:M,y:102,w,h:32,text:a.scopeLabel,size:portrait?20:22,weight:"regular"}]:[]),...a.context.flatMap((m,j)=>{const mw=w/a.context.length,x=M+j*mw;return [{id:"context-value-"+j,kind:"text",x,y:117+shift,w:mw-10,h:53,text:m.value,size:portrait?28:36,weight:"bold",refs:m.refs},{id:"context-label-"+j,kind:"text",x,y:172+shift,w:mw-10,h:43,text:m.label,size:portrait?19:22,refs:m.refs}]}),{id:"dataset-title",kind:"text",x:M,y:cy-38,w,h:33,text:d.label,size:portrait?22:26,weight:"medium",refs:d.refs},{id:"data",kind:"dataArt",x:M,y:cy,w,h:bottom-cy,label:d.label,dataset:d.id,mapping:"magnitude_atlas",layout,colors},{id:"reading-note",kind:"text",x:M,y:H-56,w,h:42,text:note,size:portrait?19:20,weight:"regular"}];
 return validateComposition({title:a.title,summary:a.summary,language,style:"clean",art,canvas:{width:W,height:H},datasets:[d],sources:a.sources,elements});
 }
 const document=make(),portrait=make(true),warnings=inspectComposition(document).warnings.length+inspectComposition(portrait).warnings.length;
 return {document,portrait,report:{id:"atlas-"+layout,mapping:"magnitude_atlas",concept,score:(layout==="organic"?(d.rows.length>=7?14:11):layout==="radial"?(d.rows.length<=6?14:10):12)+(a.preference==="technical"&&layout==="grid"||a.preference==="editorial"&&layout==="grid"||a.preference==="playful"&&layout==="radial"||["ink","artistic"].includes(a.preference)&&layout==="organic"?8:0)-warnings*2,fit:12,preference:0,warnings,repairChanges:0},index:i};
 });all.sort((a,b)=>b.report.score-a.report.score||a.index-b.index);return {document:all[0].document,portrait:all[0].portrait,candidateSet:all.map(c=>({id:c.report.id,concept:c.report.concept,document:c.document,portrait:c.portrait})),directorReport:{method:"magnitude-atlas-routing",selected:all[0].report.id,candidates:all.map(c=>c.report),limits:"Three distinct exact magnitude encodings. Layout fit is not an aesthetic score. All supplied rows and independent context values retained; no inferred total capacity. Actual render review required."}};
}
function directDecision(a){
 const d=a.dataset,t=a.threshold,zh=a.language==="zh",art={paper:"#0B1926",ink:"#E7EEE8",font:"system",texture:"none"},colors=["#65DDC5","#E7A685"];
 function make(portrait){
 const W=portrait?600:960,H=portrait?1280:1020,M=portrait?24:40,w=W-2*M,offset=a.scopeLabel?36:0,cy=(portrait?289:235)+offset;
 const elements=[{id:"title",kind:"text",x:M,y:24,w,h:95,text:a.takeaway??a.title,size:portrait?35:42,weight:"bold",refs:d.refs},...(a.scopeLabel?[{id:"scope",kind:"text",x:M,y:104,w,h:30,text:a.scopeLabel,size:20}]:[]),...a.context.flatMap((m,j)=>{const mw=w/a.context.length,x=M+j*mw;return [{id:"context-value-"+j,kind:"text",x,y:112+offset,w:mw-10,h:51,text:m.value,size:portrait?28:35,weight:"bold",refs:m.refs},{id:"context-label-"+j,kind:"text",x,y:166+offset,w:mw-10,h:55,text:m.label,size:portrait?19:22,refs:m.refs}]}),{id:"dataset-title",kind:"text",x:M,y:cy-32,w,h:30,text:d.label,size:portrait?22:26,weight:"medium",refs:d.refs},{id:"decision",kind:"dataArt",x:M,y:cy,w,h:H-cy-73,label:d.label,dataset:d.id,mapping:"decision_orbit",threshold:t,layout:"radial",colors},{id:"scope-note",kind:"text",x:M,y:H-64,w,h:51,text:zh?"仅判断所列数值是否满足此门槛；其他条件未知。":"Only the listed criterion is evaluated. Other conditions are not inferred.",size:portrait?20:20,weight:"regular"}];
 return validateComposition({title:a.title,summary:a.summary,language:a.language,style:"clean",art,canvas:{width:W,height:H},datasets:[d],sources:a.sources,elements});
 }
 const document=make(false),portrait=make(true);
 return {document,portrait,directorReport:{method:"decision-orbit-routing",selected:"decision-orbit",candidates:[{id:"decision-orbit",mapping:"decision_orbit",concept:zh?"决策星轨":"Decision orbit",score:12,fit:12,preference:0,warnings:inspectComposition(document).warnings.length,repairChanges:0}],limits:"Explicit supplied threshold. Only radial distance encodes value. Other eligibility conditions are not inferred. Layout score is not aesthetic review."}};
}
export function directVisual(raw){
 const a=directorSchema.parse(raw);if(a.type==="concepts")return compareConcepts(a);const d=a.dataset;if(a.threshold){if(a.preferMapping&&a.preferMapping!=="decision_orbit")throw Error("Explicit threshold requires decision_orbit");return directDecision(a)}if(atlasEligible(d)&&(!a.preferMapping||a.preferMapping==="magnitude_atlas"))return directAtlas(a);
 const types=d.type==="network"?[["network_constellation","organic"],["network_constellation","radial"],["network_constellation","grid"]]:[["value_topography","radial"],...(d.ordered?[["trend_flow","radial"],["change_relief","radial"]]:[]),...(d.rows.some(r=>r.interval)?[["uncertainty_ink","radial"]]:[]),...(countEligible(d)?[["particle_count","radial"],["fiber_count","radial"]]:[])];
 if(a.preferMapping&&!types.some(([m])=>m===a.preferMapping))throw Error("Requested mapping not supported by supplied data");
 const candidates=types.map(([mapping,layout],i)=>{
  const style=a.preference==="auto"?natural[mapping]:a.preference,{colors,...art}=themes[style],id=mapping+"-"+layout;
  const scopeOffset=a.scopeLabel?38:0,offset=(a.context.length?116:0)+scopeOffset,canvas={width:960,height:640+offset},elements=[{id:"headline",kind:"text",x:44,y:30,w:872,h:80,text:a.takeaway??(mapping==="fiber_count"?a.title:concepts[mapping]),size:42,weight:"bold"},{id:"data",kind:"dataArt",x:36,y:132+offset,w:888,h:452,label:d.label,dataset:d.id,mapping,layout,...(mapping==="fiber_count"?{fiberStyle:"loom"}:{}),colors:mapping==="fiber_count"?themes.artistic.colors:colors},{id:"note",kind:"text",x:44,y:590+offset,w:872,h:38,text:d.status==="illustrative"?"Illustrative data":d.status==="scenario"?"Hypothetical scenario":"Supplied data; not independently verified",size:21,tone:"muted",repairable:true}];
  if(a.scopeLabel)elements.push({id:"scope-label",kind:"text",x:44,y:110,w:872,h:32,text:a.scopeLabel,size:22,weight:"regular"});
  if(a.context.length)for(const [j,m] of a.context.entries()){const w=872/a.context.length,x=44+j*w;elements.push({id:"context-value-"+j,kind:"text",x,y:116+scopeOffset,w:w-10,h:48,text:m.value,size:32,weight:"bold",refs:m.refs},{id:"context-label-"+j,kind:"text",x,y:169+scopeOffset,w:w-10,h:50,text:m.label,size:22,refs:m.refs});}
  const initial=validateComposition({title:a.title,summary:a.summary,language:a.language,style:"clean",art,canvas,datasets:[d],sources:a.sources,elements});
  const repaired=safeRepair(initial),document=repaired.document,warnings=inspectComposition(document).warnings.length;
  // No beauty score: eligibility is a hard constraint; fit is a transparent content-type preference.
  const fit=(mapping==="uncertainty_ink"&&d.type==="series"&&d.rows.some(r=>r.interval)?12:mapping==="trend_flow"&&d.ordered?10:mapping==="change_relief"?9:mapping==="network_constellation"?(layout==="organic"?12:10):mapping==="fiber_count"?8:mapping==="particle_count"?8:6),preference=(a.preferMapping===mapping?25:0)+(a.preference!=="auto"&&natural[mapping]===a.preference?3:0),score=fit+preference-warnings*2;
  return {document,report:{id,mapping,concept:concepts[mapping]+(d.type==="network"?" / "+layout:""),score,warnings,fit,preference,repairChanges:repaired.report.changes.length}};
 });
 candidates.sort((a,b)=>b.report.score-a.report.score||a.report.id.localeCompare(b.report.id));const selected=candidates[0];
 return {document:selected.document,...(candidates.length>1?{candidateSet:candidates.map(c=>({id:c.report.id,concept:c.report.concept,document:c.document}))}:{}),directorReport:{method:"bounded-data-heuristic",selected:selected.report.id,candidates:candidates.map(c=>c.report),limits:"Scores compare supported mappings, explicit preference and geometric warnings, not subjective beauty or factual verification. No language-model invocation; arbitrary prose concepts remain agent-authored."}};
}
