import {z} from "zod";
import {seedRandom,contrast} from "./creative.mjs";
const n=(a,b)=>z.number().finite().min(a).max(b),i=(a,b)=>n(a,b).int(),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/),point=z.tuple([n(0,100),n(0,100)]);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fmt=v=>+v.toFixed(3);
export const velocitySchema=z.discriminatedUnion("type",[
 z.object({type:z.literal("curl"),frequency:n(.5,4).default(1.5)}).strict(),
 z.object({type:z.literal("vortex"),center:point.default([50,50]),pull:n(-.5,.5).default(0)}).strict(),
 z.object({type:z.literal("drift"),angle:n(-360,360).default(0),turbulence:n(0,1).default(.35)}).strict()
]);
export const particleFields={role:z.literal("decorative").default("decorative"),label:z.string().trim().min(1).max(100),velocity:velocitySchema,count:i(12,220),seed:i(0,2147483647).default(1),colors:z.array(hex).min(1).max(8),radius:n(.6,5).default(2),speed:n(.1,2).default(.6),trail:i(0,10).default(5),opacity:n(.1,1).default(.85)};
export const brushFields={role:z.literal("decorative").default("decorative"),label:z.string().trim().min(1).max(100),points:z.array(z.object({at:point,pressure:n(.08,1)}).strict()).min(2).max(24),color:hex,width:n(2,85),wetness:n(0,1).default(.5),grain:n(0,1).default(.4),seed:i(0,2147483647).default(1)};
export const typeArtSchema=z.object({family:z.enum(["system","serif","mono","condensed","rounded"]).optional(),leading:n(1.02,1.65).default(1.18),italic:z.boolean().default(false),tracking:n(-.04,.24).default(0),motion:z.object({type:z.enum(["wave","assemble"]),amplitude:n(0,12).default(6),cycles:n(.5,3).default(1)}).strict().optional(),stroke:hex.optional(),strokeWidth:n(0,2).default(0),fill:hex.optional(),background:hex.optional(),shadow:z.object({color:hex,x:n(-5,5),y:n(-5,5)}).strict().optional()}).strict();
export const figureFields={label:z.string().trim().min(1).max(100),skin:hex,clothing:hex,ink:hex,hair:hex,head:n(.75,1.2).default(1),expression:z.enum(["smile","curious","surprised","neutral"]).default("neutral"),hairStyle:z.enum(["crop","bob","none"]).default("crop"),arms:z.tuple([point,point]),feet:z.tuple([point,point])};
export const bubbleFields={text:z.string().trim().min(1).max(160),paper:hex,ink:hex,tail:z.enum(["left","right","bottom","none"]).default("bottom"),size:n(14,40).default(22)};
export function validateExpressive(e){if(["particles","brush"].includes(e.kind)&&(e.refs.length||e.detail))throw Error("Decorative art cannot carry source references or factual detail");if(e.kind==="particles"&&(e.w<100||e.h<100))throw Error("Particle area too small");if(e.kind==="brush"&&(e.w<80||e.h<80||e.width>Math.min(e.w,e.h)*.4||e.points.every(p=>p.at[0]===e.points[0].at[0]&&p.at[1]===e.points[0].at[1])))throw Error("Invalid brush geometry");if(e.kind==="bubble"&&contrast(e.paper,e.ink)<4.5)throw Error("Bubble text requires 4.5:1 contrast");if(e.kind==="figure"&&(e.w<100||e.h<150))throw Error("Figure requires 100 × 150 minimum");if(e.kind==="bubble"&&(e.w<100||e.h<70))throw Error("Bubble requires 100 × 70 minimum");}
// Fixed-step integration of a bounded velocity field. Seeded trajectories cached per immutable
// element; no wall clock, random frame advancement, or forward-only state. Seek and export sample
// identical trajectories. Clamp at local edges rather than teleport/wrap.
const cache=new WeakMap(),STEPS=240;
export function velocityAt(f,x,y,t){
 if(f.type==="curl"){let k=TAU*f.frequency,phase=.9*t;return [Math.sin(k*y+phase)*Math.cos(k*x-phase),-Math.cos(k*y+phase)*Math.sin(k*x-phase)]}
 if(f.type==="vortex"){let dx=x-f.center[0]/100,dy=y-f.center[1]/100,r=Math.max(.12,Math.hypot(dx,dy));return [(-dy-f.pull*dx)/r,(dx-f.pull*dy)/r]}
 const a=f.angle*Math.PI/180;return [Math.cos(a)+f.turbulence*Math.sin(TAU*y+t),Math.sin(a)+f.turbulence*Math.cos(TAU*x-t)]
}
function tracks(e){if(cache.has(e))return cache.get(e);const r=seedRandom(e.seed),data=[];for(let j=0;j<e.count;j++){let x=.04+.92*r(),y=.04+.92*r();const a=[[x,y]],v=.012*e.speed*(.65+.7*r());for(let k=1;k<=STEPS;k++){const t=k/STEPS*TAU,[vx,vy]=velocityAt(e.velocity,x,y,t),[ux,uy]=velocityAt(e.velocity,clamp(x+vx*v/2,.02,.98),clamp(y+vy*v/2,.02,.98),t);x=clamp(x+ux*v,.02,.98);y=clamp(y+uy*v,.02,.98);a.push([x,y])}data.push({a,radius:e.radius*(.55+.45*r()),color:e.colors[j%e.colors.length]})}cache.set(e,data);return data}
export function particlesAt(e,progress){const t=clamp(progress,0,1)*STEPS,k=Math.floor(t),q=t-k,m=e.radius+2,w=e.w-2*m,h=e.h-2*m;return tracks(e).map(({a,radius,color})=>{const pos=j=>{const p=a[clamp(j,0,STEPS)];return [fmt(m+p[0]*w),fmt(m+p[1]*h)]};const p=pos(k),b=pos(k+1),x=fmt(p[0]+(b[0]-p[0])*q),y=fmt(p[1]+(b[1]-p[1])*q);return {x,y,radius,color,trail:e.trail?[...Array.from({length:e.trail},(_,i)=>pos(k-(e.trail-i)*2)),[x,y]]:[]}})}
// Pressure-dependent bristles; a seeded dry-brush/diffuse wash approximation, not a fluid solver.
// Interpolate pressure and position together with bounded Catmull-Rom sampling.
function smoothStroke(e){
 const pad=e.width*.5+3,w=e.w-2*pad,h=e.h-2*pad,raw=e.points.map(p=>({x:pad+p.at[0]*w/100,y:pad+p.at[1]*h/100,p:p.pressure})),out=[];
 const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let k=0;k<raw.length-1;k++){const a=raw[Math.max(0,k-1)],b=raw[k],c=raw[k+1],d=raw[Math.min(raw.length-1,k+2)];for(let j=0;j<8;j++){const t=j/8;out.push({x:clamp(cat(a.x,b.x,c.x,d.x,t),pad,e.w-pad),y:clamp(cat(a.y,b.y,c.y,d.y,t),pad,e.h-pad),p:clamp(cat(a.p,b.p,c.p,d.p,t),.08,1)})}}out.push(raw.at(-1));return out;
}
const pathOf=points=>points.map((p,i)=>(i?"L":"M")+fmt(p[0])+" "+fmt(p[1])).join(" ");
export function brushStrokes(e){const random=seedRandom(e.seed),pts=smoothStroke(e),normal=pts.map((p,k)=>{const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)],dx=b.x-a.x,dy=b.y-a.y,L=Math.max(.001,Math.hypot(dx,dy));return [-dy/L,dx/L]}),strokes=[],washes=[];
 for(let j=0;j<28;j++){const offset=(j/27-.5)*e.width,phase=random()*TAU,opacity=(.2+.45*(1-e.grain*random()))*(1-.25*e.wetness),points=pts.map((p,k)=>{const d=offset*p.p+Math.sin(k*.35+phase)*e.grain*1.25;return [clamp(p.x+normal[k][0]*d,1,e.w-1),clamp(p.y+normal[k][1]*d,1,e.h-1)]});strokes.push({d:pathOf(points),opacity,width:.5+e.width/25*random()})}
 for(let j=0;j<3;j++){const phase=random()*TAU,side=sign=>pts.map((p,k)=>{const d=sign*(e.width*(.36+j*.06)*p.p+e.wetness*(1+j)*(.6+.4*Math.sin(k*.19+phase)));return [clamp(p.x+normal[k][0]*d,1,e.w-1),clamp(p.y+normal[k][1]*d,1,e.h-1)]});washes.push({d:pathOf([...side(1),...side(-1).reverse()])+" Z",opacity:e.wetness*(.08+.025*j)})}
 return {washes,strokes}
}
