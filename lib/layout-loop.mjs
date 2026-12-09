import {validateComposition} from "./composition.mjs";
import {inspectComposition} from "./quality.mjs";
export const variants=[{name:"compact",scale:.88},{name:"balanced",scale:1},{name:"spacious",scale:1.18}];
export function resizeSemantic(doc,scale){
 if(scale===1)return validateComposition(doc);
 const H=Math.round(doc.canvas.height*scale);
 if(H<360||H>1600)return null;
 const mapped=new Map();
 let elements=doc.elements.map(e=>{let h=Math.max(8,Math.round(e.h*scale*100)/100),y=Math.max(0,Math.min(H-h,Math.round(e.y*scale*100)/100));mapped.set(e.id,{...e,y,h});return mapped.get(e.id)});
 const steps=doc.steps.map(s=>({...s,moves:s.moves.map(m=>({...m,y:Math.max(0,Math.min(H-mapped.get(m.id).h,Math.round(m.y*scale*100)/100))}))}));
 try{return validateComposition({...doc,canvas:{...doc.canvas,height:H},elements,steps})}catch{return null}
}
export function planReview(doc){
 const candidates=variants.map(v=>({...v,scale:v.name==="compact"?Math.max(v.scale,360/doc.canvas.height):v.name==="spacious"?Math.min(v.scale,1600/doc.canvas.height):1})).filter(v=>v.name==="balanced"||Math.abs(v.scale-1)>.01).map(v=>({...v,document:resizeSemantic(doc,v.scale)})).filter(v=>v.document);
 const ranked=candidates.map(v=>{let q=inspectComposition(v.document),counts=q.warnings.reduce((a,w)=>(a[w.code]=(a[w.code]??0)+1,a),{});let score=(counts.text_fit??0)*30+(counts.overlap??0)*40+(counts.small_text??0)*8+q.warnings.length+Math.abs(v.scale-1)*2;return {name:v.name,scale:v.scale,score,warnings:q.warnings.length}});
 ranked.sort((a,b)=>a.score-b.score||Math.abs(a.scale-1)-Math.abs(b.scale-1));
 return {variants:ranked,estimatedChoice:ranked[0]?.name??"balanced"};
}
