import {prepare} from "../lib/presentation.mjs";import {mkdirSync,writeFileSync} from "node:fs";
const out=process.argv[2]||".flow";mkdirSync(out,{recursive:true});const rows=[];
const examples=[[10,15,12,17],[12,10,5,5],[0,3,0,6],[4,8,8,0],[-3,0,4,7],[.1,.3,null,.2]];
for(const [i,values] of examples.entries()){
 const id="F"+(i+1),title=["An observed current","Quiet descent","Returning to zero","A pause in the current","Crossing the horizon","The broken thread"][i],dataset={id:"series",label:"Example observations",type:"series",ordered:true,status:"illustrative",unit:"units",rows:values.map((value,j)=>({id:"p"+j,label:"Period "+(j+1),value}))};
 const args={artboard:{title,summary:"Illustrative observations; each change is calculated from adjacent values. Missing observations are not interpolated.",canvas:{width:960,height:640},art:{paper:i%2?"#EEE7DA":"#101F2B",ink:i%2?"#26343B":"#F1E8D5",font:"serif"},datasets:[dataset],marks:[{id:"heading",kind:"text",box:[40,22,880,58],text:title,size:42,font:"serif"},{id:"flow",kind:"dataArt",box:[30,96,900,528],label:"Observed current",dataset:"series",mapping:"trend_flow",colors:i%2?["#486E76","#B77C56","#697C8B"]:["#69B9B5","#E7B37C","#A3B8DF"]}]}};
 prepare("brief",args);rows.push({id,mode:"brief",domain:"data",ok:true,prompt:"Show illustrative ordered values "+values.map((v,j)=>"Period "+(j+1)+": "+(v===null?"missing":v)).join(", ")+". Label exact values and differences; no causal claim.",args});
}
writeFileSync(out+"/authored.json",JSON.stringify(rows,null,2));writeFileSync(out+"/tasks.json",JSON.stringify(rows.map(({id,mode,domain,prompt})=>({id,mode,domain,prompt})),null,2));
