// Diagnostic recovery study, NOT original A/B/C/D success. Only transport
// wrapping and explicit preflight contrast advice are applied. No subject logic.
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {resolve,join} from "node:path";
import {preflight,accessibleTone} from "../lib/authoring-workflow.mjs";
const source=resolve(process.argv[2]),out=resolve(process.argv[3]);await mkdir(out,{recursive:true});
const tasks=JSON.parse(await readFile(join(source,"tasks.json"))),rows=[],attempts=[];
for(const t of tasks){let chosen=null;
 for(let attempt=1;attempt<=2;attempt++){const actions=[];let args;try{
 const r=JSON.parse(await readFile(join(source,"authors",t.id,"attempt-"+attempt,"response.json")));args=JSON.parse(r.argumentsJson);
 if(args.mode===t.mode&&args.arguments&&Object.keys(args).every(k=>["mode","arguments"].includes(k))){args=args.arguments;actions.push("unwrap draft transport")}
 if(args.marks&&!args.artboard&&!args.document){args={artboard:args};actions.push("wrap artboard root")}
 else if(args.elements&&!args.artboard&&!args.document){args={document:args};actions.push("wrap document root")}
 let p=preflight({mode:t.mode,arguments:args});
 for(let i=0;!p.ok&&i<6;i++){const q=p.issues[0],m=q.path.match(/^(artboard|document)\.art\.palette\.(\w+)$/);if(q.code!=="contrast"||!m)break;const a=args[m[1]].art,key=m[2],old=a.palette[key],next=accessibleTone(a.paper,old);a.palette[key]=next;actions.push({repair:q.path,from:old,to:next});p=preflight({mode:t.mode,arguments:args});}
 attempts.push({id:t.id,attempt,actions,ok:p.ok,issues:p.issues??[]});
 if(p.ok&&!chosen)chosen={...t,ok:true,args,concept:r.concept,attempt,diagnosticActions:actions};
 }catch(e){attempts.push({id:t.id,attempt,actions,ok:false,error:e.message.slice(0,300)})}}
 rows.push(chosen??{...t,ok:false,error:"No valid response after diagnostic transport/palette-only repair"});
}
await writeFile(join(out,"tasks.json"),JSON.stringify(tasks,null,2));await writeFile(join(out,"authored.json"),JSON.stringify(rows,null,2));await writeFile(join(out,"recovery-report.json"),JSON.stringify({scope:"Post-hoc diagnostic recovery; not independent skill effect. No geometry/data repair.",attempts,valid:rows.filter(r=>r.ok).length,total:rows.length},null,2));console.log("RECOVERED",rows.filter(r=>r.ok).map(r=>r.id),"/",rows.length);
