import {inspectComposition} from "./quality.mjs";
import {validateComposition} from "./composition.mjs";
const gap=6, intersects=(a,b)=>a.x<b.x+b.w+gap&&b.x<a.x+a.w+gap&&a.y<b.y+b.h+gap&&b.y<a.y+a.h+gap;
const rect=e=>({x:e.x,y:e.y,w:e.w,h:e.h});
const points=e=>e.points.map(([x,y])=>[e.x+x*e.w/100,e.y+y*e.h/100]);
const contains=(r,p)=>p[0]>=r.x-gap&&p[0]<=r.x+r.w+gap&&p[1]>=r.y-gap&&p[1]<=r.y+r.h+gap;
function cuts(a,b,r){let lo=0,hi=1,dx=b[0]-a[0],dy=b[1]-a[1];for(const [p,q] of [[-dx,a[0]-r.x+gap],[dx,r.x+r.w+gap-a[0]],[-dy,a[1]-r.y+gap],[dy,r.y+r.h+gap-a[1]]]){if(!p){if(q<0)return false;}else if(p<0)lo=Math.max(lo,q/p);else hi=Math.min(hi,q/p);if(lo>hi)return false;}return true;}
const pathHits=(pts,r)=>pts.slice(1).some((p,i)=>cuts(pts[i],p,r));
const length=p=>p.slice(1).reduce((n,b,i)=>n+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);
const signatures=d=>new Set(inspectComposition(d,{limit:10000}).warnings.map(w=>w.code+":"+w.ids.join(",")));
function better(before,after){return after.size<before.size&&[...after].every(x=>before.has(x))}
function moveCandidates(e,d){const out=[];for(let n=8;n<=96;n+=8)for(const [dx,dy] of [[0,n],[0,-n],[n,0],[-n,0],[n,n],[-n,n],[n,-n],[-n,-n]]){const q={...e,x:e.x+dx,y:e.y+dy};if(q.x>=0&&q.y>=0&&q.x+q.w<=d.canvas.width&&q.y+q.h<=d.canvas.height)out.push(q)}return out}
function reroute(e,doc){
 const old=points(e),a=old[0],b=old.at(-1),others=doc.elements.filter(x=>x.id!==e.id);
 // Only explicit simple open arrows. Existing endpoints and direction remain exactly unchanged.
 if(old.length!==2||e.closed||e.fill!=="none")return null;
 const blockers=others.filter(x=>x.kind!=="path"&&!contains(x,a)&&!contains(x,b)),allPaths=others.filter(x=>x.kind==="path").map(points);
 const xs=[...new Set(blockers.flatMap(r=>[r.x-gap-2,r.x+r.w+gap+2]))],ys=[...new Set(blockers.flatMap(r=>[r.y-gap-2,r.y+r.h+gap+2]))];
 const candidates=[...xs.map(x=>[a,[x,a[1]],[x,b[1]],b]),...ys.map(y=>[a,[a[0],y],[b[0],y],b])];
 const within=p=>p[0]>=0&&p[0]<=doc.canvas.width&&p[1]>=0&&p[1]<=doc.canvas.height;
 const cross=(a,b,c,d)=>{const k=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return k(a,b,c)*k(a,b,d)<0&&k(c,d,a)*k(c,d,b)<0};
 const crossings=p=>allPaths.reduce((n,other)=>n+p.slice(1).reduce((m,z,i)=>m+other.slice(1).filter((q,j)=>cross(p[i],z,other[j],q)).length,0),0);
 const valid=candidates.map(p=>p.filter((q,i)=>!i||q[0]!==p[i-1][0]||q[1]!==p[i-1][1])).filter(p=>p.length>2&&p.every(within)&&!blockers.some(r=>pathHits(p,r))&&crossings(p)<=crossings(old)&&length(p)<=2.5*length(old)).sort((a,b)=>length(a)-length(b));
 if(!valid.length)return null;const p=valid[0],x=Math.max(0,Math.min(...p.map(q=>q[0]))),y=Math.max(0,Math.min(...p.map(q=>q[1]))),w=Math.max(8,Math.max(...p.map(q=>q[0]))-x),h=Math.max(8,Math.max(...p.map(q=>q[1]))-y);
 if(x+w>doc.canvas.width||y+h>doc.canvas.height)return null;
 return {...e,x,y,w,h,points:p.map(([a,b])=>[(a-x)/w*100,(b-y)/h*100])};
}
export function safeRepair(input){
 let document=structuredClone(input);const baseline=signatures(document),changes=[];
 const finish=scope=>({document,report:{before:baseline.size,after:signatures(document).size,changes,scope}});
 if(document.steps.length)return finish("skipped_relationships_or_story");
 const independent=document.elements.every(e=>e.kind==="text"&&!e.refs.length&&e.repairable!==false);
 const candidates=document.elements.filter(e=>(independent&&e.kind==="text")||e.repairable===true&&["text","path"].includes(e.kind)).map(e=>e.id);
 for(const id of candidates){
  const e=document.elements.find(e=>e.id===id),prior=signatures(document);if(![...prior].some(w=>w.split(":")[1]?.split(",").includes(id)))continue;
  const others=document.elements.filter(q=>q.id!==id),i=document.elements.indexOf(e);
  let opts=e.kind==="path"&&e.arrow?[reroute(e,document)].filter(Boolean):e.kind==="text"?moveCandidates(e,document).filter(q=>!others.some(o=>o.kind==="path"?pathHits(points(o),q):intersects(q,o))):[];
  for(const q of opts){let proposed={...document,elements:document.elements.map((o,j)=>j===i?q:o)};try{proposed=validateComposition(proposed)}catch{continue}if(!better(prior,signatures(proposed)))continue;changes.push({id,from:{x:e.x,y:e.y},to:{x:q.x,y:q.y},...(e.kind==="path"?{operation:"reroute",fromPoints:points(e),toPoints:points(q)}:{operation:"move"})});document=proposed;break}
 }
 return finish(changes.length?(independent?"independent_text_only":"explicit_geometry_only"):(candidates.length?"no_safe_improvement":"skipped_relationships_or_story"));
}
