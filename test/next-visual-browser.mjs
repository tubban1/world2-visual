import {chromium,firefox,webkit} from "playwright-core";
import {spawn} from "node:child_process";
import {mkdir,readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {compileSemantic} from "../lib/semantic-story.mjs";
const base="http://127.0.0.1:4182",child=spawn(process.execPath,["scripts/dev.mjs"],{stdio:["ignore","pipe","inherit"]});
const out=process.env.VIS_OUT||"/tmp/w2v-vis15-21";await mkdir(out,{recursive:true});
let browser;const fixture={title:"Integral and curve",summary:"Illustrative mathematical derivation",canvas:{width:800,height:480},elements:[{kind:"math",id:"eq",x:30,y:20,w:740,h:90,tex:String.raw`\int_0^1 x^2\,dx=\frac{1}{3}`,label:"Integral of x squared from zero to one equals one third",size:48},{kind:"function",id:"curve",x:60,y:130,w:680,h:300,plot:{family:"polynomial",a:1,b:0,c:0,domain:[-2,2],range:[0,4],label:"y = x²"}}],steps:[{title:"The integral",note:"First show the integral.",show:["eq"]},{title:"The curve",note:"Now reveal the curve.",show:["eq","curve"]}]};
try{
 await new Promise((r,j)=>{const t=setTimeout(()=>j(Error("startup")),10000);child.stdout.on("data",b=>{if(String(b).includes("4182")){clearTimeout(t);r()}});child.once("exit",j)});
 const story={voice:"silent",semantic:{events:[{step:1,at:"reveal",id:"curve",action:"reveal"}]}};
 const response=await fetch(base+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"create_story",arguments:{document:fixture,story}}})});
 const result=(await response.json()).result;assert.ok(result&&!result.isError,JSON.stringify(result));
 const timeline=compileSemantic(story.semantic,result.structuredContent.presentation.document);
 const name=process.env.VIS_BROWSER||"chromium",width=Number(process.env.VIS_WIDTH||1120);
 browser=await ({chromium,firefox,webkit})[name].launch(name==="chromium"?{executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]}:{headless:true});
 const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true,reducedMotion:"reduce"}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base);await page.evaluate(result=>window.dispatchEvent(new CustomEvent("openai:set_globals",{detail:{globals:{toolOutput:result}}})),result);
 await page.waitForFunction(()=>document.querySelector('[data-element="eq"]')?.dataset.mathState==="ready",null,{timeout:10000});
 assert.ok(await page.locator('[data-element="eq"] svg path').count()>4);
 const slider=page.getByRole("slider",{name:"Timeline position"});await slider.fill(String(timeline.events[0].time-.15));assert.equal(await page.locator('[data-element="curve"]').getAttribute("data-visible"),"0");await slider.fill(String(timeline.events[0].time+.5));assert.equal(await page.locator('[data-element="curve"]').getAttribute("data-visible"),"1");
 const curve=await page.locator('[data-renderer="function"]').getAttribute("d");assert.ok(curve.length>100);
 for(const ext of ["SVG","PNG"]){const [d]=await Promise.all([page.waitForEvent("download",{timeout:10000}),page.getByRole("button",{name:"Export "+ext,exact:true}).click()]);const path=out+"/"+name+"-"+width+"."+ext.toLowerCase();await d.saveAs(path);const bytes=await readFile(path);if(ext==="SVG")assert.match(bytes.toString(),/Integral of x squared/);else assert.equal(bytes.subarray(1,4).toString(),"PNG");console.log("PASS",ext,bytes.length)}
 await page.screenshot({path:out+"/"+name+"-"+width+"-screen.png",fullPage:true});console.log("PASS formula, function plot and semantic cue",name,width);
 if(name==="chromium"&&width===1120&&process.env.VIS_MP4==="1"){
 const [download]=await Promise.all([page.waitForEvent("download",{timeout:90000}),page.getByRole("button",{name:"Export MP4 (30 FPS)",exact:true}).click()]);await download.saveAs(out+"/semantic.mp4");const bytes=await readFile(out+"/semantic.mp4");assert.equal(bytes.subarray(4,8).toString(),"ftyp");console.log("PASS MP4",bytes.length,"bytes");
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();child.kill()}
