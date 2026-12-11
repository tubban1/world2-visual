// Exact observed values and consecutive differences. Texture never encodes extra data.
const niceStep=x=>{const p=10**Math.floor(Math.log10(x||1)),v=x/p;return p*(v<=1?1:v<=2?2:v<=2.5?2.5:v<=5?5:10)};
const num=x=>String(x);
export const decimalDifference=(a,b)=>{const parts=n=>{const [mantissa,power="0"]=String(n).toLowerCase().split("e"),[whole,frac=""]=mantissa.split(".");return [BigInt(whole+frac),Number(power)-frac.length]};const [x,p]=parts(a),[y,q]=parts(b),r=Math.min(p,q);return Number(String(x*10n**BigInt(p-r)-y*10n**BigInt(q-r))+"e"+r)};
const signed=x=>x>0?"+"+num(x):x<0?"−"+num(-x):"0";
export function observedFlow(e,d,t=0){
 const W=e.w,H=e.h-45,n=d.rows.length,left=52,right=W-42,top=37,bottom=H-82,values=d.rows.flatMap(r=>r.value===null?[]:[r.value,...(r.interval??[])]),vmin=Math.min(0,...values),vmax=Math.max(0,...values),step=niceStep((vmax-vmin||1)/4),lo=Math.floor(vmin/step)*step,hi=Math.max(lo+step,Math.ceil(vmax/step)*step);
 const x=i=>n===1?(left+right)/2:left+(right-left)*i/(n-1),y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top),labels=[],marks=[],links=[],grid=[];
 for(let i=0;i<=12&&lo+i*step<=hi+step*.00001;i++){
  const v=Number((lo+i*step).toPrecision(12)),yy=y(v);grid.push({from:[left,yy],to:[right,yy],kind:"flow-grid"});labels.push({x:left-8,y:yy+4,text:num(v),size:13,anchor:"end",maxWidth:40});
 }
 let prev=null;
 for(let i=0;i<n;i++){
  const r=d.rows[i],cx=x(i),color=e.colors[i%e.colors.length];labels.push({x:cx,y:H-48,text:r.label,size:Math.min(16,Math.max(12,(right-left)/n*.25)),maxWidth:Math.min(140,(right-left)/n*.9)});
  labels.push({x:cx,y:H-27,text:r.value===null?"Missing":num(r.value),size:17,weight:700,maxWidth:Math.min(125,(right-left)/n*.9),color});
  if(r.value===null){prev=null;continue}
  const cy=y(r.value);if(r.interval)marks.push({kind:"verticalInterval",x:cx,y1:y(r.interval[0]),y2:y(r.interval[1]),id:r.id,color});
  if(prev){const change=decimalDifference(r.value,prev.value);links.push({from:[prev.x,prev.y],to:[cx,cy],color,flow:change!==0,rich:true,delta:change,fromId:prev.id,toId:r.id});if(e.showChanges)labels.push({x:(cx+prev.x)/2,y:H-7,text:signed(change),size:14,weight:550,maxWidth:Math.min(95,(right-left)/n*.75),background:true,delta:change,fromId:prev.id,toId:r.id});}
  marks.push({kind:"node",x:cx,y:cy,r:5.5,color,id:r.id,value:r.value});
  if(e.animate&&Math.round(t*(n-1))===i)marks.push({kind:"halo",x:cx,y:cy,r:15,color});
  prev={x:cx,y:cy,value:r.value,id:r.id};
 }
 return {marks,links,labels,grid,legend:"Ordered values on a common scale; "+(e.showChanges?"bottom signed labels = change from preceding observation; ":"")+"gaps = missing. Curved fibers are decorative, not rates."};
}
