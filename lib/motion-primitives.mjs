import {z} from "zod";
const id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/);
const n=(a,b)=>z.number().finite().min(a).max(b);
const pt=z.tuple([n(0,100),n(0,100)]);
const commands=z.discriminatedUnion("op",[
 z.object({op:z.literal("M"),to:pt}).strict(),z.object({op:z.literal("L"),to:pt}).strict(),
 z.object({op:z.literal("Q"),control:pt,to:pt}).strict(),
 z.object({op:z.literal("C"),control:pt,control2:pt,to:pt}).strict(),z.object({op:z.literal("Z")}).strict()
]);
const base={step:z.number().int().min(0).max(7),at:z.string().min(1).max(120),id,duration:n(.1,4).optional(),delay:n(0,4).optional(),ease:z.enum(["linear","smooth","easeOut","easeInOut"]).optional()};
const define=(action,extra={})=>z.object({...base,action:z.literal(action),...extra}).strict();
export const motionSchemas={
 reveal:define("reveal",{effect:z.enum(["fade","rise"]).optional()}),
 emphasize:define("emphasize"),move:define("move",{x:n(0,1600),y:n(0,1600),fromPrevious:z.literal(true).optional()}),
 wipe:define("wipe"),trace:define("trace"),spotlight:define("spotlight"),hide:define("hide"),
 follow:define("follow",{path:id,continuous:z.literal(true).optional()}),transform:define("transform",{rotation:n(-180,180).optional(),scale:n(.25,2).optional()}),
 morph:define("morph",{commands:z.array(commands).min(2).max(80)}),
 replace:define("replace",{target:id}),camera:define("camera",{zoom:n(1,2.5)}),
 orbit:define("orbit",{azimuth:n(-180,180),elevation:n(-65,65),distance:n(9,30)})
};
export const motionActions=Object.keys(motionSchemas);
export const eventSchema=z.discriminatedUnion("action",Object.values(motionSchemas));
export const lerp=(a,b,p)=>a+(b-a)*p;
export const location=(doc,step,e)=>doc.steps[step]?.moves.find(m=>m.id===e.id)??e;
export function routePoints(doc,step,e){
 const pos=location(doc,step,e),abs=([x,y])=>[pos.x+x*e.w/100,pos.y+y*e.h/100];
 if(e.kind==="path")return e.points.map(abs);
 const points=[abs(e.commands[0].to)];
 for(const c of e.commands.slice(1)){const a=points.at(-1),b=abs(c.to);if(c.op==="L"){points.push(b);continue}const q=abs(c.control),r=c.op==="C"?abs(c.control2):null;
 // Bounded deterministic sampling; endpoints are exact, lengths approximated.
 for(let i=1;i<=64;i++){const t=i/64,u=1-t;points.push(i===64?b:a.map((v,j)=>r?u*u*u*v+3*u*u*t*q[j]+3*u*t*t*r[j]+t*t*t*b[j]:u*u*v+2*u*t*q[j]+t*t*b[j]))}
 }return points;
}
const openRoute=e=>e?.kind==="path"&&!e.closed||e?.kind==="vector"&&e.fill==="none"&&e.clip==="none"&&e.stroke>0&&e.strokeOpacity>0&&e.opacity>0&&e.commands[0].op==="M"&&e.commands.slice(1).every(c=>["L","Q","C"].includes(c.op));
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6;
const center=(doc,step,e)=>{const p=location(doc,step,e);return [p.x+e.w/2,p.y+e.h/2]};

export function pointOnRoute(points,p){
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0);if(!total)throw Error("Motion path has zero length");
 let remaining=Math.max(0,Math.min(1,p))*total;for(let i=0;i<lengths.length;i++){const l=lengths[i];if(l&&remaining<=l){const a=points[i],b=points[i+1],q=remaining/l;return [lerp(a[0],b[0],q),lerp(a[1],b[1],q)]}remaining-=l}return points.at(-1);
}
export const sameTopology=(a,b)=>a.length===b.length&&a.every((c,i)=>c.op===b[i].op);
export function morphCommands(a,b,p){return a.map((c,i)=>Object.fromEntries(Object.entries(c).map(([key,value])=>[key,Array.isArray(value)?value.map((v,j)=>lerp(v,b[i][key][j],p)):value])))}
export function vectorD(commands,w,h){const xy=p=>[p[0]*w/100,p[1]*h/100].join(" ");return commands.map(q=>q.op==="Z"?"Z":q.op+" "+[q.control,q.control2,q.to].filter(Boolean).map(xy).join(" ")).join(" ")}
export function targetCamera(doc,step,e,zoom){const {width:W,height:H}=doc.canvas,{x,y}=location(doc,step,e),w=W/zoom,h=H/zoom;return [Math.max(0,Math.min(W-w,x+e.w/2-w/2)),Math.max(0,Math.min(H-h,y+e.h/2-h/2)),w,h]}
export const defaultOrbit={azimuth:Math.atan2(9,11)*180/Math.PI,elevation:Math.atan2(7,Math.hypot(9,11))*180/Math.PI,distance:Math.hypot(9,7,11)};
export const orbitPosition=({azimuth,elevation,distance})=>{let a=azimuth*Math.PI/180,e=elevation*Math.PI/180;return [distance*Math.cos(e)*Math.sin(a),distance*Math.sin(e),distance*Math.cos(e)*Math.cos(a)]};
export function validatePrimitive(e,element,doc,events){
 const s=doc.steps[e.step],find=id=>doc.elements.find(x=>x.id===id);
 const single=actions=>events.filter(r=>r.step===e.step&&r.id===e.id&&actions.includes(r.action)).length===1;
 if(e.action==="follow"){const path=find(e.path);if(!openRoute(path)||path.id===e.id||!s.show.includes(path.id)||element.kind==="engine"||!single(["move","follow"])||events.some(r=>r.step===e.step&&r.id===path.id&&["move","follow","transform","morph","hide","replace"].includes(r.action)))throw Error("Follow requires a distinct visible static open polyline or single unfilled vector route and one native moving element");const pts=routePoints(doc,e.step,path);pointOnRoute(pts,0);
 // A Bezier curve is inside its control hull. Reject the entire moving box leaving canvas.
 const pos=location(doc,e.step,path),hull=path.kind==="vector"?path.commands.flatMap(c=>[c.to,c.control,c.control2].filter(Boolean).map(([x,y])=>[pos.x+x*path.w/100,pos.y+y*path.h/100])):pts;
 if(hull.some(([x,y])=>x-element.w/2<0||y-element.h/2<0||x+element.w/2>doc.canvas.width||y+element.h/2>doc.canvas.height))throw Error("Follow path leaves canvas");
 if(e.continuous){if(!near(pts[0],center(doc,e.step,element)))throw Error("Continuous route start must match step position: "+element.id);
 const next=doc.steps[e.step+1];if(next?.show.includes(element.id)&&!near(pts.at(-1),center(doc,e.step+1,element)))throw Error("Continuous route end must match next step position: "+element.id);
 const previous=doc.steps[e.step-1];if(previous?.show.includes(element.id)){const prior=events.find(r=>r.step===e.step-1&&r.id===element.id&&["move","follow"].includes(r.action));const end=prior?.action==="follow"?routePoints(doc,prior.step,find(prior.path)).at(-1):prior?.action==="move"?[prior.x+element.w/2,prior.y+element.h/2]:center(doc,e.step-1,element);if(!near(end,pts[0]))throw Error("Continuous route start must match previous step endpoint: "+element.id);}}
 }

 if(e.action==="transform"){if(!["shape","path","vector","symbol"].includes(element.kind)||(e.rotation===undefined&&e.scale===undefined)||!single(["transform"])||events.some(r=>r.step===e.step&&r.id===element.id&&["move","follow"].includes(r.action)))throw Error("Transform requires a native geometric element, rotation or scale, and a fixed center");const {x,y}=location(doc,e.step,element),radius=Math.hypot(element.w,element.h)*Math.max(1,e.scale??1)/2;if(x+element.w/2-radius<0||y+element.h/2-radius<0||x+element.w/2+radius>doc.canvas.width||y+element.h/2+radius>doc.canvas.height)throw Error("Transform swept bounds exceed canvas");}
 if(e.action==="morph"){if(element.kind!=="vector"||!sameTopology(element.commands,e.commands)||!single(["morph","trace"]))throw Error("Morph requires one vector with matching command topology, without concurrent trace");}
 if(e.action==="replace"){const target=find(e.target);if(!target||target.id===element.id||!s.show.includes(target.id)||target.kind!=="math"||element.kind!=="math"||!single(["replace","hide","reveal","wipe","trace"])||events.some(r=>r!==e&&r.step===e.step&&((r.id===target.id&&r.action!=="camera")||r.action==="replace"&&r.target===target.id)))throw Error("Formula replacement needs two distinct visible math elements and exclusive replacement control");}
 if(e.action==="camera"){if(doc.elements.some(n=>n.kind==="engine")||events.filter(r=>r.action==="camera"&&r.step===e.step).length!==1)throw Error("2D camera requires a native-only canvas and one camera cue per step");}
 if(e.action==="orbit"){if(element.kind!=="engine"||element.scene.type!=="space"||!single(["orbit"]))throw Error("Orbit requires one 3D space engine camera cue per step");}
}
