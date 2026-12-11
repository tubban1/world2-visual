// Replay unchanged independent author outputs against a new compiler. No silent
// repair of facts or syntax, no aesthetic score, no replacement of failures.
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";
import {prepare} from "../lib/presentation.mjs";
const source=resolve(process.argv[2]),out=resolve(process.argv[3]),tasks=JSON.parse(readFileSync(new URL("../test/fixtures/evolution-development-100.json",import.meta.url))).tasks,prior=JSON.parse(readFileSync(join(source,"authored.json"))),attempts=new Map();
for(const batch of readdirSync(join(source,"authors")).sort())for(const attempt of readdirSync(join(source,"authors",batch)).sort()){
 try{const data=JSON.parse(readFileSync(join(source,"authors",batch,attempt,"response.json")));for(const w of data.works??[]){if(!attempts.has(w.id))attempts.set(w.id,[]);attempts.get(w.id).push({batch,attempt,w});}}catch{}
}
mkdirSync(out,{recursive:true});
const rows=tasks.map(t=>{
 const old=prior.find(r=>r.id===t.id),results=[];
 for(const {batch,attempt,w} of attempts.get(t.id)??[]){try{const args=JSON.parse(w.argumentsJson);prepare(t.mode,args);results.push({batch,attempt,ok:true,args,concept:w.concept});}catch(e){results.push({batch,attempt,ok:false,error:e.message.slice(0,1800)});}}
 // Preserve an already-valid artifact; otherwise use the first unchanged attempt that now validates.
 let selected=null;if(old?.ok)try{prepare(t.mode,old.args);selected=old}catch{}
 selected??=results.find(r=>r.ok)??null;
 return {id:t.id,domain:t.domain,mode:t.mode,oldValid:!!old?.ok,ok:!!selected,...(selected?{args:selected.args,concept:selected.concept}:{error:results.at(-1)?.error??"Missing original response"}),attempts:results.map(({args,...r})=>r)};
});
const domains=Object.fromEntries([...new Set(tasks.map(t=>t.domain))].map(d=>{const r=rows.filter(x=>x.domain===d);return [d,{total:r.length,prior:r.filter(x=>x.oldValid).length,valid:r.filter(x=>x.ok).length}]}));
const report={scope:"Unchanged recorded author attempts replayed against new compiler; not a new authoring or aesthetic benchmark",total:rows.length,priorValid:rows.filter(x=>x.oldValid).length,valid:rows.filter(x=>x.ok).length,recovered:rows.filter(x=>x.ok&&!x.oldValid).map(x=>x.id),regressed:rows.filter(x=>!x.ok&&x.oldValid).map(x=>x.id),domains,rows};
writeFileSync(join(out,"replay-report.json"),JSON.stringify(report,null,2));writeFileSync(join(out,"authored.json"),JSON.stringify(rows.map(({attempts,...r})=>r),null,2));console.log(JSON.stringify({...report,rows:undefined}));
