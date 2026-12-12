// Build a skills-only upload archive for the EXISTING remote-MCP listing.
// Keep repository internals, assets, data and connector credentials out.
import {spawnSync} from "node:child_process";
import {mkdir,readFile,readdir,rm,rename} from "node:fs/promises";
import {resolve,dirname} from "node:path";
const out=resolve(process.argv[2]??"dist/world2-visual-skills.zip");await mkdir(dirname(out),{recursive:true});
const names=(await readdir("skills")).sort();if(names.length!==5)throw Error("Expected five skill folders");
const files=["plugin.json",...names.map(n=>"skills/"+n+"/SKILL.md")];for(const f of files){const s=await readFile(f,"utf8");if(f.endsWith(".md")&&!s.startsWith("---\nname: "))throw Error("Missing frontmatter: "+f);}
const tmp=out+".tmp.zip";await rm(tmp,{force:true});const zip=spawnSync("zip",["-q","-X",tmp,...files],{stdio:"inherit"});if(zip.status!==0)throw Error("zip failed");
await rename(tmp,out);console.log(out);
