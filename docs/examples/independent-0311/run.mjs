import fs from "node:fs"
async function call(name,args){
const r=await (await fetch("http://127.0.0.1:4182/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})})).json()
if(!r.result||r.result.isError)throw Error(JSON.stringify(r).slice(0,600))
return r.result}
for(const n of ["tide","flight"])try{
const a=JSON.parse(fs.readFileSync(n+".json"))
const guide=section=>call("get_visual_guide",{topic:"creative",section,draft:{mode:"brief",...a}})
const pre=(await guide("preflight")).structuredContent.example
console.log(n,JSON.stringify(pre).slice(0,500))
if(!pre.ok)continue
const p=await guide("preview")
const img=p.content.find(c=>c.type==="image")
if(img)fs.writeFileSync(n+".png",Buffer.from(img.data,"base64"))
const c=await call("create_brief",a)
const report={version:c._meta["world2/rendererVersion"],pre,preview:p.structuredContent.example,quality:c.structuredContent.presentation.quality}
console.log(JSON.stringify(report).slice(-450))
fs.writeFileSync(n+"-report.json",JSON.stringify(report,null,2))
}catch(e){console.log(e.message,e.cause)}
