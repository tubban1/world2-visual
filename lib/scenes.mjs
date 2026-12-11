import {validateStatistics} from "./statistics.mjs";
import {z} from "zod";
import {sculptureSchema} from "./spatial-art.mjs";
const text=(n)=>z.string().trim().min(1).max(n);
const refs=z.array(text(40)).max(8).default([]);
const tone=z.enum(["neutral","positive","warning","negative"]).default("neutral");
const base={title:text(120),refs};
const node=z.object({id:text(40),label:text(100),detail:z.string().max(380).optional(),tone,refs,shape:z.enum(["box","circle","diamond"]).default("box"),x:z.number().min(0).max(100).optional(),y:z.number().min(0).max(100).optional()}).strict();
const edge=z.object({from:text(40),to:text(40),label:z.string().max(70).optional(),refs}).strict();
const spatialCoordinate=z.number().finite().min(-10000).max(10000);
const v3=z.array(spatialCoordinate).length(3);
const spaceNode=node.extend({color:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),solid:z.enum(["box","sphere","cylinder","cone","torus","octahedron"]).optional(),dimensions:z.array(z.number().finite().min(.1).max(8)).length(3).optional(),material:z.enum(["matte","metal","glass"]).optional(),rotation:z.array(z.number().finite().min(-360).max(360)).length(3).optional(),motion:z.object({to:v3}).strict().optional()});
const graph={nodes:z.array(node).min(2).max(16),edges:z.array(edge).max(32)};
export const scenes=[
 z.object({...base,type:z.literal("diagram"),layout:z.enum(["auto","free"]).default("auto"),...graph}).strict(),
 z.object({...base,type:z.literal("board"),layout:z.enum(["auto","free","swimlane"]).default("auto"),...graph,nodes:z.array(node.extend({lane:text(40).optional()})).min(2).max(16),lanes:z.array(z.object({id:text(40),label:text(70)}).strict()).min(2).max(6).optional()}).strict(),
 z.object({...base,type:z.literal("space"),coordinates:z.enum(["relative","world"]).default("relative"),nodes:z.array(spaceNode.extend({x:spatialCoordinate,y:spatialCoordinate,z:spatialCoordinate})).max(16),edges:graph.edges,sculpture:sculptureSchema.optional(),axes:z.boolean().optional(),section:z.object({axis:z.enum(["x","y","z"]),position:spatialCoordinate}).strict().optional()}).strict(),
 z.object({...base,type:z.literal("units"),unit:text(32),items:z.array(z.object({label:text(90),count:z.number().int().min(0).max(200).nullable(),tone,refs}).strict()).min(1).max(6)}).strict(),
 z.object({...base,type:z.literal("series"),chart:z.enum(["bar","line","stacked","scatter","combo"]),unit:z.string().max(32).optional(),categories:z.array(text(70)).min(2).max(24),xValues:z.array(z.number().finite().nullable()).min(2).max(24).optional(),xUnit:z.string().max(32).optional(),referenceLines:z.array(z.object({axis:z.enum(["x","y"]),value:z.number().finite(),label:text(70)}).strict()).max(6).optional(),series:z.array(z.object({label:text(70),values:z.array(z.number().finite().nullable()).min(2).max(24),kind:z.enum(["bar","line"]).optional(),transform:z.object({op:z.enum(["none","difference","percentChange","movingAverage","cumulative"]),window:z.number().int().min(2).max(12).optional()}).strict().optional(),intervals:z.array(z.object({low:z.number().finite(),high:z.number().finite()}).strict().nullable()).min(2).max(24).optional(),refs}).strict()).min(1).max(6)}).strict()
];
export function validateScene(b){
 if(b.nodes){
   const ids=new Set(b.nodes.map(n=>n.id));
   if(ids.size!==b.nodes.length)throw Error("Duplicate node ID");
   for(const e of b.edges)if(!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw Error("Invalid edge endpoint");
   for(const n of b.nodes)if((n.x===undefined)!==(n.y===undefined)||((b.layout==="free"||b.type==="space")&&n.x===undefined))throw Error("Free layout requires paired x/y coordinates");
 }
 if(b.type==="space"){
  if(b.sculpture&&(b.coordinates==="world"||b.nodes.length||b.edges.length||b.axes||b.section))throw Error("Decorative particle sculpture cannot be mixed with measured spatial geometry");
  if(!b.sculpture&&!b.nodes.length)throw Error("Space requires solids or decorative sculpture");
  if(b.coordinates!=="world"&&(b.nodes.some(n=>[n.x,n.y,n.z,...(n.motion?.to??[])].some(v=>v<0||v>100))||b.section&&(b.section.position<0||b.section.position>100)))throw Error("Relative space coordinates require 0–100; use coordinates: world for exact units");
  if(b.coordinates==="world"&&b.nodes.some(n=>!n.dimensions))throw Error("World coordinates require explicit dimensions for each solid");
 }
 if(b.type==="board"){
 const edgeIds=b.edges.map(e=>JSON.stringify([e.from,e.to]));if(new Set(edgeIds).size!==edgeIds.length)throw Error("Duplicate directed edge");
 if(b.layout==="swimlane"){const lanes=new Set(b.lanes?.map(l=>l.id)??[]);if(lanes.size!==(b.lanes?.length??0)||lanes.size<2||b.nodes.some(n=>!lanes.has(n.lane)))throw Error("Every swimlane node needs an explicit valid lane");}
 else if(b.lanes||b.nodes.some(n=>n.lane))throw Error("Lanes require swimlane layout");
 if(b.layout!=="free"&&b.nodes.some(n=>n.x!==undefined||n.y!==undefined))throw Error("Automatic board layout does not accept coordinates");
 }
 if(b.type==="units"&&b.items.reduce((s,i)=>s+(i.count??0),0)>600)throw Error("At most 600 visible units");
 if(b.type==="series"){
   if(new Set(b.categories).size!==b.categories.length)throw Error("Duplicate chart category");
   for(const s of b.series)if(s.values.length!==b.categories.length)throw Error("Series must match category count");
   validateStatistics(b);
 }
 return b;
}
export const studioDemo={title:"Visual thinking, not more text",summary:"An illustrated sample of how a team turns a complex report into an evidence-based decision. All data and relationships on this page are examples, not real results.",audience:"Illustrative studio",style:"sketch",sources:[{id:"sample",label:"Synthetic demo",excerpt:"Example process and illustrative data only."}],blocks:[
 {type:"diagram",title:"One decision, three paths",layout:"free",nodes:[{id:"report",label:"Raw report",x:12,y:50,shape:"box",tone:"neutral",detail:"Original observations"},{id:"evidence",label:"Evidence",x:44,y:23,shape:"circle",tone:"positive"},{id:"risk",label:"Open risks",x:44,y:77,shape:"diamond",tone:"warning"},{id:"decision",label:"Decision",x:85,y:50,tone:"positive",detail:"Review facts and uncertainty before acting."}],edges:[{from:"report",to:"evidence",label:"verify"},{from:"report",to:"risk",label:"identify"},{from:"evidence",to:"decision"},{from:"risk",to:"decision"}],refs:["sample"]},
 {type:"series",title:"Compare observations over time",chart:"line",unit:"checks",categories:["Week 1","Week 2","Week 3","Week 4"],series:[{label:"Completed",values:[3,5,7,9]},{label:"Open",values:[6,4,3,1]}],refs:["sample"]},
 {type:"units",title:"Every dot represents one check",unit:"checks",items:[{label:"Verified",count:9,tone:"positive"},{label:"Pending",count:3,tone:"warning"}],refs:["sample"]},
 {type:"story",title:"Draw the explanation",items:[{label:"Observe",detail:"Start from the original evidence."},{label:"Compare",detail:"Notice what changes and what remains."},{label:"Decide",detail:"Choose a next action only after checking the evidence.",tone:"positive"}],refs:["sample"]},
 {type:"board",title:"Move the pieces around",layout:"free",nodes:[{id:"a",label:"Evidence",x:20,y:30,tone:"positive"},{id:"b",label:"Question",x:77,y:30,tone:"warning"},{id:"c",label:"Next action",x:50,y:76}],edges:[{from:"a",to:"c"},{from:"b",to:"c"}],refs:["sample"]},
 {type:"space",title:"Explore a spatial system",nodes:[{id:"a",label:"Agent",x:15,y:50,z:20},{id:"b",label:"Tools",x:50,y:20,z:75,tone:"positive"},{id:"c",label:"Data",x:85,y:50,z:35},{id:"d",label:"Human review",x:50,y:85,z:50,tone:"warning"}],edges:[{from:"a",to:"b"},{from:"b",to:"c"},{from:"a",to:"d"}],refs:["sample"]}
]};