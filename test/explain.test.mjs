import test from "node:test";
import assert from "node:assert/strict";
import {compileExplanation,sameExplanation} from "../lib/explain.mjs";
import {prepare,evaluate,project} from "../lib/presentation.mjs";
import {portableFromPresentation,normalizeRender} from "../lib/delivery.mjs";
import {validatePortableWork} from "../lib/portable.mjs";
import {createServer} from "../lib/server.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {brief,story,explorer} from "./fixtures/explain.mjs";
import {compositionDemo} from "../lib/composition.mjs";
const make=raw=>{const {mode,...args}=compileExplanation(raw,{evaluate});return prepare(mode,args)};
const clone=structuredClone;
test("Quick explain auto-routes source-backed comparison, relation story and scenario; model survives portable round-trip",()=>{
 for(const [raw,mode] of [[brief,"brief"],[story,"story"],[explorer,"explorer"]]){const p=make(raw);assert.equal(p.mode,mode);assert.equal(p.quality.warnings.length,0);assert.ok(sameExplanation(p.document.explanation,validatePortableWork(portableFromPresentation(p)).document.explanation));}
 assert.equal(make({...story,mode:"brief"}).mode,"brief");assert.equal(make({...story,goal:"overview"}).mode,"brief");assert.throws(()=>make({...explorer,mode:"brief"}),/scenario/);
});
test("Release-blocker: independent title, narration, arithmetic label and chart binding mutations cannot be re-imported",()=>{
 const cases=[
 [brief,w=>w.document.elements.find(e=>e.id==="takeaway").text="All 30 checks passed"],
 [story,w=>w.document.steps[1].note="The battery produces sunlight."],
 [explorer,w=>w.document.elements.find(e=>e.id==="formula_remain").text="Remaining = Available + Withdrawal"],
 [explorer,w=>w.explorer.bindings.find(b=>b.element==="comparison"&&b.value==="remain").value="w"],
 [explorer,w=>w.document.elements.find(e=>e.id==="comparison").data.at(-1).value=70],
 [story,w=>w.document.elements.find(e=>e.id==="rel_0").points.reverse()]
 ];
 for(const [raw,mutate] of cases){const w=portableFromPresentation(make(raw));mutate(w);assert.throws(()=>validatePortableWork(w),/Explain model\/visual mismatch|Cue phrase missing/);}
});
test("Source quotes, ambiguous metric extraction, relation direction and qualifiers fail closed",()=>{
 let b=clone(brief);b.facts[0].quote="All 30 checks passed";assert.throws(()=>make(b),/quote not present/);
 b=clone(brief);b.metrics[0].value=30;assert.throws(()=>make(b),/first number/);
 b=clone(brief);b.metrics[0].value=999;assert.throws(()=>make(b),/absent from source/);
 const s=clone(story);[s.relations[0].from,s.relations[0].to]=[s.relations[0].to,s.relations[0].from];assert.throws(()=>make(s),/from\/to phrases in order/);
 s.relations[0]={...story.relations[0],quote:"Sunlight produces panels."};assert.throws(()=>make(s),/quote not present/);
 s.relations[0]={...story.relations[0]};s.sources[0].excerpt=s.sources[0].excerpt.replace("Sunlight supplies","Sunlight does not supply");s.relations[0].quote="Sunlight does not supply panels.";assert.ok(make(s).document.elements.some(e=>e.text==="does not supply"));
});
test("One formula ID drives every projected result and chart at all 861 valid states",()=>{
 const p=make(explorer);for(let a=0;a<=40;a++)for(let w=0;w<=20;w++){const q=project(p.document,p.explorer,{a,w}),expected=30+a-w;assert.equal(q.values.remain,expected);assert.equal(q.document.elements.find(e=>e.id==="v_remain").text,"Remaining: "+expected+" L");assert.equal(q.document.elements.find(e=>e.id==="comparison").data.find(d=>d.label==="Remaining").value,expected);}
 const literal=clone(explorer);literal.scenario.formulas[0].a=30;literal.metrics=[];assert.equal(evaluate(make(literal).explorer).remain,35);const raw=clone(explorer);raw.scenario.formulas[1].op="add";assert.throws(()=>make(raw),/expected result/);raw.scenario.formulas[1].op="subtract";raw.scenario.formulas[1].unit="CHF";assert.throws(()=>make(raw),/incompatible units/);
});
test("Quick model has no direct mark-edit loophole; time/step selectors are explicit",()=>{
 const p=make(brief);assert.throws(()=>prepare("brief",{document:p.document,edits:[{op:"text",id:"takeaway",text:"False"}]}),/shared explanation model/);
 const work=portableFromPresentation(prepare("story",{document:compositionDemo,story:{voice:"silent"}}));assert.throws(()=>normalizeRender({work,format:"png",time:2}),/Step-only/);assert.equal(normalizeRender({work,format:"png",step:1}).step,1);assert.throws(()=>normalizeRender({work,format:"png",step:7}),/outside/);
});
test("Actual SDK tool call and modular profile inventories; no new backend or required guide",async()=>{
 for(const profile of ["all","brief","story","explorer"]){const [a,b]=InMemoryTransport.createLinkedPair(),server=createServer({profile}),c=new Client({name:"quick-test",version:"1"});try{await server.connect(a);await c.connect(b);const l=(await c.listTools()).tools.map(t=>t.name).sort();assert.ok(l.includes("explain"));assert.equal(l.filter(n=>n.startsWith("create_")).length,profile==="all"?3:1);const raw=profile==="story"?story:profile==="explorer"?explorer:brief;const r=await c.callTool({name:"explain",arguments:raw});assert.ok(!r.isError,JSON.stringify(r.content));assert.equal(r.structuredContent.presentation.mode,profile==="all"?"brief":profile);if(profile==="brief"){const wrong=await c.callTool({name:"explain",arguments:explorer});assert.ok(wrong.isError);}}finally{await c.close();await server.close()}}
});

test("Chinese answer excerpt and exact numerical tokens retain visible context",()=>{const p=make({goal:"overview",language:"zh",status:"illustrative",question:"如何理解这份审查报告？",sources:[{id:"s",label:"示例报告",excerpt:"18 项检查通过，8 项因授权阻塞，4 项失败。不能据此判断是否可以上线。"}],facts:[{id:"main",source:"s",quote:"18 项检查通过"},{id:"limit",source:"s",quote:"不能据此判断是否可以上线。"}],takeaway:"main",metrics:[{id:"pass",label:"通过",value:18,unit:"项",source:"s",quote:"18 项检查通过"},{id:"blocked",label:"授权阻塞",value:8,unit:"项",source:"s",quote:"8 项因授权阻塞"},{id:"failed",label:"失败",value:4,unit:"项",source:"s",quote:"4 项失败"}]});assert.equal(p.document.language,"zh");assert.equal(p.document.elements.find(e=>e.id==="status").text,"示例数据");assert.equal(p.quality.warnings.length,0);});

test("Every quick Story step has exactly its narrated headline, never a stale conclusion",()=>{const p=make(story),headlines=p.document.elements.filter(e=>e.id==="takeaway"||e.id.startsWith("note_"));for(const step of p.document.steps){const visible=headlines.filter(e=>step.show.includes(e.id));assert.equal(visible.length,1);assert.equal(visible[0].text,step.note);}});
