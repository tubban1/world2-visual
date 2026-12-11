// Deterministic bounded graph layout. Geometry is schematic; only supplied edges are drawn.
import {seedRandom} from "./creative.mjs";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function organicNetwork(nodes,edges,width,height,seed=1){
 const n=nodes.length,W=width,H=height,rng=seedRandom(seed),index=new Map(nodes.map((v,i)=>[v.id,i])),cx=W/2,cy=H/2;
 const minX=72,maxX=W-72,minY=28,maxY=H-35,scale=Math.sqrt((maxX-minX)*(maxY-minY)/n),ideal=Math.min(180,Math.max(62,scale*.76));
 const phase=rng()*2*Math.PI;
 let pts=nodes.map((_,i)=>{const a=phase+i*2*Math.PI/n,j=(rng()-.5)*.16;return [cx+(W*.31)*(1+j)*Math.cos(a),cy+(H*.34)*(1+j)*Math.sin(a)]});
 const links=edges.map(e=>[index.get(e.from),index.get(e.to)]);
 // Spring attraction, short-range repulsion and mild center attraction. No inferred connections.
 for(let k=0;k<180;k++){const delta=pts.map(([x,y])=>[(cx-x)*.004,(cy-y)*.004]),step=1-k/200;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let dx=pts[j][0]-pts[i][0],dy=pts[j][1]-pts[i][1],r=Math.hypot(dx,dy)||.01;const f=Math.min(18,ideal*ideal*.026/r);dx=dx/r*f;dy=dy/r*f;delta[i][0]-=dx;delta[i][1]-=dy;delta[j][0]+=dx;delta[j][1]+=dy}
  for(const [i,j] of links){let dx=pts[j][0]-pts[i][0],dy=pts[j][1]-pts[i][1],r=Math.hypot(dx,dy)||.01,f=(r-ideal)*.015;dx=dx/r*f;dy=dy/r*f;delta[i][0]+=dx;delta[i][1]+=dy;delta[j][0]-=dx;delta[j][1]-=dy}
  pts=pts.map(([x,y],i)=>[clamp(x+clamp(delta[i][0],-12,12)*step,minX,maxX),clamp(y+clamp(delta[i][1],-12,12)*step,minY,maxY)]);
 }
 // Use available width and height without changing adjacency. Center small graph in view.
 const xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));
 const factor=Math.min((maxX-minX)/Math.max(60,xmax-xmin),(maxY-minY)/Math.max(60,ymax-ymin),2.1);
 pts=pts.map(([x,y])=>[cx+(x-(xmin+xmax)/2)*factor,cy+(y-(ymin+ymax)/2)*factor]);
 const placed=[],labelSize=Math.max(11,Math.min(18,W/62)),labels=nodes.map((v,i)=>{
  const [x,y]=pts[i],w=Math.min(138,Math.max(28,v.label.length*labelSize*.60)),h=labelSize+6,choices=[[0,22],[0,-22],[w/2+16,0],[-w/2-16,0],[w*.36,29],[-w*.36,29],[w*.36,-29],[-w*.36,-29]];
  const rects=choices.map(([dx,dy])=>{const xx=clamp(x+dx,w/2+4,W-w/2-4),yy=clamp(y+dy,h/2+4,H-h/2-4);return{x:xx,y:yy,left:xx-w/2,top:yy-h/2,w,h}});
  const score=q=>placed.reduce((a,p)=>a+Math.max(0,Math.min(p.left+p.w,q.left+q.w)-Math.max(p.left,q.left))*Math.max(0,Math.min(p.top+p.h,q.top+q.h)-Math.max(p.top,q.top)),0)+pts.reduce((a,p,j)=>a+(j!==i&&p[0]>=q.left-9&&p[0]<=q.left+q.w+9&&p[1]>=q.top-9&&p[1]<=q.top+q.h+9?10000:0),0);
  const q=rects.sort((a,b)=>score(a)-score(b))[0];placed.push(q);return {x:q.x,y:q.y+labelSize*.34,text:v.label,size:labelSize,maxWidth:w,background:true,leader:[x,y,q.x,q.y]};
 });
 return {positions:pts,labels};
}
