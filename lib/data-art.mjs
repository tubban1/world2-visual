import {thresholdSchema,validateOrbit,orbitGeometry} from "./decision-orbit.mjs";
import {atlasEligible,magnitudeAtlas} from "./magnitude-atlas.mjs";
import {engravingSchema,validateEngraving,engravingGeometry} from "./profile-engraving.mjs";
import {motifSchema,motifCells,motifGeometry} from "./motif-collection.mjs";
import {z} from "zod";
import {seedRandom} from "./creative.mjs";
import {organicNetwork} from "./organic-network.mjs";
import {observedFlow} from "./observed-flow.mjs";
import {changeRelief} from "./change-relief.mjs";
import {modelGeometrySchema,validateModelGeometry,modelGeometry} from "./model-geometry.mjs";
const id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),label=z.string().trim().min(1).max(90),num=z.number().finite().min(-1e12).max(1e12),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/);
const refs=z.array(id).max(8).default([]);
const datum=z.object({id,label,value:num.nullable(),unit:z.string().trim().min(1).max(32).optional(),interval:z.tuple([num,num]).optional(),refs}).strict();
export const datasetSchema=z.discriminatedUnion("type",[
 z.object({id,type:z.literal("series"),label,unit:z.string().trim().min(1).max(32),status:z.enum(["illustrative","supplied","scenario"]),ordered:z.boolean().default(false),rows:z.array(datum).min(1).max(12),refs}).strict(),
 z.object({id,type:z.literal("network"),label,status:z.enum(["illustrative","supplied"]),nodes:z.array(z.object({id,label,refs}).strict()).min(2).max(12),edges:z.array(z.object({from:id,to:id,refs}).strict()).max(32),directed:z.boolean().default(false),refs}).strict()
]);
export const mappingSchema=z.enum(["trend_flow","change_relief","model_geometry","network_constellation","value_topography","uncertainty_ink","particle_count","motif_collection","profile_engraving","fiber_count","magnitude_atlas","decision_orbit"]);
export const dataArtFields={threshold:thresholdSchema.optional(),model:modelGeometrySchema.optional(),engraving:engravingSchema.optional(),motif:motifSchema.optional(),label,dataset:id,mapping:mappingSchema,showChanges:z.boolean().default(true),fiberStyle:z.enum(["orbit","botanical","current","loom"]).default("orbit"),colors:z.array(hex).min(1).max(8),layout:z.enum(["radial","grid","organic"]).default("radial"),animate:z.boolean().default(false),seed:z.number().int().min(0).max(2147483647).default(1)};
export function validateDatasets(doc){
 const sets=new Map(),sources=new Set(doc.sources.map(s=>s.id));
 for(const d of doc.datasets){if(sets.has(d.id))throw Error("Duplicate dataset ID");sets.set(d.id,d);const rows=d.type==="series"?d.rows:d.nodes;const ids=new Set(rows.map(r=>r.id));if(ids.size!==rows.length)throw Error("Duplicate data row ID");
 for(const r of [d,...rows,...(d.edges??[])])for(const ref of r.refs)if(!sources.has(ref))throw Error("Unknown dataset source: "+ref);
 if(d.type==="series")for(const r of rows)if(r.interval&&(r.value===null||r.interval[0]>r.value||r.interval[1]<r.value))throw Error("Interval must contain supplied value");
 if(d.type==="network"){const edges=new Set();for(const e of d.edges){if(!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw Error("Invalid network edge");const key=d.directed?e.from+":"+e.to:[e.from,e.to].sort().join(":");if(edges.has(key))throw Error("Duplicate network edge");edges.add(key)}}
 }
 for(const e of doc.elements.filter(e=>e.kind==="dataArt")){const d=sets.get(e.dataset);if(!d||e.w<420||e.h<280)throw Error("Data art needs a dataset and 420 × 280 area");if(e.mapping==="decision_orbit")validateOrbit(e,d);else if(e.threshold)throw Error("Threshold requires decision_orbit");if(e.mapping==="model_geometry")validateModelGeometry(e,d);else if(e.model)throw Error("Explicit model requires model_geometry mapping");if(e.mapping==="magnitude_atlas"&&(!atlasEligible(d)||e.h<(e.w<=600?Math.max(500,120+d.rows.length*34):500)))throw Error("Magnitude atlas needs eligible data and at least 500 height");if(e.layout==="organic"&&!["network_constellation","magnitude_atlas"].includes(e.mapping))throw Error("Organic layout is for supplied network topology");if(e.mapping==="network_constellation"&&d.type!=="network"||e.mapping!=="network_constellation"&&d.type!=="series")throw Error("Data mapping does not match dataset");if(["trend_flow","change_relief"].includes(e.mapping)&&!d.ordered)throw Error("Trend flow requires explicit observation order");if(e.mapping==="uncertainty_ink"&&!d.rows.some(r=>r.interval))throw Error("Uncertainty ink requires supplied intervals");if(e.mapping==="profile_engraving")validateEngraving(e,d);else if(e.engraving)throw Error("Engraving configuration requires profile_engraving");if(d.type==="series"&&e.mapping!=="profile_engraving"&&d.rows.some(r=>r.unit&&r.unit!==d.unit))throw Error("Mixed units require profile_engraving with explicit maxima");if(e.mapping==="motif_collection"){if(!e.motif||d.rows.length>6)throw Error("Motif collection needs motif configuration and at most six rows");motifCells(e,d);if(e.motif.glyph.shape==="vector"){let open=false,draw=false;for(const c of e.motif.glyph.commands){if(c.op==="M")open=true;else if(!open)throw Error("Motif path needs move");else if(c.op==="Z")open=false;else draw=true;}if(!draw||open)throw Error("Motif glyph must be closed");}}else if(e.motif)throw Error("Motif configuration requires motif_collection");if(e.mapping==="fiber_count"&&d.rows.length>6)throw Error("Fiber count requires at most six rows");if(e.mapping==="particle_count"&&d.rows.length>6)throw Error("Exact particle count layout supports up to six rows");if(e.animate&&!["trend_flow","particle_count","profile_engraving"].includes(e.mapping))throw Error("Only trend, particle count and profile engraving support data animation");}
}
export const countEligible=d=>d.type==="series"&&d.rows.length<=6&&d.rows.every(r=>r.value===null||Number.isInteger(r.value)&&r.value>=0&&r.value<=100)&&d.rows.reduce((n,r)=>n+(r.value??0),0)<=240;
export const datasetRefs=d=>[...new Set([d,...(d.rows??d.nodes),...(d.edges??[])].flatMap(r=>r.refs))];
export const exactRows=d=>d.type==="series"?d.rows.map(r=>[r.label,(r.value===null?"—":String(r.value))+" "+(r.unit??d.unit)+(r.interval?" ["+r.interval.join(", ")+"]":"")]):[...d.nodes.map(n=>[n.label,"Node"]),...d.edges.map(e=>[d.nodes.find(n=>n.id===e.from).label+(d.directed?" → ":" — ")+d.nodes.find(n=>n.id===e.to).label,"Supplied link"])];
export const legend=(d,m)=>({model_geometry:"Geometry follows an explicitly specified numeric model.",change_relief:"Relief height from zero = signed consecutive change; exact observed values below.",trend_flow:"Ordered observations; central line = value; gaps = missing. Surrounding strands and moving highlights are decorative, not rates.",network_constellation:"Equal node size; only supplied links. Halos and positions are decorative, not magnitude.",value_topography:"Ridge height from zero = signed value; texture is decorative.",uncertainty_ink:"Line endpoints = supplied interval; dot = value. Ink is not probability density.",particle_count:"One dot = one "+(d.unit??"unit")+"; movement is decorative.",motif_collection:"One symbol = one "+(d.unit??"unit")+"; identical mark size, decorative arrangement.",fiber_count:"One strand per unit. Missing is not zero. Curvature is artistic.",profile_engraving:"Radial marker distance from zero is proportional to value / explicit maximum; decorative ribbons do not encode area."}[m]);
export function artGeometry(e,d,t=0,language="en"){
 if(e.mapping==="decision_orbit")return orbitGeometry(e,d,language);
 if(e.mapping==="magnitude_atlas")return magnitudeAtlas(e,d,language);
 if(e.mapping==="profile_engraving")return engravingGeometry(e,d,t);
 if(e.mapping==="motif_collection")return motifGeometry(e,d,countEligible(d),t);
 const W=e.w,H=e.h-45,margin=35,pick=i=>e.colors[i%e.colors.length],result={marks:[],links:[],labels:[],legend:legend(d,e.mapping)+(d.type==="series"&&d.rows.some(r=>r.interval)&&e.mapping!=="uncertainty_ink"?" Supplied intervals are retained in the exact-value inspector.":"")},add=(kind,attrs)=>result.marks.push({kind,...attrs});
 if(d.type==="network"){
  const n=d.nodes.length,organic=e.layout==="organic"?organicNetwork(d.nodes,d.edges,W,H,e.seed):null,positions=organic?.positions??d.nodes.map((v,i)=>{let angle=-Math.PI/2+i*2*Math.PI/n;return e.layout==="grid"?[margin+(W-2*margin)*((i%Math.ceil(Math.sqrt(n))+.5)/Math.ceil(Math.sqrt(n))),margin+(H-2*margin)*((Math.floor(i/Math.ceil(Math.sqrt(n)))+.5)/Math.ceil(n/Math.ceil(Math.sqrt(n))))]:[W/2+Math.cos(angle)*(W/2-100),H/2+Math.sin(angle)*(H/2-45)]});
  for(const edge of d.edges){const a=d.nodes.findIndex(n=>n.id===edge.from),b=d.nodes.findIndex(n=>n.id===edge.to),from=positions[a],to=positions[b],reciprocal=d.directed&&d.edges.some(q=>q.from===edge.to&&q.to===edge.from);
   let control;if(organic){const dx=to[0]-from[0],dy=to[1]-from[1],L=Math.max(1,Math.hypot(dx,dy)),sign=reciprocal?1:(Math.min(a,b)+Math.max(a,b))%2?1:-1,bend=Math.min(38,L*.16)*sign;control=[Math.max(15,Math.min(W-15,(from[0]+to[0])/2-dy/L*bend)),Math.max(15,Math.min(H-15,(from[1]+to[1])/2+dx/L*bend))];}
   result.links.push({from,to,directed:d.directed,reciprocal,control,fromId:edge.from,toId:edge.to,...(organic?{color:pick(a),organic:true}:{})});
  }
  positions.forEach(([x,y],i)=>{add("node",{x,y,r:organic?6.5:7,color:pick(i),id:d.nodes[i].id});if(!organic)result.labels.push({x,y:y+21,text:d.nodes[i].label});});if(organic)result.labels=organic.labels;return result;
 }
 const rows=d.rows,n=rows.length,vals=rows.flatMap(r=>r.value===null?[]:r.interval&&["uncertainty_ink","trend_flow","value_topography"].includes(e.mapping)?[r.value,...r.interval]:[r.value]),lo=Math.min(0,...vals),hi=Math.max(0,...vals),span=hi-lo||1,scaleY=v=>H-margin-(v-lo)/span*(H-2*margin),scaleX=v=>160+(v-lo)/span*(W-230),col=(W-2*margin)/n;
 if(e.mapping==="trend_flow")return observedFlow(e,d,t);
 if(e.mapping==="change_relief")return changeRelief(e,d);
 if(e.mapping==="model_geometry")return modelGeometry(e,d);
 if(e.mapping==="value_topography"){const zero=scaleY(0);result.links.push({from:[margin,zero],to:[W-margin,zero]});rows.forEach((r,i)=>{const x=margin+col*(i+.5);if(r.value!==null){const y=scaleY(r.value),dy=zero-y;add("ridge",{x,y,zero,w:col*.82,color:pick(i),id:r.id});if(r.interval)add("verticalInterval",{x,y1:scaleY(r.interval[0]),y2:scaleY(r.interval[1]),color:pick(i),id:r.id});result.labels.push({x,y:Math.max(14,Math.min(H-18,y+(dy>=0?-10:18))),text:String(r.value)})}else result.labels.push({x,y:zero-10,text:"—"});result.labels.push({x,y:H-4,text:r.label});});return result}
 if(e.mapping==="uncertainty_ink"){const dy=(H-20)/n;rows.forEach((r,i)=>{const y=10+dy*(i+.5);result.labels.push({x:8,y,text:r.label,anchor:"start"});if(r.value!==null){const x=scaleX(r.value);if(r.interval)add("interval",{x1:scaleX(r.interval[0]),x2:scaleX(r.interval[1]),y,color:pick(i),id:r.id});add("node",{x,y,r:5,color:pick(i),id:r.id});result.labels.push({x,y:y-13,text:r.interval?String(r.value)+" ["+r.interval.join(", ")+"]":String(r.value)});}else result.labels.push({x:160,y,text:"—"});});return result}
 if(e.mapping==="fiber_count"){
  // One continuous strand per unit. All strands have the same width; color identifies category.
  // Stable lane positions preserve identity as interactive values vary.
  const n=rows.length,cx=W*.5,cy=(H-80)*.50,R=Math.min(W*.30,(H-80)*.43),angleSpan=2*Math.PI/n,phi=-Math.PI/2+angleSpan*.5;const sx=Math.min(1.65,W*.40/R);
  rows.forEach((r,i)=>{
   const a=phi+i*angleSpan,color=pick(i),value=r.value,ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;
   if(countEligible(d)&&value!==null)for(let j=0;j<value;j++){
    const off=j===0?0:(j%2?1:-1)*Math.ceil(j/2)/50;
    let path;
    if(e.fiberStyle==="loom"){
     // Stable colored fiber lanes on a common continuously deformed surface.
     // Counts alone decide occupied lanes; deformation is explicitly non-quantitative.
     const band=(H-128)/n,y0=24+band*(i+.5),phase=(e.seed%1000)*.003+ i*.65,points=[];
     for(let k=0;k<=96;k++){const t=k/96,x=W*(.055+.89*t),envelope=Math.sin(Math.PI*t),offset=off*band*.24;
      const wave=band*(.27*Math.sin(t*2*Math.PI+phase)+.09*Math.sin(t*4*Math.PI-i*.8))*envelope,warp=1+.18*Math.sin(t*2*Math.PI+i*1.2)*envelope;
      points.push([x,y0+wave+offset*warp]);}
     path=points.map((p,k)=>(k?"L":"M")+p.map(x=>x.toFixed(2)).join(" ")).join(" ");
    }else if(e.fiberStyle==="current"){
     const band=(H-90)/n,y=34+band*(i+.5)+off*band*.40,amp=band*.24*Math.sin(i*2.1+.7),left=W*.075,right=W*.925;
     path="M "+left+" "+y+" C "+(W*.28)+" "+(y-amp)+" "+(W*.39)+" "+(y+amp)+" "+(W*.52)+" "+y+" S "+(W*.78)+" "+(y-amp)+" "+right+" "+(y+amp*.3);
    }else if(e.fiberStyle==="botanical"){
     const theta=off*Math.min(.37,angleSpan*.30),q=R*(.86+.14*Math.cos(off*Math.PI/2)),root=R*.10+Math.abs(off)*R*.025;
     const pt=(x,y)=>[cx+sx*x,cy+y],tip=pt(q*Math.cos(a+theta),q*Math.sin(a+theta)),start=pt(root*ux+R*.085*off*vx,root*uy+R*.085*off*vy),bend=R*(.25+.10*Math.sin(i*1.7)+off*.14);
     const c1=pt(ux*R*.43+vx*bend,uy*R*.43+vy*bend),c2=[tip[0]+sx*vx*bend*.4,tip[1]+vy*bend*.4],c3=[tip[0]-sx*vx*bend*.55,tip[1]-vy*bend*.55],c4=pt(ux*R*.40-vx*bend*.67,uy*R*.40-vy*bend*.67);
     path="M "+start.join(" ")+" C "+c1.join(" ")+" "+c2.join(" ")+" "+tip.join(" ")+" C "+c3.join(" ")+" "+c4.join(" ")+" "+start.join(" ");
    }else{
     // Annular rosette: angular sectors are independent; count changes the occupied fiber lanes.
     const angle0=a-angleSpan*.43,extent=angleSpan*.86,points=[];
     for(let k=0;k<=80;k++){const t=k/80,theta=angle0+extent*t,window=Math.sin(Math.PI*t)**.65,rr=R*(.46+.44*window+.20*off*window+.06*Math.sin(t*Math.PI*3+i*1.9)*window),tw=theta+.12*window*Math.sin(i*1.3+off*2);points.push([cx+sx*rr*Math.cos(tw),cy+rr*Math.sin(tw)]);}
     path=points.map((p,k)=>(k?"L":"M")+p.map(x=>x.toFixed(2)).join(" ")).join(" ");
    }
    add("fiber",{id:r.id,index:j,d:path,color,width:.85});
   }
   const lx=W*(i+.5)/n;
   result.labels.push({x:lx,y:H-43,text:r.label,size:17,maxWidth:W/n-12,color},{x:lx,y:H-21,text:value===null?"Missing":String(value)+" "+d.unit,size:15,maxWidth:W/n-12,color});
   result.grid??=[];result.grid.push({kind:"fiber-key",from:[lx-15,H-66],to:[lx+15,H-66],color});
  });
  if(!countEligible(d))result.legend="Values outside exact fiber range; no strands drawn. Exact values retained.";
  return result;
 }
 const eligible=countEligible(d);if(!eligible)result.legend="Exact counts outside drawing range; no dots drawn. Exact values below. "+d.unit;const random=seedRandom(e.seed),R=Math.min(col*.40,(H-80)*.43),spacing=R/10,radius=Math.min(4.5,spacing*.24);rows.forEach((r,i)=>{const x0=margin+col*(i+.5),y0=(H-55)*.5;for(let j=0;j<(eligible?r.value??0:0);j++){const phase=random()*Math.PI*2,angle=j*2.399963229728653+(e.animate?.12*Math.sin(t*Math.PI*2):0),rad=R*Math.sqrt((j+.5)/100),offset=e.animate?Math.sin(t*Math.PI*2+phase)*spacing*.10:0;add("particle",{x:x0+Math.cos(angle)*rad+offset,y:y0+Math.sin(angle)*rad,r:radius,color:pick(i),id:r.id});}result.labels.push({x:margin+col*(i+.5),y:H-35,text:r.value===null?"—":String(r.value)},{x:margin+col*(i+.5),y:H-10,text:r.label});});return result;
}
