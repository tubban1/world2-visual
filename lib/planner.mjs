import {z} from "zod";
import {validateComposition} from "./composition.mjs";
import {scenes} from "./scenes.mjs";
import {composeVisualPlan} from "./visual-plan.mjs";
const str=n=>z.string().trim().min(1).max(n),id=str(28).regex(/^[A-Za-z0-9_-]+$/);
const tone=z.enum(["ink","muted","green","amber","red","blue","violet"]).default("ink");
const symbol=z.enum(["person","people","document","database","server","target","check","clock","warning","lightbulb","globe","folder","spark","magnifier"]);
const visual=z.discriminatedUnion("kind",[
 z.object({kind:z.literal("chart"),chart:z.enum(["bar","line","horizontal","donut"]),unit:z.string().max(32).optional(),data:z.array(z.object({label:str(90),value:z.number().finite().nullable(),tone:z.enum(["ink","muted","green","amber","red","blue","violet"]).optional()}).strict()).min(2).max(12)}).strict(),
 z.object({kind:z.literal("units"),count:z.number().int().min(0).max(200).nullable(),unit:str(32),label:str(100)}).strict(),
 z.object({kind:z.literal("engine"),scene:z.discriminatedUnion("type",scenes.slice(1))}).strict()
]);
const item=z.object({id,label:str(68),detail:z.string().max(700).optional(),value:z.string().max(36).optional(),tone,symbol:symbol.optional(),visual:visual.optional(),refs:z.array(str(48)).max(8).default([])}).strict();
export const planSchema=z.object({title:str(140),summary:str(650),takeaway:str(140),takeawayRefs:z.array(str(48)).max(8).default([]),language:z.enum(["en","zh","de","fr"]).default("en"),style:z.enum(["auto","sketch","clean","technical","illustrative"]).default("auto"),intent:z.enum(["sequence","compare","network","layers","overview"]),items:z.array(item).min(2).max(8),focus:id.optional(),links:z.array(z.object({from:id,to:id,label:z.string().max(42).optional(),refs:z.array(str(48)).max(8).default([])}).strict()).max(10).default([]),sources:z.array(z.object({id:str(48),label:str(240),excerpt:z.string().max(1200).optional()}).strict()).max(30).default([])}).strict();
// Semantic layout, not a semantic inference engine. Caller states sequence, grouping and links.
// Equal sized containers never imply quantitative area. No edges invented.
export function composePlan(raw,mode="brief"){
 const p=planSchema.parse(raw),ids=new Set(p.items.map(i=>i.id));if(p.items.some(i=>i.id.startsWith("v-")||i.id.endsWith("-value")||i.id.endsWith("-visual")))throw Error("Reserved plan ID prefix/suffix");if(ids.size!==p.items.length)throw Error("Duplicate plan item IDs");
 if(p.focus&&!ids.has(p.focus))throw Error("Unknown focus");
 const keys=new Set();for(const e of p.links){let k=e.from+":"+e.to;if(e.from===e.to||!ids.has(e.from)||!ids.has(e.to)||keys.has(k)||keys.has(e.to+":"+e.from))throw Error("Invalid plan link");keys.add(k)}
 if(p.intent==="network"&&!p.focus)throw Error("Network requires explicit focus");
 if(p.intent!=="network"&&p.links.length)throw Error("Use network for explicit directed relationships; use sequence for explicit ordered stages");
 if(p.intent==="network"&&p.links.some(e=>e.from!==p.focus&&e.to!==p.focus))throw Error("Focused network supports links to or from the focus; use freeform document for general networks");
 if(p.intent==="network"&&p.items.length>7)throw Error("Focused network supports at most 7 items");
 if(p.items.some(i=>i.visual))return composeVisualPlan(p,mode,false);
 const W=900,els=[],groups=[],positions=new Map(),edges=[];
 const txt=(id,x,y,w,h,text,size=24,tone="ink",weight="medium",align="left",detail,refs=[])=>({id,kind:"text",x,y,w,h,text,size,tone,weight,align,detail,refs});
 const shape=(id,x,y,w,h,tone,shape="rect",fill="wash")=>({id,kind:"shape",x,y,w,h,tone,shape,fill});
 const path=(id,x,y,w,h,points,tone="muted",arrow=false,detail,refs=[])=>({id,kind:"path",x,y,w,h,points,tone,arrow,detail,refs});
 const put=(e,g)=>{els.push(e);if(g)g.push(e.id);return e};
 const header=[put(txt("v-takeaway",38,22,824,114,p.takeaway,36,"ink","bold","left",p.summary,p.takeawayRefs)).id,put(path("v-rule",38,142,824,8,[[0,50],[100,50]],"green")).id];
 const items=p.items;
 let H=600;
 // Every label and value remains a stable selectable element, with the full detail and refs.
 function content(i,x,y,w,h,{number=false,center=false,background=false,focus=false}={}){
  const g=[];groups.push({item:i,ids:g});positions.set(i.id,{x,y,w,h});
  let tx=x+12,tw=w-24,ty=y+12;
  if(background)put(shape("v-bg-"+i.id,x,y,w,h,i.tone,focus&&p.intent==="network"?"ellipse":"rect",focus?"wash":"none"),g);
  if(number){if(p.intent==="sequence")put(shape("v-disc-"+i.id,x+3,y+3,49,43,i.tone,"ellipse","wash"),g);put(txt("v-num-"+i.id,x+3,y+12,49,28,String(items.indexOf(i)+1).padStart(2,"0"),21,i.tone,"bold","center"),g);if(w<360){ty+=38}else{tx+=55;tw-=55}}
  if(i.symbol){let side=Math.min(52,h*.28);if(number&&w<360){put({id:"v-icon-"+i.id,kind:"symbol",symbol:i.symbol,x:x+w-side-12,y:y+7,w:side,h:side,tone:i.tone},g);ty=Math.max(ty,y+side+11)}else if(center){put({id:"v-icon-"+i.id,kind:"symbol",symbol:i.symbol,x:x+(w-side)/2,y:y+10,w:side,h:side,tone:i.tone},g);ty+=side+8}else{put({id:"v-icon-"+i.id,kind:"symbol",symbol:i.symbol,x:tx,y:ty,w:side,h:side,tone:i.tone},g);tx+=side+10;tw-=side+10}}
  if(i.value){let vh=Math.min(50,h*.29);put(txt(i.id+"-value",tx,ty,tw,vh,i.value,focus?45:36,i.tone,"bold",center?"center":"left",i.detail,i.refs),g);ty+=vh+2}
  put(txt(i.id,tx,ty,tw,Math.max(20,y+h-ty-10),i.label,focus?30:26,i.tone,focus?"bold":"medium",center?"center":"left",i.detail,i.refs),g);
 }
 if(p.intent==="sequence"){
  // Winding pathway metaphor: explicit sequence, no implied throughput or quantities.
  const cols=items.length<=3?items.length:2,rows=Math.ceil(items.length/cols),cw=(824-(cols-1)*40)/cols,ch=items.some(i=>i.value||i.label.length>42)?218:154;
  H=176+rows*(ch+40)+28;
  items.forEach((i,k)=>{let row=Math.floor(k/cols),col=row%2?cols-1-k%cols:k%cols;let x=38+col*(cw+40),y=176+row*(ch+40);content(i,x,y,cw,ch,{number:true,background:false});});
  for(let k=1;k<items.length;k++){let a=positions.get(items[k-1].id),b=positions.get(items[k].id),x,y,w,h,points;if(a.y===b.y){x=Math.min(a.x+a.w,b.x+b.w);y=a.y+a.h/2-6;w=40;h=12;points=a.x<b.x?[[0,50],[100,50]]:[[100,50],[0,50]]}else{x=a.x+a.w/2-6;y=a.y+a.h;w=12;h=40;points=[[50,0],[50,100]]}let e=path("v-edge-"+k,x,y,w,h,points,"muted",true);els.push(e);edges.push({id:e.id,from:items[k-1].id,to:items[k].id})}
 }else if(p.intent==="compare"){
  // Equal aligned columns with shared baseline. No implied numeric ranking.
  let cols=items.length===2?2:Math.min(3,items.length),rows=Math.ceil(items.length/cols),cw=(824-(cols-1)*32)/cols,ch=205;H=176+rows*(ch+30)+24;
  items.forEach((i,k)=>{let x=38+(k%cols)*(cw+32),y=176+Math.floor(k/cols)*(ch+30);content(i,x,y,cw,ch,{center:true});put(path("v-baseline-"+i.id,x+10,y+ch-8,cw-20,8,[[0,50],[100,50]],i.tone),groups.at(-1).ids)});
 }else if(p.intent==="layers"){
  // Ordered strata, equal-width bands; no quantity implied.
  let ch=145;H=170+items.length*(ch+12)+25;items.forEach((i,k)=>content(i,76,170+k*(ch+12),748,ch,{number:true,background:true}));
 }else if(p.intent==="network"){
  // Explicit hub and spoke. Nodes not linked remain unconnected.
  let center=items.find(i=>i.id===p.focus),others=items.filter(i=>i!==center),left=others.slice(0,Math.ceil(others.length/2)),right=others.slice(left.length),rows=Math.max(left.length,right.length),area=Math.max(210,192+(rows-1)*220);H=184+area+36;
  content(center,321,184+(area-210)/2,258,210,{center:true,background:true,focus:true});
  for(const [side,arr] of [[0,left],[1,right]])arr.forEach((i,k)=>content(i,side?648:38,184+(area-(arr.length*192+Math.max(0,arr.length-1)*28))/2+k*220,214,192,{center:true,background:true}));
  p.links.forEach((e,k)=>{let a=positions.get(e.from),b=positions.get(e.to),fromCenter=e.from===p.focus,other=fromCenter?b:a,c=positions.get(p.focus),leftSide=other.x<c.x;
   let x=leftSide?other.x+other.w:c.x+c.w,y1=other.y+other.h/2,y2=c.y+c.h/2,w=leftSide?c.x-x:other.x-x,y=Math.min(y1,y2)-5,h=Math.abs(y1-y2)+10,pt1=[leftSide?0:100,(y1-y)/h*100],pt2=[leftSide?100:0,(y2-y)/h*100];
   let edge=path("v-link-"+k,x,y,w,h,fromCenter?[pt2,pt1]:[pt1,pt2],"muted",true,e.label,e.refs);els.push(edge);edges.push({id:edge.id,from:e.from,to:e.to});});
 }else{
  // One editorial focal point with an open list, not a wall of cards.
  let focal=items.find(i=>i.id===p.focus),rest=items.filter(i=>i!==focal);if(!focal){let cw=396,ch=174;H=178+Math.ceil(items.length/2)*185+40;items.forEach((i,k)=>content(i,38+(k%2)*428,178+Math.floor(k/2)*185,cw,ch,{}));}else{H=Math.max(420,178+Math.ceil(rest.length/2)*185+40);
  content(focal,38,178,270,H-212,{center:true,background:true,focus:true});
  rest.forEach((i,k)=>content(i,338+(k%2)*262,178+Math.floor(k/2)*185,244,174,{background:false}));}
 }
 // Restrict reserved IDs to avoid collisions with generated labels, symbols and ornaments.
 const all=new Set();for(const e of els){if(all.has(e.id))throw Error("Plan item ID collides with generated element: "+e.id);all.add(e.id)}
 let steps=[];if(mode==="story"){
 const visible=[...header];for(const g of groups){visible.push(...g.ids);for(const e of edges)if(visible.includes(e.from)&&visible.includes(e.to)&&!visible.includes(e.id))visible.push(e.id);steps.push({title:g.item.label,note:g.item.detail?.slice(0,500)||g.item.label,show:[...visible],focus:[g.item.id]})}
 }
 // Short one-line takeaways need less reserved vertical space.
 if(Array.from(p.takeaway).length<=48){for(const e of els){if(e.id==="v-takeaway")e.h=84;else if(e.id==="v-rule")e.y-=30;else e.y-=30;}H-=30;}
 return validateComposition({title:p.title,summary:p.summary,language:p.language,style:p.style,canvas:{width:W,height:Math.max(360,H)},elements:els,steps,sources:p.sources});
}
export const designDemo={title:"From scattered information to a decision",summary:"Illustrative example of an ordered workflow. The stage labels are not measured results.",takeaway:"Make the decision visible, keep the evidence accessible.",intent:"sequence",style:"auto",items:[{id:"collect",label:"Collect the original material",symbol:"document",tone:"blue",detail:"Retain the original evidence and the question being asked."},{id:"verify",label:"Check facts and uncertainty",symbol:"magnifier",tone:"green",detail:"Separate verified information from assumptions."},{id:"decide",label:"Choose the next action",symbol:"target",tone:"amber",detail:"Make the next decision clear, without dropping supporting facts."}],sources:[]};
