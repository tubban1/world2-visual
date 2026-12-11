import {isShaderField,shaderSize,shaderPhase} from "../lib/shader-field.mjs";
import {generativeGeometry} from "../lib/generative-forms.mjs";
import {loadOptional} from "./optional-engine.js";
const NS="http://www.w3.org/2000/svg";
// One backend per view; the backend also enforces one shader context per page.
// Existing native engine panels take priority; no additional context for mixed works.
export function shaderLayers(doc){
 const fields=doc.elements.filter(e=>e.kind==="field"&&isShaderField(e.field)),slots=new Map();let backend=null,disposed=false,reason="loading",time=0;
 const mixed=doc.elements.some(e=>e.kind==="engine");
 function fallback(e,canvas,phase){const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle=e.colors[0];ctx.fillRect(0,0,w,h);
 const noise=e.field.type==="gpu-noise";
 const f=noise?{type:"wash",steps:24,diffusion:.19,drying:.022,grain:.7,edge:.6,sources:[{at:[32,42],radius:27,aspect:.65,angle:0,amount:.8},{at:[68,62],radius:25,aspect:.6,angle:25,amount:.7}]}:{type:"stream",scale:2,angle:-20,turbulence:.8,twist:.6,steps:24,density:130,mask:"full",attractors:[]};
 const geo=generativeGeometry({...e,w,h,field:f,phase:phase*180/Math.PI,motion:undefined,silhouette:undefined,opacity:1},0);
 if(geo.raster){const r=geo.raster,c=document.createElement("canvas");c.width=c.height=r.size;c.getContext("2d").putImageData(new ImageData(r.pixels,r.size,r.size),0,0);ctx.drawImage(c,0,0,w,h);}
 for(const l of geo.lines??[]){ctx.beginPath();l.points.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));ctx.strokeStyle=l.color;ctx.lineWidth=l.width;ctx.globalAlpha=l.opacity;ctx.stroke()}ctx.globalAlpha=1;
 }
 function draw(slot,t){const {e,canvas,img}=slot,phase=shaderPhase(e,t),tier=backend?"webgl2":e.field.type==="gpu-noise"?"cpu-wash":"cpu-stream";const key=tier+":"+(tier==="cpu-wash"?0:phase);if(slot.key===key){img.dataset.shaderTime=String(t);return;} if(backend)backend.draw(e,canvas,phase);else fallback(e,canvas,phase);img.setAttribute("href",canvas.toDataURL("image/png"));img.dataset.shaderRenderer=tier;img.dataset.shaderReason=backend?"":reason;img.dataset.shaderTime=String(t);slot.key=key}
 function render(t){time=t;try{for(const s of slots.values())draw(s,t)}catch(e){if(!backend)throw e;downgrade(e.message)}}
 function downgrade(why){backend?.dispose();backend=null;reason=why;for(const s of slots.values())s.key=null;if(!disposed)render(time)}
 const ready=fields.length&&!mixed?loadOptional("shader-field").then(m=>{if(disposed)return;const sizes=fields.map(shaderSize);backend=m.createBackend(Math.max(...sizes.map(s=>s[0])),Math.max(...sizes.map(s=>s[1])),downgrade);render(time)}).catch(e=>{if(!disposed)downgrade(e.message)}):Promise.resolve();
 if(mixed)reason="native-engine-priority";
 return {ready,render,mount(g,e){const [w,h]=shaderSize(e),canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;const img=document.createElementNS(NS,"image");for(const [k,v] of Object.entries({width:e.w,height:e.h,opacity:e.opacity,preserveAspectRatio:"none","aria-hidden":"true","data-shader-field":e.field.type}))img.setAttribute(k,v);g.append(img);const slot={e,canvas,img,key:null};slots.set(e.id,slot);draw(slot,time)},get tier(){return backend?"webgl2":"cpu"},dispose(){disposed=true;backend?.dispose();backend=null;slots.clear()}};
}
