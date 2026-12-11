import {chartFixtureArgs} from "./fixtures/public-chart-decision.mjs";
import {chromium} from "playwright-core";
import {spawn} from "node:child_process";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const base="http://127.0.0.1:4182",child=spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","inherit"]}),out=process.env.VIS_OUT||"/tmp/w2v-reference-benchmark";
let browser;const results=[],errors=[];
const text=(id,box,text,size=28)=>({id,kind:"text",box,text,size,font:"serif"});
const rect=(id,box,fill)=>({id,kind:"rect",box,fill});
const count=(id,x,y,w,h,label,n,color,unit,columns=4,rows=3)=>({kind:"native",element:{id,kind:"repeat",x,y,w,h,label,unit,role:"count",count:n,glyph:{shape:"rect",aspect:.42,radius:.06},arrangement:{type:"lattice",columns,rows},appearance:{colors:[color],size:.25}}});
const art={paper:"#F6F0DF",ink:"#263E36",font:"serif",texture:"grain",textureStrength:.025};
const board=(title,summary,marks)=>({title,summary,canvas:{width:960,height:640},art,marks});
async function call(name,args){const r=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:chartFixtureArgs(name,args)}})});const j=(await r.json()).result;assert.ok(j&&!j.isError,JSON.stringify(j));return j;}
try{
 await mkdir(out,{recursive:true});await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error("startup")),10000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);resolve()}});child.once("exit",reject)});
 browser=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
 const p=await browser.newPage({viewport:{width:1100,height:900},reducedMotion:"reduce"});p.on("pageerror",e=>errors.push(e.message));await p.goto(base);
 async function render(mode,args){const r=await call("create_"+mode,args);await p.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),r);await p.locator(".canvas-viewport > svg [data-element]").first().waitFor();await p.evaluate(()=>document.fonts.ready);return r.structuredContent.presentation;}
 async function save(id,detail){const filename=id+".png";await p.locator(".canvas-viewport > svg").screenshot({path:out+"/"+filename});results.push({id,file:filename,sha256:createHash("sha256").update(await readFile(out+"/"+filename)).digest("hex"),...detail});}
 async function exact(id,n){await p.waitForFunction(({id,n})=>document.querySelectorAll('[data-element="'+id+'"] [data-repeat-mark]').length===n,{id,n});}
 const library=board("Example library lending","Illustrative counts only. Science has the most loans.",[
 text("heading",[40,30,880,75],"The shelves tell the story",48),text("note",[40,110,880,45],"Illustrative loans · each spine is one borrowed book",26),
 ...[["poetry",18,"#B27456"],["science",31,"#356D62"],["history",24,"#8A7143"]].flatMap(([id,n,c],i)=>{const x=40+i*300;return [rect(id+"-background",[x,180,280,340],i===1?"#DDE8D9":"#EDE3CE"),text(id+"-label",[x+16,190,248,48],id[0].toUpperCase()+id.slice(1),32),count(id,x+16,244,248,256,id,n,c,"loans",8,4)]}),
 text("takeaway",[40,551,880,58],"Science leads with 31 loans.",36)
 ]);
 await render("brief",{artboard:library});for(const [id,n] of [["poetry",18],["science",31],["history",24]])await exact(id,n);
 const sizes=await p.locator('[data-repeat-mark]').evaluateAll(ns=>ns.map(n=>Number(n.getAttribute("transform").match(/scale\(([^)]+)\)/)[1])));assert.ok(Math.max(...sizes)-Math.min(...sizes)<.001,"Same mark size across categories");
 await save("B01",{mode:"brief",counts:[18,31,24],equalSize:true});
 const meshLines=(id,x,color,step)=>Array.from({length:Math.floor(240/step)+1},(_,i)=>({id:id+i,kind:"path",commands:[["M",[x,245+i*step]],["L",[x+40,245+i*step]]],stroke:color,strokeWidth:2.5}));
 const filter=board("Fictional two-stage filter","Mesh removes large particles, then a finer layer removes smaller particles. No efficiency data.",[
 text("heading",[40,30,880,70],"One stream. Two barriers.",48),text("note",[40,105,880,46],"Conceptual illustration · no measured efficiency",26),
 rect("water",[55,230,850,285],"#D9EAE3"),
 rect("mesh",[315,235,40,255],"#D5BC9C"),...meshLines("mesh-line",315,"#755A44",40),
 rect("fine",[620,235,40,255],"#B5CCC5"),...meshLines("fine-line",620,"#3E6660",15),
 text("input",[65,170,240,45],"Incoming water",29),text("coarse",[310,170,265,45],"1 · Coarse mesh",29),text("filter-label",[615,170,290,45],"2 · Fine layer",29),
 ...[0,1,2].map(i=>({id:"large"+i,kind:"ellipse",center:[270,285+i*68],radii:[18,18],fill:"#A45F49"})),
 ...[0,1,2].map(i=>({id:"small"+i,kind:"ellipse",center:[150+i*44,310+i*55],radii:[8,8],fill:"#356D62"})),
 {id:"flow",kind:"path",commands:[["M",[70,220]],["L",[890,220]]],stroke:"#356D62",strokeWidth:2},
 {id:"arrowhead",kind:"path",commands:[["M",[870,211]],["L",[890,220]],["L",[870,229]]],stroke:"#356D62",strokeWidth:3},
 text("large-key",[72,535,408,54],"Large particles stop at mesh",28),text("small-key",[500,535,405,54],"Smaller particles stop at fine layer",26)
 ]);
 const first=filter.marks.filter(m=>!m.id.startsWith("fine")&&m.id!=="filter-label"&&m.id!=="small-key").map(m=>m.id);
 filter.steps=[{title:"Large particles",note:"The coarse mesh retains larger particles; smaller particles can pass.",show:first},{title:"Smaller particles",note:"A second, finer layer retains smaller particles.",show:filter.marks.map(m=>m.id)}];
 // Use canonical coordinates for the moving small particles, not arbitrary pixel assumptions.
 const preview=(await call("create_brief",{artboard:filter})).structuredContent.presentation.document;
 const tracks=preview.elements.filter(e=>e.id.startsWith("small")&&e.id!=="small-key").map(e=>({id:e.id,frames:[{at:0,x:e.x,y:e.y,opacity:1},{at:3,x:430+(e.id.endsWith("0")?0:e.id.endsWith("1")?28:56),y:e.y,opacity:1},{at:6,x:595,y:e.y,opacity:1}]}));
 await render("story",{artboard:filter,story:{voice:"silent",timeline:{duration:6,cues:[0,3],tracks}}});
 const seek=p.getByRole("slider",{name:"Timeline position"});await seek.fill("0");assert.equal(await p.locator('[data-element="fine"]').getAttribute("data-visible"),"0");await save("B02-first",{mode:"story",state:"first"});
 await seek.fill("2");await save("B02-mid",{mode:"story",state:"moving"});
 await seek.fill("6");assert.equal(await p.locator('[data-element="fine"]').getAttribute("data-visible"),"1");await save("B02-second",{mode:"story",state:"second"});
 const garden=board("Illustrative garden","A hypothetical garden has twelve beds.",[
 text("heading",[40,35,880,68],"Room to grow",50),text("note",[40,115,880,50],"Illustrative garden · allocation of 12 beds",28),
 rect("planted-area",[40,183,420,361],"#DCE8D6"),rect("unplanted-area",[500,183,420,361],"#ECE0C6"),
 text("left",[65,194,370,51],"Planted beds",34),text("right",[525,194,370,51],"Unplanted beds",34),
 count("planted",65,250,370,275,"Planted",5,"#457D56","beds",4,3),count("empty",525,250,370,275,"Unplanted",7,"#A98252","beds",4,3),
 text("total",[40,578,880,49],"Planted + unplanted = 12",32)
 ]);
 const explorer={variables:[{id:"n",label:"Planted beds",min:0,max:12,step:1,initial:5}],formulas:[{id:"remaining",label:"Unplanted beds",op:"subtract",a:{kind:"value",value:12},b:{kind:"variable",id:"n"}}],bindings:[{element:"planted",field:"repeatCount",value:"n"},{element:"empty",field:"repeatCount",value:"remaining"}]};
 await render("explorer",{artboard:garden,explorer});await exact("planted",5);await exact("empty",7);await save("B03-initial",{mode:"explorer",counts:[5,7]});const before=await p.locator('[data-element="planted"] [data-repeat-mark]').evaluateAll(ns=>ns.map(n=>n.getAttribute("transform")));
 const slider=p.getByRole("slider",{name:"Planted beds"});await slider.fill("12");await exact("planted",12);await exact("empty",0);const after=await p.locator('[data-element="planted"] [data-repeat-mark]').evaluateAll(ns=>ns.map(n=>n.getAttribute("transform")));assert.deepEqual(after.slice(0,5),before,"Occupied slots stay fixed");await save("B03-all",{mode:"explorer",counts:[12,0]});await slider.fill("0");await exact("planted",0);await exact("empty",12);
 assert.deepEqual(errors,[]);await writeFile(out+"/report.json",JSON.stringify({scope:"Developer-authored benchmark examples; technical browser evidence only; no aesthetic score",results,errors},null,2));console.log("PASS actual browser: B01 exact counts, B02 story state, B03 conserved counts including extremes");
}finally{await browser?.close();child.kill();}
