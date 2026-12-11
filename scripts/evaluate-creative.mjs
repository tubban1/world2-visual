import {readFileSync} from "node:fs";
import {evaluateCreativeGate} from "../lib/creative-gate.mjs";
try{
 const result=evaluateCreativeGate(JSON.parse(readFileSync(process.argv[2],"utf8")));
 console.log(JSON.stringify(result,null,2));
 if(result.status!=="PASS")process.exitCode=1;
}catch(e){console.error(e.message);process.exitCode=2;}
