// Offline, bounded, synthetic-development evolution. No production promotion.
import {spawn} from "node:child_process";import {readFile,mkdir,writeFile} from "node:fs/promises";import {resolve,join} from "node:path";
const initial=resolve(process.argv[2]),out=resolve(process.argv[3]),rounds=Number(process.env.VIS_EVOLUTION_ROUNDS||1);
if(!Number.isInteger(rounds)||rounds<1||rounds>3||initial===out)throw Error("Use 1–3 bounded rounds and a separate output directory");
const read=async(dir,f)=>JSON.parse(await readFile(join(dir,f),"utf8"));
const run=(script,args,env={})=>new Promise((ok,fail)=>{const p=spawn(process.execPath,[script,...args],{stdio:"inherit",env:{...process.env,...env}});p.on("error",fail);p.on("exit",c=>c===0?ok():fail(Error(script+" exit "+c)))});
await mkdir(out,{recursive:true});let baseline=initial;const history=[];
for(let i=1;i<=rounds;i++){
 let prior=null;try{prior=await read(baseline,"appearance-report.json")}catch(e){if(e.code!=="ENOENT")throw e;}
 if(prior?.pass===prior?.total&&prior?.total>0)break;
 const dir=join(out,"round-"+i),candidate=join(dir,"candidate"),selected=join(dir,"selected");
 await run("benchmark/natural-author.mjs",[candidate],{VIS_REPLAY_SOURCE:"",VIS_REVISION_SOURCE:baseline,VIS_AUTHOR_BATCH:"2"});
 await run("benchmark/render-full.mjs",[candidate],{VIS_NATURAL_AUTHOR:"1"});
 await run("benchmark/review-appearance.mjs",[candidate],{VIS_BASELINE_RUN:baseline});
 await run("benchmark/select-appearance.mjs",[baseline,candidate,selected]);
 const report=await read(selected,"appearance-report.json");history.push({round:i,pass:report.pass,total:report.total,complete:report.complete,selected,formalStatus:"INCOMPLETE"});await writeFile(join(out,"history.json"),JSON.stringify(history,null,2));baseline=selected;
 if(report.pass===report.total)break;
}
console.log(JSON.stringify({history,finalBaseline:baseline,formalStatus:"INCOMPLETE",limits:"AI appearance thresholds do not prove human acceptance, actual dynamic behavior, holdout or native baseline success."}));
