import {z} from "zod";
import {compositionSchema,editSchema} from "./composition.mjs";
import {planSchema} from "./planner.mjs";
import {storySchema,explorerSchema} from "./presentation.mjs";
export const topics=["quickstart","plan","document","story","explorer","math","quality","edits"];
const schemas={plan:planSchema,document:compositionSchema,story:storySchema,explorer:explorerSchema,edits:z.array(editSchema).max(32)};
const help={
 quickstart:"Choose brief for a visual claim, story for an explanation, explorer for changing assumptions. Supply exactly one plan or document. Use plan for semantic automatic layout; document for precise mixed-media composition. Use synthetic labels only for hypothetical data. Do not invent evidence. Read relevant guide topics before advanced creation.",
 plan:"Automatic composition: title, summary, takeaway, intent, 2–8 items; explicit links only. See schema.",
 document:"One coordinate canvas. Stable element IDs and source refs; elements use typed kinds. Formula and function elements are safe structured inputs; read math. Keep labels sparse. See schema.",
 story:"At least two document steps. For paced narration use device voice where supported. For semantic animation use semantic.events: each zero-based step, literal at phrase in its note, target id and reveal/emphasize/move action. Silent playback estimates phrase timing. Device voice splits narration at cue boundaries, waits for local speech completion, and falls back to captions if no local voice. This is chunk-level synchronization, not word-level forced alignment. Manual timeline and semantic events are mutually exclusive.",
 explorer:"Explicit bounded inputs and ordered arithmetic formulas; bind calculated values to elements. Missing or undefined values stay undefined. Bind a direct bounded variable to a function coefficient with field:plotParam and parameter:a,b,c,d. See schema.",
 math:"kind math: tex (bounded safe TeX), human-readable label, size, geometry. MathJax renders SVG; no macros, URL, HTML or external resources. kind function: plot.family polynomial (a*x²+b*x+c), sin/cos/exp/log/reciprocal (a*f(b*x+c)+d), domain/range ascending pairs, label, samples 40–400. Undefined/clipped values break the curve. No JavaScript or arbitrary expression evaluation.",
 quality:"Review returned quality.warnings, revise document via edits or regenerate. Overlap and clearance are geometric estimates, not subjective quality or fact verification. Preserve values and provenance. Keep deliberate overlays intact. Optional top-level repair:safe on an explicit brief document only moves independent unreferenced text boxes within 64 canvas units when measured overlap warnings decrease; returns repairReport. It never rewrites labels or moves linked diagrams.",
 edits:"Apply move, text or tone edits to the existing document; validate the complete result."
};
export function visualGuide(topic="quickstart"){if(!topics.includes(topic))throw Error("Unknown visual guide topic");return {topic,description:help[topic],...(schemas[topic]?{schema:z.toJSONSchema(schemas[topic])}:{})}}
