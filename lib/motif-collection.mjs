// A composable exact-unit art grammar. Inspired by data-led glyph design, not a copied artwork.
import {z} from "zod";
import {glyphSchema} from "./creative.mjs";
const n=(a,b)=>z.number().finite().min(a).max(b),id=z.string().regex(/^[A-Za-z0-9_-]{1,48}$/),hex=z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const motifSchema=z.object({
 glyph:glyphSchema,arrangement:z.enum(["grid","phyllotaxis","radial"]).default("phyllotaxis"),rotation:z.enum(["fixed","radial","tangent"]).default("tangent"),diameter:n(3,80).default(24),angle:n(-360,360).default(0),density:n(.55,.95).default(.84),outline:hex.optional(),outlineWidth:n(0,.08).default(.025),labelSize:n(16,34).default(22),cells:z.array(z.object({row:id,box:z.tuple([n(0,100),n(0,100),n(1,100),n(1,100)])}).strict()).max(6).optional()
}).strict();
export function motifCells(e,d){
 const H=e.h-45,W=e.w,m=e.motif,N=d.rows.length;
 const cells=m.cells?d.rows.map(r=>{const q=m.cells.find(q=>q.row===r.id);if(!q)throw Error("Missing motif cell: "+r.id);return {row:r.id,x:q.box[0]*W/100,y:q.box[1]*H/100,w:q.box[2]*W/100,h:q.box[3]*H/100}}):d.rows.map((r,i)=>{const cols=Math.min(N,Math.ceil(Math.sqrt(N))),rows=Math.ceil(N/cols),w=W/cols,h=H/rows;return {row:r.id,x:(i%cols)*w,y:Math.floor(i/cols)*h,w,h}});
 if(m.cells&&(m.cells.length!==N||new Set(m.cells.map(c=>c.row)).size!==N))throw Error("Motif cells must match all rows exactly");
 for(const a of cells){if(a.x+a.w>W+1e-7||a.y+a.h>H+1e-7||a.w<100||a.h<100)throw Error("Motif cell must fit with at least 100 × 100 units: "+a.row);for(const b of cells){if(a===b)continue;if(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-7&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1e-7)throw Error("Motif cells overlap: "+a.row+" / "+b.row);}}
 return cells;
}
export function motifGeometry(e,d,eligible,t=0){
 const m=e.motif,cells=motifCells(e,d),result={marks:[],links:[],labels:[],legend:eligible?"One symbol per unit; identical size. Layout is decorative.":"Exact count outside range; no symbols drawn. Exact values shown."};
 // Construct a centered, deterministic point cloud independently of diameter.
 // Use the same feasible diameter for all groups, calculated from separation and cell boundary.
 // This avoids a circular dependency in which an initially large request over-reserves margins.
 const groups=cells.map((c,i)=>{const r=d.rows[i],count=eligible?r.value??0:0,H=c.h-54,W=c.w,color=e.colors[i%e.colors.length],R=Math.min(W,H)*.43,points=[];
 if(count===1)points.push({x:W/2,y:H/2,angle:0});
 else if(m.arrangement==="grid"&&count>1){const cols=Math.min(count,Math.ceil(Math.sqrt(count*W/H))),rows=Math.ceil(count/cols),gap=Math.min(W/(cols+1),H/(rows+1));for(let j=0;j<count;j++){const row=Math.floor(j/cols),k=j%cols,len=Math.min(cols,count-row*cols);points.push({x:W/2+(k-(len-1)/2)*gap,y:H/2+(row-(rows-1)/2)*gap,angle:0})}}
 else if(m.arrangement==="phyllotaxis"){for(let j=0;j<count;j++){const angle=j*2.399963229728653,rad=R*Math.sqrt((j+.5)/count);points.push({x:W/2+Math.cos(angle)*rad,y:H/2+Math.sin(angle)*rad,angle:angle*180/Math.PI})}}
 else if(count>1){const rings=Math.max(1,Math.ceil(Math.sqrt(count)/2));for(let j=0;j<count;j++){const ring=j%rings,index=Math.floor(j/rings),nr=Math.floor((count-1-ring)/rings)+1,angle=2*Math.PI*(index/nr+(ring%2)/(2*nr)),rad=R*(rings===1?.78:(ring+1)/rings);points.push({x:W/2+Math.cos(angle)*rad,y:H/2+Math.sin(angle)*rad,angle:angle*180/Math.PI})}}
 const diagonal=Math.SQRT2*(1+Math.max(m.outlineWidth,.06)),safe=Math.min(...points.map(p=>2*Math.min(p.x,W-p.x,p.y,H-p.y)/diagonal),...points.flatMap((p,i)=>points.slice(i+1).map(q=>Math.hypot(p.x-q.x,p.y-q.y)/diagonal)))*m.density;
 return {c,r,marks:points.map(p=>({...p,angle:m.angle+(m.rotation==="fixed"?0:p.angle+(m.rotation==="tangent"?90:0)),size:Math.min(m.diameter,safe)})),color}});
 const size=Math.min(m.diameter,...groups.flatMap(g=>g.marks.map(p=>p.size)));
 for(const {c,r,marks,color} of groups){
 for(const [i,p] of marks.entries())result.marks.push({kind:"motif",id:r.id,index:i,x:c.x+p.x,y:c.y+p.y,size,angle:p.angle,color,glyph:m.glyph,outline:m.outline,outlineWidth:m.outlineWidth});
 result.labels.push({x:c.x+c.w/2,y:c.y+c.h-25,text:r.value===null?"—":String(r.value),size:m.labelSize,maxWidth:c.w-8,weight:700},{x:c.x+c.w/2,y:c.y+c.h-5,text:r.label,size:Math.min(18,m.labelSize*.75),maxWidth:c.w-8});
 }
 if(size<2&&result.marks.length){result.marks=[];result.legend="Insufficient space for legible equal marks; no symbols drawn. Exact values shown."}
 return result;
}
