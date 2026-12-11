// Read-only validator for independent synthetic benchmark authors.
import {preflight} from "../lib/authoring-workflow.mjs";
let s="";try{for await(const c of process.stdin){s+=c;if(s.length>180000)throw Error("Input budget exceeded")}const r=preflight({mode:process.argv[2],arguments:JSON.parse(s)});console.log(JSON.stringify(r));if(!r.ok)process.exitCode=1}catch(e){console.log(JSON.stringify({ok:false,issues:[{message:e.message}]}));process.exitCode=1}
