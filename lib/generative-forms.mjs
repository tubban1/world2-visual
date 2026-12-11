// Original bounded procedural geometry; no external code, assets, or data claims.
// Normalized art coordinates; the volume operator projects 3D samples, not a measured world-space scene.
import {seedRandom,mixColor} from "./creative.mjs";
import {growthGeometry,washRaster} from "./organic-art.mjs";
import {silhouetteDomain} from "./silhouette-domain.mjs";
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const colorAt=(colors,t)=>{const p=clamp(t)*(colors.length-1),i=Math.floor(p);return mixColor(colors[i],colors[Math.min(i+1,colors.length-1)],p-i)};
export const generativeTypes=["stream","pigment","woven","volume","growth","wash"];
export const isGenerativeField=f=>generativeTypes.includes(f.type);
export function generativeCost(f){return f.type==="growth"?f.targets*f.iterations*4+f.maxNodes*(1+f.filaments):f.type==="wash"?384*384:f.type==="stream"?2*f.density*(f.steps+1):f.type==="pigment"?f.density*(f.steps+1)*1.3:f.type==="woven"?(f.threads+f.cross)*121:f.density}

const noise=(x,y,s)=>.56*Math.sin(x*3.1+y*2.7+s)+.27*Math.sin(x*7.7-y*5.2+s*1.7)+.17*Math.sin(x*13.1+y*11.3-s*.8);
export function generativeVelocity(f,x,y,p){
 const q=f.scale,ang=f.angle*Math.PI/180,dx=x-.5,dy=y-.5;
 const a=ang+f.turbulence*2.6*noise(x*q,y*q,p);
 // Add continuous tangential/attraction vectors, avoiding the angle branch-cut seam.
 const radius=Math.sqrt(dx*dx+dy*dy+.028);
 let vx=Math.cos(a)-f.twist*2.1*dy/radius,vy=Math.sin(a)+f.twist*2.1*dx/radius;
 for(const v of f.attractors??[]){const u=v.at[0]/100-x,w=v.at[1]/100-y,r2=u*u+w*w+.035,k=v.strength*2.8*Math.exp(-r2*8)/Math.sqrt(r2);vx+=k*u;vy+=k*w;}
 const length=Math.hypot(vx,vy);return length<1e-5?[0,0]:[vx/length,vy/length];
}
function streamline(f,x,y,p,direction=1,domain=null){
 const velocity=(x,y)=>{const a=generativeVelocity(f,x,y,p);if(!domain)return a;const {distance,tangent}=domain.sample(x,y),weight=clamp((.065-distance)/.065)**1.3,dot=a[0]*tangent[0]+a[1]*tangent[1],sign=dot<0?-1:1,vx=a[0]*(1-weight)+sign*tangent[0]*weight,vy=a[1]*(1-weight)+sign*tangent[1]*weight,l=Math.hypot(vx,vy);return l>1e-5?[vx/l,vy/l]:[0,0];};
 const pts=[[x,y]],h=.007*direction;
 for(let j=0;j<f.steps;j++){
  const [a,b]=velocity(x,y),[c,d]=velocity(x+a*h/2,y+b*h/2);
  x+=c*h;y+=d*h;if(x<.005||x>.995||y<.005||y>.995||f.mask&&f.mask!=="full"&&!inside(f,x,y)||domain&&domain.sample(x,y).distance<.003)break;pts.push([x,y]);
 }
 return pts;
}
function inside(f,x,y){
 if(f.mask==="ellipse")return ((x-.5)/.48)**2+((y-.5)/.46)**2<1;
 if(f.mask==="ribbon"){const c=.5+.19*Math.sin((x-.08)*TAU*1.1)+.04*Math.sin(x*TAU*2.3);return Math.abs(y-c)<.19*(.45+.55*Math.sin(Math.PI*x));}
 return true;
}
function stream(e,progress){
 const f=e.field,r=seedRandom(e.seed),p=e.phase*Math.PI/180+TAU*(e.motion?.cycles??0)*progress,lines=[],domain=e.silhouette?.flow==="guided"?silhouetteDomain(e.silhouette):null;
 for(let j=0;j<f.density;j++){
  let x=r(),y=r();if(domain){let tries=0;while(domain.sample(x,y).distance<.008&&tries++<9){x=r();y=r();}if(domain.sample(x,y).distance<.008)continue;}if(!inside(f,x,y))continue;
  const raw=[...streamline(f,x,y,p,-1,domain).reverse().slice(0,-1),...streamline(f,x,y,p,1,domain)];
  if(raw.length<8)continue;
  const hue=clamp(.5+.36*noise(x*2,y*2,p)+.2*(r()-.5)),width=e.stroke*(.25+1.6*r()**2);
  lines.push({points:raw,color:colorAt(e.colors,hue),width,opacity:e.opacity*(.22+.7*r())});
 }
 return {lines};
}
function pigment(e,progress){
 const f=e.field,r=seedRandom(e.seed),p=e.phase*Math.PI/180+TAU*(e.motion?.cycles??0)*progress,lines=[],dots=[],domain=e.silhouette?.flow==="guided"?silhouetteDomain(e.silhouette):null;
 // A cloud of deposits follows continuous trajectories; grain and accumulated transparency create dry / wet marks.
 for(let i=0;i<f.density;i++){
  const s=f.sources[i%f.sources.length],angle=r()*TAU,rad=Math.sqrt(r())*s.radius/100;
  const x=s.at[0]/100+Math.cos(angle)*rad,y=s.at[1]/100+Math.sin(angle)*rad;
  if(x<=0||x>=1||y<=0||y>=1||domain&&domain.sample(x,y).distance<.005)continue;
  const raw=streamline(f,x,y,p,1,domain),c=colorAt(e.colors,clamp((i%f.sources.length)/(Math.max(1,f.sources.length-1))*.65+r()*.35));
  const strength=e.opacity*(.03+.18*r()**2);
  if(raw.length>1)lines.push({points:raw,color:c,width:e.stroke*(.2+r()*f.wetness*4),opacity:strength});
  for(let k=0;k<raw.length;k+=5){
   const [a,b]=raw[k],jitter=.002+f.grain*.009,xx=a+(r()-.5)*jitter,yy=b+(r()-.5)*jitter;
   if(xx>0&&xx<1&&yy>0&&yy<1)dots.push({x:xx,y:yy,radius:e.stroke*(.08+r()*.6),color:c,opacity:strength*(.5+r())});
  }
 }
 return {lines,dots};
}
function woven(e,progress){
 const f=e.field,p=e.phase*Math.PI/180+TAU*(e.motion?.cycles??0)*progress,r=seedRandom(e.seed),lines=[];
 const project=(u,v)=>{
  // A continuous folded surface. Two independent thread systems share the same deformation.
  const wave=Math.sin(u*TAU*f.folds+p+v*2.8)*Math.sin(Math.PI*v),z=f.relief*(wave*.57+.31*Math.sin(v*TAU+u*5+p));
  let x=.08+.84*u+f.warp*.12*Math.sin(v*TAU+p)*Math.sin(Math.PI*u),y=.13+.74*v+z*.21+f.warp*.09*Math.sin(u*TAU+p)*Math.sin(Math.PI*v);
  const a=f.angle*Math.PI/180,dx=x-.5,dy=y-.5;
  return {x:.5+Math.cos(a)*dx-Math.sin(a)*dy,y:.5+Math.sin(a)*dx+Math.cos(a)*dy,z};
 };
 for(let axis=0;axis<2;axis++){
  const n=axis?f.cross:f.threads;
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,offset=r(),points=Array.from({length:121},(_,i)=>{const u=i/120;return axis?project(u,t):project(t,u)});
   // Draw overlapping short sections sorted by depth; thread hue changes slowly with geometry and light.
   for(let i=0;i<120;i+=4){
    const a=points.slice(i,i+5),z=a.reduce((n,q)=>n+q.z,0)/a.length,light=clamp(.45+.5*z+.15*Math.sin(i*.12+t*8)),base=colorAt(e.colors,clamp(t*.72+axis*.17+offset*.1));
    lines.push({points:a.map(q=>[q.x,q.y]),color:mixColor(base,light>.5?"#FFFFFF":"#10151B",Math.abs(light-.5)*.55),width:e.stroke*(axis?.65:1.15),opacity:e.opacity*(.8+.2*light),depth:z+(axis?Math.sin(j*2.1+i*.8)*.022:0)});
   }
  }
 }
 lines.sort((a,b)=>a.depth-b.depth);return {lines};
}
function volume(e,progress){
 const f=e.field,r=seedRandom(e.seed),p=e.phase*Math.PI/180+TAU*(e.motion?.cycles??0)*progress,dots=[],ay=f.azimuth*Math.PI/180+p,ax=f.elevation*Math.PI/180;
 const rotate=(x,y,z)=>{const X=x*Math.cos(ay)-z*Math.sin(ay),Z=x*Math.sin(ay)+z*Math.cos(ay);return [X,y*Math.cos(ax)-Z*Math.sin(ax),y*Math.sin(ax)+Z*Math.cos(ax)]};
 for(let i=0;i<f.density;i++){
  const u=r()*TAU,v=r()*TAU,j=(r()-.5)*f.dispersion,variation=r();let x,y,z,normal;
  if(f.form==="torus"){
   const irregular=f.relief*(.08*Math.sin(u*3+.5)+.045*Math.sin(u*7+v*2)),tube=.23+j+irregular,R=.68+tube*Math.cos(v);
   x=R*Math.cos(u);y=tube*Math.sin(v)+f.relief*.12*Math.sin(u*3);z=R*Math.sin(u);normal=[Math.cos(v)*Math.cos(u),Math.sin(v),Math.cos(v)*Math.sin(u)];
  }else if(f.form==="shell"){
   const h=r()*2-1,rr=Math.sqrt(1-h*h),k=.88+f.relief*(.22*Math.sin(u*3+h*5)+.09*Math.cos(u*7-h*8))+.1*j;
   normal=[rr*Math.cos(u),h,rr*Math.sin(u)];[x,y,z]=normal.map(q=>q*k);
  }else if(f.form==="helix"){
   const t=r()*2-1,a=t*Math.PI*f.turns,rr=.56+(.12+j*.5)*Math.cos(v),q=.11*Math.sin(v);
   x=rr*Math.cos(a);y=t+q;z=rr*Math.sin(a);normal=[Math.cos(a)*Math.cos(v),Math.sin(v),Math.sin(a)*Math.cos(v)];
  }else{
   const a=r()*2-1,b=r()*2-1,phase=a*TAU*f.turns+b*2+p+f.relief*.6*Math.sin(a*4+b*3),height=.25+.12*f.relief*Math.sin(b*3+a*2);
   x=a*(.85+.14*Math.cos(b*2));y=height*Math.sin(phase)+j;z=b*.78;normal=[-height*TAU*f.turns*Math.cos(phase),1,-height*2*Math.cos(phase)];
  }
  // Non-uniform local density is decorative, never quantitative. Keep random stream stable across poses.
  const texture=.5+.5*noise(x*3.2,y*3.8+z*1.6,.8),stripe=.5+.5*Math.sin(14*u+4*v+2*noise(x*2,z*3,1));
  const density=f.structure==="striated"?.28+.72*stripe:f.structure==="clustered"?.23+.77*texture:1;
  const radiusRandom=r();if(variation>density)continue;
  const [dx,dy,depth]=rotate(x,y,z),nn=rotate(...normal),norm=Math.hypot(...nn)||1;
  const lambert=clamp((nn[0]*-.45+nn[1]*.72+nn[2]*.52)/norm),rim=1-Math.abs(nn[2]/norm),light=f.lighting==="rim"?clamp(.12+.72*rim**1.8+.25*lambert):f.lighting==="directional"?clamp(.13+.76*lambert+.13*rim):clamp(.43+.28*depth+.24*lambert);
  const scale=.36/(1-depth*f.perspective*.24),xx=.5+dx*scale,yy=.5-dy*scale;
  if(xx<.01||xx>.99||yy<.01||yy>.99)continue;
  const lit=clamp(light*.83+texture*.17),radius=e.stroke*(.25+1.35*radiusRandom**2)*(1+depth*.31);
  dots.push({x:xx,y:yy,radius,color:colorAt(e.colors,lit),opacity:clamp(e.opacity*(.15+.85*light)),depth});
 }
 dots.sort((a,b)=>a.depth-b.depth);return {dots};
}
export function generativeGeometry(e,progress=0){
 progress=clamp(progress);
 switch(e.field.type){case "growth":return growthGeometry(e,progress);case "wash":return {raster:washRaster(e,progress)};case "stream":return stream(e,progress);case "pigment":return pigment(e,progress);case "woven":return woven(e,progress);case "volume":return volume(e,progress);default:throw Error("Unknown generative field")}
}
