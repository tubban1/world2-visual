import {inspectComposition} from "./quality.mjs";
import {validateComposition} from "./composition.mjs";
// Opt-in only: independent static text boxes. Never move chart labels, arrows, evidence relations or story geometry.
const intersects=(a,b)=>a.x<b.x+b.w+6&&b.x<a.x+a.w+6&&a.y<b.y+b.h+6&&b.y<a.y+a.h+6;
export function safeRepair(input){
 const document=structuredClone(input),before=inspectComposition(document),changes=[];
 if(document.steps.length||document.elements.some(e=>e.kind!=="text"||e.refs.length)){return {document,report:{before:before.warnings.length,after:before.warnings.length,changes,scope:"skipped_relationships_or_story"}};}
 for(const warning of before.warnings.filter(w=>w.code==="overlap")){
  const e=document.elements.find(e=>e.id===warning.ids[1]);if(!e)continue;
  const others=document.elements.filter(q=>q.id!==e.id);if(!others.some(q=>intersects(e,q)))continue;
  const from={x:e.x,y:e.y};const choices=[];
  for(let d=8;d<=64;d+=8)for(const [dx,dy] of [[0,d],[0,-d],[d,0],[-d,0]]){const a={...e,x:e.x+dx,y:e.y+dy};if(a.x>=0&&a.y>=0&&a.x+a.w<=document.canvas.width&&a.y+a.h<=document.canvas.height&&!others.some(q=>intersects(a,q)))choices.push(a);}
  if(choices.length){const a=choices[0];e.x=a.x;e.y=a.y;changes.push({id:e.id,from,to:{x:e.x,y:e.y}});}
 }
 const after=inspectComposition(document);
 if(after.warnings.length>=before.warnings.length)return {document:input,report:{before:before.warnings.length,after:before.warnings.length,changes:[],scope:"no_safe_improvement"}};
 return {document:validateComposition(document),report:{before:before.warnings.length,after:after.warnings.length,changes,scope:"independent_text_only"}};
}
