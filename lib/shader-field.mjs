import {z} from "zod";
const n=(a,b)=>z.number().finite().min(a).max(b);
export const gpuNoise=z.object({type:z.literal("gpu-noise"),scale:n(.5,8).default(3),warp:n(0,1.5).default(.6),contrast:n(.5,2).default(1.2),speed:n(0,.35).default(.1)}).strict();
export const gpuFlow=z.object({type:z.literal("gpu-flow"),scale:n(.5,6).default(2),strength:n(0,1).default(.55),curl:n(0,2).default(1),speed:n(0,.35).default(.1)}).strict();
export const isShaderField=f=>f?.type==="gpu-noise"||f?.type==="gpu-flow";
export function shaderSize(e){const s=Math.min(1,1024/Math.max(e.w,e.h));return [Math.floor(e.w*s),Math.floor(e.h*s)]}
export function validateShaderFields(d){const fields=d.elements.filter(e=>e.kind==="field"&&isShaderField(e.field));if(fields.length>4||fields.reduce((n,e)=>{const [w,h]=shaderSize(e);return n+w*h},0)>2*1024*1024)throw Error("Shader pixel budget exceeded");
 for(const e of fields){if(e.colors.length!==3||e.motion||e.silhouette?.finish||e.silhouette?.flow==="guided"||e.repairable||d.channels.some(c=>c.element===e.id))throw Error("GPU field requires exactly three colors, no data channel, motion cycles, guided silhouette, print finish or repairable geometry");}}
export function shaderPhase(e,t){return ((e.phase/360+t*e.field.speed)%1+1)%1*2*Math.PI}
