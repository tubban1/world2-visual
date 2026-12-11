import {fontProbe} from "./font-probe.js";
// Client-only evidence: no supplied labels or data values leave the browser by default.
export const rect=r=>({x:Math.round(r.x*100)/100,y:Math.round(r.y*100)/100,w:Math.round(r.width*100)/100,h:Math.round(r.height*100)/100});
const finite=r=>[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>=0&&r.h>=0;

const isVisible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&!e.hidden&&!e.closest("text[aria-hidden=true]")&&getComputedStyle(e.closest("[data-element]")??e).opacity!=="0";
function intersect(a,b){return Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))}
const outside=(a,b)=>a.x<b.x-2||a.y<b.y-2||a.x+a.w>b.x+b.w+2||a.y+a.h>b.y+b.h+2;
function label(el,id){const r=rect(el.getBoundingClientRect()),style=getComputedStyle(el),size=parseFloat(style.fontSize);let scale=1;try{const m=el.getScreenCTM?.();if(m)scale=Math.min(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d));else if(el.offsetHeight)scale=r.h/el.offsetHeight;}catch{}return{id,...r,fontPx:Number.isFinite(size*scale)?size*scale:null, fontState:document.fonts?.status??"unsupported",...fontProbe(style.fontFamily,size)};}
export function issuesFor(labels,bounds,edges=[]){
 const issues=[];const add=(id,reason,other)=>{if(issues.length<256)issues.push({id,reason,...(other?{other}:{})})};
 for(const a of labels){if(!finite(a))continue;if(outside(a,bounds))add(a.id,"label_overflow");if(a.fontPx!==null&&a.fontPx<11)add(a.id,"small_label");if(a.fontAvailable===false)add(a.id,"font_unavailable_or_pending");if(a.fontFallbackSuspected===true)add(a.id,"font_fallback_suspected");if(a.truncated)add(a.id,"text_truncated")}
 for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){let a=labels[i],b=labels[j],area=intersect(a,b);if(area>6&&area>Math.min(a.w*a.h,b.w*b.h)*.18)add(a.id,"label_overlap",b.id)}
 // Proper segment crossing, excluding intentional shared graph endpoints.
 const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){let a=edges[i],b=edges[j];if(a.from===b.from||a.from===b.to||a.to===b.from||a.to===b.to)continue;if(orient(a.a,a.b,b.a)*orient(a.a,a.b,b.b)<0&&orient(b.a,b.b,a.a)*orient(b.a,b.b,a.b)<0)add(a.id,"edge_crossing",b.id)}
 // Segment crossing an unrelated node label: do not flag the edge's own endpoints.
 const hits=(e,l)=>{let t0=0,t1=1,dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1];for(const [p,q] of [[-dx,e.a[0]-l.x],[dx,l.x+l.w-e.a[0]],[-dy,e.a[1]-l.y],[dy,l.y+l.h-e.a[1]]]){if(p===0){if(q<0)return false;continue}let r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);if(t0>t1)return false}return t1-t0>.001;};
 for(const e of edges)for(const l of labels){if(!l.id.startsWith("node:")||l.id==="node:"+e.from||l.id==="node:"+e.to)continue;if(hits(e,l))add(e.id,"edge_label_collision",l.id)}
 return issues;
}
function convert(local,view,scaleX,scaleY){return {...local,x:view.x+local.x*scaleX,y:view.y+local.y*scaleY,w:local.w*scaleX,h:local.h*scaleY,fontPx:local.fontPx==null?null:local.fontPx*Math.min(scaleX,scaleY)}}
export function collectEvidence(root,doc,step=-1,animation=null){
 const svg=root.querySelector(".canvas-viewport svg");if(!svg)return {version:1,status:"not-mounted"};
 const canvas=rect(svg.getBoundingClientRect()),entries=[],allIssues=[],elements=[];
 const used=new Set(),crossLabels=[];const viewBox=svg.getAttribute("viewBox");
 for(const e of doc.elements){const g=Array.from(svg.querySelectorAll("[data-element]")).find(n=>n.dataset.element===e.id);if(!g)continue;const visible=g.dataset.visible!=="0";let bounds=rect(g.getBoundingClientRect());elements.push({id:e.id,kind:e.kind,visible,bounds});
  if(!visible)continue;
  if(e.kind==="engine"){
   const panel=root.querySelector('[data-engine-element="'+e.id+'"]'),shell=panel?.querySelector(".engine-shell"),mount=shell?.querySelector(".engine-mount"),name=shell?.dataset.engine??"unknown";used.add(name);const status=shell?.dataset.renderState??"loading",panelBounds=panel?rect(panel.getBoundingClientRect()):bounds;
   let native=null,errors=[];try{native=mount?.__visualEvidence?.()??null}catch(err){errors.push("evidence: "+String(err?.message??err).slice(0,180))}
   if(shell?.dataset.renderError)errors.push(shell.dataset.renderError);if(native?.error)errors.push(String(native.error).slice(0,180));
   const canvases=Array.from(mount?.querySelectorAll("canvas")??[]).map(c=>({width:c.width,height:c.height,bounds:rect(c.getBoundingClientRect())}));
   const view=native?.viewport?rect(native.viewport.getBoundingClientRect()):canvases[0]?.bounds??panelBounds;
   let sx=native?.width?view.w/native.width:1,sy=native?.height?view.h/native.height:1;
   const labels=(native?.labels??[]).map(l=>convert(l,view,sx,sy)).filter(finite);
   for(const l of labels)crossLabels.push({...l,id:e.id+":"+l.id,owner:e.id});
   const edges=(native?.edges??[]).map(x=>({...x,a:[view.x+x.a[0]*sx,view.y+x.a[1]*sy],b:[view.x+x.b[0]*sx,view.y+x.b[1]*sy]}));
   const engineIssues=issuesFor(labels,view,edges);for(const l of labels)if(outside(l,panelBounds))engineIssues.push({id:l.id,reason:"panel_clip"});
   if(native?.issues)engineIssues.push(...native.issues);
   const actual=status==="error"||errors.length?"error":status==="ready"&&native?.painted===true&&canvases.some(c=>c.width>0&&c.height>0)?"rendered":status==="ready"?"unverified":status;
   entries.push({elementId:e.id,engine:name,status:actual,errors,canvases,bounds:panelBounds,labels,edges,issues:engineIssues,frame:native?.frame??null,interaction:native?.interaction??null});allIssues.push(...engineIssues.map(i=>({...i,elementId:e.id,engine:name})));
  }else{const texts=Array.from(g.querySelectorAll("text")).filter(isVisible).map((t,i)=>label(t,e.id+":"+i));for(const l of texts)crossLabels.push({...l,owner:e.id});const issues=issuesFor(texts,bounds);if(g.dataset.textTruncated==="true"||g.querySelector("[data-text-truncated=true]"))issues.push({id:e.id,reason:"text_truncated"});allIssues.push(...issues.map(i=>({...i,elementId:e.id,engine:"svg"})));}
 }
 const svgLabels=Array.from(svg.querySelectorAll("[data-element][data-visible='1'] text")).filter(isVisible).map((t,i)=>label(t,"svg:"+i));allIssues.push(...issuesFor(svgLabels,canvas).filter(i=>i.reason==="label_overlap").map(i=>({...i,engine:"svg"})));
 for(let i=0;i<crossLabels.length;i++)for(let j=i+1;j<crossLabels.length;j++){const a=crossLabels[i],b=crossLabels[j];if(a.owner===b.owner)continue;const area=intersect(a,b);if(area>6&&area>Math.min(a.w*a.h,b.w*b.h)*.18)allIssues.push({id:a.id,other:b.id,reason:"cross_element_label_overlap",elementId:a.owner,otherElementId:b.owner,engine:"mixed"});}
 for(const img of svg.querySelectorAll("[data-shader-field]")){const g=img.closest("[data-element]");entries.push({elementId:g?.dataset.element,engine:img.dataset.shaderRenderer,status:img.hasAttribute("href")?"rendered":"unverified",family:img.dataset.shaderField,reason:img.dataset.shaderReason});}
 const prim=doc.elements.filter(e=>e.kind!=="engine"&&elements.some(x=>x.id===e.id&&x.visible));
 const roughCount=svg.querySelectorAll('[data-element][data-visible="1"] [data-renderer="rough"] path').length;
 const charts=Array.from(svg.querySelectorAll('[data-element][data-visible="1"][data-renderer="d3"]')).map(g=>({id:g.dataset.element,values:JSON.parse(g.dataset.renderValues??"[]")}));
 const chartCount=svg.querySelectorAll('[data-element][data-visible="1"][data-renderer="d3"]').length;
 const math=prim.filter(e=>e.kind==="math").map(e=>({id:e.id,status:svg.querySelector('[data-element="'+e.id+'"]')?.dataset.mathState??"unknown"}));const statuses=[...entries,{engine:"mathjax",status:math.length?(math.every(e=>e.status==="ready")?"rendered":"unverified"):"not-used",elements:math},{engine:"function",status:svg.querySelector('[data-visible="1"] [data-renderer="function"]')?"rendered":"not-used"},{engine:"rough",status:roughCount?"rendered": "not-used",paths:roughCount},{engine:"d3",status:chartCount?"rendered":"not-used",charts:chartCount,values:charts},{engine:"gsap",status:doc.steps.length?"observed":"not-used",step,progress:animation?.progress?.()??null,active:animation?.isActive?.()??false}];
 return {version:1,scenarioRevision:root.dataset.scenarioRevision===undefined?null:Number(root.dataset.scenarioRevision),scope:"client-measured; canvas adapter geometry, not pixel-perfect or glyph-level proof",measuredAt:new Date().toISOString(),viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},canvas:{model:doc.canvas,bounds:canvas,viewBox},step,elements,engines:statuses,issues:allIssues.slice(0,512),fontStatus:document.fonts?.status??"unsupported"};
}
