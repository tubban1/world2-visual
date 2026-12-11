import test from "node:test";import assert from "node:assert/strict";
import {authoringKit,preflight} from "../lib/authoring-workflow.mjs";
import {artboardMarkKinds,artboardExample} from "../lib/artboard.mjs";
import {createServer} from "../lib/server.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {storageDirector} from "./fixtures/storage-atlas.mjs";
import {fares} from "./fixtures/decision-orbit.mjs";
test("all operators are discoverable without choosing a style or subject",()=>{
 for(const mode of ["brief","story","explorer"])for(const grammar of ["artboard","document"]){
  const k=authoringKit({mode,grammar});assert.equal(k.mode,mode);assert.equal(k.grammar,grammar);assert.ok(k.availableOperators.length>=16);assert.deepEqual(k.operators,{});
  for(const operator of k.availableOperators){const p=authoringKit({mode,grammar,operators:[operator]});assert.deepEqual(Object.keys(p.operators),[operator]);assert.ok(p.operators[operator].properties.kind);}
  if(mode!=="brief")assert.ok(k[mode].properties);
 }assert.throws(()=>authoringKit({operators:["unknown"]}));
 assert.throws(()=>authoringKit({operators:Array(7).fill("text")}));
});
test("draft validation is actionable and never infers an appearance from data or threshold",()=>{
 for(const source of [fares,storageDirector]){const d=structuredClone(source);delete d.preferMapping;const r=preflight({mode:"brief",arguments:{director:d}});assert.equal(r.ok,false);assert.match(r.issues[0].message,/subject-to-template/);}
 const r=preflight({mode:"brief",arguments:{artboard:artboardExample}});assert.equal(r.ok,true);assert.ok(r.operators.includes("vector"));
 const bad=structuredClone(artboardExample);bad.marks[0].stroke="red";const v=preflight({mode:"brief",arguments:{artboard:bad}});assert.equal(v.ok,false);assert.match(v.issues[0].path,/marks\.0\.stroke/);
});
test("public MCP authoring kit and preflight preserve four-tool contract; no telemetry or storage",async()=>{
 let records=0;const s=createServer({record:async()=>{records++;return null}}),c=new Client({name:"authoring-test",version:"1"}),[a,b]=InMemoryTransport.createLinkedPair();try{
 await s.connect(a);await c.connect(b);const list=(await c.listTools()).tools;assert.deepEqual(list.map(t=>t.name).sort(),["create_brief","create_explorer","create_story","get_visual_guide"]);
 for(const t of list.filter(t=>t.name.startsWith("create_"))){assert.ok(!t.description.includes("decision orbit"));assert.ok(!t.description.includes("defaults to director"))}
 const call=(section,extra)=>c.callTool({name:"get_visual_guide",arguments:{topic:"creative",section,...extra}});
 const k=await call("authoring-kit",{kit:{mode:"story",operators:["text","field","path"]}});assert.ok(!k.isError,JSON.stringify(k));assert.equal(k.structuredContent.example.mode,"story");assert.deepEqual(Object.keys(k.structuredContent.example.operators),["text","field","path"]);
 const p=await call("preflight",{draft:{mode:"brief",arguments:{artboard:artboardExample}}});assert.equal(p.structuredContent.example.ok,true);assert.equal(records,0);
 const q=await call("preflight",{draft:{mode:"brief",arguments:{artboard:{...artboardExample,script:"alert(1)"}}}});assert.equal(q.structuredContent.example.ok,false);assert.equal(records,0);
 assert.ok((await call("authoring-kit",{draft:{mode:"brief",arguments:{}}})).isError);
 const created=await c.callTool({name:"create_brief",arguments:{artboard:artboardExample}});assert.ok(!created.isError);assert.equal(records,1);
 }finally{await c.close();await s.close()}
});
