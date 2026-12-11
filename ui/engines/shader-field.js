import {vertex,noise,flow} from "../shaders/field.js";
let active=false;
const rgb=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
export function createBackend(width,height,onLost){
 if(active)throw Error("shader context budget occupied");
 const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
 const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
 if(!gl)throw Error("WebGL2 unavailable");
 active=true;let disposed=false,buffer=null;const programs=new Map(),shaders=[];
 const lost=()=>onLost("context-lost");canvas.addEventListener("webglcontextlost",lost);
 function dispose(){if(disposed)return;disposed=true;canvas.removeEventListener("webglcontextlost",lost);for(const p of programs.values())gl.deleteProgram(p.program);for(const s of shaders)gl.deleteShader(s);if(buffer)gl.deleteBuffer(buffer);if(!gl.isContextLost())gl.getExtension("WEBGL_lose_context")?.loseContext();active=false;canvas.width=canvas.height=1}
 function compile(type,src){const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error("Shader compile: "+gl.getShaderInfoLog(s));return s}
 try{const vs=compile(gl.VERTEX_SHADER,vertex);for(const [family,src] of [["gpu-noise",noise],["gpu-flow",flow]]){const program=gl.createProgram();programs.set(family,{program});gl.attachShader(program,vs);gl.attachShader(program,compile(gl.FRAGMENT_SHADER,src));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("Shader link: "+gl.getProgramInfoLog(program));const u=Object.fromEntries(["Resolution","Seed","Phase","Scale","Warp","Contrast","Strength","Curl","ColorA","ColorB","ColorC"].map(k=>[k,gl.getUniformLocation(program,"u"+k)]));programs.set(family,{program,u,position:gl.getAttribLocation(program,"position")});}
 buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enable(gl.SCISSOR_TEST);
 }catch(e){dispose();throw e}
 function draw(e,target,phase){if(disposed||gl.isContextLost())throw Error("Shader context unavailable");const w=target.width,h=target.height,f=e.field,{program,u,position}=programs.get(f.type);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);gl.viewport(0,0,w,h);gl.scissor(0,0,w,h);gl.uniform2f(u.Resolution,w,h);gl.uniform1ui(u.Seed,e.seed);gl.uniform1f(u.Phase,phase);gl.uniform1f(u.Scale,f.scale);for(const [k,v] of [["Warp",f.warp],["Contrast",f.contrast],["Strength",f.strength],["Curl",f.curl]])if(u[k]!==null)gl.uniform1f(u[k],v);for(const [i,k] of ["ColorA","ColorB","ColorC"].entries())gl.uniform3fv(u[k],rgb(e.colors[i]));gl.drawArrays(gl.TRIANGLES,0,3);if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error("Shader draw failed");target.getContext("2d").drawImage(canvas,0,height-h,w,h,0,0,w,h);}
 return {draw,dispose};
}
(window.World2VisualEngines??={})["shader-field"]={createBackend};
