import {chromium} from "playwright-core";import {spawn} from "node:child_process";import {mkdir,readFile,writeFile} from "node:fs/promises";import {join,resolve} from "node:path";import {createHash} from "node:crypto";import {artGeometry} from "../lib/data-art.mjs";import {project} from "../lib/presentation.mjs";import {compileSemantic} from "../lib/semantic-story.mjs";import assert from "node:assert/strict";
const out=resolve(process.argv[2]||".full-eval"),rows=JSON.parse(await readFile(join(out,"authored.json"))),base="http://127.0.0.1:4182";
const child=spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","pipe"]});let browser;const report=[];
const sha=b=>createHash("sha256").update(b).digest("hex");
async function rpc(name,args){const res=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})});const j=await res.json();assert.ok(j.result&&!j.result.isError,j.result?.content?.[0]?.text??JSON.stringify(j));return j.result}
try{
 await new Promise((r,j)=>{const t=setTimeout(()=>j(Error("Server startup")),10000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);r()}});child.once("exit",j)});child.stderr.resume();
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
 const ctx=await browser.newContext({viewport:{width:1120,height:2400},reducedMotion:"reduce",serviceWorkers:"block"});await ctx.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 const page=await ctx.newPage();page.setDefaultTimeout(5500);
 let pageErrors=[];page.on("pageerror",e=>pageErrors.push(e.message));await page.goto(base+"/?diagnostics=1");
 await mkdir(join(out,"render"),{recursive:true});await mkdir(join(out,"evidence"),{recursive:true});
 for(const item of rows){
  const record={id:item.id,domain:item.domain,mode:item.mode,status:"failed",frames:[],issues:[],checks:[],errors:[]};
  try{
   if(!item.ok)throw Error(item.error);
   pageErrors=[];const result=await rpc("create_"+item.mode,item.args),p=result.structuredContent.presentation;
   await page.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),result);
   await page.locator(".canvas-viewport > svg [data-element]").first().waitFor();await page.evaluate(()=>document.fonts.ready);
   await page.waitForFunction(()=>[...document.querySelectorAll('.canvas-viewport [data-visible="1"][data-math-state]')].every(e=>e.dataset.mathState==="ready")&&[...document.querySelectorAll('.canvas-viewport .engine-shell')].every(e=>["ready","error"].includes(e.dataset.renderState)),{},{timeout:6000});
   record.warnings=p.quality.warnings;
   async function capture(tag){
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const evidence=await page.evaluate(()=>{const q=document.querySelector(".render-evidence");if(!q)return null;q.querySelector("button").click();return JSON.parse(q.querySelector("pre").textContent)});
    if(evidence){record.issues.push(...(evidence.issues??[]).map(x=>({...x,frame:tag})));await writeFile(join(out,"evidence",item.id+"-"+tag+".json"),JSON.stringify(evidence,null,2))}
    const file=item.id+"-"+tag+".png";
    let data;
    if(item.mode==="brief")data=await page.locator(".canvas-viewport").screenshot({path:join(out,"render",file),animations:"disabled",timeout:6000});
    else{
      const clip=await page.evaluate(mode=>{const selectors=mode==="story"?[".timeline-controls",".canvas-viewport",".canvas-narration"]:[".explorer-controls",".explorer-results",".canvas-viewport"];const rs=selectors.flatMap(s=>[...document.querySelectorAll(s)].map(e=>e.getBoundingClientRect())).filter(r=>r.width&&r.height);const x=Math.max(0,Math.floor(Math.min(...rs.map(r=>r.left))+scrollX)),y=Math.max(0,Math.floor(Math.min(...rs.map(r=>r.top))+scrollY));return {x,y,width:Math.ceil(Math.max(...rs.map(r=>r.right))+scrollX-x),height:Math.ceil(Math.max(...rs.map(r=>r.bottom))+scrollY-y)}} ,item.mode);
      data=await page.screenshot({path:join(out,"render",file),clip,animations:"disabled",timeout:6000});
      assert.equal(data.readUInt32BE(16),clip.width,"Full dynamic screenshot width");assert.equal(data.readUInt32BE(20),clip.height,"Full dynamic screenshot height");
    }
    const visible=await page.locator('.canvas-viewport [data-element][data-visible="1"]').evaluateAll(ns=>ns.map(e=>e.getAttribute("data-element")));
    const actualRepeat=await page.locator('.canvas-viewport [data-repeat-role="count"][data-visible="1"]').evaluateAll(ns=>ns.map(g=>({id:g.getAttribute("data-element"),expected:g.dataset.repeatCount,actual:g.querySelectorAll("[data-repeat-mark]").length})));
    const fibers=await page.locator('.canvas-viewport [data-data-role="fiber"]').evaluateAll(ns=>ns.map(n=>({id:n.getAttribute("data-data-mark"),index:n.getAttribute("data-fiber-index")})));
    for(const x of actualRepeat)assert.equal(x.actual,x.expected==="null"?0:Number(x.expected),"Exact visible mark count "+x.id);
    const fiberElements=p.document.elements.filter(e=>e.kind==="dataArt"&&e.mapping==="fiber_count");
    if(fiberElements.length===1&&item.mode==="brief"){const dataset=p.document.datasets.find(d=>d.id===fiberElements[0].dataset),valid=dataset.rows.length<=6&&dataset.rows.every(r=>r.value===null||Number.isInteger(r.value)&&r.value>=0&&r.value<=100)&&dataset.rows.reduce((n,r)=>n+(r.value??0),0)<=240;for(const row of dataset.rows){const marks=fibers.filter(f=>f.id===row.id);assert.equal(marks.length,valid?(row.value??0):0,"Exact rendered fiber count "+row.id);assert.equal(new Set(marks.map(f=>f.index)).size,marks.length);}}
    const network=p.document.elements.filter(e=>e.kind==="dataArt"&&e.mapping==="network_constellation"&&e.layout==="organic");
    if(network.length===1){const d=p.document.datasets.find(d=>d.id===network[0].dataset),links=await page.locator('.canvas-viewport [data-link-from][data-link-to]').evaluateAll(ns=>ns.map(n=>[n.dataset.linkFrom,n.dataset.linkTo]));assert.deepEqual(links,d.edges.map(e=>[e.from,e.to]),"Exact rendered network topology");record.checks.push({type:"exact-rendered-network",tag,links,pass:true});}
    if(item.id==="L04"){assert.equal(fibers.length,60,"Conserved visible fiber count");const a=Number(await page.getByRole("slider",{name:"Allocation A",exact:true}).inputValue());assert.equal(fibers.filter(f=>f.id==="a").length,a);assert.equal(fibers.filter(f=>f.id==="b").length,60-a);}
    if(item.id.startsWith("F")&&/^F[1-6]$/.test(item.id)){const e=p.document.elements.find(e=>e.kind==="dataArt"&&["trend_flow","change_relief"].includes(e.mapping)),d=p.document.datasets.find(d=>d.id===e.dataset),expected=d.rows.flatMap((r,i)=>i&&r.value!==null&&d.rows[i-1].value!==null?[{from:d.rows[i-1].id,to:r.id,delta:r.value-d.rows[i-1].value}]:[]),actual=await page.locator('.canvas-viewport [data-delta]').evaluateAll(ns=>ns.map(n=>({from:n.dataset.deltaFrom,to:n.dataset.deltaTo,delta:Number(n.dataset.delta)})));assert.equal(actual.length,expected.length);for(let i=0;i<expected.length;i++){assert.equal(actual[i].from,expected[i].from);assert.equal(actual[i].to,expected[i].to);assert.ok(Math.abs(actual[i].delta-expected[i].delta)<1e-12);}record.checks.push({type:"visible-derived-delta",actual,pass:true});}
    record.frames.push({tag,file,sha256:sha(data),visible,actualRepeat,...(fiberElements.length?{fibers}:{})});
   }
   if(item.mode==="story"){
    const timeline=page.getByRole("slider",{name:"Timeline position",exact:true}),max=Number(await timeline.getAttribute("max"));assert.ok(Number.isFinite(max)&&max>0,"timeline duration");record.duration=max;
    const cues=p.story.timeline?.cues??compileSemantic(p.story.semantic,p.document,p.story.rate).cues;
    const frameTimes=cues.map((c,i)=>i===cues.length-1?max:Math.max(c,Math.floor(((cues[i+1]??max)-.04)*100)/100));for(let i=0;i<frameTimes.length;i++){await timeline.fill(String(frameTimes[i]));await capture("step-"+(i+1));}
    record.checks.push({type:"seek",pass:true,times:frameTimes,distinct:new Set(record.frames.map(f=>f.sha256)).size});
    assert.ok(new Set(record.frames.map(f=>f.sha256)).size>=2,"No visible change across timeline");
   }else if(item.mode==="explorer"){
    for(const [tag,mode] of [["initial","initial"],["min","min"],["max","max"]]){
     const values=Object.fromEntries(p.explorer.variables.map(v=>[v.id,v[mode]]));if(tag!=="initial")for(const v of p.explorer.variables)await page.getByRole("slider",{name:v.label,exact:true}).fill(String(values[v.id]));
     await capture(tag);const expected=project(p.document,p.explorer,values),actual=await page.locator(".explorer-result strong").allTextContents();
     const expectedResults=p.explorer.formulas.map(f=>{const n=expected.values[f.id];return n===null?"—":Number(n.toFixed(f.decimals)).toLocaleString(p.document.language)+(f.unit?" "+f.unit:"")});
     assert.deepEqual(actual,expectedResults,"Live formula output differs");record.checks.push({type:"scenario",tag,values,expected:expectedResults,actual,pass:true});
     for(const e of expected.document.elements.filter(e=>e.kind==="dataArt"&&e.mapping==="model_geometry")){
      const d=expected.document.datasets.find(d=>d.id===e.dataset),marks=artGeometry(e,d).marks;
      const rendered=await page.locator('.canvas-viewport [data-element="'+e.id+'"] [data-data-role^="model-"]').evaluateAll(ns=>ns.map(n=>({role:n.dataset.dataRole,body:n.querySelector("[data-model-body]")?.getAttribute("width"),bodyH:n.querySelector("[data-model-body]")?.getAttribute("height"),x1:n.querySelector("[data-model-body]")?.getAttribute("x1"),x2:n.querySelector("[data-model-body]")?.getAttribute("x2"),y1:n.querySelector("[data-model-body]")?.getAttribute("y1"),y2:n.querySelector("[data-model-body]")?.getAttribute("y2"),position:n.querySelector("[data-model-position]")?.getAttribute("cx"),fill:n.querySelector("[data-model-fill]")?.getAttribute("height")})));
      const near=(a,b)=>assert.ok(a!==undefined&&a!==null&&Math.abs(Number(a)-b)<1e-6,"Actual geometry differs from projected dimensions: "+e.id);
      assert.equal(rendered.length,marks.length,"Rendered model mark count");
      marks.forEach((m,i)=>{const r=rendered[i];assert.equal(r.role,m.kind);if(m.kind==="model-rect"){if(m.w&&m.h){near(r.body,m.w);near(r.bodyH,m.h);}else{near(r.x2,Number(r.x1)+m.w);near(r.y2,Number(r.y1)+m.h);}}else if(m.kind==="model-track"&&m.x!==null)near(r.position,m.x);else if(m.kind==="model-reservoir"&&m.fillHeight!==null&&m.fillHeight>0)near(r.fill,m.fillHeight);});
      record.checks.push({type:"actual-model-geometry",tag,element:e.id,pass:true});
     }
     if(/^M0[1-3]$/.test(item.id)){
      const geometry=await page.locator('.canvas-viewport [data-data-role^="model-"]').evaluateAll(ns=>ns.map(n=>({role:n.dataset.dataRole,width:Number(n.dataset.modelWidth),height:Number(n.dataset.modelHeight),scale:Number(n.dataset.modelScale),value:Number(n.dataset.modelValue),max:Number(n.dataset.modelMax),body:n.querySelector("[data-model-body]")?.getAttribute("width"),bodyH:n.querySelector("[data-model-body]")?.getAttribute("height"),x1:n.querySelector("[data-model-body]")?.getAttribute("x1"),x2:n.querySelector("[data-model-body]")?.getAttribute("x2"),y1:n.querySelector("[data-model-body]")?.getAttribute("y1"),y2:n.querySelector("[data-model-body]")?.getAttribute("y2"),position:n.querySelector("[data-model-position]")?.getAttribute("cx"),fill:n.querySelector("[data-model-fill]")?.getAttribute("height")})));
      const row=expected.document.datasets[0].rows;
      if(item.id==="M01"){const m=geometry[0];assert.equal(m.width,row[0].value);assert.equal(m.height,row[1].value);if(m.width&&m.height){assert.ok(Math.abs(Number(m.body)/Number(m.bodyH)-m.width/m.height)<1e-9);}}
      if(item.id==="M02"){const m=geometry[0];assert.equal(m.value,row[0].value);assert.ok(Math.abs(Number(m.position)-(58+784*m.value/40))<1e-9);}
      if(item.id==="M03"){assert.equal(geometry.reduce((n,m)=>n+m.value,0),30);assert.ok(Math.abs(geometry.reduce((n,m)=>n+Number(m.fill),0)-356)<1e-9);}
      record.checks.push({type:"actual-bound-geometry",tag,geometry,pass:true});
     }
    }
   }else {await capture("main");if(item.id==="E090"&&!process.env.VIS_NATURAL_AUTHOR){
    const mount=page.locator('[data-engine-element="space"] .engine-mount'),snapshot=()=>mount.evaluate(e=>e.__visualEvidence());const initial=await snapshot();
    assert.deepEqual(initial.interaction.solids.map(n=>n.position),[[0,0,0],[2,0,0],[0,0,2]]);
    assert.deepEqual(initial.interaction.solids.map(n=>n.dimensions),[[1,1,1],[1,1,1],[1,1,1]]);
    assert.deepEqual(initial.interaction.solids.map(n=>n.color),["#e65c55","#447ed3","#41a66e"]);
    assert.equal(record.issues.filter(x=>x.reason==="label_overlap").length,0,"Initial spatial labels overlap");assert.deepEqual(initial.interaction.axisLabels,["X","Y","Z"],"All three initial axes must be visible");
    const box=await mount.locator("canvas").boundingBox();await page.mouse.move(box.x+box.width*.48,box.y+box.height*.55);await page.mouse.down();await page.mouse.move(box.x+box.width*.64,box.y+box.height*.48,{steps:10});await page.mouse.up();
    const rotated=await snapshot();assert.notDeepEqual(rotated.interaction.camera,initial.interaction.camera,"Rotation camera did not change");
    assert.deepEqual(rotated.interaction.solids.map(n=>n.position),initial.interaction.solids.map(n=>n.position));assert.deepEqual(rotated.interaction.axisLabels,["X","Y","Z"],"All three rotated axes must be visible");await capture("rotated");record.checks.push({type:"world-space-geometry-and-orbit",pass:true,initial:initial.interaction,rotated:rotated.interaction});
   }}
   const engineErrors=await page.locator('.canvas-viewport .engine-shell[data-render-state="error"]').count();
   if(engineErrors)throw Error("Embedded engine error");
   if(pageErrors.length)throw Error("Uncaught page errors: "+pageErrors.join("; "));
   record.status="rendered";
   await writeFile(join(out,"evidence",item.id+"-presentation.json"),JSON.stringify(p,null,2));
  }catch(e){record.errors.push(e.message.slice(0,1200));try{await page.reload({timeout:5000})}catch{}}
  report.push(record);await writeFile(join(out,"render-report.json"),JSON.stringify({scope:"Actual MCP/browser frames and declared geometry checks; not independent aesthetic acceptance",rows:report},null,2));console.log(report.length+"/"+rows.length,item.id,record.status,record.frames.length,"frames",record.issues.length,"issues",record.errors[0]??"");
 }
 console.log("FULL RENDER",report.filter(r=>r.status==="rendered").length,"/",report.length,"frames",report.reduce((n,r)=>n+r.frames.length,0));
}finally{await browser?.close();child.kill()}
