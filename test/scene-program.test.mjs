import test from "node:test";import assert from "node:assert/strict";
import {prepare,project} from "../lib/presentation.mjs";
import {authoringKit,preflight} from "../lib/authoring-workflow.mjs";
import {compileSemantic,semanticState} from "../lib/semantic-story.mjs";
const base={title:"Illustrative states",summary:"Synthetic geometry",canvas:{width:800,height:600},art:{paper:"#14222D",ink:"#F5EEDD"}};
const story={...base,marks:[{id:"a",kind:"rect",box:[10,10,50,50],fill:"#497889"},{id:"b",kind:"ellipse",box:[10,10,50,50],fill:"#A76B4C"},{id:"t",kind:"text",box:[20,20,500,60],text:"A two-part group"}],frames:[{id:"outer",box:[10,20,50,50],members:["a"]},{id:"inner",parent:"outer",box:[25,25,50,50],members:["b"]}],sequence:[{title:"Initial",show:["outer","t"]},{title:"Translated",show:["outer","t"],shift:[{target:"outer",by:[100,0]}]}]};
const explorer={...base,marks:[{kind:"count",id:"n",box:[30,120,300,280],label:"Items",unit:"items",count:3,color:"#77C2B4"},{kind:"text",id:"t",box:[400,100,350,80],text:"Twice: 6",size:32}],scenario:{inputs:[{id:"v",label:"Items",range:[0,10,1,3]}],derive:[{id:"twice",label:"Twice",op:"multiply",operands:["v",2],decimals:0}],bind:[{mark:"n",value:"v"},{mark:"t",value:"twice",prefix:"Twice: "}]}};
test("Frame references expand once and shift rigidly; authored input immutable",()=>{
 const before=JSON.stringify(story),p=prepare("story",{artboard:story});
 assert.deepEqual(p.document.steps[1].show,["a","b","t"]);
 for(const m of p.document.steps[1].moves){const e=p.document.elements.find(e=>e.id===m.id);assert.equal(m.x,e.x+100);assert.equal(m.y,e.y);}
 const c=compileSemantic(p.story.semantic,p.document),s=semanticState(c,p.document,1,c.duration);
 for(const m of p.document.steps[1].moves)assert.equal(s.get(m.id).x,m.x);
 const ev=c.events.filter(e=>e.step===1&&e.action==="move");assert.equal(ev.length,2);assert.equal(ev[0].time,ev[1].time);
 const mid=semanticState(c,p.document,1,ev[0].time+ev[0].duration/2);
 for(const m of p.document.steps[1].moves){const original=p.document.elements.find(e=>e.id===m.id);assert.ok(Math.abs(mid.get(m.id).x-original.x-50)<1e-8);}
 assert.equal(JSON.stringify(story),before);assert.equal(preflight({mode:"story",artboard:story}).ok,true);
});
test("Scene program refuses ambiguous or unsafe moves and cross-mode state",()=>{
 const mutate=fn=>{const x=structuredClone(story);fn(x);return x;};
 for(const [fn,re] of [[x=>x.frames[0].parent="outer",/parent/],[x=>x.sequence[1].shift.push({target:"b",by:[2,0]}),/Overlapping/],[x=>x.sequence[1].shift[0].by=[800,0],/Invalid step position/],[x=>x.sequence[1].show=["t"],/visible/],[x=>x.steps=[{title:"A",show:["a"]}],/sequence OR steps/]])assert.throws(()=>prepare("story",{artboard:mutate(fn)}),re);
 assert.throws(()=>prepare("brief",{artboard:story}),/sequence requires/);assert.throws(()=>prepare("brief",{artboard:explorer}),/scenario requires/);
});
test("Named compact bindings lower to typed arithmetic, text and exact glyph count",()=>{
 const p=prepare("explorer",{artboard:explorer}),q=project(p.document,p.explorer,{v:7});
 assert.equal(q.document.elements[0].count,7);assert.equal(q.document.elements[1].text,"Twice: 14");
 assert.equal(q.values.twice,14);assert.equal(preflight({mode:"explorer",artboard:explorer}).ok,true);
 assert.throws(()=>prepare("explorer",{artboard:explorer,explorer:p.explorer}),/OR explorer/);
 const bad=structuredClone(explorer);bad.scenario.bind[0].value="unknown";assert.throws(()=>prepare("explorer",{artboard:bad}),/Invalid binding/);
});
test("Named data row binding is independent of row order, preserves other rows, rejects measured dataset",()=>{
 const b={...base,datasets:[{id:"d",type:"series",label:"Model",status:"scenario",unit:"cm",rows:[{id:"height",label:"Height",value:3},{id:"width",label:"Width",value:6}]}],marks:[{id:"heading",kind:"text",box:[30,20,740,60],text:"Rectangle",size:32},{id:"model",kind:"dataArt",box:[30,95,740,460],label:"Exact model",dataset:"d",mapping:"model_geometry",model:{type:"rectangle",width:"width",height:"height",maxWidth:12,maxHeight:8},colors:["#77C2B4","#E8B06C"]}],scenario:{inputs:[{id:"w",label:"Width",range:[1,12,1,6],unit:"cm"}],bind:[{mark:"model",row:"width",value:"w"}]}};
 const p=prepare("explorer",{artboard:b});assert.equal(p.explorer.bindings[0].index,1);const q=project(p.document,p.explorer,{w:9});assert.deepEqual(q.document.datasets[0].rows.map(r=>r.value),[3,9]);
 b.datasets[0].rows.reverse();assert.equal(prepare("explorer",{artboard:b}).explorer.bindings[0].index,0);
 b.datasets[0].status="supplied";assert.throws(()=>prepare("explorer",{artboard:b}),/scenario/);
});
test("Published compact examples are executable through the same preflight",()=>{
 for(const mode of ["story","explorer"]){const k=authoringKit({mode}),b={...base,marks:mode==="story"?[k.syntax.rect,k.syntax.text]:[k.syntax.count,k.syntax.text]};b[mode==="story"?"sequence":"scenario"]=k.sceneProgram[mode==="story"?"sequence":"scenario"];assert.equal(preflight({mode,artboard:b}).ok,true);}
});
