// Bounded original growth and paper-pigment approximations, deterministic and seekable.
// These are artistic simulations, not calibrated biological or physical models.
import {seedRandom,mixColor} from "./creative.mjs";
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const tint=(colors,t)=>{let q=clamp(t)*(colors.length-1),k=Math.floor(q);return mixColor(colors[k],colors[Math.min(k+1,colors.length-1)],q-k)};
const growthCache=new WeakMap();
export function growthGeometry(e,progress=1){
 const f=e.field;let all=growthCache.get(e);
 if(!all){
 const rng=seedRandom(e.seed),points=[],nodes=[],grid=new Map(),cell=f.influence/100;
 const inside=(x,y)=>x>.035&&x<.965&&y>.035&&y<.965;
 const key=(x,y)=>Math.floor(x/cell)+":"+Math.floor(y/cell);
 const add=(x,y,parent,age)=>{let id=nodes.length;nodes.push({x,y,parent,age,mass:1});let k=key(x,y);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(id);return id};
 for(let j=0;j<f.targets;j++){
  let a=rng()*TAU,r=Math.sqrt(rng()),x,y;
  if(f.form==="fan"){a=Math.PI*(1.05+.9*rng());x=.5+.43*r*Math.cos(a);y=.82+.72*r*Math.sin(a);}
  else if(f.form==="leaf"){x=.5+.34*r*Math.cos(a)*(.7+.3*Math.sin(a)**2);y=.48+.43*r*Math.sin(a);}
  else {const rr=r*(.34+.10*Math.cos(5*a+e.phase/90));x=.5+rr*Math.cos(a);y=.5+rr*Math.sin(a);}
  if(inside(x,y))points.push({x,y,alive:true});
 }
 const root=f.form==="fan"?[.5,.89]:f.form==="leaf"?[.5,.92]:[.5,.5];add(...root,-1,0);
 const step=f.step/100,kill=step*1.5;
 // Root spine enables crown attraction without arbitrary teleportation.
 if(f.form!=="coral")for(let j=1;j<=12&&nodes.length<f.maxNodes;j++){const prev=nodes.at(-1);add(prev.x+.0008*Math.sin(j),prev.y-step,nodes.length-1,0)}
 for(let age=1;age<=f.iterations&&nodes.length<f.maxNodes;age++){
  const assigned=new Map();
  for(const p of points){if(!p.alive)continue;let nearest=-1,best=cell*cell,ix=Math.floor(p.x/cell),iy=Math.floor(p.y/cell);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const id of grid.get((ix+a)+":"+(iy+b))??[]){const q=nodes[id],d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<best){best=d;nearest=id}}
   if(nearest<0)continue;if(best<kill*kill){p.alive=false;continue}
   const n=nodes[nearest],l=Math.sqrt(best),v=assigned.get(nearest)??[0,0];v[0]+=(p.x-n.x)/l;v[1]+=(p.y-n.y)/l;assigned.set(nearest,v);
  }
  if(!assigned.size)break;let count=0;
  for(const [id,[dx,dy]] of assigned){if(nodes.length>=f.maxNodes)break;
   const n=nodes[id],a=Math.atan2(dy,dx)+(rng()-.5)*f.curvature*.45,x=n.x+step*Math.cos(a),y=n.y+step*Math.sin(a);
   if(!inside(x,y))continue;
   let tooClose=false,ix=Math.floor(x/cell),iy=Math.floor(y/cell);for(let i=-1;i<=1&&!tooClose;i++)for(let j=-1;j<=1&&!tooClose;j++)for(const k of grid.get((ix+i)+":"+(iy+j))??[])if((nodes[k].x-x)**2+(nodes[k].y-y)**2<(step*.55)**2){tooClose=true;break}
   if(!tooClose){add(x,y,id,age);count++}
  }
  if(!count)break;
 }
 for(let k=nodes.length-1;k>0;k--)nodes[nodes[k].parent].mass+=nodes[k].mass;
 all=nodes;growthCache.set(e,all);
 }
 const fphase=e.motion?clamp(progress):1,cut=fphase*f.iterations;
 const lines=[],dots=[];
 for(let k=1;k<all.length;k++){const q=all[k],p=all[q.parent];if(q.age>cut)continue;
 const t=clamp(Math.log1p(q.mass)/Math.log1p(all.length)),w=e.stroke*(.19+3.6*Math.pow(t,2)),color=tint(e.colors,.17+.77*(1-t));
 const bend=f.curvature*.00045*Math.sin(k*2.399),mx=(p.x+q.x)/2+bend,my=(p.y+q.y)/2-bend;
 lines.push({points:[[p.x,p.y],[mx,my],[q.x,q.y]],width:w,color,opacity:e.opacity*(.55+.45*t)});
 if(f.filaments&&q.mass>2&&q.mass<all.length*.35&&k%3===0){
  const a=Math.atan2(q.y-p.y,q.x-p.x),spread=.32+.8*(1-t),len=(.014+.025*t)*(.7+.3*Math.sin(k*1.95)**2);
  for(let j=0;j<f.filaments;j++){let sign=j%2?1:-1,theta=a+sign*(spread+j*.12),l=len*(.7+.13*j),x=q.x+l*Math.cos(theta),y=q.y+l*Math.sin(theta);if(x<.025||x>.975||y<.025||y>.975)continue;const mx=q.x+l*.57*Math.cos(theta+sign*.2),my=q.y+l*.57*Math.sin(theta+sign*.2);
  lines.push({points:[[q.x,q.y],[mx,my],[x,y]],width:e.stroke*(.12+.18*t),color:tint(e.colors,.63+.28*(j/f.filaments)),opacity:e.opacity*(.34+.18*t)});}
 }
 if(q.mass===1&&f.tips>0)dots.push({x:q.x,y:q.y,radius:e.stroke*(.4+f.tips*1.4),color:tint(e.colors,.92),opacity:e.opacity*f.tips});
 }
 return {lines,dots};
}
const washCache=new WeakMap();
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function washRaster(e,progress=1){
 const f=e.field,N=192,L=N*N;let cache=washCache.get(e);
 if(!cache){
 const r=seedRandom(e.seed),mobile=new Float32Array(L),fixed=new Float32Array(L),perm=new Float32Array(L),wet=new Float32Array(L),frames=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N,v=y/N;perm[i]=.32+.68*(.55*r()+.45*(.5+.5*Math.sin(x*.29+Math.sin(y*.11)*2)));let a=0;
 for(const s of f.sources){const ang=s.angle*Math.PI/180,dx=u-s.at[0]/100,dy=v-s.at[1]/100,xx=(dx*Math.cos(ang)+dy*Math.sin(ang))/(s.radius/100),yy=(-dx*Math.sin(ang)+dy*Math.cos(ang))/(s.radius/100*s.aspect);const theta=Math.atan2(yy,xx),rough=1+.17*Math.sin(theta*5+e.seed*.03)+.09*Math.sin(theta*11+u*31+v*23),d=Math.sqrt(xx*xx+yy*yy)/rough;const wetEdge=Math.max(0,1-d);const core=Math.min(1,wetEdge*7);const ring=Math.exp(-(((d-.86)/.15)**2))*f.edge*.32;a+=s.amount*(core*(.5+.32*Math.cos(d*2.2))+ring)}
 mobile[i]=a;wet[i]=clamp(a*2+.18);
 }
 let current=mobile;const save=()=>frames.push(current.map((v,i)=>v+fixed[i]));save();
 // Pairwise conservative flux across a heterogeneous paper; drying immobilizes pigment.
 for(let k=0;k<f.steps;k++){const next=current.slice();
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;for(const j of [x<N-1?i+1:-1,y<N-1?i+N:-1]){if(j<0)continue;const permeability=Math.min(perm[i],perm[j]),flux=(current[i]-current[j])*f.diffusion*permeability*(.35+.65*Math.max(wet[i],wet[j]));next[i]-=flux;next[j]+=flux}}
 for(let i=0;i<L;i++){const adsorb=next[i]*f.drying*(.3+.7*(1-perm[i]));fixed[i]+=adsorb;next[i]-=adsorb;wet[i]*=.992;}current=next;
 if(k%8===7||k===f.steps-1)save();
 }
 cache={frames,perm};washCache.set(e,cache);
 }
 const {frames,perm}=cache,phase=e.motion?clamp(progress):1,q=phase*(frames.length-1),k=Math.floor(q),a=frames[k],b=frames[Math.min(k+1,frames.length-1)],fraction=q-k,R=N*2,pixels=new Uint8ClampedArray(R*R*4),colors=e.colors.map(rgb),rand=seedRandom(e.seed+919);
 const sample=(arr,x,y)=>{x=clamp(x,0,N-1);y=clamp(y,0,N-1);const u=Math.floor(x),v=Math.floor(y),dx=x-u,dy=y-v,i=v*N+u,j=v*N+Math.min(N-1,u+1),k=Math.min(N-1,v+1)*N+u,l=Math.min(N-1,v+1)*N+Math.min(N-1,u+1);return (arr[i]*(1-dx)+arr[j]*dx)*(1-dy)+(arr[k]*(1-dx)+arr[l]*dx)*dy};
 for(let y=0;y<R;y++)for(let x=0;x<R;x++){const i=y*R+x,u=x/2,v=y/2,grain=sample(perm,u,v),micro=rand(),warp=(micro-.5)*f.grain*.8,amount=sample(a,u+warp,v-warp)*(1-fraction)+sample(b,u+warp,v-warp)*fraction;
 const edge=Math.hypot(sample(a,u+1,v)-sample(a,u-1,v),sample(a,u,v+1)-sample(a,u,v-1));
 const variation=.76+f.grain*(.21*(1-grain)+.35*micro),alpha=clamp(1-Math.exp(-amount*3.8*variation)+f.edge*edge*.8)*e.opacity;
 const p=clamp(amount*1.6+edge*.45)*(colors.length-1),c=Math.floor(p),d=colors[Math.min(c+1,colors.length-1)],t=p-c;
 pixels.set([...colors[c].map((v,j)=>Math.round(v+(d[j]-v)*t)),Math.round(alpha*255)],i*4);
 }return {size:R,pixels};
}
