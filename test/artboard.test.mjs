import test from "node:test";import assert from "node:assert/strict";import {compileArtboard,artboardExample} from "../lib/artboard.mjs";import {prepare} from "../lib/presentation.mjs";import {visualGuide} from "../lib/visual-guide.mjs";
const absolute=(e,p)=>[e.x+p[0]*e.w/100,e.y+p[1]*e.h/100];
test("Artboard compiles shared endpoints exactly, preserves refs and auto bounds",()=>{const d=compileArtboard(artboardExample),a=d.elements[0],b=d.elements[1];assert.deepEqual(absolute(a,a.commands.at(-1).to),[590,250]);assert.deepEqual(absolute(b,b.commands.at(-1).to),[590,250]);assert.deepEqual(a.refs,["given"]);assert.ok(a.w>=8&&a.h>=8);assert.deepEqual(prepare("brief",{artboard:artboardExample}).document,d)});
test("Thin horizontal line and simple fills compile, bounds reject overflow and unknown anchors",()=>{const a=structuredClone(artboardExample);a.marks[0].commands=[["M",[50,100]],["L",[650,100]]];let e=compileArtboard(a).elements[0];assert.equal(e.h,8);assert.deepEqual(absolute(e,e.commands[1].to),[650,100]);a.marks[0].commands[1][1]="missing";assert.throws(()=>compileArtboard(a),/Unknown anchor/);a.marks[0].commands[1][1]=[799,100];assert.throws(()=>compileArtboard(a),/outside canvas/);a.marks[0].commands[1][1]=[650,100];a.marks[0].script="alert(1)";assert.throws(()=>compileArtboard(a))});
test("Artboard supports Story and Explorer references without new tools",()=>{let a=structuredClone(artboardExample);a.steps=[{title:"First",show:["a","title"]},{title:"Together",show:a.marks.map(m=>m.id)}];assert.equal(prepare("story",{artboard:a,story:{direction:"cinematic"}}).document.steps.length,2);assert.equal(prepare("explorer",{artboard:artboardExample,explorer:{variables:[{id:"n",label:"Example",min:0,max:100,step:1,initial:20}],bindings:[{element:"label",field:"text",value:"n"}]}}).mode,"explorer");assert.throws(()=>prepare("brief",{artboard:artboardExample,document:compileArtboard(artboardExample)}),/exactly one/)});
test("Artboard guide example is executable and count glyphs remain exact",()=>{assert.ok(compileArtboard(visualGuide("creative",undefined,"artboard").example.artboard));const a=structuredClone(artboardExample);a.marks.push({id:"seeds",kind:"count",box:[50,90,250,300],label:"Example seeds",unit:"seeds",count:12,color:"#E8B06C"});const e=compileArtboard(a).elements.at(-1);assert.equal(e.role,"count");assert.equal(e.count,12)});

test("Wide brush strokes and pixel count sizes are explicit; only decoration may bleed",()=>{const a=structuredClone(artboardExample);a.marks[0].strokeWidth=42;assert.equal(compileArtboard(a).elements[0].stroke,42);a.marks[0].commands=[["M",[0,120]],["L",[800,120]]];assert.throws(()=>compileArtboard(a),/outside canvas/);a.marks[0].bleed=true;assert.throws(()=>compileArtboard(a),/decorative/);a.marks[0].refs=[];assert.equal(compileArtboard(a).elements[0].x,0);a.marks.push({kind:"count",id:"count",box:[100,100,200,246],count:12,label:"Seeds",unit:"seeds",color:"#E8B06C",size:30});assert.equal(compileArtboard(a).elements.at(-1).appearance.size,.15);});
test("Independent author envelope isolates invalid JSON, retains missing tasks and exact failure reason",async()=>{const {unpackWorks}=await import("./creative-quality/round4/packets.mjs");const tasks=[{id:"a"},{id:"b"},{id:"c"}];const r=unpackWorks({works:[{id:"a",artboardJson:'{"title":"Good"}'},{id:"b",artboardJson:'{"x":seventy}'}]},tasks);assert.deepEqual(r[0].artboard,{title:"Good"});assert.match(r[1].error,/Artwork JSON/);assert.equal(r[2].error,"Missing/duplicate task");assert.equal(unpackWorks({authorError:"Timed out"},tasks)[0].error,"Timed out");});

test("Local geometry, polygon shorthand and gradient compile identically to explicit vectors",()=>{
 const a=structuredClone(artboardExample),b=structuredClone(a);
 a.marks[0]={id:"a",kind:"path",box:[100,100,400,200],points:[[0,100],[50,0],[100,100]],closed:true,gradient:{colors:["#152936","#8AD4CA","#F4E6C8"],angle:90},refs:["given"]};
 b.marks[0]={id:"a",kind:"path",commands:[["M",[100,300]],["L",[300,100]],["L",[500,300]],["Z"]],paint:{type:"linear",from:[50,0],to:[50,100],stops:[{at:0,color:"#152936"},{at:.5,color:"#8AD4CA"},{at:1,color:"#F4E6C8"}]},refs:["given"]};
 assert.deepEqual(compileArtboard(a),compileArtboard(b));
 assert.ok(JSON.stringify(a.marks[0]).length<JSON.stringify(b.marks[0]).length);
 a.marks[0]={id:"a",kind:"path",box:[100,100,400,200],commands:[["M",[0,50]],["C",[20,0],[80,100],[100,50]]],stroke:"#F4E6C8"};
 const e=compileArtboard(a).elements[0];
 assert.deepEqual(absolute(e,e.commands[1].to),[500,200]);
 assert.deepEqual(absolute(e,e.commands[1].control),[180,100]);
});
test("Compact authoring rejects ambiguous inputs, out-of-bounds local geometry and unknown code",()=>{
 const a=structuredClone(artboardExample),m={id:"a",kind:"path",box:[100,100,400,200],points:[[0,0],[100,100]],stroke:"#F4E6C8"};
 const bad=[
  [{commands:[["M",[0,0]],["L",[100,100]]]},/exactly one/],
  [{points:[[0,0],[101,100]]},/0–100/],
  [{points:["left",[100,100]]},/not anchors/],
  [{box:[500,100,400,200]},/box outside canvas/],
  [{closed:true},/three points/],
  [{gradient:{colors:["#152936","#F4E6C8"]},fill:"#FFFFFF"},/exactly one/],
  [{script:"alert(1)"},/Unrecognized/]
 ];
 for(const [patch,re] of bad){a.marks[0]={...m,...patch};assert.throws(()=>compileArtboard(a),re);}
});
