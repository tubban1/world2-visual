// Author-created vector illustrations are explanatory sketches, not measurements.
// Semantic text and quantitative marks remain independently compiled.
import {z} from "zod";
import {artSchema,validateArt} from "./creative.mjs";
import {scenePartSchema,validateSceneArt} from "./scene-art.mjs";
export const illustrationSchema=z.object({
 source:z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,39}$/),
 subject:z.string().trim().min(1).max(80),
 parts:z.array(scenePartSchema).min(2).max(12)
}).strict();
export const explanationArtSchema=artSchema;
export function illustrationMap(m){
 const out=new Map(),key=s=>s.normalize("NFC").toLowerCase().trim();
 validateArt(m.art);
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
export const artNotice={
 en:"Illustrations are schematic, not measured depictions.",
 zh:"插图为示意表达，并非实测图像。",
 de:"Schematische Illustrationen, keine Messdarstellungen.",
 fr:"Illustrations schématiques, non mesurées."
};
