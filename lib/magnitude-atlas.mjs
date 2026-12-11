// Exact magnitude geometry. Relative areas/angles refer ONLY to supplied positive
// rows, not an inferred complete population or the capacity of a physical system.
import {packSiblings,packEnclose} from "d3";
export const atlasEligible=d=>d?.type==="series"&&!d.ordered&&d.rows.every(r=>(r.value===null||r.value>=0)&&!r.interval&&(!r.unit||r.unit===d.unit))&&d.rows.some(r=>r.value>0);
export function magnitudeAtlas(e,d,language="en"){
 if(!atlasEligible(d))throw Error("Magnitude atlas needs unordered, same-unit, nonnegative observations without intervals and at least one positive value");
 const W=e.w,H=e.h-45,rows=d.rows,total=rows.reduce((s,r)=>s+(r.value??0),0),positive=rows.map((r,i)=>({...r,i})).filter(r=>r.value>0),marks=[],labels=[],grid=[],links=[],color=i=>e.colors[i%e.colors.length],style=e.layout;
 // A portrait-friendly layout: top artwork, then exact labels in two columns.
 const narrow=W<=600,cols=narrow?1:2,lines=Math.ceil(rows.length/cols),font=narrow?23:22;
 const top=Math.min(H*.61,H-lines*(font+10)-38),left=16,wide=W-32,graphicH=Math.max(50,top-22);
 const add=(r,geom)=>marks.push({kind:"atlas",id:r.id,index:r.i+1,value:r.value,color:color(r.i),...geom});
 if(style==="grid"){
  // Recursive binary partition, exact area per unit. Preserve supplied order.
  function split(a,x,y,w,h){if(a.length===1){add(a[0],{shape:"tile",x,y,w,h});return}
   const sum=a.reduce((s,r)=>s+r.value,0);let cut=1,best=Infinity,part=0;for(let j=1;j<a.length;j++){part+=a[j-1].value;const err=Math.abs(part-sum/2);if(err<best){best=err;cut=j}}
   const q=a.slice(0,cut).reduce((s,r)=>s+r.value,0)/sum;
   if(w>=h){split(a.slice(0,cut),x,y,w*q,h);split(a.slice(cut),x+w*q,y,w*(1-q),h)}
   else{split(a.slice(0,cut),x,y,w,h*q);split(a.slice(cut),x,y+h*q,w,h*(1-q))}
  }split(positive,left,8,wide,graphicH);
 }else if(style==="radial"){
  const circles=positive.map(r=>({r:Math.sqrt(r.value),row:r}));packSiblings(circles);const b=packEnclose(circles),k=Math.min(wide,graphicH)/(2*b.r)*.96;
  for(const c of circles)add(c.row,{shape:"disc",x:W/2+(c.x-b.x)*k,y:8+graphicH/2+(c.y-b.y)*k,r:c.r*k});
 }else{
  // Shared x-parametric cubic boundaries. Each boundary is affine in cumulative
  // proportion, so the integral of band thickness is exactly proportional to value.
  // The curved envelope and surface linework are artistic, not chronology or geology.
  const xs=[left,left+wide*.23,left+wide*.70,left+wide],center=[.42,.08,.92,.44],thickness=[.78,.78,.78,.78];
  const curve=f=>xs.map((x,i)=>[x,8+graphicH*(center[i]+(f-.5)*thickness[i])]);
  let start=0;for(const row of positive){const end=start+row.value/total,a=curve(start),b=curve(end);add(row,{shape:"stratum",a,b,fraction:row.value/total,lines:Array.from({length:5},(_,j)=>curve(start+(end-start)*(j+1)/6))});start=end;}

 }
 const legendY=top+24,dy=Math.min(40,(H-legendY-3)/lines),col=W/cols;
 rows.forEach((row,i)=>{const x=16+Math.floor(i/lines)*col,y=legendY+(i%lines)*dy;labels.push({x,y,text:String(i+1).padStart(2,"0"),anchor:"start",size:font,color:color(i),maxWidth:32},{x:x+43,y,text:row.label,anchor:"start",size:font,maxWidth:col*.64-45},{x:x+col-32,y,text:row.value===null?"—":String(row.value)+" "+d.unit,anchor:"end",size:font,weight:700,maxWidth:col*.35});});
 return {marks,labels,links,grid,legend:language==="zh"?(style==="grid"?"分区面积":style==="radial"?"圆形面积":"曲面条带面积")+"与所列正值成比例；0 无面积；— 为缺失。"+(style==="organic"?" 按编号从上到下排列；同一截面厚度也与数值成比例。曲线仅为造型。":""):(style==="grid"?"Tile area":style==="radial"?"Disc area":"Curved band area")+" proportional to listed positive values; zero has no area; — = missing."+(style==="organic"?" Top to bottom follows the key. Thickness shares a common scale; curvature is decorative, not time.":"")};
}
