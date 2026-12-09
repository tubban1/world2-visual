import {chromium} from "playwright-core";
import {spawn} from "node:child_process";
import {mkdir,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {tasks,arms,armInput,version} from "./tasks.mjs";
import {prepare} from "../../lib/presentation.mjs";
import {resizeSemantic} from "../../lib/layout-loop.mjs";
const hash=v=>createHash("sha256").update(typeof v==="string"?v:JSON.stringify(v)).digest("hex");
const base=process.env.VISUAL_TEST_URL??"http://127.0.0.1:4182";
const child=process.env.VISUAL_TEST_URL?null:spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","pipe"]});
const out=process.env.LAB_OUTPUT??"/tmp/world2-visual-benchmark";
const revision=process.env.LAB_REVISION??"v0.7.0-baseline";
const viewports=[{width:1100,height:900},{width:390,height:844}];
const limit=Number(process.env.LAB_LIMIT??tasks.length);
const records=[];let browser;
const inspect=async(page,doc,expected)=>page.evaluate(({doc,expected})=>{
 const svg=document.querySelector(".canvas-viewport svg"),gmap=new Map(Array.from(svg?.querySelectorAll("[data-element]")??[]).map(g=>[g.dataset.element,g]));
 if(!svg)return {missing:expected.length,clipped:0,overlap:0,small:0,labels:0,visibleFacts:0,errors:["missing_canvas"]};
 let clipped=0,small=0,missing=0,overlap=0,boxes=[],errors=[];
 for(const e of doc.elements){if(e.kind!=="text")continue;let g=gmap.get(e.id);if(!g||g.dataset.visible!=="1")continue;let t=g.querySelector("text");if(!t)continue;
 let b=t.getBBox(),r=t.getBoundingClientRect(),ctm=t.getScreenCTM();let scale=ctm?Math.hypot(ctm.a,ctm.b):0;
 if(g.dataset.textTruncated==="true"||b.x< -3||b.y< -4||b.x+b.width>e.w+3||b.y+b.height>e.h+4){clipped++;errors.push("clip:"+e.id)}
 if((Number(t.getAttribute("font-size"))||e.size)*scale<11){small++;errors.push("small:"+e.id)}
 if(r.width>0&&r.height>0)boxes.push({id:e.id,x:r.x,y:r.y,w:r.width,h:r.height});
 }
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){let a=boxes[i],b=boxes[j],v=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));if(v>6&&v>Math.min(a.w*a.h,b.w*b.h)*.18){overlap++;errors.push("overlap:"+a.id+"/"+b.id)}}
 for(const f of expected){let g=gmap.get(f.id);if(!g||g.dataset.visible!=="1"||g.getAttribute("aria-label")!==f.text) {missing++;errors.push("missing:"+f.id)}}
 return {missing,clipped,overlap,small,labels:boxes.length,visibleFacts:expected.length-missing,errors:errors.slice(0,64),pageOverflow:document.documentElement.scrollWidth>innerWidth+2};
},{doc,expected});
try{
 if(child)await new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error("dev startup timeout")),12000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);resolve()}});child.once("exit",reject)});
 await mkdir(out,{recursive:true});browser=await chromium.launch({executablePath:process.env.CHROME_PATH??"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--enable-unsafe-swiftshader"]});
 const page=await browser.newPage({viewport:viewports[0],reducedMotion:"reduce"});page.setDefaultTimeout(8000);let errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base,{waitUntil:"networkidle"});await page.evaluate(()=>document.fonts.ready);
 for(const t of tasks.slice(0,limit)){
 for(const arm of arms){
 const {mode,args}=armInput(t,arm),p=prepare(mode,args),doc=p.document;
 for(const vp of viewports){
 let start=performance.now(),startErrors=errors.length;
 await page.setViewportSize(vp);
 // Synthetic benchmark passes the validated result into exactly the same widget receive path as MCP.
 await page.evaluate(p=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:{structuredContent:{presentation:p}}}}})),p);
 await page.locator(".canvas-viewport svg").waitFor();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const actualHeight=await page.locator(".canvas-viewport svg").getAttribute("viewBox").then(v=>Number(v.split(/\s+/).at(-1)));
 const chosen=p.layoutReview?.variants.find(v=>Math.round(doc.canvas.height*v.scale)===actualHeight);
 const actual=vp.width<=600&&p.portrait?p.portrait:(chosen?resizeSemantic(doc,chosen.scale):doc);
 const stages=[];
 if(mode==="story"){
 for(let i=0;i<doc.steps.length;i++){const step=actual.steps[i];stages.push(await inspect(page,actual,t.facts.filter(f=>step.show.includes(f.id))));if(i<doc.steps.length-1){await page.getByRole("button",{name:"Next",exact:true}).click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}}
 }else stages.push(await inspect(page,actual,t.facts));
 const worst=k=>Math.max(...stages.map(s=>s[k]));
 const final=stages.at(-1),row={id:hash([version,revision,t.id,arm,vp.width]).slice(0,40),taskId:t.id,benchmarkVersion:version,revision,producer:"internal-deterministic",arm,mode,style:doc.style,layout:t.intent,viewport:vp.width,documentHash:hash(actual),selectedLayout:vp.width<=600&&p.portrait?"portrait":chosen?.name??"balanced",sourceHash:hash(t.source),elapsedMs:Math.round(performance.now()-start),stageCount:stages.length,factCount:t.facts.length,visibleFacts:final.visibleFacts,missing:worst("missing"),clipped:worst("clipped"),overlap:worst("overlap"),small:worst("small"),pageOverflow:stages.some(s=>s.pageOverflow),browserErrors:errors.length-startErrors,issues:[...new Set(stages.flatMap(s=>s.errors))].slice(0,64),measurement:"actual-dom-v1",humanAccuracy:null,agentAccuracy:null};
 records.push(row);
 if(t.id.endsWith("-01")&&vp.width===1100){let path=out+"/"+t.id+"-"+arm+".png";await page.screenshot({path,fullPage:true});}
 }
 }
 if(records.length%60===0||t.id.endsWith("-10")){await writeFile(out+"/results.json",JSON.stringify(records,null,2));console.log("Measured",records.length,"render trials");}
 }
 await writeFile(out+"/results.json",JSON.stringify(records,null,2));
 const summary={tasks:new Set(records.map(r=>r.taskId)).size,trials:records.length,arms:arms.map(arm=>{let a=records.filter(r=>r.arm===arm);return {arm,n:a.length,missing:a.filter(r=>r.missing).length,clipped:a.filter(r=>r.clipped).length,overlap:a.filter(r=>r.overlap).length,small:a.filter(r=>r.small).length,overflow:a.filter(r=>r.pageOverflow).length,browserErrors:a.reduce((n,r)=>n+r.browserErrors,0)}})};
 await writeFile(out+"/summary.json",JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));
 assert.equal(records.length,Math.min(limit,tasks.length)*arms.length*viewports.length);
}finally{await browser?.close();child?.kill()}
