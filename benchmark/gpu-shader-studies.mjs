import {authorTask} from "./baseline-author.mjs";import {prepare} from "../lib/presentation.mjs";import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
const out=process.argv[2]||".gpu-studies",tasks=JSON.parse(readFileSync(new URL("../test/fixtures/evolution-development-100.json",import.meta.url))).tasks;
const selected=["E024","E027","E029"].map(id=>tasks.find(t=>t.id===id));
const M=to=>({op:"M",to}),C=(control,control2,to)=>({op:"C",control,control2,to}),L=to=>({op:"L",to}),Z={op:"Z"};
const field=(id,box,type,colors,commands,extra={})=>({kind:"field",id,box,label:"Decorative procedural material",role:"decorative",field:{type,speed:0,...extra.field},lines:2,colors,opacity:extra.opacity??1,seed:extra.seed??42,...(commands?{silhouette:{commands}}:{})});
const path=(id,commands,fill,other={})=>({kind:"path",id,commands,fill,...other});
const text=(id,box,text,size,other={})=>({kind:"text",id,box,text,size,font:"serif",...other});
const base=(title,summary,paper,ink,marks)=>({artboard:{title,summary,canvas:{width:960,height:640},art:{paper,ink,font:"serif"},marks}});
const circle=[M([50,1]),C([77,1],[99,23],[99,50]),C([99,77],[77,99],[50,99]),C([23,99],[1,77],[1,50]),C([1,23],[23,1],[50,1]),Z];
function revised(t){
 if(t.id==="E024"){
  const tri1=[M([0,15]),L([100,0]),L([78,100]),Z],tri2=[M([0,0]),L([100,30]),L([22,100]),Z];
  return base("Winter light on folded paper","Original layered planar forms with one implied focal light; artistic, not measured lighting.","#E7DDC8","#24383E",[
    path("shadow",[["M",[220,465]],["L",[590,521]],["L",[845,462]],["L",[750,355]],["Z"]],"#B0A38D"),
    field("paper-left",[130,200,440,306],"gpu-noise",["#96856B","#DDD3BA","#FAF0D9"],tri1,{field:{scale:1.2,warp:.32,contrast:1.15},seed:4}),
    field("paper-right",[570,154,260,352],"gpu-noise",["#807058","#CAB38F","#F9E7BA"],tri2,{field:{scale:1.4,warp:.25,contrast:1.3},seed:4}),
    path("fold-edge",[["M",[570,200]],["L",[473.2,506]]],"none",{stroke:"#F6EDD8",strokeWidth:1.8}),
    path("beam",[["M",[850,118]],["L",[540,201]],["L",[567,230]],["Z"]],"#F8EBC9",{opacity:.37}),
    text("title",[48,28,870,56],"Winter light on folded paper",43),
    text("note",[48,570,870,30],"A single light · an original material study",17)]);
 }
 if(t.id==="E027"){
  const flock=[M([1,62]),C([18,25],[32,26],[47,43]),C([65,60],[76,18],[99,2]),C([88,32],[83,54],[66,67]),C([48,84],[34,78],[22,88]),C([13,98],[8,91],[1,62]),Z];
  return base("Migrating flock","Fictional flock expressed as a single coherent silhouette; no count or measured migration.","#101F2A","#F0E8D6",[
   field("flock",[33,113,893,451],"gpu-flow",["#132B39","#487D85","#E8CEA4"],flock,{seed:81,field:{scale:3.2,strength:.8,curl:1.5}}),
   field("inner-current",[170,160,660,280],"gpu-flow",["#172F3B","#578D91","#FAE0AD"],[M([0,85]),C([24,30],[55,58],[100,0]),C([68,83],[29,72],[0,100]),Z],{seed:81,opacity:.55,field:{scale:3.7,strength:.95,curl:1.3}}),
   text("title",[48,30,864,65],"Migrating flock",49),
   text("note",[48,585,864,28],"Fictional · continuous form, not a count",18)]);
 }
 return base("Distant imaginary planet","Imaginary atmospheric world. No real astronomical claim.","#080F20","#EDE6D8",[
  field("sky",[0,0,960,640],"gpu-noise",["#080F20","#192C46","#345064"],null,{seed:76,field:{scale:2.1,warp:.7,contrast:1.45}}),
  field("haze",[165,85,655,505],"gpu-noise",["#182B42","#526C77","#CEB18A"],circle,{seed:22,opacity:.33,field:{scale:1.3,warp:.6,contrast:1.2}}),
  field("world",[310,112,405,405],"gpu-flow",["#13263D","#527B80","#DFC18B"],circle,{seed:16,field:{scale:3.7,strength:.86,curl:.8}}),
  path("terminator",[["M",[511,114]],["C",[291,161],[325,440],[511,515]],["C",[387,512],[311,425],[311,315]],["C",[311,208],[383,126],[511,114]],["Z"]],"#091526",{opacity:.65}),
  path("ring",[["M",[153,377]],["C",[280,295],[677,242],[851,306]],["C",[826,349],[383,460],[153,377]]],"none",{stroke:"#E4C698",strokeWidth:3,opacity:.62}),
  text("title",[45,27,870,58],"Distant imaginary planet",42),
  text("note",[48,585,870,27],"Atmospheric study · imagined world",18)]);
}
for(const [name,author] of [["before",(t)=>authorTask(t,tasks.indexOf(t))],["after",revised]]){
 const dir=out+"/"+name;mkdirSync(dir,{recursive:true});const rows=selected.map(t=>{const args=author(t);prepare(t.mode,args);return {id:t.id,domain:t.domain,mode:t.mode,prompt:t.prompt,ok:true,args}});
 writeFileSync(dir+"/tasks.json",JSON.stringify(selected,null,2));writeFileSync(dir+"/authored.json",JSON.stringify(rows,null,2));
}
