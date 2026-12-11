import {z} from "zod";
export const thresholdSchema=z.object({value:z.number().finite().positive().max(1e12),rule:z.enum(["lt","lte","gt","gte"]),label:z.string().trim().min(1).max(60)}).strict();
export const meets=(value,t)=>value===null?null:t.rule==="lt"?value<t.value:t.rule==="lte"?value<=t.value:t.rule==="gt"?value>t.value:value>=t.value;
export function validateOrbit(e,d){
 if(!e.threshold||d.type!=="series"||d.ordered||d.rows.length>8||e.w<=650&&e.h<Math.max(650,400+d.rows.length*40)||d.rows.some(r=>r.interval||r.value!==null&&r.value<0||r.unit&&r.unit!==d.unit)||e.h<650||e.colors.length!==2)throw Error("Decision orbit requires an explicit threshold, 1–8 unordered comparable nonnegative values, two colors and 650 height.");
}
export function orbitGeometry(e,d,language="en"){
 validateOrbit(e,d);
 const zh=language==="zh",t=e.threshold,wide=e.w>650,W=e.w,H=e.h-60,rows=d.rows,n=rows.length;
 const listW=wide?Math.min(370,W*.42):W,graphicW=wide?W-listW-15:W,graphicH=wide?H-18:H-n*40-38;
 const cx=graphicW/2,cy=graphicH/2,R=Math.min(graphicW,graphicH)*.39,max=Math.max(t.value,...rows.map(r=>r.value??0)),scale=R/max;
 const marks=rows.map((r,i)=>{const a=-Math.PI/2+2*Math.PI*i/n,rad=r.value===null?null:r.value*scale;
 return {kind:"orbit",id:r.id,index:i+1,label:r.label,value:r.value,pass:meets(r.value,t),angle:a,rad,x:rad===null?null:cx+rad*Math.cos(a),y:rad===null?null:cy+rad*Math.sin(a),color:meets(r.value,t)?e.colors[0]:e.colors[1]};});
 const rule={lt:"<",lte:"≤",gt:">",gte:"≥"}[t.rule];
 return {marks,labels:[],grid:[],links:[],orbit:{cx,cy,R,thresholdRadius:t.value*scale,threshold:t.value,rule,thresholdLabel:t.label,unit:d.unit,max,listX:wide?graphicW+15:10,listY:wide?Math.max(50,(H-n*70)/2):graphicH+14,listW:wide?listW-12:W-20,rowH:wide?70:40,wide,zh},legend:zh?"圆心为 0；光点距圆心 = 数值，虚线环 = 门槛。角度、光晕仅为造型；只比较此项，不代表整体合格。":"Distance from center = value (zero at center); dashed ring = threshold. Angles and glow are decorative. This tests one criterion only."};
}
