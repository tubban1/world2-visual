import test from "node:test";import assert from "node:assert/strict";
import {prepare,project,mixedDemo,exampleExplorer,evaluate} from "../lib/presentation.mjs";
import {compositionDemo,validateComposition} from "../lib/composition.mjs";
import {narrator} from "../ui/narration.js";
const fresh=()=>structuredClone(exampleExplorer);
test("three modes use the same composition model",()=>{assert.equal(prepare("brief",{document:compositionDemo}).document.steps.length,0);assert.equal(prepare("story",{document:compositionDemo}).document.steps.length,3);assert.equal(prepare("explorer",fresh()).mode,"explorer")});
test("story requires real steps",()=>assert.throws(()=>prepare("story",{document:exampleExplorer.document}),/two steps/));
test("single composition mixes all four embedded engines and primitives",()=>{let p=prepare("brief",{document:mixedDemo});assert.deepEqual(p.document.elements.filter(e=>e.kind==="engine").map(e=>e.scene.type),["series","units","board","space"]);assert.ok(p.document.elements.some(e=>e.kind==="shape"))});
test("nested engine invalid evidence rejected",()=>{let d=structuredClone(mixedDemo);d.elements.find(e=>e.kind==="engine").scene.series[0].refs=["missing"];assert.throws(()=>validateComposition(d),/Unknown source/)});
test("engine panel must fit canvas",()=>{let d=structuredClone(mixedDemo);d.elements.find(e=>e.kind==="engine").w=170;assert.throws(()=>validateComposition(d),/Engine area too small/)});
test("explorer shared calculation updates text and ECharts",()=>{const p=prepare("explorer",fresh()),r=project(p.document,p.explorer,{r:150,c:90});assert.equal(r.values.p,60);assert.equal(r.values.m,40);assert.equal(r.document.elements.find(e=>e.id==="profit").text,"Profit 60");assert.deepEqual(r.document.elements.find(e=>e.id==="plot").scene.series[0].values,[150,90,60]);assert.equal(p.document.elements.find(e=>e.id==="profit").text,"Profit 30")});
test("zero denominator becomes missing, negative profit preserved",()=>{const p=prepare("explorer",fresh()),r=project(p.document,p.explorer,{r:0,c:70});assert.equal(r.values.m,null);assert.equal(r.values.p,-70);assert.match(r.document.elements.find(e=>e.id==="margin").text,/—/);assert.deepEqual(r.document.elements.find(e=>e.id==="plot").scene.series[0].values,[0,70,-70])});
test("reject forward formula reference and unsafe op",()=>{let a=fresh();a.explorer.formulas[0].a.id="m";assert.throws(()=>prepare("explorer",a),/earlier value/);a=fresh();a.explorer.formulas[0].op="eval";assert.throws(()=>prepare("explorer",a))});
test("invalid variable ranges and values rejected",()=>{let a=fresh();a.explorer.variables[0].initial=-1;assert.throws(()=>prepare("explorer",a),/Invalid variable/);const p=prepare("explorer",fresh());assert.throws(()=>evaluate(p.explorer,{r:-1}),/outside range/)});
test("engine binding target and duplicate text binding rejected",()=>{let a=fresh();a.explorer.bindings.find(b=>b.field==="engineValue").series=5;assert.throws(()=>prepare("explorer",a),/Invalid binding target/);a=fresh();a.explorer.bindings.push({...a.explorer.bindings[0],index:3});assert.throws(()=>prepare("explorer",a),/Invalid binding/)});
test("narrator syncs to completion, pause/resume, cancels stale callbacks",()=>{let u,done=0,paused=0,resumed=0,cancels=0;class U{constructor(t){this.text=t}}const n=narrator({speech:{getVoices(){return [{localService:true,lang:"en-US"}]},speak(x){u=x;x.onstart()},pause(){paused++},resume(){resumed++},cancel(){cancels++}},Utterance:U});n.speak("one",()=>done++);const first=u;n.pause();assert.equal(n.paused,true);n.resume();assert.equal(paused,1);assert.equal(resumed,1);n.speak("two",()=>done++);first.onend();assert.equal(done,0);u.onend();assert.equal(done,1);assert.equal(n.active,false);assert.ok(cancels>=1);n.cancel()});
test("caption-only fallback, pause and cancel do not call speech",()=>{let status=[],done=0;const n=narrator({speech:null,Utterance:null,onStatus:s=>status.push(s)});n.speak("caption",()=>done++);assert.equal(n.supported,false);assert.equal(n.active,true);n.pause();assert.equal(n.paused,true);n.resume();n.cancel();assert.equal(n.active,false);assert.equal(done,0);assert.ok(status.includes("captions"))});

test("out of range or fractional count is missing, not clamped",()=>{const a=fresh();a.document.elements.push({id:"count",kind:"units",x:36,y:610,w:220,h:90,count:30,label:"Count",unit:"items"});a.document.canvas.height=720;a.explorer.bindings.push({element:"count",field:"count",value:"p"});const p=prepare("explorer",a);assert.equal(project(p.document,p.explorer,{r:0,c:70}).document.elements.find(e=>e.id==="count").count,null);assert.equal(project(p.document,p.explorer,{r:100,c:70}).document.elements.find(e=>e.id==="count").count,30)})

test("explicit missing propagates through calculation and visualization, omitted input initializes",()=>{
 const p=prepare("explorer",fresh());let r=project(p.document,p.explorer,{r:null,c:70});
 assert.equal(r.values.r,null);assert.equal(r.values.p,null);assert.equal(r.values.m,null);assert.match(r.document.elements.find(e=>e.id==="profit").text,/—/);assert.deepEqual(r.document.elements.find(e=>e.id==="plot").scene.series[0].values,[null,70,null]);
 assert.equal(evaluate(p.explorer,{}).p,30);assert.equal(evaluate(p.explorer,{r:0,c:0}).p,0);assert.equal(evaluate(p.explorer,{r:0,c:0}).m,null);
 for(const invalid of [NaN,Infinity,-Infinity,undefined,"0"])assert.throws(()=>evaluate(p.explorer,{r:invalid}),/outside range/);
});
test("arithmetic handles signed inputs, division and percentage by zero and bounded overflow",()=>{
 const m={variables:[{id:"a",min:-1e12,max:1e12,initial:0},{id:"b",min:-1e12,max:1e12,initial:0}],formulas:["add","subtract","multiply","divide","percent","min","max"].map(op=>({id:op,op,a:{kind:"variable",id:"a"},b:{kind:"variable",id:"b"}}))};
 let r=evaluate(m,{a:-10,b:2});assert.deepEqual({...r},{a:-10,b:2,add:-8,subtract:-12,multiply:-20,divide:-5,percent:-500,min:-10,max:2});
 r=evaluate(m,{a:1,b:0});assert.equal(r.divide,null);assert.equal(r.percent,null);assert.equal(r.multiply,0);
 assert.equal(evaluate(m,{a:1e12,b:1e12}).multiply,null);assert.equal(evaluate(m,{a:null,b:2}).min,null);
});
import {createScenarioStore} from "../lib/presentation.mjs";
import {linkedExplorer} from "./fixtures/linked-explorer.mjs";
test("one validated scenario revision projects into D3, ECharts and exact p5 counts",()=>{
 const p=prepare("explorer",structuredClone(linkedExplorer)),store=createScenarioStore(p.explorer);let events=[];const stop=store.subscribe(e=>events.push(e));store.set("n",11);assert.equal(events.length,1);assert.equal(events[0].revision,1);
 let r=project(p.document,p.explorer,store.snapshot().values).document;assert.equal(r.elements.find(e=>e.id==="d3").data[0].value,11);assert.equal(r.elements.find(e=>e.id==="ec").scene.series[0].values[0],11);assert.equal(r.elements.find(e=>e.id==="p5").scene.items[0].count,11);
 store.set("n",null);r=project(p.document,p.explorer,store.snapshot().values).document;assert.equal(r.elements.find(e=>e.id==="p5").scene.items[0].count,null);assert.equal(r.elements.find(e=>e.id==="ec").scene.series[0].values[0],null);
 assert.throws(()=>store.set("n",21),/outside range/);assert.equal(store.snapshot().revision,2);store.reset();assert.equal(store.snapshot().values.n,4);stop();store.set("n",2);assert.equal(events.length,3);
});

test("Remote-only voices fall back to captions without sending speech",()=>{let called=0;const n=narrator({speech:{getVoices:()=>[{localService:false,lang:"en-US"}],speak(){called++}},Utterance:class {}});n.speak("private narration",()=>{});assert.equal(called,0);n.cancel()});
