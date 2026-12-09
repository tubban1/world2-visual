import {build} from "esbuild";import {publicTasks,version,arms} from "../research/lab/tasks.mjs";import {mkdir,writeFile,readFile} from "node:fs/promises";
await mkdir("public/assets/v0110",{recursive:true});
for(const name of ["echarts","p5","konva","three"]){
 await build({entryPoints:["ui/engines/"+name+".js"],bundle:true,minify:true,format:"iife",target:"es2022",outfile:"public/assets/v0110/"+name+".js",legalComments:"none"});
}
const result=await build({entryPoints:["ui/widget.js"],bundle:true,format:"iife",minify:true,write:false,target:"es2022"});
const js=result.outputFiles[0].text.replace(/<\/script/gi,"<\\/script");
const css=await readFile("ui/style.css","utf8");
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>World2 Visual</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%2711%27 fill=%27none%27 stroke=%27%23327c64%27 stroke-width=%274%27/%3E%3C/svg%3E"><style>'+css+'</style></head><body><main id="app"><p>Loading World2 Visual…</p></main><script>'+js+'</script></body></html>';
await mkdir("public",{recursive:true});
await writeFile("public/index.html",html);
await writeFile("lib/widget.generated.mjs","export const widgetHtml="+JSON.stringify(html)+";\n");
console.log("Widget built:",Buffer.byteLength(html),"bytes");
await mkdir("public/lab",{recursive:true});await writeFile("public/lab/tasks.json",JSON.stringify({version,arms,tasks:publicTasks()}));await writeFile("public/lab/protocol.txt",await readFile("research/lab/PROTOCOL.md","utf8"));
