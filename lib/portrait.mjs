import {validateComposition} from "./composition.mjs";
// A separate, bounded portrait composition. Do not reinterpret freeform geometry.
export function portraitPlan(plan,desktop,mode){
 if(plan.intent==="network")return null; // hub-and-spoke needs a dedicated relationship-preserving layout.
 const W=600,margin=24,els=[],groups=[],edges=[];
 const orig=new Map(desktop.elements.map(e=>[e.id,e]));
 const put=(id,box,extra={})=>{let e=orig.get(id);if(!e)return null;els.push({...e,...box,...extra});return id};
 const height=(text,width,size)=>Math.max(size*1.35,Math.ceil(Array.from(text).reduce((n,c)=>n+(/[\u2e80-\uffff]/u.test(c)?1:.64),0)*size/(width-8))*size*1.25+10);
 let y=20;
 let h=height(plan.takeaway,W-2*margin,36);
 const header=[put("v-takeaway",{x:margin,y,w:W-2*margin,h},{size:36,align:"left"})];y+=h+14;
 header.push(put("v-rule",{x:margin,y,w:W-2*margin,h:8}));y+=26;
 const ordered=plan.intent==="overview"&&plan.focus?[plan.items.find(i=>i.id===plan.focus),...plan.items.filter(i=>i.id!==plan.focus)]:plan.items;
 for(const [k,item] of ordered.entries()){
  const ids=[],numbered=plan.intent==="sequence"||plan.intent==="layers",x=numbered?100:margin,ww=W-x-margin;
  let ty=y+6;
  if(item.symbol){ids.push(put("v-icon-"+item.id,{x:W-margin-44,y:ty,w:44,h:44}));ty+=50}
  if(item.value){let vh=height(item.value,ww,38);ids.push(put(item.id+"-value",{x,y:ty,w:ww,h:vh},{size:38,align:"left"}));ty+=vh+4}
  let lh=height(item.label,ww,32);ids.push(put(item.id,{x,y:ty,w:ww,h:lh},{size:32,align:"left"}));let bottom=ty+lh+10;
  if(numbered){
   if(orig.has("v-disc-"+item.id))ids.push(put("v-disc-"+item.id,{x:margin+3,y:y+3,w:58,h:52}));
   ids.push(put("v-num-"+item.id,{x:margin+5,y:y+7,w:55,h:44},{size:32,align:"center"}));
  }
  // Layer backgrounds stay underneath the content. Equal widths preserve nonquantitative grouping.
  const bg=orig.get("v-bg-"+item.id);if(bg){const ix=els.length-ids.filter(Boolean).length;els.splice(ix,0,{...bg,x:margin,y,w:W-2*margin,h:bottom-y});ids.unshift(bg.id)}
  if(orig.has("v-baseline-"+item.id)){ids.push(put("v-baseline-"+item.id,{x:margin,y:bottom,w:W-2*margin,h:8}));bottom+=8}
  groups.push({item,ids:ids.filter(Boolean),y,bottom});y=bottom+22;
  if(plan.intent==="sequence"&&k<ordered.length-1)y+=30;
 }
 if(plan.intent==="sequence")for(let k=1;k<groups.length;k++){let a=groups[k-1],b=groups[k];let id=put("v-edge-"+k,{x:margin+26,y:a.bottom+2,w:12,h:b.y-a.bottom-4},{points:[[50,0],[50,100]]});edges.push({id,from:a.item.id,to:b.item.id})}
 if(y+8>1600)return null;
 // Preserve every semantic element ID and all source references; only coordinates and typography change.
 if(els.length!==desktop.elements.length||els.some(e=>!orig.has(e.id)))return null;
 const steps=[];if(mode==="story"){const visible=header.filter(Boolean);for(const g of groups){visible.push(...g.ids);for(const e of edges)if(visible.includes(e.from)&&visible.includes(e.to)&&!visible.includes(e.id))visible.push(e.id);const prior=desktop.steps.find(s=>s.focus.includes(g.item.id));if(!prior)return null;steps.push({...prior,show:[...visible],moves:[]})}}
 try{return validateComposition({...desktop,canvas:{width:W,height:Math.max(360,Math.ceil(y+8))},elements:els,steps})}catch{return null}
}
