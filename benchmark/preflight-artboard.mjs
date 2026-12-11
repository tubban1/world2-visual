// Read-only offline authoring validator for synthetic benchmark work.
import {prepare} from "../lib/presentation.mjs";
const mode=process.argv[2];let raw="",bytes=0;
try{
 for await(const chunk of process.stdin){bytes+=chunk.length;if(bytes>200000)throw Error("Input budget exceeded");raw+=chunk;}
 const args=JSON.parse(raw);
 if(!args.artboard||args.document||args.director||args.plan)throw Error("Exactly one artboard required");
 const p=prepare(mode,args);console.log(JSON.stringify({valid:true,warnings:p.quality.warnings}));
}catch(e){console.log(JSON.stringify({valid:false,error:e.message}));process.exitCode=1;}
