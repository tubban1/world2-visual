// Data-driven engraved relief: signed change determines each lobe's direction
// and peak height. The fiber count/texture is purely ornamental.
import {decimalDifference} from "./observed-flow.mjs";
const fmt=x=>String(x),signed=x=>x>0?"+"+fmt(x):x<0?"−"+fmt(-x):"0";
export function changeRelief(e,d){
 const W=e.w,H=e.h-45,n=d.rows.length,left=46,right=W-46,top=32,bottom=H-98,base=(top+bottom)/2,amp=(bottom-top)/2-24;
 const changes=d.rows.slice(1).map((r,i)=>r.value===null||d.rows[i].value===null?null:decimalDifference(r.value,d.rows[i].value)),max=Math.max(0,...changes.filter(x=>x!==null).map(Math.abs));
 const x=i=>n===1?W/2:left+(right-left)*i/(n-1),labels=[],links=[],marks=[],grid=[{kind:"zero",from:[left,base],to:[right,base]}];
 const width=Math.min(140,(right-left)/Math.max(1,n-1)*.8);
 for(let i=0;i<n;i++){const r=d.rows[i];labels.push({x:x(i),y:H-49,text:r.label,size:15,maxWidth:width},{x:x(i),y:H-24,text:r.value===null?"Missing":fmt(r.value),size:20,weight:700,maxWidth:width});}
 if(max>0){for(const k of [-1,1]){const y=base-k*amp;grid.push({kind:"relief-guide",from:[left,y],to:[right,y]});labels.push({x:left-5,y:y+4,text:signed(k*max),size:12,maxWidth:38,anchor:"end"});}}
 labels.push({x:left-5,y:base+4,text:"0",size:12,maxWidth:38,anchor:"end"});
 for(let i=0;i<changes.length;i++){
  const v=changes[i],a=x(i),b=x(i+1),cx=(a+b)/2,color=e.colors[i%e.colors.length],id=d.rows[i+1].id;
  if(v===null){labels.push({x:cx,y:base-12,text:"No change known",size:12,maxWidth:width,background:true});continue;}
  const tip=base-(max?v/max*amp:0),h=tip-base,span=b-a;
  if(v===0){marks.push({kind:"change-relief",id,fromId:d.rows[i].id,toId:id,value:v,x:a,x2:b,base,tip,color,outline:null,fibers:[]});labels.push({x:cx,y:base-12,text:"0",size:17,weight:700,delta:v,fromId:d.rows[i].id,toId:id});continue;}
  const path=(level,offset=0)=>{const yy=base+h*level;return "M "+a+" "+base+" C "+(a+span*.16)+" "+base+" "+(cx-span*.32+offset)+" "+yy+" "+cx+" "+yy+" C "+(cx+span*.32+offset)+" "+yy+" "+(b-span*.16)+" "+base+" "+b+" "+base;};
  const fibers=Array.from({length:31},(_,j)=>path((j+1)/32,span*.045*Math.sin((j+1)*.31)));
  marks.push({kind:"change-relief",id,fromId:d.rows[i].id,toId:id,value:v,x:a,x2:b,base,tip,color,outline:path(1)+" Z",fibers});
  labels.push({x:cx,y:tip+(v>0?-12:24),text:signed(v),size:18,weight:700,background:true,maxWidth:width,delta:v,fromId:d.rows[i].id,toId:id});
 }
 return {marks,links,labels,grid,legend:"Relief height from zero = signed change between adjacent observations; bottom labels = observed values. Missing breaks the relief. Engraving is decorative."};
}
