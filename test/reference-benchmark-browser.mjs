import {chromium} from "playwright-core";
import {spawn} from "node:child_process";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const base="http://127.0.0.1:4182",child=spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","inherit"]}),out=process.env.VIS_OUT||"/tmp/w2v-reference-benchmark";
let browser;const results=[],errors=[];
const text=(id,box,text,size=28)=>({id,kind:"text",box,text,size,font:"serif"});
const rect=(id,box,fill)=>({id,kind:"rect",box,fill});
const count=(id,x,y,w,h,label,n,color,unit)=>({kind:"native",element:{id,kind:"repeat",x,y,w,h,label,unit,role:"count",count:n,glyph:{shape:"rect",aspect:.42,radius:.06},arrangement:{type:"grid",columns:10},appearance:{colors:[color],size:.12}}});
const art={paper:"#F6F0DF",ink:"#263E36",font:"serif"};
const board=(title,summary,marks)=>({title,summary,canvas:{width:960,height:640},art,marks});
async function call(name,args){const r=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})});const j=(await r.json()).result;assert.ok(j&&!j.isError,JSON.stringify(j));return j;}
try{
 await mkdir(out,{recursive:true});await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error("startup")),10000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);resolve()}});child.once("exit",reject)});
 browser=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
 const p=await browser.newPage({viewport:{width:1100,height:900},reducedMotion:"reduce"});p.on("pageerror",e=>errors.push(e.message));await p.goto(base);
 async function render(mode,args){const r=await call("create_"+mode,args);await p.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),r);await p.locator(".canvas-viewport > svg [data-element]").first().waitFor();await p.evaluate(()=>document.fonts.ready);return r.structuredContent.presentation;}
 async function save(id,detail){const filename=id+".png";await p.locator(".canvas-viewport > svg").screenshot({path:out+"/"+filename});results.push({id,file:filename,sha256:createHash("sha256").update(await readFile(out+"/"+filename)).digest("hex"),...detail});}
 async function exact(id,n){await p.waitForFunction(({id,n})=>document.querySelectorAll('[data-element="'+id+'"] [data-repeat-mark]').length===n,{id,n});}
 const library=board("Example library lending","Illustrative counts only. Science has the most loans.",[
 text("heading",[40,30,880,75],"A library, counted book by book",43),text("note",[40,109,880,45],"Illustrative loans · one spine = one loan",26),
 ...[["poetry",18,"#B27456"],["science",31,"#356D62"],["history",24,"#8A7143"]].flatMap(([id,n,c],i)=>{const y=164+i*138;return [text(id+"-label",[42,y+18,215,50],id[0].toUpperCase()+id.slice(1)+"  "+n,32),count(id,270,y,640,126,id,n,c,"loans"),rect(id+"-shelf",[260,y+119,650,8],"#9C8264")]}),
 text("takeaway",[40,585,870,42],"Science is the largest category (31).",29)
 ]);
 await render("brief",{artboard:library});for(const [id,n] of [["poetry",18],["science",31],["history",24]])await exact(id,n);await save("B01",{mode:"brief",counts:[18,31,24]});
 const filter=board("Fictional two-stage filter","Mesh removes large particles, then a finer layer removes smaller particles. No efficiency data.",[
 text("heading",[40,30,880,70],"Two barriers, two roles",45),text("note",[40,110,880,42],"Fictional mechanism · not an efficiency measurement",26),
 rect("water",[65,200,830,305],"#D2E9E3"),rect("mesh",[310,220,35,265],"#8F745D"),rect("fine",[620,220,35,265],"#506B68"),
 ...[0,1,2].map(i=>({id:"large"+i,kind:"ellipse",center:[135+i*52,300+i*48],radii:[19,19],fill:"#A45F49"})),
 ...[0,1,2].map(i=>({id:"small"+i,kind:"ellipse",center:[405+i*55,315+i*45],radii:[8,8],fill:"#A45F49"})),
 text("first",[100,520,360,60],"1 · Mesh: large particles",28),text("second",[495,520,425,60],"2 · Finer layer: small particles",28)
 ]);
 const first=["heading","note","water","mesh","large0","large1","large2","first"];filter.steps=[{title:"Large particles",note:"Mesh removes large particles.",show:first},{title:"Smaller particles",note:"A second layer removes smaller particles.",show:filter.marks.map(m=>m.id)}];
 await render("story",{artboard:filter,story:{voice:"silent",timeline:{duration:6,cues:[0,3],tracks:[{id:"heading",frames:[{at:0,x:40,y:30,opacity:1},{at:6,x:40,y:30,opacity:1}]}]}}});const seek=p.getByRole("slider",{name:"Timeline position"});await seek.fill("0");assert.equal(await p.locator('[data-element="fine"]').getAttribute("data-visible"),"0");await save("B02-first",{mode:"story",state:"first"});await seek.fill("5");assert.equal(await p.locator('[data-element="fine"]').getAttribute("data-visible"),"1");await save("B02-second",{mode:"story",state:"second"});
 const garden=board("Illustrative garden","A hypothetical garden has twelve beds.",[
 text("heading",[40,40,880,68],"Twelve beds, one garden",45),text("note",[40,120,880,50],"Illustrative allocation · total stays 12",28),
 text("left",[80,192,390,55],"Planted beds",34),text("right",[520,192,390,55],"Unplanted beds",34),
 count("planted",70,260,400,300,"Planted",5,"#457D56","beds"),count("empty",490,260,400,300,"Unplanted",7,"#C29D6B","beds"),
 text("total",[40,580,880,42],"Planted + unplanted = 12",30)
 ]);
 const explorer={variables:[{id:"n",label:"Planted beds",min:0,max:12,step:1,initial:5}],formulas:[{id:"remaining",label:"Unplanted beds",op:"subtract",a:{kind:"value",value:12},b:{kind:"variable",id:"n"}}],bindings:[{element:"planted",field:"repeatCount",value:"n"},{element:"empty",field:"repeatCount",value:"remaining"}]};
 await render("explorer",{artboard:garden,explorer});await exact("planted",5);await exact("empty",7);await save("B03-initial",{mode:"explorer",counts:[5,7]});
 const slider=p.getByRole("slider",{name:"Planted beds"});await slider.fill("12");await exact("planted",12);await exact("empty",0);await save("B03-all",{mode:"explorer",counts:[12,0]});await slider.fill("0");await exact("planted",0);await exact("empty",12);
 assert.deepEqual(errors,[]);await writeFile(out+"/report.json",JSON.stringify({scope:"Developer-authored benchmark examples; technical browser evidence only; no aesthetic score",results,errors},null,2));console.log("PASS actual browser: B01 exact counts, B02 story state, B03 conserved counts including extremes");
}finally{await browser?.close();child.kill();}
