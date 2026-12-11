import {chromium} from "playwright-core";import {spawn} from "node:child_process";import {mkdir,writeFile,readFile} from "node:fs/promises";import {resolve,join} from "node:path";import {createHash} from "node:crypto";import assert from "node:assert/strict";import {storageDirector} from "./fixtures/storage-atlas.mjs";
const out=resolve(process.env.VIS_OUT||".visual-routing-test"),base="http://127.0.0.1:4182",baseline=process.env.VIS_BASELINE_ROOT?resolve(process.env.VIS_BASELINE_ROOT):null;await mkdir(join(out,"render"),{recursive:true});const report={cases:[],baseline:null},sha=b=>createHash("sha256").update(b).digest("hex");
const rpc=async(method,params={})=>{const res=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params})});return (await res.json()).result};
async function server(cwd,fn){const child=spawn(process.execPath,["scripts/dev.mjs"],{cwd,stdio:["ignore","pipe","pipe"]});try{await new Promise((ok,fail)=>{const t=setTimeout(()=>fail(Error("server startup")),10000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);ok()}});child.once("exit",c=>fail(Error("exit "+c)))});child.stderr.resume();return await fn()}finally{child.kill();await new Promise(r=>child.once("close",r));}}
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
async function capture(page,file){const p=join(out,"render",file),png=await page.locator(".canvas-viewport > svg").screenshot({path:p});return {file,sha256:sha(png),width:png.readUInt32BE(16),height:png.readUInt32BE(20)}}
async function show(page,result){assert.ok(result&&!result.isError,JSON.stringify(result).slice(0,900));await page.goto(base);await page.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),result);await page.locator(".canvas-viewport > svg").waitFor();}
try{
 if(baseline)await server(baseline,async()=>{
 const p=await browser.newPage({viewport:{width:1120,height:2000},reducedMotion:"reduce"});const a=storageDirector;
 const els=[{kind:"text",id:"headline",x:40,y:24,w:880,h:70,text:a.takeaway,size:38},{kind:"text",id:"period",x:40,y:99,w:880,h:30,text:a.scopeLabel,size:22},...a.context.flatMap((m,i)=>[{kind:"text",id:"metric-"+i,x:40+i*290,y:140,w:270,h:52,text:m.value,size:36,weight:"bold"},{kind:"text",id:"label-"+i,x:40+i*290,y:196,w:270,h:44,text:m.label,size:21}]),{kind:"chart",id:"bars",x:40,y:250,w:880,h:700,chart:"horizontal",unit:"GB",data:a.dataset.rows.map(r=>({label:r.label,value:r.value,tone:"muted"}))}];
 const document={title:a.title,summary:a.summary,language:"zh",style:"clean",canvas:{width:960,height:980},elements:els};const result=await rpc("tools/call",{name:"create_brief",arguments:{document}});await show(p,result);report.baseline={scope:"Reconstructed conventional chart from the same visible data, not original plugin input",version:(await rpc("initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"regression",version:"1"}})).serverInfo.version,frame:await capture(p,"storage-before.png")};await writeFile(join(out,"before-input.json"),JSON.stringify({document},null,2));await p.close();
 });
 await server(process.cwd(),async()=>{
 const tools=(await rpc("tools/list")).tools;assert.ok(!tools.find(t=>t.name==="create_brief").inputSchema.properties.plan);
 const bad=await rpc("tools/call",{name:"create_brief",arguments:{plan:{}}});assert.ok(bad.isError);report.retiredPlan=true;
 const result=await rpc("tools/call",{name:"create_brief",arguments:{director:storageDirector}}),pres=result.structuredContent.presentation;assert.equal(pres.routingReport.route,"data-director");assert.equal(pres.candidateSet.length,3);await writeFile(join(out,"result.json"),JSON.stringify(pres,null,2));
 for(const width of [1120,390]){const page=await browser.newPage({viewport:{width,height:2200},reducedMotion:"reduce",acceptDownloads:true});const errors=[];page.on("pageerror",e=>errors.push(e.message));await show(page,result);
 const view=page.locator(".canvas-viewport > svg");assert.equal((await view.getAttribute("viewBox")).split(" ")[2],width===390?"600":"960");
 assert.equal(await page.locator(".candidate-choices button").count(),3);
 for(const c of pres.candidateSet){await page.getByRole("button",{name:c.concept,exact:true}).click();const marks=page.locator('[data-data-role="atlas"]');await marks.first().waitFor();assert.equal(await marks.count(),12);
 const found=await marks.evaluateAll(ns=>ns.map(n=>[n.dataset.dataMark,Number(n.dataset.atlasValue),n.tagName.toLowerCase()]));assert.deepEqual(found.map(([id,v])=>[id,v]).sort(),storageDirector.dataset.rows.map(r=>[r.id,r.value]).sort());
 const shape=c.id.endsWith("grid")?"rect":c.id.endsWith("radial")?"circle":"path";assert.ok(found.every(m=>m[2]===shape));const labels=await view.locator("text").allTextContents();for(const row of storageDirector.dataset.rows){assert.ok(labels.includes(String(row.value)+" GB"));assert.ok(labels.includes(row.label))}
 for(const m of storageDirector.context)assert.ok(labels.includes(m.value));assert.ok(labels.includes(storageDirector.scopeLabel));assert.equal(await page.locator('[data-text-truncated="true"]').count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 const frame=await capture(page,"storage-"+c.id+"-"+width+".png");report.cases.push({width,id:c.id,shape,exactMarks:found.length,frame});
 }
 assert.deepEqual(errors,[]);await page.close();}
 });
}finally{await browser.close();await writeFile(join(out,"report.json"),JSON.stringify(report,null,2))}
console.log("PASS actual MCP retirement, three candidates and both viewports",report.cases.length,"baseline",report.baseline?.version??"not run");
