import {spawn,execFileSync} from "node:child_process";import {homedir} from "node:os";import {mkdir,readFile,writeFile} from "node:fs/promises";import {join,resolve} from "node:path";import {randomBytes,createHash} from "node:crypto";import {chromium} from "playwright-core";import {z} from "zod";import {weights} from "../lib/creative-gate.mjs";import {aestheticDimensions} from "../lib/creative-delivery.mjs";import {evaluateAppearance,chooseRevision} from "../lib/appearance-gate.mjs";
const isolation=[];
if(process.env.VIS_ISOLATE_CODEX==="1"){
 const explicit=new Set([...(await readFile(join(homedir(),".codex","config.toml"),"utf8")).matchAll(/^\[mcp_servers\.([a-zA-Z0-9_-]+)\]\s*$/gm)].map(m=>m[1]));
 const cfg=JSON.parse(execFileSync("codex",["mcp","list","--json"],{encoding:"utf8"}));
 const names=(Array.isArray(cfg)?cfg.filter(x=>x.enabled&&explicit.has(x.name)).map(x=>x.name):Object.keys(cfg).filter(n=>explicit.has(n))).filter(n=>/^[a-zA-Z0-9_-]+$/.test(n));
 isolation.push(...names.flatMap(n=>["-c","mcp_servers."+n+".enabled=false"]),"--disable","apps","--disable","plugins","--disable","remote_plugin","--disable","skill_search");
}
const out=resolve(process.argv[2]||".full-eval"),tasks=process.env.VIS_CUSTOM_STUDIES?JSON.parse(await readFile(join(out,"tasks.json"))):JSON.parse(await readFile(new URL("../test/fixtures/evolution-development-100.json",import.meta.url))).tasks,render=JSON.parse(await readFile(join(out,"render-report.json"))).rows;
if(render.length!==tasks.length)throw Error("Full render required");
const domains=[...new Set(tasks.map(t=>t.domain))],root=join(out,"appearance-review");
const baseline=process.env.VIS_BASELINE_RUN?resolve(process.env.VIS_BASELINE_RUN):null,old=baseline?JSON.parse(await readFile(join(baseline,"render-report.json"))).rows:[];
const digest=row=>createHash("sha256").update(JSON.stringify(row.frames.map(f=>[f.tag,f.sha256]))).digest("hex");
const variants=tasks.flatMap(task=>{const current=render.find(r=>r.id===task.id),previous=old.find(r=>r.id===task.id),list=[];if(current?.status==="rendered")list.push({task,row:current,root:out,origin:"current",digest:digest(current)});if(previous?.status==="rendered"&&(!list.length||digest(previous)!==list[0].digest))list.push({task,row:previous,root:baseline,origin:"prior",digest:digest(previous)});return list;});await mkdir(root,{recursive:true});
const aesthetic=z.object(Object.fromEntries(aestheticDimensions.map(k=>[k,z.number().int().min(1).max(5).nullable()]))).strict();
const score=z.object(Object.fromEntries(Object.keys(weights).map(k=>[k,z.number().int().min(1).max(5)]))).strict(),envelope=z.object({ratings:z.array(z.object({id:z.string(),scores:score,aesthetic,factError:z.boolean(),reason:z.string().min(1),repair:z.string().min(1)}).strict())}).strict();
const schema={type:"object",additionalProperties:false,properties:{ratings:{type:"array",items:{type:"object",additionalProperties:false,properties:{id:{type:"string"},scores:{type:"object",additionalProperties:false,properties:Object.fromEntries(Object.keys(weights).map(k=>[k,{type:"integer"}])),required:Object.keys(weights)},aesthetic:{type:"object",additionalProperties:false,properties:Object.fromEntries(aestheticDimensions.map(k=>[k,{type:["integer","null"]}])),required:aestheticDimensions},factError:{type:"boolean"},reason:{type:"string"},repair:{type:"string"}},required:["id","scores","aesthetic","factError","reason","repair"]}}},required:["ratings"]};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true}),p=await b.newPage({viewport:{width:1800,height:1000},deviceScaleFactor:1}),packets=[];
try{for(const domain of domains)for(let pass=1;pass<=2;pass++){
 const dir=join(root,domain+"-critic-"+pass);await mkdir(dir,{recursive:true});
 const rows=variants.filter(v=>v.task.domain===domain).map(v=>({...v,blind:randomBytes(6).toString("hex")}));for(let i=rows.length-1;i>0;i--){let j=randomBytes(2).readUInt16BE(0)%(i+1);[rows[i],rows[j]]=[rows[j],rows[i]];}
 const groups=[];for(let i=0;i<rows.length;i+=2)groups.push(rows.slice(i,i+2));const files=[];
 for(const [i,group] of groups.entries()){
  const html=await Promise.all(group.map(async({task,row,blind,root:source})=>{
   const frames=await Promise.all(row.frames.map(async f=>'<div><span>'+esc(f.tag)+'</span><img src="data:image/png;base64,'+(await (async()=>{const data=await readFile(join(source,"render",f.file));if(createHash("sha256").update(data).digest("hex")!==f.sha256)throw Error("Actual image digest mismatch");return data})()).toString("base64")+'"></div>'));
   return '<section><header>'+blind+' · '+esc(task.prompt)+'</header><div class="frames '+(frames.length===1?"one":"")+'">'+frames.join("")+'</div></section>';
  }));
  await p.setContent('<html><style>body{margin:0;background:#e4e6e6;font:19px Arial;color:#18212a;padding:14px}section{border-bottom:2px solid #bbb;padding:10px 0}header{font-size:22px;font-weight:600;margin-bottom:12px;line-height:1.3}.frames{display:flex;gap:8px;align-items:start}.frames>div{flex:1;min-width:0}.frames.one>div{max-width:800px}img{display:block;width:100%;height:auto}span{font-size:17px}</style>'+html.join("")+'</html>');await p.evaluate(()=>document.fonts.ready);
  const file="sheet-"+(i+1)+".png";await p.screenshot({path:join(dir,file),fullPage:true});files.push(file);
 }
 await writeFile(join(dir,"packet.json"),JSON.stringify(rows.map(({task,blind,row})=>({id:blind,prompt:task.prompt,mode:task.mode,frames:row.frames.map(f=>f.tag)})),null,2));await writeFile(join(dir,"schema.json"),JSON.stringify(schema));packets.push({domain,pass,dir,rows,files});
}}finally{await b.close()}
async function review(packet){
 const {domain,pass,dir,rows,files}=packet;const file=join(dir,"ratings.json"),prompt="You are a separate independent visual-design critic. Review all attached contact sheets. Each task ID is shown above its actual image or sequence of three actual keyframes. Read packet.json only for exact IDs and briefs. Review every task in the packet. Scores integer 1–5 across accuracy, originality, composition, impact, clarity, narrative, modeValue, technical; 5 means exceptional professional quality, 4 excellent professional, 3 competent ordinary, 1 seriously inadequate. Separately judge aesthetic dimensions composition, color, form, material, depth, rhythm, originality on 1–5. Null only if genuinely not applicable, never use null for a weak dimension. A 5 is comparable to outstanding editorial, generative or scientific design. A colored conventional chart or repeated template is not automatically excellent. Favor a subject-specific form and purposeful visual structure, without sacrificing facts. Judge appearance and semantics from visible images. For dynamic and interactive tasks judge visible frames and state differences only; do not claim full playback or interactive functionality. Explicitly flag visible factual errors or missing required facts, not mere style preferences. Assess whether composition is original and specific to subject versus generic diagrams. Give concrete repair and concise reason, one rating per exact ID. Do not access other files, do not infer author/version. Output strict JSON.";
 if(!files.length)return {domain,pass,ratings:[],error:"No rendered images"};
 try{
 const raw=await new Promise((ok,bad)=>{const proc=spawn("codex",[...isolation,"-a","never","exec","--sandbox","read-only","--ephemeral","--skip-git-repo-check",...files.flatMap(f=>["-i",f]),"--output-schema",join(dir,"schema.json"),"-o",file,"--",prompt],{cwd:dir,stdio:["ignore","pipe","pipe"]});proc.stdout.resume();let err="";proc.stderr.on("data",b=>err=(err+b).slice(-8000));const timer=setTimeout(()=>proc.kill("SIGTERM"),90000);proc.on("error",e=>{clearTimeout(timer);bad(e)});proc.on("exit",async(code)=>{clearTimeout(timer);await writeFile(join(dir,"session.log"),err);if(code!==0)return bad(Error("Codex exit "+code));try{ok(JSON.parse(await readFile(file,"utf8")))}catch(e){bad(e)}})});
 const rating=envelope.parse(raw).ratings;if(rating.length!==rows.length||new Set(rating.map(x=>x.id)).size!==rows.length||rating.some(x=>!rows.some(y=>y.blind===x.id)))throw Error("Missing or duplicate ratings");
 const ratings=rating.map(x=>{const row=rows.find(y=>y.blind===x.id);return {...x,id:row.task.id,reviewerId:domain+"-critic-"+pass,digest:row.digest,origin:row.origin,blindId:x.id,artifactDigests:row.row.frames.map(f=>f.sha256),score:Object.entries(weights).reduce((a,[k,w])=>a+x.scores[k]*w/5,0)}});
 console.log("REVIEW",domain,ratings.length,"/",rows.length,"MEAN",Math.round(ratings.reduce((a,r)=>a+r.score,0)/ratings.length*10)/10);return {domain,pass,ratings};
 }catch(e){console.log("REVIEW FAILED",domain,e.message);return {domain,pass,ratings:[],error:e.message.slice(0,1200)}}
}
const results=[];let next=0;
async function worker(){for(;;){const i=next++;if(i>=packets.length)return;const r=await review(packets[i]);results.push(r);await writeFile(join(root,"domain-"+r.domain+"-critic-"+r.pass+".json"),JSON.stringify(r,null,2))}}
await Promise.all(Array.from({length:Math.max(1,Math.min(3,Number(process.env.VIS_REVIEW_CONCURRENCY||2)))},worker));
const ratings=results.flatMap(r=>r.ratings),rows=tasks.map(task=>{
 const candidates=variants.filter(v=>v.task.id===task.id).map(v=>{
  const reviews=ratings.filter(r=>r.id===task.id&&r.digest===v.digest&&r.origin===v.origin);
  const checked=reviews.map(({reviewerId,digest,scores,aesthetic,factError,reason,repair})=>({reviewerId,digest,scores,aesthetic,factError,reason,repair}));
  const result=evaluateAppearance({domain:task.domain,digest:v.digest,ratings:checked,rendered:true,issues:v.row.issues??[]});
  return {id:task.id,origin:v.origin,digest:v.digest,...result,reviews:checked};
 });
 const chosen=chooseRevision(candidates.find(c=>c.origin==="prior"),candidates.find(c=>c.origin==="current"));
 return {id:task.id,domain:task.domain,scope:task.mode==="brief"?"still":"keyframes",candidates,chosen:chosen??null,status:chosen?.status??"NO_QUALIFIED_CANDIDATE"};
});
const byDomain=Object.fromEntries(domains.map(d=>{const all=rows.filter(r=>r.domain===d),rated=all.filter(r=>r.chosen?.reviewCount>=2);return [d,{total:all.length,rated:rated.length,pass:all.filter(r=>r.status==="AI_APPEARANCE_THRESHOLD").length,mean:rated.length?Number((rated.reduce((s,r)=>s+r.chosen.mean,0)/rated.length).toFixed(2)):null}]}));
const report={scope:"Two separate AI sessions per domain; actual digest-verified stills/keyframes. Not human, full motion, independent holdout or native baseline acceptance. All tasks retained.",total:tasks.length,pass:rows.filter(r=>r.status==="AI_APPEARANCE_THRESHOLD").length,complete:rows.filter(r=>r.chosen?.reviewCount>=2).length,formalStatus:"INCOMPLETE",byDomain,rows,reviewErrors:results.filter(r=>r.error).map(({domain,pass,error})=>({domain,pass,error}))};
await writeFile(join(out,"appearance-report.json"),JSON.stringify(report,null,2));console.log("APPEARANCE",JSON.stringify({total:report.total,pass:report.pass,complete:report.complete,byDomain,reviewErrors:report.reviewErrors}));
