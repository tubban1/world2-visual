// Author-created vector illustrations are explanatory sketches, not measurements.
// Semantic text and quantitative marks remain independently compiled.
import {z} from "zod";
import {artSchema,validateArt,contrast,mixColor} from "./creative.mjs";
import {scenePartSchema,validateSceneArt} from "./scene-art.mjs";
export const illustrationSchema=z.object({
 source:z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,39}$/),
 subject:z.string().trim().min(1).max(80),
 parts:z.array(scenePartSchema).min(2).max(16)
}).strict();
// A flat typed transport grammar: the renderer's discriminated geometry and
// positional tuples remain behind the strict domain boundary.
const coord=z.number().min(0).max(100),extent=z.number().min(1).max(100);
const point=z.array(coord).length(2);
const command=z.object({op:z.enum(["M","L","Q","C","Z"]),to:point.optional(),control:point.optional(),control2:point.optional()}).strict();
const part=z.looseObject({
 id:z.string().min(1).max(48),
 kind:z.enum(["rect","ellipse","vector","actor"]),
 role:z.enum(["environment","object","actor"]),
 x:coord,y:coord,w:extent,h:extent,
 color:z.string().optional().describe("Hex fill color, or none. Not fill."),
 opacity:z.number().min(.1).max(1).optional(),
 stroke:z.string().optional(),strokeWidth:z.number().min(0).max(3).optional(),
 radius:z.number().min(0).max(25).optional(),
 commands:z.array(command).min(2).max(40).optional(),
 paint:z.record(z.string(),z.unknown()).optional(),
 clipTo:z.string().optional()
}).describe("One scene part. Required id, kind, role, x, y, w, h; no width/height/fill/type aliases. All coordinates 0–100; commands are relative to the part box. Vector requires commands, actor requires full figure fields.");
export const compactIllustrationSchema=z.object({
 source:illustrationSchema.shape.source.describe("Existing source ID, e.g. s1."),
 subject:illustrationSchema.shape.subject.describe("Exact phrase in the selected source; for Story beats it must occur in the corresponding fact quote."),
 parts:z.array(part).min(2).max(16)
}).strict();
// Only semantic palette tones may be adjusted for readable contrast.
// The artist's actual geometry colors, paper, ink, facts and composition are
// unchanged. Every adjustment is returned in a deterministic receipt.
export function prepareExplanationArt(raw,mode){
 const art=structuredClone(raw??defaultArt(mode)),adjustments=[];
 if(contrast(art.paper,art.ink)<4.5)throw Error("Canvas paper "+art.paper+" / ink "+art.ink+" contrast "+contrast(art.paper,art.ink).toFixed(2)+":1; choose ink with at least 4.5:1 contrast. Keep the authored scene colors.");
 for(const [key,color] of Object.entries(art.palette??{})){
  if(contrast(art.paper,color)>=4.5)continue;
  let best=null;
  for(const target of ["#000000","#FFFFFF"]){
   if(contrast(art.paper,target)<4.5)continue;
   let lo=0,hi=1;
   for(let i=0;i<20;i++){const mid=(lo+hi)/2;if(contrast(art.paper,mixColor(color,target,mid))>=4.5)hi=mid;else lo=mid;}
   const value=mixColor(color,target,hi);
   if(contrast(art.paper,value)>=4.5&&(!best||hi<best.t))best={value,t:hi};
  }
  if(!best)throw Error("Cannot find readable tone "+key);
  art.palette[key]=best.value;
  adjustments.push({tone:key,requested:color,rendered:best.value,before:contrast(art.paper,color),after:contrast(art.paper,best.value)});
 }
 validateArt(art);return {art,adjustments};
}
export const explanationArtSchema=artSchema;
export function illustrationMap(m){
 const out=new Map(),key=s=>s.normalize("NFC").toLowerCase().trim();
 if(m.illustrations.reduce((n,a)=>n+a.parts.length,0)>96)throw Error("Explain: total illustration budget is 96 scene parts");
 for(const a of m.illustrations){
  const src=m.sources.find(s=>s.id===a.source);
  if(!src||!key(src.excerpt).includes(key(a.subject)))throw Error("Explain: illustration subject must be an exact phrase in its supplied source");
  if(out.has(key(a.subject)))throw Error("Explain: duplicate illustration subject");
  validateSceneArt({kind:"sceneGroup",w:180,h:140,parts:a.parts});
  out.set(key(a.subject),a);
 }
 return out;
}
export const artKey=s=>s.normalize("NFC").toLowerCase().trim();
export const defaultArt=mode=>({
 paper:mode==="brief"?"#FAF6ED":mode==="story"?"#F3F5F0":"#F3F7FA",
 ink:mode==="brief"?"#202A30":mode==="story"?"#19372D":"#173247",
 font:"system",texture:"none",
 palette:mode==="brief"?{green:"#17634D",blue:"#315C84",amber:"#87501E",muted:"#59616A",violet:"#6A438D",red:"#A13642"}:mode==="story"?{green:"#17634D",blue:"#345D80",amber:"#87501E",muted:"#4D6259"}:{green:"#14634F",blue:"#285E9D",amber:"#80501D",muted:"#4E6471"}
});
export const artSourceDetail={en:"Schematic interpretation of the cited subject; the source does not establish depicted geometry, scale or exact appearance.",zh:"对引用主题的示意表达；来源并不证实插图中的几何形状、比例或真实外观。",de:"Schematische Darstellung des zitierten Themas; die Quelle belegt weder Geometrie noch Massstab oder genaues Aussehen.",fr:"Interprétation schématique du sujet cité ; la source ne vérifie ni la géométrie, ni l’échelle, ni l’apparence exacte."};
export const artNotice={
 en:"Illustrations are schematic, not measured depictions.",
 zh:"插图为示意表达，并非实测图像。",
 de:"Schematische Illustrationen, keine Messdarstellungen.",
 fr:"Illustrations schématiques, non mesurées."
};
