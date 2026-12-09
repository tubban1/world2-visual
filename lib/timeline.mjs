import {z} from "zod";
const seconds=z.number().finite().min(0).max(180);
const frame=z.object({at:seconds,x:z.number().finite().min(0).max(1600),y:z.number().finite().min(0).max(1600),opacity:z.number().min(0).max(1).default(1),ease:z.enum(["linear","smooth"]).default("linear")}).strict();
export const timelineSchema=z.object({duration:seconds.min(.2),cues:z.array(seconds).min(2).max(8),tracks:z.array(z.object({id:z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),frames:z.array(frame).min(2).max(24)}).strict()).min(1).max(24),repeat:z.boolean().default(false)}).strict();
export function validateTimeline(t,doc){
 const elements=new Map(doc.elements.map(e=>[e.id,e])),seen=new Set();
 if(t.cues.length!==doc.steps.length||t.cues[0]!==0||t.cues.some((x,i)=>x>=t.duration||i>0&&x<=t.cues[i-1]))throw Error("Timeline cues must match story steps, start at zero and increase before duration");
 for(const track of t.tracks){const e=elements.get(track.id);if(!e||seen.has(track.id))throw Error("Invalid timeline track: "+track.id);seen.add(track.id);
 const f=track.frames;if(f[0].at!==0||f.at(-1).at!==t.duration||f.some((p,i)=>i>0&&p.at<=f[i-1].at||p.x+e.w>doc.canvas.width+.001||p.y+e.h>doc.canvas.height+.001))throw Error("Timeline keyframes must span duration in order and fit canvas: "+track.id)}
 return t;
}
export function sampleTrack(track,time){
 const frames=track.frames;if(time<=frames[0].at)return {...frames[0]};if(time>=frames.at(-1).at)return {...frames.at(-1)};
 let i=frames.findIndex(f=>f.at>=time),a=frames[i-1],b=frames[i],p=(time-a.at)/(b.at-a.at);if(b.ease==="smooth")p=p*p*(3-2*p);
 return {at:time,x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,opacity:a.opacity+(b.opacity-a.opacity)*p};
}
export function cueAt(t,time){let i=t.cues.findIndex(c=>c>time);return i===-1?t.cues.length-1:Math.max(0,i-1)}
