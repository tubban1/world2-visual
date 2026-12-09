import {build} from "esbuild";import {mkdir,writeFile,readFile} from "node:fs/promises";
await mkdir("public/assets/v020",{recursive:true});
for(const name of ["echarts","p5","konva","three"]){
 await build({entryPoints:["ui/engines/"+name+".js"],bundle:true,minify:true,format:"iife",target:"es2022",outfile:"public/assets/v020/"+name+".js",legalComments:"none"});
}
const result=await build({entryPoints:["ui/widget.js"],bundle:true,format:"iife",minify:true,write:false,target:"es2022"});
const js=result.outputFiles[0].text.replace(/<\/script/gi,"<\\/script");
const css=await readFile("ui/style.css","utf8");
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>World2 Visual</title><style>'+css+'</style></head><body><main id="app"><p>Loading World2 Visual…</p></main><script>'+js+'</script></body></html>';
await mkdir("public",{recursive:true});
await writeFile("public/index.html",html);
await writeFile("lib/widget.generated.mjs","export const widgetHtml="+JSON.stringify(html)+";\n");
console.log("Widget built:",Buffer.byteLength(html),"bytes");