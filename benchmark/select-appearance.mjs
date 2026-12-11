// Preserve every requested task, including rejected and unreviewed diagnostics.
// Each selected artifact is copied byte-for-byte and checked against the actual review digest.
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve,join,basename} from "node:path";
import {createHash} from "node:crypto";
import {verifyTaskInventory,selectionFor} from "../lib/appearance-selection.mjs";
const prior=resolve(process.argv[2]),current=resolve(process.argv[3]),out=resolve(process.argv[4]);
if(new Set([prior,current,out]).size!==3)throw Error("Use separate evidence directories");
const read=async(dir,f)=>JSON.parse(await readFile(join(dir,f),"utf8")),sha=b=>createHash("sha256").update(b).digest("hex");
const tasks=await read(current,"tasks.json"),oldTasks=await read(prior,"tasks.json");
if(JSON.stringify(tasks)!==JSON.stringify(oldTasks))throw Error("Prior and current prompts differ");
const [oldA,newA,oldR,newR,review]=await Promise.all([read(prior,"authored.json"),read(current,"authored.json"),read(prior,"render-report.json"),read(current,"render-report.json"),read(current,"appearance-report.json")]);
for(const [label,rows] of [["prior authors",oldA],["current authors",newA],["prior render",oldR.rows],["current render",newR.rows],["comparison",review.rows]])verifyTaskInventory(tasks,rows,label);
await mkdir(join(out,"render"),{recursive:true});const authored=[],renders=[],rows=[];
for(const task of tasks){
 const a0=oldA.find(r=>r.id===task.id),a1=newA.find(r=>r.id===task.id),q=review.rows.find(r=>r.id===task.id),sel=selectionFor(task,q,a0,a1),old=sel.origin==="prior",source=old?prior:current,a=old?a0:a1,r=(old?oldR:newR).rows.find(r=>r.id===task.id);
 const digest=sha(JSON.stringify(r.frames.map(f=>[f.tag,f.sha256])));
 if(sel.selected&&sel.selected.digest!==digest)throw Error("Selected render digest mismatch: "+task.id);
 for(const f of r.frames){if(basename(f.file)!==f.file)throw Error("Unexpected frame path");const data=await readFile(join(source,"render",f.file));if(sha(data)!==f.sha256)throw Error("Selected frame bytes differ: "+f.file);await writeFile(join(out,"render",f.file),data);}
 authored.push({...a,selectionOrigin:sel.origin});renders.push(r);
 const candidate=sel.selected?{...sel.selected,origin:"current",selectionOrigin:sel.origin}:null;
 rows.push({id:task.id,domain:task.domain,scope:q.scope,status:sel.status,candidates:candidate?[candidate]:[],chosen:q.chosen?candidate:null});
}
const byDomain=Object.fromEntries([...new Set(tasks.map(t=>t.domain))].map(domain=>{const a=rows.filter(r=>r.domain===domain),rated=a.filter(r=>r.chosen?.reviewCount>=2);return [domain,{total:a.length,rated:rated.length,pass:a.filter(r=>r.status==="AI_APPEARANCE_THRESHOLD").length,mean:rated.length?Number((rated.reduce((s,r)=>s+r.chosen.mean,0)/rated.length).toFixed(2)):null}]}));
const report={scope:"Selected actual artifacts from a paired two-critic development comparison; all failures retained; not formal release acceptance.",total:tasks.length,pass:rows.filter(r=>r.status==="AI_APPEARANCE_THRESHOLD").length,complete:rows.filter(r=>r.candidates.some(c=>c.reviewCount>=2)).length,formalStatus:"INCOMPLETE",byDomain,rows,reviewErrors:review.reviewErrors};
for(const [f,data] of [["tasks.json",tasks],["authored.json",authored],["render-report.json",{scope:"Digest-verified selected development artifacts",rows:renders}],["appearance-report.json",report]])await writeFile(join(out,f),JSON.stringify(data,null,2));
console.log("SELECTED",JSON.stringify({total:report.total,pass:report.pass,complete:report.complete,byDomain}));
