// Decorative point sculpture; no inferred measurements, external assets or executable user shaders.
import {z} from "zod";
import {seedRandom} from "./creative.mjs";
const form=z.enum(["torus","shell","helix","ribbon","vortex"]),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const sculptureSchema=z.object({form,target:form.optional(),seed:z.number().int().min(1).max(2147483647).default(42),count:z.number().int().min(2000).max(48000).default(20000),colors:z.array(hex).min(3).max(6),background:hex.default("#07131D"),relief:z.number().min(0).max(1).default(.7),dispersion:z.number().min(0).max(.45).default(.15),pointSize:z.number().min(.5).max(3).default(1.5),glow:z.number().min(0).max(1).default(.7),lighting:z.enum(["sculptural","rim","soft"]).default("sculptural"),azimuth:z.number().min(-180).max(180).default(35),elevation:z.number().min(-75).max(75).default(20)}).strict();
const TAU=Math.PI*2;
function shape(f,u,v,j,r,relief){
 const a=TAU*u,b=TAU*v,k=(r-.5)*j;
 if(f==="torus"){const tube=.29+k+relief*.10*Math.sin(5*a+2*b),R=1.06+tube*Math.cos(b);return [R*Math.cos(a),tube*Math.sin(b)+relief*.22*Math.sin(3*a),R*Math.sin(a)]}
 if(f==="shell"){const h=2*v-1,q=Math.sqrt(1-h*h),radius=1.08+k+relief*(.24*Math.sin(4*a+5*h)+.12*Math.cos(9*a-6*h));return [radius*q*Math.cos(a),radius*h,radius*q*Math.sin(a)]}
 if(f==="helix"){const t=2*u-1,theta=t*TAU*1.55,R=.72+(.16+k)*Math.cos(b)+relief*.09*Math.sin(theta*2);return [R*Math.cos(theta),1.30*t+(.16+k)*Math.sin(b),R*Math.sin(theta)]}
 if(f==="vortex"){const radius=.13+1.13*Math.sqrt(u),theta=b+2.8*radius,yy=.46*Math.sin(theta*2+radius*5)*relief+(.8*(1-radius)-.15)+k;return [radius*Math.cos(theta),yy,radius*Math.sin(theta)]}
 const x=2*u-1,y=2*v-1;return [1.26*x,.30*Math.sin(6*x+3*y+relief*Math.sin(5*y))+relief*.27*Math.sin(3*y)+k,1.08*y*(.85+.15*Math.cos(3*x))];
}
function normal(f,u,v,j,r,relief){
 const h=.0005,a=shape(f,Math.max(0,u-h),v,j,r,relief),b=shape(f,Math.min(1,u+h),v,j,r,relief),c=shape(f,u,Math.max(0,v-h),j,r,relief),d=shape(f,u,Math.min(1,v+h),j,r,relief);
 const x=b.map((n,i)=>n-a[i]),y=d.map((n,i)=>n-c[i]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],len=Math.hypot(...n);
 return len>1e-10?n.map(q=>q/len):[0,1,0];
}
export function sculptureGeometry(raw){
 const f=sculptureSchema.parse(raw),rng=seedRandom(f.seed),positions=new Float32Array(f.count*3),targets=new Float32Array(f.count*3),seeds=new Float32Array(f.count),tones=new Float32Array(f.count),normals=new Float32Array(f.count*3),targetNormals=new Float32Array(f.count*3);
 for(let i=0;i<f.count;i++){
  // Shared parametric samples preserve each particle's identity across morphs.
  const u=rng(),v=rng(),r=rng(),s=rng(),phase=rng(),structured=.5+.5*Math.sin(TAU*(u*17+v*3)+.8*Math.sin(v*TAU*5));
  positions.set(shape(f.form,u,v,f.dispersion,r,f.relief),i*3);targets.set(shape(f.target??f.form,u,v,f.dispersion,r,f.relief),i*3);normals.set(normal(f.form,u,v,f.dispersion,r,f.relief),i*3);targetNormals.set(normal(f.target??f.form,u,v,f.dispersion,r,f.relief),i*3);seeds[i]=s;tones[i]=.78*structured+.22*phase;
 }
 return {positions,targets,seeds,tones,normals,targetNormals};
}
