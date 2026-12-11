// Run the unchanged original browser/protocol scripts on local candidate only.
import {spawn} from "node:child_process";import {readdir,mkdir,writeFile} from "node:fs/promises";import {resolve,join} from "node:path";
const out=resolve(process.argv[2]||".shader-regression");await mkdir(out,{recursive:true});
const files=(await readdir("test")).filter(f=>f.endsWith("-browser.mjs")&&f!=="shader-field-browser.mjs"||["browser.mjs","protocol.mjs","protocol-modern.mjs"].includes(f)).sort();
const selected=process.env.VIS_TEST_FILES?.split(",");
const report=[];
for(const file of files.filter(f=>!selected||selected.includes(f))){
 const dir=join(out,file.replace(".mjs",""));await mkdir(dir,{recursive:true});
 const row=await new Promise(resolve=>{const env={...process.env,VIS_OUT:dir,VIS_EVIDENCE_DIR:dir};delete env.VISUAL_TEST_URL;const p=spawn(process.execPath,["test/"+file],{env,stdio:["ignore","pipe","pipe"],detached:true});let stdout="",stderr="",timedOut=false;const timer=setTimeout(()=>{timedOut=true;try{process.kill(-p.pid,"SIGTERM")}catch{}},240000);p.stdout.on("data",b=>stdout+=b);p.stderr.on("data",b=>stderr+=b);p.on("error",e=>{clearTimeout(timer);resolve({file,exit:null,error:e.message,stdout,stderr})});p.on("close",exit=>{clearTimeout(timer);resolve({file,exit,timedOut,stdout,stderr})});});
 report.push({file:row.file,exit:row.exit,timedOut:row.timedOut??false,...(row.exit!==0?{error:(row.stderr||row.stdout).slice(-2200)}:{})});await writeFile(join(dir,"stdout.txt"),row.stdout);await writeFile(join(dir,"stderr.txt"),row.stderr);await writeFile(join(out,"report.json"),JSON.stringify(report,null,2));console.log(row.exit===0?"PASS":"FAIL",file,row.exit,row.timedOut?"timeout":"");
}
console.log("REGRESSION",report.filter(r=>r.exit===0).length+"/"+report.length);
