import {z} from "zod";
const id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),limit=z.number().finite().min(1e-9).max(1e12);
export const modelGeometrySchema=z.discriminatedUnion("type",[
 z.object({type:z.literal("square"),side:id,maxSide:limit}).strict(),
 z.object({type:z.literal("rectangle"),width:id,height:id,maxWidth:limit,maxHeight:limit}).strict(),
 z.object({type:z.literal("track"),distance:id,maxDistance:limit}).strict(),
 z.object({type:z.literal("reservoirs"),left:id,right:id,capacity:limit}).strict()
]);
export function validateModelGeometry(e,d){
 if(!e.model||d.type!=="series")throw Error("Model geometry requires an explicit geometry model and series");
 const m=e.model,ids=m.type==="square"?[m.side]:m.type==="rectangle"?[m.width,m.height]:m.type==="track"?[m.distance]:[m.left,m.right];
 if(new Set(ids).size!==ids.length||d.rows.length!==ids.length||ids.some(id=>!d.rows.some(r=>r.id===id))||d.rows.some(r=>r.interval))throw Error("Model geometry needs exactly its named unintervalled data rows");
}
const valid=(v,max)=>v!==null&&v>=0&&v<=max;
export function modelGeometry(e,d){
 const W=e.w,H=e.h-45,m=e.model,row=id=>d.rows.find(r=>r.id===id),labels=[],marks=[],grid=[],links=[],color=i=>e.colors[i%e.colors.length];
 const reading=(r,max)=>r.value===null?"Missing":String(r.value)+" "+d.unit+(valid(r.value,max)?"":" · out of range");
 const label=(r,x,max)=>{labels.push({x,y:H-43,text:r.label,size:16,maxWidth:W/2-25},{x,y:H-18,text:reading(r,max),size:20,weight:700,maxWidth:W/2-25});};
 let legend;
 if(m.type==="rectangle"||m.type==="square"){
  const square=m.type==="square",a=row(square?m.side:m.width),b=row(square?m.side:m.height),maxWidth=square?m.maxSide:m.maxWidth,maxHeight=square?m.maxSide:m.maxHeight,scale=Math.min((W-140)/maxWidth,(H-125)/maxHeight),x0=W/2-maxWidth*scale/2,y0=H-83;
  if(square)label(a,W/2,maxWidth);else{label(a,W*.25,maxWidth);label(b,W*.75,maxHeight);}
  if(valid(a.value,maxWidth)&&valid(b.value,maxHeight)){
   const w=a.value*scale,h=b.value*scale;marks.push({kind:"model-rect",id:a.id,x:x0,y:y0-h,w,h,base:y0,scale,widthValue:a.value,heightValue:b.value,unit:d.unit,unitGrid:maxWidth<=24&&maxHeight<=24,color:color(0),accent:color(1)});
  }else labels.push({x:W/2,y:(H-65)/2,text:"Geometry unavailable",size:19});
  grid.push({kind:"model-frame",from:[x0,y0],to:[x0+maxWidth*scale,y0]},{kind:"model-frame",from:[x0,y0],to:[x0,y0-maxHeight*scale]},{kind:"model-frame",from:[x0,y0-maxHeight*scale],to:[x0+maxWidth*scale,y0-maxHeight*scale]},{kind:"model-frame",from:[x0+maxWidth*scale,y0-maxHeight*scale],to:[x0+maxWidth*scale,y0]});
  legend="Width and height use the same spatial scale; "+(maxWidth<=24&&maxHeight<=24?"grid spacing = 1 "+d.unit+". ":"")+"Dashed outline is the declared maximum extent.";
 }else if(m.type==="track"){
  const a=row(m.distance),left=58,right=W-58,y=(H-70)/2;
  label(a,W/2,m.maxDistance);marks.push({kind:"model-track",id:a.id,left,right,y,x:valid(a.value,m.maxDistance)?left+(right-left)*a.value/m.maxDistance:null,value:a.value,max:m.maxDistance,color:color(0),accent:color(1)});
  labels.push({x:left,y:y+43,text:"0",size:14},{x:right,y:y+43,text:String(m.maxDistance)+" "+d.unit,size:14,maxWidth:95});
  if(!valid(a.value,m.maxDistance))labels.push({x:W/2,y:y-38,text:"Position unavailable",size:17});
  legend="Position along the track is proportional to the supplied distance on the stated scale.";
 }else{
  const rs=[row(m.left),row(m.right)],top=35,bottom=H-82,h=bottom-top,w=Math.min(160,W*.23);
  rs.forEach((r,i)=>{const cx=W*(i? .73:.27);label(r,W*(i?.75:.25),m.capacity);marks.push({kind:"model-reservoir",id:r.id,x:cx-w/2,y:top,w,h,fillHeight:valid(r.value,m.capacity)?h*r.value/m.capacity:null,value:r.value,max:m.capacity,color:color(i)});});
  labels.push({x:W/2,y:top+4,text:String(m.capacity)+" "+d.unit,size:13,maxWidth:W*.18},{x:W/2,y:bottom+4,text:"0",size:13});
  grid.push({kind:"model-frame",from:[W*.40,top],to:[W*.60,top]},{kind:"model-frame",from:[W*.40,bottom],to:[W*.60,bottom]});
  legend="Identical vessels share one linear fill-height scale; no inferred flow rate or physical fluid simulation.";
 }
 return {marks,grid,labels,links,legend};
}
