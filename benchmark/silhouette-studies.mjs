import {prepare} from "../lib/presentation.mjs";import {mkdirSync,writeFileSync} from "node:fs";
const out=process.argv[2]||".silhouette-studies";mkdirSync(out,{recursive:true});
const M=to=>({op:"M",to}),C=(control,control2,to)=>({op:"C",control,control2,to}),Z=()=>({op:"Z"}),L=to=>({op:"L",to});
const wing=[M([4,22]),C([25,12],[40,32],[52,47]),C([67,29],[74,12],[96,4]),C([91,36],[85,53],[67,64]),C([70,65],[78,65],[85,69]),C([77,72],[69,75],[59,76]),C([55,84],[53,91],[44,95]),C([46,81],[36,73],[30,67]),C([17,54],[9,39],[4,22]),Z()];
const wave=[M([2,85]),C([13,71],[25,79],[39,49]),C([49,21],[67,6],[85,15]),C([95,21],[98,37],[89,48]),C([82,56],[67,53],[65,44]),C([76,51],[83,38],[74,33]),C([55,25],[58,79],[39,87]),C([24,94],[11,89],[2,85]),Z()];
const leaves=[M([8,70]),C([13,25],[53,4],[92,8]),C([85,43],[68,73],[45,83]),C([30,89],[16,84],[8,70]),Z()];
const landscape=[M([2,82]),C([18,63],[22,35],[39,47]),C([50,56],[56,11],[71,17]),C([83,22],[87,47],[98,62]),L([98,96]),L([2,96]),Z()];
const title=(id,t,x=45,y=24,w=870)=>({id,kind:"text",box:[x,y,w,62],text:t,size:44,font:"serif"});
const shade=(colors)=>({type:"linear",from:[0,0],to:[100,100],stops:[{at:0,color:colors[0]},{at:.5,color:colors[1]},{at:1,color:colors[2]}]});
const rows=[];
function study(id,subject,commands,paper,ink,colors,field,seed,prompt,extra=[]){
 const artboard={title:subject,summary:prompt,canvas:{width:960,height:640},art:{paper,ink,font:"serif"},marks:[{id:"surface",kind:"field",box:[30,92,900,500],label:"Original decorative silhouette",field,lines:48,colors,stroke:.8,opacity:.88,seed,silhouette:{commands,...(["SIL01","SIL02"].includes(id)?{flow:"guided"}:{}),underpaint:shade([colors[0],colors[0],paper]),finish:{style:id==="SIL03"?"silk":id==="SIL02"?"paper":"engraved",strength:id==="SIL01"?.35:.72,scale:id==="SIL03"?2.1:3.3,angle:id==="SIL03"?-20:32},edge:{color:colors.at(-1),width:.7,opacity:.35}}},...extra,{...title("title",subject),size:37,weight:"regular"},{id:"note",kind:"text",box:[45,594,870,28],text:"Original generative study · no measured data",size:15,weight:"regular"}]};
 const args={artboard};prepare("brief",args);rows.push({id,domain:"art",mode:"brief",prompt,ok:true,args});
}
study("SIL01","Migration",wing,"#101D2A","#E9E2D1",["#152E48","#457A8B","#B1C8BD","#E7D3A4"],{type:"stream",density:1750,scale:2.1,angle:-25,turbulence:1.2,twist:.37,steps:104},29,"Create a unified birdlike sweeping silhouette with organic continuous streams, no counted birds or factual claims.");
study("SIL02","Memory of a tide",wave,"#E8E1D0","#293B3D",["#173C49","#46676C","#7B9790","#DBCAA6"],{type:"pigment",density:1780,scale:2.6,angle:-22,turbulence:1.05,twist:.55,wetness:.90,grain:.8,steps:110,sources:[{at:[34,72],radius:25},{at:[67,35],radius:23},{at:[82,40],radius:15}]},72,"An abstract breaking wave, ink deposits and currents within the crest, not measured fluid behavior.");
study("SIL03","A folded landscape",landscape,"#192521","#F2E8D0",["#26372F","#769585","#B9AE82","#D5BD94"],{type:"woven",threads:96,cross:94,folds:2.6,warp:.7,relief:.85,angle:-8},83,"Original abstract woven terrain, dramatic continuous relief and organic fabric texture; no real geography.");
study("SIL04","An anatomy of light",leaves,"#EDE9DD","#293D32",["#233B32","#658458","#B1C68D","#EFE4B6"],{type:"growth",form:"leaf",targets:870,maxNodes:2400,iterations:80,influence:18,step:1.1,curvature:.65,tips:.5,filaments:4},111,"A decorative leaf-shaped organic growth study, not a botanical diagram or factual claim.");
writeFileSync(out+"/authored.json",JSON.stringify(rows,null,2));writeFileSync(out+"/tasks.json",JSON.stringify(rows.map(({id,mode,domain,prompt})=>({id,mode,domain,prompt})),null,2));
