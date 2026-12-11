// Subject-defined radial engravings. A precise marker encodes each metric's
// normalized value; the surrounding tapered ribbons are aesthetic, never extra data.
import {z} from "zod";
const id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),n=(a,b)=>z.number().finite().min(a).max(b);
const point=z.tuple([n(4,96),n(4,96)]);
const customAxis=z.object({zero:point,limit:point,labelAt:point,anchor:z.enum(["start","middle","end"]).default("middle")}).strict();
export const engravingSchema=z.object({
 axes:z.array(z.object({row:id,max:n(1e-9,1e12),geometry:customAxis.optional()}).strict()).min(3).max(8),
 rotation:n(-360,360).default(-90),twist:n(-.8,.8).default(.42),
 spread:n(.2,.8).default(.68),strands:z.number().int().min(3).max(32).default(16),
 hub:n(.08,.25).default(.15),finish:z.enum(["silk","etch","glass"]).default("etch")
}).strict();
export function validateEngraving(e,d){
 const a=e.engraving;
 if(!a||d.rows.length!==a.axes.length||new Set(a.axes.map(v=>v.row)).size!==d.rows.length||a.axes.some(v=>!d.rows.some(r=>r.id===v.row)))throw Error("Engraving needs one explicit positive maximum for every row, 3–8 rows");
 if(a.axes.some(v=>v.geometry)&&!a.axes.every(v=>v.geometry))throw Error("Custom engraving requires geometry for every axis");
 for(const v of a.axes)if(v.geometry){const [x,y]=v.geometry.zero,[u,w]=v.geometry.limit;if(Math.hypot((u-x)*e.w/100,(w-y)*(e.h-45)/100)<40)throw Error("Custom engraving scale must be at least 40 units: "+v.row);}
 if(e.w<540||e.h<400)throw Error("Engraving needs at least 540 × 400 area");
}
export function engravingGeometry(e,d,t=0){
 const a=e.engraving,W=e.w,H=e.h-45,N=a.axes.length,step=2*Math.PI/N,cx=W/2,cy=H/2,R=Math.min(W-220,H-106)/2,r0=R*a.hub,span=R-r0,turn=a.twist*step/2,pt=(r,angle)=>[cx+r*Math.cos(angle),cy+r*Math.sin(angle)],fmt=p=>p.map(v=>Number(v.toFixed(5))).join(" ");
 const marks=[],labels=[],links=[],grid=[],custom=!!a.axes[0].geometry;
 if(!custom)for(const f of [0,.25,.5,.75,1])grid.push({kind:"profile-ring",x:cx,y:cy,r:r0+span*f,f});
 for(const [i,axis] of a.axes.entries()){
  const row=d.rows.find(r=>r.id===axis.row),v=row.value,unit=row.unit??d.unit,angle=a.rotation*Math.PI/180+i*step,color=e.colors[i%e.colors.length],valid=v!==null&&v>=0&&v<=axis.max,frac=valid?v/axis.max:null,theta=angle+turn,scale=p=>[p[0]*W/100,p[1]*H/100],base=custom?scale(axis.geometry.zero):pt(r0,theta),max=custom?scale(axis.geometry.limit):pt(R,theta),tip=valid?base.map((v,k)=>v+(max[k]-v)*frac):null;
  // Every quantitative marker sits on the same explicit angular ray as its zero and max.
  // Decorative curves stay inside the sector and do not change the encoded endpoint.
  grid.push({kind:"profile-axis",from:base,to:max,row:row.id});
  if(custom){grid.push({kind:"profile-terminal",x:base[0],y:base[1]},{kind:"profile-terminal",x:max[0],y:max[1]});}
  if(valid){
   const reach=Math.hypot(tip[0]-base[0],tip[1]-base[1]),wing=step*a.spread/2;
   const along=(f,q)=>{if(!custom)return pt(r0+reach*f,theta+q*wing*(f<.5?.9:1)-turn*(f<.5?.24:.15));const dx=max[0]-base[0],dy=max[1]-base[1],L=Math.hypot(dx,dy),offset=reach*(q*a.spread*.43+a.twist*.24);return [Math.max(2,Math.min(W-2,base[0]+(tip[0]-base[0])*f-dy/L*offset)),Math.max(2,Math.min(H-2,base[1]+(tip[1]-base[1])*f+dx/L*offset))]};
   const lines=[];
   if(reach>0){
    for(let j=0;j<a.strands;j++){const q=2*j/(a.strands-1)-1;lines.push("M "+fmt(base)+" C "+fmt(along(.18,q))+" "+fmt(along(.78,q))+" "+fmt(tip))}
   }
   const left1=along(.18,-1),left2=along(.78,-1),right1=along(.18,1),right2=along(.78,1);
   const outline=reach>0?"M "+fmt(base)+" C "+fmt(left1)+" "+fmt(left2)+" "+fmt(tip)+" C "+fmt(right2)+" "+fmt(right1)+" "+fmt(base)+" Z":null;
   marks.push({kind:"engraving",id:row.id,value:v,unit,max:axis.max,frac,x:tip[0],y:tip[1],base,tip,lines,outline,color,finish:a.finish,highlight:e.animate&&Math.min(N-1,Math.floor(Math.max(0,Math.min(1,t))*N))===i});
  }
  const label=custom?scale(axis.geometry.labelAt):pt(R+34,theta),c=Math.cos(theta),s=Math.sin(theta);
  // Labels use distinct radial anchors and the real data range, not a fabricated rank.
  const anchor=custom?axis.geometry.anchor:c>.38?"start":c<-.38?"end":"middle",x=label[0],y=label[1],maxWidth=Math.max(50,Math.min(174,anchor==="start"?W-x-5:anchor==="end"?x-5:2*Math.min(x,W-x)-8));
  labels.push({x,y:y-4,text:row.label,anchor,size:17,maxWidth,weight:700},{x,y:y+16,text:v===null?"—":String(v)+" / "+axis.max+" "+unit+(valid?"":" !"),anchor,size:14,maxWidth});
 }
 const outOfRange=d.rows.some(r=>r.value!==null&&(!marks.some(m=>m.id===r.id)));
 return {marks,links,labels,grid,legend:"Marker distance from zero, as fraction of scale = value / maximum. Ribbons decorative."+(outOfRange?" ! outside domain, no marker.":"")+(d.rows.some(r=>r.interval)?" Intervals in inspector.":"")};
}
