import {authorTask} from "./baseline-author.mjs";import {prepare} from "../lib/presentation.mjs";import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
const out=process.argv[2]||".full-eval",tasks=JSON.parse(readFileSync(new URL("../test/fixtures/evolution-development-100.json",import.meta.url))).tasks,rows=[];mkdirSync(out,{recursive:true});
for(const [i,t] of tasks.entries()){try{const args=authorTask(t,i);prepare(t.mode,args);rows.push({id:t.id,domain:t.domain,mode:t.mode,ok:true,args});}catch(e){rows.push({id:t.id,domain:t.domain,mode:t.mode,ok:false,error:e.message.slice(0,1200)})}}
writeFileSync(out+"/authored.json",JSON.stringify(rows,null,2));console.log("COMPILED",rows.filter(r=>r.ok).length,"/",rows.length);console.log(JSON.stringify(rows.filter(r=>!r.ok),null,2));
