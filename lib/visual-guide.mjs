import {z} from "zod";
import {compositionSchema,editSchema,elementSchema} from "./composition.mjs";
import {planSchema} from "./planner.mjs";
import {storySchema,explorerSchema} from "./presentation.mjs";
export const topics=["quickstart","plan","document","story","explorer","math","quality","edits"];
const schemas={plan:planSchema,document:compositionSchema,story:storySchema,explorer:explorerSchema,edits:z.array(editSchema).max(32)};
const help={
 quickstart:"Choose brief for a visual claim, story for an explanation, explorer for changing assumptions. Supply exactly one plan or document. Use plan for semantic automatic layout; document for precise mixed-media composition. Use synthetic labels only for hypothetical data. Do not invent evidence. For ordinary comparison or sequence, the supplied plan example is enough. For complex documents, request the document topic with kind to load one element schema.",
 plan:"Automatic composition: title, summary, takeaway, intent, 2–8 items; explicit links only. See schema.",
 document:"One coordinate canvas. Stable element IDs and source refs; elements use typed kinds. Formula and function elements are safe structured inputs; read math. Keep labels sparse. See schema.",
 story:"At least two document steps. For paced narration use device voice where supported. For semantic animation use semantic.events: each zero-based step, literal at phrase in its note, target id and reveal/emphasize/move action. Silent playback estimates phrase timing. Device voice splits narration at cue boundaries, waits for local speech completion, and falls back to captions if no local voice. This is chunk-level synchronization, not word-level forced alignment. Optional timings supplies one exact time per narration segment boundary plus the final end; start at 0, strictly increase, max 180 seconds, voice silent for recorded audio. Manual timeline and semantic events are mutually exclusive.",
 explorer:"Explicit bounded inputs and ordered arithmetic formulas; bind calculated values to elements. Missing or undefined values stay undefined. Bind a direct bounded variable to a function coefficient with field:plotParam and parameter:a,b,c,d. See schema.",
 math:"kind math: tex (bounded safe TeX), human-readable label, size, geometry. MathJax renders SVG; no macros, URL, HTML or external resources. kind function: plot.family polynomial (a*x²+b*x+c), sin/cos/exp/log/reciprocal (a*f(b*x+c)+d), domain/range ascending pairs, label, samples 40–400. Undefined/clipped values break the curve. No JavaScript or arbitrary expression evaluation.",
 quality:"Review returned quality.warnings, revise document via edits or regenerate. Overlap and clearance are geometric estimates, not subjective quality or fact verification. Preserve values and provenance. Keep deliberate overlays intact. Optional top-level repair:safe on an explicit brief document moves independent unreferenced text boxes or explicitly marked repairable:true labels and simple open arrows, only if warnings decrease with no new warnings. Preserves arrow endpoints, direction, values and sources; returns repairReport. Unmarked linked graphics remain fixed.",
 edits:"Apply move, text or tone edits to the existing document; validate the complete result."
};
export const elementKinds=["text","shape","path","vector","symbol","chart","units","engine","math","function"];
const kinds=Object.fromEntries(elementSchema.options.map(s=>[s.shape.kind.value,s]));
const examples={text:{id:"heading",kind:"text",x:30,y:20,w:700,h:55,text:"Main takeaway"},chart:{id:"chart",kind:"chart",x:30,y:90,w:700,h:300,chart:"bar",unit:"example units",data:[{label:"A",value:10},{label:"B",value:20}]},math:{id:"equation",kind:"math",x:30,y:90,w:500,h:90,tex:"x^2+y^2=r^2",label:"Equation of a circle"}};
export function visualGuide(topic="quickstart",kind){
 if(!topics.includes(topic))throw Error("Unknown visual guide topic");if(kind){if(topic!=="document"||!kinds[kind])throw Error("Element kind requires document topic");return {topic,description:"Exact schema for one element kind: "+kind,schema:z.toJSONSchema(kinds[kind]),...(examples[kind]?{example:examples[kind]}:{})}}
 return {topic,description:help[topic],...(schemas[topic]?{schema:z.toJSONSchema(schemas[topic])}:{}),...(topic==="quickstart"?{example:{plan:{title:"Illustrative comparison",summary:"Example values only",takeaway:"B is larger",intent:"compare",items:[{id:"a",label:"A",value:"10"},{id:"b",label:"B",value:"20"}]}}}:{})}
}
