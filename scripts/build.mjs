import {build} from "esbuild";import {publicTasks,version,arms} from "../research/lab/tasks.mjs";import {mkdir,writeFile,readFile} from "node:fs/promises";
await mkdir("public/assets/v0121",{recursive:true});
for(const name of ["echarts","p5","konva","three","math","video"]){
 await build({entryPoints:["ui/engines/"+name+".js"],bundle:true,minify:true,format:"iife",target:"es2022",outfile:"public/assets/v0121/"+name+".js",legalComments:"none",...(name==="p5"?{define:{IS_MINIFIED:"true"}}:{})});
}
const result=await build({entryPoints:["ui/widget.js"],loader:{".webp":"dataurl"},bundle:true,format:"iife",minify:true,write:false,target:"es2022"});
const js=result.outputFiles[0].text.replace(/<\/script/gi,"<\\/script");
const css=await readFile("ui/style.css","utf8");
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>World2 Visual</title><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><style>'+css+'</style></head><body><main id="app"><p>Loading World2 Visual…</p></main><script>'+js+'</script></body></html>';
await mkdir("public",{recursive:true});
await writeFile("public/index.html",html);
await writeFile("lib/widget.generated.mjs","export const widgetHtml="+JSON.stringify(html)+";\n");
console.log("Widget built:",Buffer.byteLength(html),"bytes");
await mkdir("public/lab",{recursive:true});await writeFile("public/lab/tasks.json",JSON.stringify({version,arms,tasks:publicTasks()}));await writeFile("public/lab/protocol.txt",await readFile("research/lab/PROTOCOL.md","utf8"));
