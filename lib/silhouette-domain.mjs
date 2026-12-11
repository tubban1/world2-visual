// Bounded approximate signed-distance field for decorative curves.
// Typed normalized geometry only; the exact SVG clip remains the final boundary.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),N=96;
const cache=new WeakMap();
const lerp=(a,b,t)=>a+(b-a)*t;
function contours(commands){const loops=[];let path=null,start=null,last=null;for(const c of commands){if(c.op==="M"){start=last=c.to;path=[c.to];}else if(c.op==="Z"){path.push(start);loops.push(path.map(p=>p.map(v=>v/100)));path=null;}else{const a=last,b=c.to;if(c.op==="L")path.push(b);else for(let i=1;i<=12;i++){const t=i/12,u=1-t;path.push(a.map((v,k)=>c.op==="Q"?u*u*v+2*u*t*c.control[k]+t*t*b[k]:u*u*u*v+3*u*u*t*c.control[k]+3*u*t*t*c.control2[k]+t*t*t*b[k]));}last=b;}}return loops;}
export function silhouetteDomain(s){
 if(!s)return null;if(cache.has(s))return cache.get(s);const loops=contours(s.commands),segments=loops.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])),d=new Float32Array(N*N),tx=new Float32Array(N*N),ty=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const x=i/(N-1),y=j/(N-1);let min=Infinity,inside=false,best=[0,0];
 for(const [a,b] of segments){const dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy;if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;if(!q)continue;
 const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/q),dist=(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2;if(dist<min){min=dist;const l=Math.sqrt(q);best=[dx/l,dy/l];}}
 const k=j*N+i;d[k]=(inside?1:-1)*Math.sqrt(min);tx[k]=best[0];ty[k]=best[1];
 }
 const sample=(x,y)=>{if(x<0||y<0||x>1||y>1)return {distance:-1,tangent:[0,0]};const a=x*(N-1),b=y*(N-1),i=Math.min(N-2,Math.floor(a)),j=Math.min(N-2,Math.floor(b)),u=a-i,v=b-j,k=j*N+i,dd=lerp(lerp(d[k],d[k+1],u),lerp(d[k+N],d[k+N+1],u),v),q=Math.round(b)*N+Math.round(a);return {distance:dd,tangent:[tx[q],ty[q]]};};
 const domain={sample};cache.set(s,domain);return domain;
}
