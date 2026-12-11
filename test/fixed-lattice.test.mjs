import test from "node:test";
import assert from "node:assert/strict";
import {repeatInstances,validateRepeat} from "../lib/creative.mjs";
import {prepare,project} from "../lib/presentation.mjs";
const mark=(count)=>({id:"beds",kind:"repeat",x:20,y:80,w:320,h:286,label:"Beds",unit:"beds",role:"count",count,glyph:{shape:"rect",aspect:.8},arrangement:{type:"lattice",columns:4,rows:3},appearance:{size:.25,colors:["#427B57"]}});
const document={title:"Garden",summary:"Illustrative scenario",canvas:{width:600,height:400},elements:[{kind:"text",id:"label",x:20,y:10,w:560,h:50,text:"Twelve beds"},mark(5)]};
test("fixed lattice retains positions, size and color from 1 through full capacity",()=>{
 const complete=prepare("brief",{document:{...document,elements:[document.elements[0],mark(12)]}}).document.elements[1];
 const full=repeatInstances(complete);assert.equal(full.length,12);
 for(let count=0;count<=12;count++){const e={...complete,count};validateRepeat(e);assert.deepEqual(repeatInstances(e),full.slice(0,count));}
 assert.equal(new Set(full.map(x=>x.size)).size,1);assert.equal(new Set(full.map(x=>x.y)).size,3);
 for(let i=0;i<full.length;i++)for(let j=i+1;j<full.length;j++)assert.ok(Math.hypot(full[i].x-full[j].x,full[i].y-full[j].y)>full[i].size*Math.SQRT2);
});
test("rejects static excess capacity and omits invalid dynamic marks rather than misrepresenting count",()=>{
 assert.throws(()=>prepare("brief",{document:{...document,elements:[document.elements[0],mark(13)]}}),/capacity/);
 const p=prepare("explorer",{document,explorer:{variables:[{id:"n",label:"Beds",min:0,max:15,step:1,initial:5}],bindings:[{element:"beds",field:"repeatCount",value:"n"}]}});
 assert.equal(project(p.document,p.explorer,{n:13}).document.elements[1].count,null);
 assert.equal(project(p.document,p.explorer,{n:12}).document.elements[1].count,12);
});
