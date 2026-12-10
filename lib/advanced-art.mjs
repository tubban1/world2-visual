import {z} from "zod";
import {seedRandom} from "./creative.mjs";
import {sameTopology,morphCommands} from "./motion-primitives.mjs";
const n=(a,b)=>z.number().finite().min(a).max(b),id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/),pt=z.tuple([n(0,100),n(0,100)]),label=z.string().trim().min(1).max(100);
const cmd=z.discriminatedUnion("op",[z.object({op:z.literal("M"),to:pt}).strict(),z.object({op:z.literal("L"),to:pt}).strict(),z.object({op:z.literal("Q"),control:pt,to:pt}).strict(),z.object({op:z.literal("C"),control:pt,control2:pt,to:pt}).strict(),z.object({op:z.literal("Z")}).strict()]);
const commands=z.array(cmd).min(3).max(64);
export const physicsSchema=z.discriminatedUnion("type",[
 z.object({type:z.literal("diffusion"),diffusivity:n(.02,.24).default(.15),steps:z.number().int().min(1).max(96).default(64),sources:z.array(z.object({at:pt,radius:n(2,18),amount:n(.1,1)}).strict()).min(1).max(6),fiber:n(0,.8).default(.45),phase:n(0,1).default(1),animate:z.boolean().default(false)}).strict(),
 z.object({type:z.literal("lighting"),roughness:n(.12,1).default(.45),metalness:n(0,1).default(.2),lightAngle:n(-180,180).default(-45),elevation:n(15,80).default(50),relief:n(0,.8).default(.3),phase:n(0,1).default(0),animate:z.boolean().default(false)}).strict()
]);
const joint=z.object({id,parent:id.optional(),length:n(1,65),angle:n(-180,180),width:n(1,20),color:hex,outline:hex.optional()}).strict();
const frame=z.object({at:n(0,1),angles:z.array(z.object({joint:id,angle:n(-180,180)}).strict()).min(1).max(24)}).strict();
export const rigFields={label,root:pt,animate:z.boolean().default(true),phase:n(0,1).default(0),showJoints:z.boolean().default(false),joints:z.array(joint).min(2).max(24),frames:z.array(frame).min(2).max(12),skin:z.array(z.object({joint:id,at:pt,w:n(2,65),h:n(2,65),shape:z.enum(["ellipse","rect","vector"]),commands:commands.optional(),color:hex,outline:hex.optional()}).strict()).max(24).default([])};
export const glyphMorphFields={label,fromLabel:label,toLabel:label,color:hex,from:commands,to:commands,phase:n(0,1).default(0),animate:z.boolean().default(true)};
export function pathCheck(cs){let open=false,draw=false;for(const c of cs??[]){if(c.op==="M")open=true;else if(!open)throw Error("Outline requires open subpath");else if(c.op==="Z")open=false;else draw=true}if(!draw)throw Error("Outline needs drawing commands")}
export function validateAdvanced(e){
 if(e.kind==="material_surface"&&e.physics){if(e.physics.type==="diffusion"&&e.material!=="ink")throw Error("Diffusion requires ink material");if(e.physics.type==="lighting"&&e.material==="ink")throw Error("Use diffusion for ink");}
 if(e.kind==="glyphMorph"){pathCheck(e.from);pathCheck(e.to);if(!sameTopology(e.from,e.to)||e.w<100||e.h<100)throw Error("Glyph outlines must have identical command topology");}
 if(e.kind==="rig"){if(e.w<160||e.h<160)throw Error("Rig area too small");const ids=new Set();for(const j of e.joints){if(ids.has(j.id)||j.parent&&!ids.has(j.parent))throw Error("Rig parents must precede children; unique joint IDs");ids.add(j.id)}if(e.frames[0].at!==0||e.frames.at(-1).at!==1||e.frames.some((f,i)=>i&&f.at<=e.frames[i-1].at))throw Error("Rig frames must span 0 to 1 in order");for(const f of e.frames){if(new Set(f.angles.map(a=>a.joint)).size!==e.joints.length||f.angles.length!==e.joints.length||f.angles.some(a=>!ids.has(a.joint)))throw Error("Each pose must specify every joint exactly once");}for(const s of e.skin){if(!ids.has(s.joint)||s.at[0]+s.w>100||s.at[1]+s.h>100)throw Error("Invalid skin part");if(s.shape==="vector")pathCheck(s.commands);else if(s.commands)throw Error("Skin commands require vector");}
 // Conservative swept envelope: root-to-leaf length plus skin radius. Keep all poses inside the rig's clipped local frame instead of extrapolating outside canvas.
 }
}
export const advancedAnimated=e=>e.kind==="rig"&&e.animate||e.kind==="glyphMorph"&&e.animate||e.kind==="material_surface"&&e.physics?.animate;
export function rigPose(e,t){t=Math.max(0,Math.min(1,t));const b=e.frames.findIndex(f=>f.at>=t),f1=e.frames[Math.max(0,b-1)],f2=e.frames[b],u=f2.at===f1.at?0:(t-f1.at)/(f2.at-f1.at),q=u*u*(3-2*u),angles=new Map(f1.angles.map(a=>[a.joint,a.angle+(f2.angles.find(x=>x.joint===a.joint).angle-a.angle)*q])),out=new Map();for(const j of e.joints){const p=out.get(j.parent),start=p?p.end:e.root,angle=(p?.angle??0)+j.angle+angles.get(j.id),a=angle*Math.PI/180,end=[start[0]+Math.cos(a)*j.length,start[1]+Math.sin(a)*j.length];out.set(j.id,{...j,start,end,angle})}return [...out.values()]}
export const glyphAt=(e,t)=>morphCommands(e.from,e.to,e.animate?Math.max(0,Math.min(1,t)):e.phase);
const S=48,cache=new WeakMap();
export function diffusionAt(p,t){let snapshots=cache.get(p);if(!snapshots){const rnd=seedRandom(4711),fib=Array.from({length:S*S},()=>1-p.fiber*rnd()),a=new Float64Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)for(const s of p.sources){const d=Math.hypot((x+.5)*100/S-s.at[0],(y+.5)*100/S-s.at[1])/s.radius;a[y*S+x]+=s.amount*Math.exp(-d*d*3);}snapshots=[a];for(let k=0;k<p.steps;k++){const prev=snapshots[k],next=prev.slice();for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;let delta=0;for(const j of [x>0?i-1:i,x<S-1?i+1:i,y>0?i-S:i,y<S-1?i+S:i])delta+=Math.min(fib[i],fib[j])*(prev[j]-prev[i]);next[i]=prev[i]+p.diffusivity*delta;}snapshots.push(next)}cache.set(p,snapshots)}const k=(p.animate?Math.max(0,Math.min(1,t)):p.phase??1)*p.steps,i=Math.floor(k),q=k-i,b=snapshots[Math.min(p.steps,i+1)];return snapshots[i].map((v,j)=>v+(b[j]-v)*q)}
// Scalar bounded pigment diffusion with conservative flux at closed boundaries; no claim of calibrated paper capillarity.
export function materialRaster(e,t=0){
 const p=e.physics,r=seedRandom(e.seed),pixels=new Uint8ClampedArray(S*S*4),ink=p.type==="diffusion"?diffusionAt(p,t):null,clamp=v=>Math.max(0,Math.min(1,v)),toRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const base=toRgb(e.color),paper=toRgb(e.highlight),lightAngle=(p.lightAngle??0)+(p.animate?t*100:(p.phase??0)*100),az=lightAngle*Math.PI/180,el=(p.elevation??45)*Math.PI/180,L=[Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)],H=[L[0],L[1],L[2]+1],hm=Math.hypot(...H),half=H.map(v=>v/hm);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,u=(x+.5)/S*2-1,v=(y+.5)/S*2-1,noise=(r()-.5)*e.grain;let rgb;
 if(ink){const alpha=clamp(1-Math.exp(-ink[i]*4.5));rgb=base.map((c,k)=>paper[k]*(1-alpha)+c*alpha+noise*9);}
 else{const relief=p.relief,fx=e.material==="silk"?Math.sin(u*8+v*3)*relief:e.material==="metal"?Math.sin(v*70)*relief*.12:noise*relief*.3,fy=e.material==="silk"?Math.sin(u*8+v*3)*relief*.45:noise*relief*.3,N=[-u*.45-fx,-v*.45-fy,1],m=Math.hypot(...N);N.forEach((v,i)=>N[i]=v/m);const dot=a=>Math.max(0,N.reduce((n,v,i)=>n+v*a[i],0)),diff=dot(L),nh=dot(half),a2=p.roughness**4,ggx=a2/(Math.PI*(nh*nh*(a2-1)+1)**2),spec=clamp(ggx*.14*diff)*(0.15+.85*e.gloss);rgb=base.map(c=>c*(.20+.73*diff*(1-p.metalness*.45))+255*spec*(.25+.75*p.metalness)+noise*12);}
 pixels.set([...rgb.map(c=>Math.max(0,Math.min(255,Math.round(c)))),255],i*4);
 }return {size:S,pixels};
}
