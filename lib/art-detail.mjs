// Bounded, deterministic geometry operators. No external code or asset execution.
import {z} from "zod";
const n=(a,b)=>z.number().finite().min(a).max(b),pt=z.tuple([n(0,100),n(0,100)]),id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/);
const weight=z.object({joint:id,weight:n(.001,1)}).strict();
export const skinMeshSchema=z.object({id,fill:hex,stroke:hex.optional(),strokeWidth:n(0,2).default(.5),smooth:z.boolean().default(true),vertices:z.array(z.object({at:pt,weights:z.array(weight).min(1).max(4)}).strict()).min(3).max(96)}).strict();
export function validateMesh(e,ids){
 if(new Set(e.meshes.map(m=>m.id)).size!==e.meshes.length||e.meshes.reduce((a,m)=>a+m.vertices.length,0)>512)throw Error("Invalid mesh IDs or vertex budget");
 for(const m of e.meshes)for(const v of m.vertices){if(new Set(v.weights.map(w=>w.joint)).size!==v.weights.length||v.weights.some(w=>!ids.has(w.joint))||Math.abs(v.weights.reduce((s,w)=>s+w.weight,0)-1)>1e-6)throw Error("Mesh vertex weights must reference distinct bones and sum to one");}
 if(e.hideBones&&!e.meshes.length)throw Error("Hidden bones require a visible mesh");
}
export function deformMesh(mesh,bind,pose){
 const a=new Map(bind.map(j=>[j.id,j])),b=new Map(pose.map(j=>[j.id,j]));
 return mesh.vertices.map(v=>{let x=0,y=0;for(const w of v.weights){const old=a.get(w.joint),now=b.get(w.joint),r=(now.angle-old.angle)*Math.PI/180,dx=v.at[0]-old.start[0],dy=v.at[1]-old.start[1];x+=w.weight*(now.start[0]+dx*Math.cos(r)-dy*Math.sin(r));y+=w.weight*(now.start[1]+dx*Math.sin(r)+dy*Math.cos(r));}return [x,y];});
}
export function meshPath(points,smooth){
 if(!smooth)return "M "+points.map(p=>p.join(" ")).join(" L ")+" Z";
 const n=points.length,add=(a,b,c,f)=>a.map((v,i)=>v+(b[i]-c[i])*f);
 let d="M "+points[0].join(" ");for(let i=0;i<n;i++){const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n],e=points[(i+2)%n];d+=" C "+add(b,c,a,1/6).join(" ")+" "+add(c,b,e,1/6).join(" ")+" "+c.join(" ")}return d+" Z";
}
// Single closed contour. Flatten curves to a fixed bounded polyline, then sample uniform arc length.
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
export function sampleOutline(cs,count=96){
 if(cs[0]?.op!=="M"||cs.at(-1)?.op!=="Z"||cs.slice(1,-1).some(c=>c.op==="M"||c.op==="Z"))throw Error("Resampled outline requires a single closed contour");
 let p=cs[0].to,points=[p];for(const c of cs.slice(1,-1)){const a=p;for(let i=1;i<=24;i++){const t=i/24;let q;if(c.op==="L")q=mix(a,c.to,t);else if(c.op==="Q")q=mix(mix(a,c.control,t),mix(c.control,c.to,t),t);else q=mix(mix(mix(a,c.control,t),mix(c.control,c.control2,t),t),mix(mix(c.control,c.control2,t),mix(c.control2,c.to,t),t),t);points.push(q)}p=c.to}points.push(points[0]);
 const len=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])),total=len.reduce((s,v)=>s+v,0);if(total<.1)throw Error("Degenerate outline");let j=0,offset=0;return Array.from({length:count},(_,i)=>{const t=i*total/count;while(j<len.length-1&&(offset+len[j]<t||len[j]===0)){offset+=len[j++]}return mix(points[j],points[j+1],len[j]?(t-offset)/len[j]:0)});
}
const area=p=>p.reduce((a,v,i)=>{let w=p[(i+1)%p.length];return a+v[0]*w[1]-v[1]*w[0]},0)/2;
const outlineCache=new WeakMap();
export function resampledMorph(e,t){let pair=outlineCache.get(e);if(!pair){const a=sampleOutline(e.from),raw=sampleOutline(e.to),b=area(a)*area(raw)<0?raw.slice().reverse():raw;if(Math.abs(area(a))<.01||Math.abs(area(b))<.01)throw Error("Resampling needs nonzero-area outlines");let best=Infinity,shift=0;for(let k=0;k<b.length;k++){const score=a.reduce((s,p,i)=>{const q=b[(i+k)%b.length];return s+(p[0]-q[0])**2+(p[1]-q[1])**2},0);if(score<best){best=score;shift=k}}pair=[a,a.map((_,i)=>b[(i+shift)%b.length])];outlineCache.set(e,pair)}const pts=pair[0].map((p,i)=>mix(p,pair[1][i],t));return [{op:"M",to:pts[0]},...pts.slice(1).map(to=>({op:"L",to})),{op:"Z"}];}
// Deterministic continuous paper texture, independent of frame number.
export function textureAt(seed,x,y){
 const hash=(i,j)=>{let h=Math.imul(i+313,374761393)^Math.imul(j+719,668265263)^seed;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
 const noise=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (hash(ix,iy)*(1-u)+hash(ix+1,iy)*u)*(1-v)+(hash(ix,iy+1)*(1-u)+hash(ix+1,iy+1)*u)*v};
 return .48*noise(x*9,y*11)+.30*noise(x*38,y*17)+.15*noise(x*120,y*54)+.07*noise(x*260,y*140);
}
