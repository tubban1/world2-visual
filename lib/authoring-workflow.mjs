// The caller supplies the creative concept. This layer describes capabilities
// and diagnoses drafts; it never classifies a subject into a fixed picture.
import {z} from "zod";
import {artboardSchema,artboardMarkSchema,artboardMarkKinds} from "./artboard.mjs";
import {compositionSchema,elementSchema} from "./composition.mjs";
import {storySchema,explorerSchema} from "./presentation.mjs";
import {preparePublic} from "./visual-routing.mjs";
import {structureSignature} from "./visual-structure.mjs";
const mode=z.enum(["brief","story","explorer"]);
export const kitRequestSchema=z.object({mode:mode.default("brief"),grammar:z.enum(["artboard","document"]).default("artboard"),operators:z.array(z.string().min(1).max(40)).max(6).default([])}).strict();
export const draftSchema=z.object({mode,arguments:z.record(z.string(),z.unknown())}).strict();
export const guidance=[
 "Invent a visual proposition from the actual subject. Consider at least two distinct forms internally; choose for insight, readability, originality and the user's taste, not the available example's shape.",
 "Select any combination of typed operators. Custom vector geometry, procedural materials, spatial scenes, typography, exact data geometry, and motion may coexist. None is selected automatically by topic, metric or threshold.",
 "Author the actual visual identity in art: choose paper, ink, palette, font, stroke, roughness, bowing, wash and texture independently. There is no viewer theme picker and no automatic style selection. A palette alone is not a composition.",
 "Use one focal visual idea. On-canvas explanatory prose: aim for 40 Chinese characters or 25 English words; keep exact labels and move explanations to detail/steps. Label each decorative field/shader with its conceptual purpose, not data. No atmospheric centerpiece. Keep labels clear of nodes and paths. Never fabricate facts.",
 "For artboard use marks, absolute canvas coordinates, box:[x,y,w,h]; for document use elements, separate x,y,w,h, canonical vector commands and declared local/percent coordinates. Never mix their syntax. Choose one root.",
 "For artboard paths/ellipses/rects fill is #RRGGBB or none; text uses color (not fill) and can omit it to inherit contrast-safe canvas ink. For canonical vectors fill is an enum, fillColor is a hex color. Canonical shape/path fields differ; consult exact schema.",
 "Use six-digit hex colors only. Keep all geometry inside the canvas; exact-count artboard boxes must be at least 100×100. Decorative fields/particles cannot carry facts or source references. Text fill needs 4.5:1 against declared paper or its explicit background.",
 "Story: steps live inside artboard or document, show existing element IDs; story settings are separate. Explorer: variables and bindings live in explorer; repeatCount targets repeat/count glyphs, count targets units. Read actual mode schemas.",
 "Preflight before creation, repair precisely, then render. Structural checks cannot establish aesthetics or factual truth. Review actual images and motion/interaction when available; revise rather than merely changing colors."
];
export function authoringKit(raw={}){
 const q=kitRequestSchema.parse(raw),isBoard=q.grammar==="artboard",kinds=isBoard?artboardMarkKinds:elementSchema.options.map(s=>s.shape.kind.value);
 const operators={};for(const k of [...new Set(q.operators)]){if(!kinds.includes(k))throw Error("Unknown "+q.grammar+" operator: "+k);const s=isBoard?artboardMarkSchema(k):elementSchema.options.find(s=>s.shape.kind.value===k);operators[k]=z.toJSONSchema(s)}
 const root=z.toJSONSchema(isBoard?artboardSchema.omit({marks:true}):compositionSchema.omit({elements:true,style:true}));
 return {mode:q.mode,grammar:q.grammar,guidance,availableOperators:kinds,root,requiredArray:isBoard?"marks":"elements",operators,...(q.mode==="story"?{story:z.toJSONSchema(storySchema)}:q.mode==="explorer"?{explorer:z.toJSONSchema(explorerSchema)}:{}),limits:"Choose operators yourself. The schemas describe capabilities, not templates. Preflight is validation, not a rendered critique."};
}
export function preflight(raw){
 const {mode,arguments:args}=draftSchema.parse(raw);
 if(JSON.stringify(args).length>180000)throw Error("Draft exceeds validation budget");
 try{
  const p=preparePublic(mode,args);
  return {ok:true,mode,route:p.routingReport.route,elementCount:p.document.elements.length,operators:[...new Set(p.document.elements.map(e=>e.kind))],warnings:p.quality.warnings,structure:structureSignature(p.document).slice(0,3000),next:"Render and inspect the real work. No aesthetic or fact verification is implied."};
 }catch(e){
  const issues=Array.isArray(e.issues)?e.issues.slice(0,20).map(i=>({path:i.path.join("."),code:i.code,message:i.message})): [{path:"",code:"semantic_validation",message:String(e.message).slice(0,3000)}];
  return {ok:false,mode,issues,next:"Correct the reported field or semantic invariant. Retrieve authoring-kit with the exact operator if needed. Resubmit the full draft; do not replace facts to make validation pass."};
 }
}
