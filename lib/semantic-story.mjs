import {z} from "zod";
const id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/);
export const semanticSchema=z.object({timings:z.array(z.number().finite().min(0).max(180)).min(2).max(64).optional(),events:z.array(z.object({step:z.number().int().min(0).max(7),at:z.string().min(1).max(120),id,action:z.enum(["reveal","emphasize","move"]),x:z.number().min(0).max(1600).optional(),y:z.number().min(0).max(1600).optional()}).strict()).min(1).max(40)}).strict();
export function compileSemantic(raw,doc,rate=1){
 const {events,timings}=semanticSchema.parse(raw),cues=[],durationByStep=[],resolved=[];let duration=0;
 for(const s of doc.steps){const text=s.note||s.title;const count=(text.match(/[\u3400-\u9fff]|[\p{L}\p{N}]+/gu)||[]).length;const d=Math.max(3,Math.min(24,count/(doc.language==="zh"?3.6:2.4)/rate+.8));cues.push(duration);durationByStep.push(d);duration+=d;}
 const positions=new Map(),last=new Map();
 for(const e of events){const s=doc.steps[e.step],element=doc.elements.find(n=>n.id===e.id);if(!s||!element||!s.show.includes(e.id))throw Error("Semantic cue references missing or hidden element: "+e.id);const note=s.note||s.title,from=last.get(e.step)??0,index=note.toLocaleLowerCase().indexOf(e.at.toLocaleLowerCase(),from);if(index<0)throw Error("Cue phrase missing or out of order: "+e.at);last.set(e.step,index);const time=cues[e.step]+durationByStep[e.step]*index/Math.max(1,note.length);if(e.action==="move"&&(!Number.isFinite(e.x)||!Number.isFinite(e.y)||e.x+element.w>doc.canvas.width||e.y+element.h>doc.canvas.height))throw Error("Semantic move outside canvas");if(e.action!=="move"&&(e.x!==undefined||e.y!==undefined))throw Error("Coordinates only allowed for move");const key=e.step+":"+e.id+":"+e.action;if(positions.has(key)&&e.action==="reveal")throw Error("Duplicate reveal");positions.set(key,true);resolved.push({...e,time,character:index});}
 const segments=[];
 for(let step=0;step<doc.steps.length;step++){const text=doc.steps[step].note||doc.steps[step].title;const indexes=[...new Set([0,...resolved.filter(e=>e.step===step).map(e=>e.character),text.length])].sort((a,b)=>a-b);for(let i=1;i<indexes.length;i++){const a=indexes[i-1],b=indexes[i],part=text.slice(a,b);if(!part.trim())continue;segments.push({step,start:cues[step]+durationByStep[step]*a/text.length,end:cues[step]+durationByStep[step]*b/text.length,text:part.trim()});}}
 if(timings){if(timings.length!==segments.length+1||timings[0]!==0||timings.some((t,i)=>i&&t-timings[i-1]<.1))throw Error("Explicit timings require one increasing boundary per narration segment plus the final end (start 0)");const old=segments.map(s=>({...s}));const map=t=>{const i=old.findIndex(s=>t>=s.start-1e-8&&t<s.end-1e-8);if(i<0)return t>=duration?timings.at(-1):timings[0];const a=old[i];return timings[i]+(timings[i+1]-timings[i])*(t-a.start)/(a.end-a.start)};for(const e of resolved)e.time=map(e.time);for(let i=0;i<cues.length;i++){const j=old.findIndex(s=>s.step===i);cues[i]=timings[j]}for(let i=0;i<segments.length;i++){segments[i].start=timings[i];segments[i].end=timings[i+1]}duration=timings.at(-1);}
 return {duration,cues,events:resolved,segments,timingSource:timings?"explicit":"estimated"};
}
export function semanticState(compiled,doc,step,time){
 const local=compiled.events.filter(e=>e.step===step),state=new Map();
 for(const e of doc.elements){const pos=doc.steps[step].moves.find(m=>m.id===e.id)??e;state.set(e.id,{x:pos.x,y:pos.y,opacity:1,emphasize:false})}
 for(const e of local){const v=state.get(e.id);if(e.action==="reveal"){v.opacity=Math.min(1,Math.max(0,(time-e.time)/.35));}else if(e.action==="emphasize"){v.emphasize=time>=e.time&&time<e.time+.8;}else if(time>=e.time){const p=Math.min(1,(time-e.time)/.45);v.x+=(e.x-v.x)*p;v.y+=(e.y-v.y)*p;}}
 return state;
}

export function segmentAt(compiled,time){const index=compiled.segments.findIndex(s=>time>=s.start-1e-8&&time<s.end-1e-8);if(index>=0)return index;return Math.max(0,compiled.segments.findLastIndex(s=>time>=s.start));}
