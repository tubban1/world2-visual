import {typography} from "./themes.mjs";
// Advisory geometry/density checks, not a subjective beauty score.
const chars=s=>Array.from(s??"").reduce((n,c)=>n+(/[\u2e80-\uffff]/u.test(c)?2:1),0);
function textLabel(e){return e.kind==="text"?e.text:e.kind==="shape"?e.label:null}
export function inspectComposition(d){
 const warnings=[],seen=new Set();const add=(code,ids,message)=>{let key=code+ids.join("|");if(!seen.has(key)){seen.add(key);warnings.push({code,ids,message})}};
 const layouts=d.steps.length?d.steps.map(s=>d.elements.filter(e=>s.show.includes(e.id)).map(e=>({...e,...(s.moves.find(m=>m.id===e.id)??{})}))):[d.elements];
 let peak=0,peakChars=0;
 for(const visible of layouts){
 const texts=visible.filter(e=>textLabel(e)),major=visible.filter(e=>["chart","engine","units"].includes(e.kind));
 peak=Math.max(peak,texts.length);peakChars=Math.max(peakChars,texts.reduce((n,e)=>n+chars(textLabel(e)),0));
 for(const e of texts){let font=e.kind==="text"?(e.role?typography[e.role]:e.size):Math.min(25,e.h*.28),capacity=Math.max(1,Math.floor(e.w/(font*.55)))*Math.max(1,Math.floor(e.h/(font*1.18)));
 if(chars(textLabel(e))>capacity*1.15)add("text_fit",[e.id],"Text may need more room: "+e.id);
 if(font/d.canvas.width<.021)add("small_text",[e.id],"Small label at normal reading width: "+e.id);}
 const boxes=[...texts,...major];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){let a=boxes[i],b=boxes[j],area=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));if(area>Math.min(a.w*a.h,b.w*b.h)*.18)add("overlap",[a.id,b.id],"Check overlapping content: "+a.id+" / "+b.id);}
 }
 if(peak>16||peakChars>650)add("density",[],"High visible text density; move secondary explanation into details or story steps.");
 const duplicate=d.elements.filter(e=>e.kind==="text"&&e.text.trim()===d.title.trim());if(duplicate.length)add("duplicate_title",duplicate.map(e=>e.id),"Title repeats in the canvas; use the space for the takeaway.");
 return {peakVisibleLabels:peak,peakWeightedCharacters:peakChars,warnings:warnings.slice(0,12)};
}
