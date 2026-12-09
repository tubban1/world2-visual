import {validateComposition} from "./composition.mjs";
// Coordinate-free, bounded infographic layout. Relationships remain explicit caller facts.
const chars=s=>Array.from(s??"").reduce((n,c)=>n+(/[\u2e80-\uffff]/u.test(c)?1:.62),0);
const textH=(text,width,size)=>Math.max(size*1.25,Math.ceil(chars(text)*size/Math.max(1,width-6))*size*1.25+8);
const bodyH=v=>!v?0:v.kind==="chart"?255:v.kind==="units"?165:({series:320,units:240,board:320,space:375}[v.scene.type]);
export function composeVisualPlan(p,mode="brief",portrait=false){
 if(p.intent==="network")throw Error("Use an explicit board scene for a rich network, or use the focused semantic network plan.");
 const W=portrait?600:900,M=portrait?24:38,gap=portrait?18:28,cols=portrait||p.intent==="layers"?1:2,cw=(W-2*M-(cols-1)*gap)/cols;
 const items=p.intent==="overview"&&p.focus?[p.items.find(i=>i.id===p.focus),...p.items.filter(i=>i.id!==p.focus)]:p.items;
 const elements=[],groups=[],positions=new Map();const add=(e,g)=>{elements.push(e);g?.push(e.id);return e.id};
 const txt=(id,text,x,y,w,h,size,tone="ink",weight="medium",detail,refs=[])=>({id,kind:"text",text,x,y,w,h,size,tone,weight,detail,refs});
 const takeH=textH(p.takeaway,W-2*M,36),header=[add(txt("v-takeaway",p.takeaway,M,18,W-2*M,takeH,36,"ink","bold",p.summary,p.takeawayRefs)),add({id:"v-rule",kind:"path",x:M,y:takeH+26,w:W-2*M,h:8,points:[[0,50],[100,50]],tone:"green"})];
 let y=takeH+51;const rowSize=[];
 function itemSize(item){const tw=cw-20-(item.symbol?45:0)-(["sequence","layers"].includes(p.intent)?45:0);const title=textH(item.label,tw,portrait?32:28),value=item.value?textH(item.value,cw-20,40)+8:0;return {head:Math.max(title,item.symbol?44:0)+10,value,body:bodyH(item.visual)}}
 const sizes=items.map(itemSize);
 for(let i=0;i<items.length;i+=cols){let row=sizes.slice(i,i+cols);rowSize.push(Math.max(...row.map(s=>s.head+s.value+(s.body?s.body+10:0)))+12)}
 const desired=y+rowSize.reduce((a,b)=>a+b+gap,0)+8;
 if(desired>1600)throw Error("Rich layout exceeds the bounded canvas; split the content into fewer visual blocks.");
 for(let start=0;start<items.length;start+=cols){
  for(let j=0;j<cols&&start+j<items.length;j++){
   let i=start+j,item=items[i],size=sizes[i],x=M+j*(cw+gap),ty=y+4,tx=x+8,tw=cw-16;const ids=[];
   if(["sequence","layers"].includes(p.intent)){add(txt("v-num-"+item.id,String(i+1).padStart(2,"0"),tx,ty,38,40,27,item.tone,"bold"),ids);tx+=44;tw-=44}
   if(item.symbol){add({id:"v-icon-"+item.id,kind:"symbol",symbol:item.symbol,x:tx,y:ty,w:38,h:38,tone:item.tone},ids);tx+=44;tw-=44}
   add(txt(item.id,item.label,tx,ty,tw,size.head-6,portrait?32:28,item.tone,"bold",item.detail,item.refs),ids);ty+=size.head;
   if(item.value){add(txt(item.id+"-value",item.value,x+8,ty,cw-16,size.value-6,40,item.tone,"bold",item.detail,item.refs),ids);ty+=size.value}
   if(item.visual){add({...item.visual,id:item.id+"-visual",x:x+6,y:ty+3,w:cw-12,h:size.body,tone:item.tone,refs:item.refs,detail:item.detail},ids);ty+=size.body+8}
   positions.set(item.id,{x,y,w:cw,h:rowSize[start/cols]});groups.push({item,ids});
  }
  y+=rowSize[start/cols]+gap;
 }
 let steps=[];if(mode==="story"){const show=[...header];for(const g of groups){show.push(...g.ids);steps.push({title:g.item.label,note:g.item.detail?.slice(0,500)||g.item.label,show:[...show],focus:[g.item.id,...(g.item.visual?[g.item.id+"-visual"]:[])]})}}
 return validateComposition({title:p.title,summary:p.summary,language:p.language,style:p.style,canvas:{width:W,height:Math.max(360,Math.ceil(y+8))},elements,steps,sources:p.sources});
}
