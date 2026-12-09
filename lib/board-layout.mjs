// Deterministic directed board layout with bounded orthogonal routing.
// Relationship order is supplied; no new edges are invented.
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const box=(p,pad=0)=>({x:p.x-65-pad,y:p.y-43-pad,w:130+2*pad,h:86+2*pad});
const dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function order(b){const left=new Set(b.nodes.map(n=>n.id)),done=[];while(left.size){const next=[...left].find(id=>!b.edges.some(e=>e.to===id&&left.has(e.from)))??left.values().next().value;done.push(next);left.delete(next)}return done}
export function boardLayout(b){
 const ids=order(b),positions=new Map(),lanes=[];
 if(b.layout==="free"){for(const n of b.nodes)positions.set(n.id,{x:76+n.x/100*568,y:54+n.y/100*312});return {W:720,H:420,positions,lanes}}
 if(b.layout==="swimlane"){
  const W=Math.max(720,180*Math.max(...b.lanes.map(l=>b.nodes.filter(n=>n.lane===l.id).length))+150),H=Math.max(420,b.lanes.length*150+20);
  for(const [i,l] of b.lanes.entries()){const members=ids.filter(id=>b.nodes.find(n=>n.id===id).lane===l.id);const y=85+i*150;lanes.push({...l,x:8,y:y-70,w:W-16,h:140});members.forEach((id,j)=>positions.set(id,{x:180+j*180,y}))}
  return {W,H,positions,lanes};
 }
 const cols=Math.min(4,Math.max(2,Math.ceil(Math.sqrt(ids.length*1.4)))),rows=Math.ceil(ids.length/cols),W=Math.max(720,cols*180+20),H=Math.max(420,rows*140+30);
 ids.forEach((id,i)=>positions.set(id,{x:100+(i%cols)*180,y:85+Math.floor(i/cols)*140}));return {W,H,positions,lanes};
}
function segments(points){return points.slice(1).map((b,i)=>({a:points[i],b})).filter(s=>!equal(s.a,s.b))}
function intersects(s,r){
 const [x,y]=s.a,[u,v]=s.b;
 if(x===u)return x>r.x&&x<r.x+r.w&&Math.min(y,v)<r.y+r.h&&Math.max(y,v)>r.y;
 if(y===v)return y>r.y&&y<r.y+r.h&&Math.min(x,u)<r.x+r.w&&Math.max(x,u)>r.x;
 return false;
}
function conflict(a,b){
 const ah=a.a[1]===a.b[1],bh=b.a[1]===b.b[1];
 if(ah===bh){let i=ah?0:1,j=1-i;if(a.a[j]!==b.a[j])return 0;return Math.max(0,Math.min(Math.max(a.a[i],a.b[i]),Math.max(b.a[i],b.b[i]))-Math.max(Math.min(a.a[i],a.b[i]),Math.min(b.a[i],b.b[i])))>0?130:0}
 let h=ah?a:b,v=ah?b:a;return v.a[0]>Math.min(h.a[0],h.b[0])&&v.a[0]<Math.max(h.a[0],h.b[0])&&h.a[1]>Math.min(v.a[1],v.b[1])&&h.a[1]<Math.max(v.a[1],v.b[1])?65:0
}
function ports(p,n){
 const rx=n.shape==="circle"?43:n.shape==="diamond"?62:65,ry=n.shape==="circle"?43:n.shape==="diamond"?34:31;
 return [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({end:[p.x+dx*rx,p.y+dy*ry],out:[p.x+dx*82,p.y+dy*60]}))
}
function clean(points){let out=[];for(const p of points){if(out.length&&equal(out.at(-1),p))continue;while(out.length>=2){let a=out.at(-2),b=out.at(-1);if((a[0]===b[0]&&b[0]===p[0]||a[1]===b[1]&&b[1]===p[1])&&dist(a,p)===dist(a,b)+dist(b,p))out.pop();else break}out.push(p)}return out}
export function routeBoard(b,layout,measure=label=>({w:label.length*6.5,h:13})){
 const {positions,W,H,lanes}=layout,nodes=new Map(b.nodes.map(n=>[n.id,n])),obstacles=[...positions].map(([id,p])=>({id,...box(p,8)})),used=[],labels=lanes.map(l=>({x:l.x+6,y:l.y+6,w:Math.min(145,l.w-12),h:20})),routes=[];
 const inBounds=p=>p[0]>=3&&p[0]<=W-3&&p[1]>=3&&p[1]<=H-3;
 const xs=[18,W-18,...obstacles.flatMap(r=>[r.x-8,r.x+r.w+8])].filter(x=>x>=3&&x<=W-3),ys=[18,H-18,...obstacles.flatMap(r=>[r.y-8,r.y+r.h+8])].filter(y=>y>=3&&y<=H-3);
 function labelFor(points,text){
  if(!text)return null;const {w,h}=measure(text),opts=[];
  for(const s of segments(points).sort((a,b)=>dist(b.a,b.b)-dist(a.a,a.b))){for(const f of [.5,.33,.67]){const x=s.a[0]+(s.b[0]-s.a[0])*f,y=s.a[1]+(s.b[1]-s.a[1])*f;opts.push({x:x-w/2,y:y-h-7,w,h},{x:x-w/2,y:y+7,w,h},{x:x+8,y:y-h/2,w,h},{x:x-w-8,y:y-h/2,w,h})}}
  return opts.find(r=>r.x>=3&&r.y>=3&&r.x+r.w<=W-3&&r.y+r.h<=H-3&&![...obstacles,...labels].some(o=>overlap(r,o))&&!used.some(s=>intersects(s,r)))??null;
 }
 for(const [i,e] of b.edges.entries()){
  const p=positions.get(e.from),q=positions.get(e.to);let best=null,score=Infinity,bestLabel=null;
  if(b.layout!=="free"){
   for(const a of ports(p,nodes.get(e.from)))for(const z of ports(q,nodes.get(e.to))){
    if(!inBounds(a.out)||!inBounds(z.out))continue;
    const [x,y]=a.out,[u,v]=z.out;
    const candidates=[[a.out,[u,y],z.out],[a.out,[x,v],z.out],...xs.map(t=>[a.out,[t,y],[t,v],z.out]),...ys.map(t=>[a.out,[x,t],[u,t],z.out])];
    for(const path of candidates){const middle=clean(path);if(middle.some(t=>!inBounds(t)))continue;const m=segments(middle);if(m.some(s=>obstacles.some(r=>intersects(s,r))))continue;
     if(obstacles.some(r=>r.id!==e.from&&r.id!==e.to&&(intersects({a:a.end,b:a.out},r)||intersects({a:z.out,b:z.end},r))))continue;
     const full=clean([a.end,...middle,z.end]),ss=segments(full),label=labelFor(full,e.label),cost=ss.reduce((n,s)=>n+dist(s.a,s.b)+used.reduce((a,t)=>a+conflict(s,t),0),0)+18*(ss.length-1)+(e.label&&!label?2500:0);
     if(cost<score){score=cost;best=full;bestLabel=label}
    }
   }
  }
  const fallback=b.layout!=="free"&&!best;
  if(!best){let dx=q.x-p.x,dy=q.y-p.y,L=Math.max(1,Math.hypot(dx,dy)),off=Math.min(43,L/3);best=[[p.x+dx/L*off,p.y+dy/L*off],[q.x-dx/L*off,q.y-dy/L*off]]}
  const ss=segments(best);let label=bestLabel??labelFor(best,e.label),labelCollision=!!e.label&&!label;
  if(labelCollision){const {w,h}=measure(e.label);const s=ss[0];label={x:(s.a[0]+s.b[0])/2-w/2,y:(s.a[1]+s.b[1])/2-h-7,w,h}}
  if(label)labels.push(label);used.push(...ss);
  routes.push({index:i,from:e.from,to:e.to,points:best,label,fallback,labelCollision});
 }
 return routes;
}
