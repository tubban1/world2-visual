import {chartFixtureArgs} from "./fixtures/public-chart-decision.mjs";
import {chromium} from "playwright-core";import {spawn} from "node:child_process";import {writeFile,mkdir} from "node:fs/promises";import assert from "node:assert/strict";import {linkedExplorer} from "./fixtures/linked-explorer.mjs";
const remote=process.env.VISUAL_TEST_URL,base=remote||"http://127.0.0.1:4182",child=remote?null:spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","pipe"]});let browser;const dest=process.env.VIS_EVIDENCE_DIR||"/tmp/world2-vis005";await mkdir(dest,{recursive:true});
try{
if(child)await new Promise((res,rej)=>{let t=setTimeout(()=>rej(Error("startup")),12000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);res()}});child.once("exit",rej)});
browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
const page=await browser.newPage({viewport:{width:1120,height:900},reducedMotion:"reduce"}),errors=[];page.on("pageerror",e=>errors.push(e.message));
const res=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"create_explorer",arguments:chartFixtureArgs("create_explorer",linkedExplorer)}})}),j=await res.json();assert.ok(!j.result?.isError,JSON.stringify(j));
await page.goto(base+"/?diagnostics=1",{waitUntil:"networkidle"});await page.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),j.result);
const reports=[];
for(const [revision,value] of [[0,4],[1,11],[2,0],[3,4]]){
 if(revision===3)await page.getByRole("button",{name:"Reset inputs",exact:true}).click();else if(revision>0)await page.getByRole("slider",{name:"Count",exact:true}).fill(String(value));
 await page.waitForFunction(({revision,value})=>{let r=document.querySelector(".composition"),a=r?.querySelector('[data-engine-element="ec"] .engine-mount')?.__visualEvidence?.(),b=r?.querySelector('[data-engine-element="p5"] .engine-mount')?.__visualEvidence?.();return r?.dataset.scenarioRevision===String(revision)&&a?.painted&&b?.painted&&b.interaction.renderedMarks[0]===value},{revision,value});
 if(await page.locator(".render-evidence").getAttribute("open")===null)await page.locator(".render-evidence summary").click();await page.getByRole("button",{name:"Measure current render",exact:true}).click();let m=JSON.parse(await page.locator(".render-evidence-json").textContent());
 assert.equal(m.scenarioRevision,revision);let e=m.engines.find(e=>e.engine==="echarts"),p=m.engines.find(e=>e.engine==="p5"),d=m.engines.find(e=>e.engine==="d3");
 assert.equal(e.status,"rendered");assert.equal(p.status,"rendered");assert.equal(d.status,"rendered");assert.deepEqual(e.interaction.series[0],[value,6]);assert.deepEqual(p.interaction.renderedMarks,[value,6]);assert.deepEqual(d.values[0].values,[value,6]);reports.push({revision,value,echarts:e.interaction.series[0],p5:p.interaction.renderedMarks,d3:d.values[0].values});
 }
assert.deepEqual(errors,[]);await writeFile(dest+"/linkage.json",JSON.stringify(reports,null,2));await page.screenshot({path:dest+"/linked.png",fullPage:true});console.log("PASS same scenario revision drives three real renderers: "+JSON.stringify(reports));
}finally{await browser?.close();child?.kill()}
