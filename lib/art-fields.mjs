import {z} from "zod";
import {gpuNoise,gpuFlow} from "./shader-field.mjs";
import {seedRandom,mixColor} from "./creative.mjs";
const n=(a,b)=>z.number().finite().min(a).max(b),i=(a,b)=>n(a,b).int(),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/),point=z.tuple([n(0,100),n(0,100)]);
const stop=z.object({at:n(0,1),color:hex,opacity:n(0,1).default(1)}).strict();
export const paintSchema=z.discriminatedUnion("type",[
 z.object({type:z.literal("linear"),from:point,to:point,stops:z.array(stop).min(2).max(8)}).strict(),
 z.object({type:z.literal("radial"),center:point,focal:point.optional(),radius:n(1,100),stops:z.array(stop).min(2).max(8)}).strict()
]);
export function validatePaint(p){if(!p)return;if(p.stops[0].at!==0||p.stops.at(-1).at!==1||p.stops.some((s,i)=>i&&s.at<=p.stops[i-1].at))throw Error("Paint stops must increase from 0 to 1");if(p.type==="linear"&&p.from.every((x,i)=>x===p.to[i]))throw Error("Gradient requires distinct endpoints");if(p.type==="radial"&&p.focal&&Math.hypot(p.focal[0]-p.center[0],p.focal[1]-p.center[1])>=p.radius)throw Error("Gradient focal point must be within radius")}
const flowControls={scale:n(.4,5).default(1.5),angle:n(-180,180).default(0),turbulence:n(0,1.5).default(.75),twist:n(-1,1).default(0),steps:i(12,120).default(65),attractors:z.array(z.object({at:point,strength:n(-1,1)}).strict()).max(4).default([])};
export const fieldSchema=z.discriminatedUnion("type",[gpuNoise,gpuFlow,
 z.object({type:z.literal("growth"),form:z.enum(["fan","leaf","coral"]),targets:i(120,1000),maxNodes:i(200,2500).default(1500),iterations:i(20,100).default(65),influence:n(5,24).default(14),step:n(.6,2.6).default(1.3),curvature:n(0,1).default(.5),tips:n(0,1).default(.2),filaments:i(0,5).default(0)}).strict(),
 z.object({type:z.literal("wash"),steps:i(16,96).default(64),diffusion:n(.02,.23).default(.19),drying:n(0,.07).default(.022),grain:n(0,1).default(.8),edge:n(0,1).default(.6),sources:z.array(z.object({at:point,radius:n(2,40),aspect:n(.12,1).default(.6),angle:n(-180,180).default(0),amount:n(.05,1)}).strict()).min(1).max(12)}).strict(),
 z.object({type:z.literal("stream"),...flowControls,density:i(100,1800),mask:z.enum(["full","ellipse","ribbon"]).default("full")}).strict(),
 z.object({type:z.literal("pigment"),...flowControls,density:i(120,1800),wetness:n(0,1).default(.55),grain:n(0,1).default(.6),sources:z.array(z.object({at:point,radius:n(2,25)}).strict()).min(1).max(8)}).strict(),
 z.object({type:z.literal("woven"),threads:i(16,100),cross:i(12,100),folds:n(.5,4).default(1.7),warp:n(0,1).default(.65),relief:n(0,1).default(.8),angle:n(-25,25).default(0)}).strict(),
 z.object({type:z.literal("volume"),form:z.enum(["torus","shell","helix","surface"]),density:i(500,14000),turns:n(.5,5).default(2),dispersion:n(0,.55).default(.12),relief:n(0,1).default(.5),azimuth:n(-180,180).default(25),elevation:n(-75,75).default(20),perspective:n(0,1).default(.65),structure:z.enum(["even","striated","clustered"]).default("even"),lighting:z.enum(["soft","rim","directional"]).default("soft"),glow:n(0,1).default(0)}).strict(),
 z.object({type:z.literal("wave"),cycles:n(.25,5),amplitude:n(0,.22),shear:n(-.5,.5).default(0)}).strict(),
 z.object({type:z.literal("orbit"),turns:n(.25,4),inner:n(.05,.8),eccentricity:n(.25,1).default(1),twist:n(-3,3).default(0)}).strict(),
 z.object({type:z.literal("ribbon"),points:z.tuple([point,point,point,point]),spread:n(.01,.18).default(.07),twist:n(-2,2).default(0)}).strict(),
 z.object({type:z.literal("contour"),lobes:i(2,12),amplitude:n(0,.35),twist:n(-3,3).default(0)}).strict()
]);
const silhouetteCommand=z.discriminatedUnion("op",[
 z.object({op:z.literal("M"),to:point}).strict(),z.object({op:z.literal("L"),to:point}).strict(),
 z.object({op:z.literal("Q"),control:point,to:point}).strict(),z.object({op:z.literal("C"),control:point,control2:point,to:point}).strict(),
 z.object({op:z.literal("Z")}).strict()
]);
export const silhouetteSchema=z.object({commands:z.array(silhouetteCommand).min(4).max(48),flow:z.enum(["clip","guided"]).default("clip"),underpaint:paintSchema.optional(),finish:z.object({style:z.enum(["engraved","paper","silk"]),strength:n(.05,1).default(.55),scale:n(1,8).default(3),angle:n(-180,180).default(0)}).strict().optional(),edge:z.object({color:hex,width:n(.4,4),opacity:n(.05,1).default(.6)}).strict().optional()}).strict();
function validateSilhouette(s){let open=false,draw=0,first=null,prior=null;
 for(const c of s.commands){
 if(c.op==="M"){if(open)throw Error("Silhouette subpath must close");open=true;draw=0;first=c.to;prior=c.to;}
 else if(c.op==="Z"){if(!open||draw<2)throw Error("Silhouette requires a closed drawn area");open=false;}
 else{if(!open)throw Error("Silhouette needs a move before drawing");if(c.op!=="L"||c.to.some((v,i)=>v!==prior[i]))draw++;prior=c.to;}
 }
 if(open)throw Error("Silhouette must close");validatePaint(s.underpaint);
}
export const fieldFields={silhouette:silhouetteSchema.optional(),role:z.literal("decorative").default("decorative"),label:z.string().trim().min(1).max(100),field:fieldSchema,lines:i(2,64),samples:i(24,120).default(80),seed:i(0,2147483647).default(1),colors:z.array(hex).min(1).max(8),stroke:n(.4,5).default(1),opacity:n(.05,1).default(.65),taper:n(0,1).default(0),phase:n(-360,360).default(0),motion:z.object({cycles:n(-3,3)}).strict().optional()};
export function validateField(e){if(e.silhouette)validateSilhouette(e.silhouette);if(e.refs.length||e.detail)throw Error("Decorative field cannot carry evidence or factual detail");if(e.w<80||e.h<80)throw Error("Field requires 80 × 80 minimum");if(e.field.type==="ribbon"){const p=e.field.points,m=e.field.spread*100+2;if(p.some(q=>q.some(v=>v<m||v>100-m))||p.every(q=>q[0]===p[0][0]&&q[1]===p[0][1]))throw Error("Ribbon control hull plus spread must remain inside the field");}}
const TAU=Math.PI*2;
const fmt=x=>Number(x.toFixed(3));
export function fieldPaths(e,progress=0){
 const f=e.field,r=seedRandom(e.seed),phase=e.phase*Math.PI/180+TAU*(e.motion?.cycles??0)*Math.max(0,Math.min(1,progress)),offset=r()*TAU,margin=e.stroke/2+2,w=e.w-2*margin,h=e.h-2*margin;
 const paths=[];
 for(let j=0;j<e.lines;j++){
 const u=j/(e.lines-1),p=u*(e.colors.length-1),k=Math.floor(p),color=mixColor(e.colors[k],e.colors[Math.min(k+1,e.colors.length-1)],p-k),points=[];
 for(let q=0;q<=e.samples;q++){
 const t=q/e.samples;let x,y;
 if(f.type==="wave"){x=t;y=.24+.52*u+f.amplitude*Math.sin(TAU*f.cycles*t+phase+u*f.shear*TAU+offset)*Math.sin(Math.PI*t);}
 else if(f.type==="orbit"){const a=TAU*(f.turns*t+u*f.twist)+phase+offset,rr=(f.inner+(1-f.inner)*(.15+.85*u))*(.3+.7*t)*.48;x=.5+rr*Math.cos(a);y=.5+rr*f.eccentricity*Math.sin(a);}
 else if(f.type==="ribbon"){const [a,b,c,d]=f.points.map(p=>p.map(v=>v/100)),v=1-t,cx=v*v*v*a[0]+3*v*v*t*b[0]+3*v*t*t*c[0]+t*t*t*d[0],cy=v*v*v*a[1]+3*v*v*t*b[1]+3*v*t*t*c[1]+t*t*t*d[1],dx=3*v*v*(b[0]-a[0])+6*v*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]),dy=3*v*v*(b[1]-a[1])+6*v*t*(c[1]-b[1])+3*t*t*(d[1]-c[1]),l=Math.hypot(dx,dy)||1,off=(u*2-1)*f.spread*(.65+.35*Math.cos(TAU*f.twist*t+phase));x=cx-dy/l*off;y=cy+dx/l*off;}
 else {const a=TAU*t+phase,rr=(.10+.38*u)*(1+f.amplitude*Math.sin(f.lobes*a+offset+u*f.twist))/(1+f.amplitude);x=.5+rr*Math.cos(a);y=.5+rr*Math.sin(a);}
 points.push([fmt(margin+x*w),fmt(margin+y*h)]);
 }
 paths.push({d:points.map((p,i)=>(i?"L":"M")+p.join(" ")).join(" ")+(f.type==="contour"?"Z":""),color,opacity:e.opacity*(1-e.taper*u)});
 }
 return paths;
}
