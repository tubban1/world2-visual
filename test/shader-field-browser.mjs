import {chromium,firefox,webkit} from "playwright-core";
import {spawn} from "node:child_process";import {mkdir,readFile,writeFile} from "node:fs/promises";import {join} from "node:path";import assert from "node:assert/strict";
const base=process.env.VISUAL_TEST_URL||"http://127.0.0.1:4182",child=process.env.VISUAL_TEST_URL?null:spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","inherit"]}),out=process.env.VIS_OUT||"/tmp/w2v-shader";await mkdir(out,{recursive:true});
const field=(id,x,y,w,h,type,seed)=>({kind:"field",id,x,y,w,h,label:"Decorative "+type,field:{type,speed:.1},seed,lines:2,colors:["#102330","#508A89","#EAC38B"],opacity:1});
const doc={title:"Two GPU materials",summary:"Decorative, not data",canvas:{width:800,height:500},art:{paper:"#102330",ink:"#F4E9D5"},elements:[{id:"head",kind:"text",x:25,y:10,w:750,h:50,text:"Two GPU materials",size:32},field("noise",25,70,470,390,"gpu-noise",42),field("flow",520,85,255,270,"gpu-flow",19)]};
doc.steps=[{title:"First",note:"Decorative field",show:["head","noise","flow"]},{title:"Second",note:"Decorative field",show:["head","noise","flow"]}];
const story=duration=>({voice:"silent",timeline:{duration,cues:[0,duration/2],tracks:[{id:"head",frames:[{at:0,x:25,y:10},{at:duration,x:25,y:10}]}]}});
const rpc=async(name,args)=>{const r=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})}),j=(await r.json()).result;assert.ok(j&&!j.isError,JSON.stringify(j).slice(0,1200));return j};
const reports=[];
try{if(child)await new Promise((r,j)=>{const t=setTimeout(()=>j(Error("startup")),10000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);r()}});child.once("exit",j)});
for(const [name,type] of [["chromium",chromium],["firefox",firefox],["webkit",webkit]]){
 if(process.env.VIS_BROWSER&&process.env.VIS_BROWSER!==name)continue;
 let browser;
 try{browser=await type.launch(name==="chromium"?{executablePath:process.env.CHROME_PATH||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}:{headless:true});}
 catch(e){reports.push({browser:name,status:"launch-failed",error:e.message});continue;}
 try{for(const width of [1120,390]){
 const report={browser:name,width,status:"failed",checks:{}};reports.push(report);
 const p=await browser.newPage({viewport:{width,height:1000},acceptDownloads:true,reducedMotion:"reduce"});p.setDefaultTimeout(12000);const errors=[];p.on("pageerror",e=>errors.push(e.message));
 try{
 await p.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;window.__shaderContexts=[];HTMLCanvasElement.prototype.getContext=function(type,...args){const c=orig.call(this,type,...args);if(type==="webgl2"&&c&&!window.__shaderContexts.some(x=>x.gl===c))window.__shaderContexts.push({gl:c,canvas:this});return c}});
 await p.goto(base);
 async function show(d,duration=6){const r=await rpc("create_story",{document:d,story:story(duration)});await p.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),r);await p.locator('[data-shader-field]').first().waitFor();await p.waitForFunction(()=>[...document.querySelectorAll('[data-shader-field]')].every(x=>x.dataset.shaderRenderer==="webgl2"||x.dataset.shaderReason!=="loading"));return r}
 await show(doc);
 const seek=p.getByRole("slider",{name:"Timeline position",exact:true});
 async function pixels(){return p.evaluate(async()=>Promise.all([...document.querySelectorAll("[data-shader-field]")].map(async el=>{const img=new Image();img.src=el.getAttribute("href");await img.decode();const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext("2d");ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data;const digest=await crypto.subtle.digest("SHA-256",pixels);return {family:el.dataset.shaderField,renderer:el.dataset.shaderRenderer,reason:el.dataset.shaderReason,time:Number(el.dataset.shaderTime),w:c.width,h:c.height,hash:[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join(""),mean:[...pixels.filter((_,i)=>i%4===0)].reduce((s,x)=>s+x,0)/(pixels.length/4)}})))}
 const at=async t=>{await seek.fill(String(t));return pixels()};
 const a=await at(0),b=await at(5),c=await at(0);assert.deepEqual(a,c);report.checks.sameSeedTime=true;report.frames={start:a,half:b};
 const gpu=a.every(x=>x.renderer==="webgl2");report.renderer=a.map(x=>x.renderer);if(gpu){assert.ok(a.every((x,i)=>x.hash!==b[i].hash));assert.equal(await p.evaluate(()=>window.__shaderContexts.length),1);report.checks.sharedContext=true;report.checks.visibleTimeChange=true;}
 const seq={};for(const t of [1,2,3,4,5])seq[t]=await at(t);for(const t of [4,1,5,2,3])assert.deepEqual(await at(t),seq[t]);report.checks.seekOrder=true;
 await p.locator(".canvas-viewport > svg").screenshot({path:join(out,name+"-"+width+".png")});
 const [svg]=await Promise.all([p.waitForEvent("download"),p.getByRole("button",{name:"Export SVG",exact:true}).click()]);const svgPath=join(out,name+"-"+width+".svg");await svg.saveAs(svgPath);const markup=await readFile(svgPath,"utf8");assert.match(markup,/data:image\/png;base64/);assert.match(markup,/<text/);report.checks.svgRasterAndVector=true;
 const [png]=await Promise.all([p.waitForEvent("download"),p.getByRole("button",{name:"Export PNG",exact:true}).click()]);await png.saveAs(join(out,name+"-"+width+"-export.png"));report.checks.png=true;
 const changed=structuredClone(doc);changed.elements[1].seed=43;changed.elements[2].seed=20;await show(changed);const d=await at(0);assert.ok(d.every((x,i)=>x.hash!==a[i].hash));report.checks.differentSeed=true;
 if(d.every(x=>x.renderer==="webgl2")){
 const lost=await p.evaluate(()=>{const c=window.__shaderContexts.at(-1)?.gl,ext=c?.getExtension("WEBGL_lose_context");if(!ext)return false;ext.loseContext();return true});if(lost){await p.waitForFunction(()=>[...document.querySelectorAll("[data-shader-field]")].every(e=>e.dataset.shaderRenderer.startsWith("cpu-")));report.checks.contextLoss=(await pixels()).map(x=>x.renderer);assert.equal((await at(0))[0].renderer,"cpu-wash");await p.locator(".canvas-viewport > svg").screenshot({path:join(out,name+"-"+width+"-fallback.png")});}else report.checks.contextLoss="extension unavailable";
 }else report.checks.contextLoss="GPU unavailable; fallback exercised";
 if(name==="chromium"&&width===1120){await show(doc,0.2);const mp4=p.waitForEvent("download",{timeout:90000});await p.getByRole("button",{name:"Export MP4 (30 FPS)",exact:true}).click();try{const f=await mp4,path=join(out,"actual.mp4");await f.saveAs(path);const bytes=await readFile(path);assert.equal(bytes.subarray(4,8).toString(),"ftyp");report.checks.mp4={bytes:bytes.length,paintCount:await p.locator(".composition").getAttribute("data-export-paint-count")};}catch(e){report.checks.mp4={error:e.message,status:await p.locator(".canvas-status").textContent()};}}
 assert.deepEqual(errors,[]);report.status="passed";console.log("PASS",name,width,JSON.stringify(report.checks));
 }catch(e){report.error=e.message;console.log("FAIL",name,width,e.message.slice(0,700));}finally{await p.close();await writeFile(join(out,"report.json"),JSON.stringify(reports,null,2));}
 }}finally{await browser.close()}
}
}finally{child?.kill()}
if(reports.some(r=>r.status!=="passed"))process.exitCode=1;
