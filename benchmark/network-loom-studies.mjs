import {prepare} from "../lib/presentation.mjs";import {mkdirSync,writeFileSync} from "node:fs";
const out=process.argv[2]||".network-loom";mkdirSync(out,{recursive:true});const rows=[];
const dark={paper:"#101E2A",ink:"#F2E9D8",font:"serif"},light={paper:"#EDE6D8",ink:"#293B40",font:"serif"},palette=["#75B5B4","#E5B77D","#9CB4DC","#D28B9B","#B6C89E","#B9A0C8"];
const text=(id,box,text,size=30)=>({kind:"text",id,box,text,size,font:"serif"});
function push(id,domain,prompt,args,mode="brief"){prepare(mode,args);rows.push({id,domain,prompt,mode,ok:true,args})}
function network(id,title,names,edges,directed,art=dark,seed=42){
 const dataset={id:"data",type:"network",label:"Supplied links",status:"illustrative",directed,nodes:names.map((label,i)=>({id:"n"+i,label})),edges:edges.map(([a,b])=>({from:"n"+a,to:"n"+b}))};
 const args={artboard:{title,summary:"Illustrative network. Exactly the supplied relationships, no inferred link or hierarchy.",canvas:{width:960,height:640},art,datasets:[dataset],marks:[text("heading",[45,28,870,65],title,42),{kind:"dataArt",id:"map",box:[25,108,910,512],dataset:"data",label:"Supplied topology",mapping:"network_constellation",layout:"organic",seed,colors:art===dark?palette:["#49797A","#9B6145","#647B9D","#8B5E6E","#6B7B54"]}]}};
 push(id,"knowledge","Illustrative "+title+". Nodes: "+names.join(", ")+". "+(directed?"Directed":"Undirected")+" supplied edges: "+edges.map(([a,b])=>names[a]+(directed?" → ":" — ")+names[b]).join("; ")+". No other edges.",args);
}
network("K01","Constellation of research",["Evidence","Question","Method","Finding","Review","Archive"],[[0,1],[1,2],[2,3],[3,4],[4,1],[3,5]],true,dark,12);
network("K02","A shared ecology",["River","Wetland","Forest","Soil","Meadow","Lake","Birds"],[[0,1],[1,2],[2,3],[3,4],[4,1],[5,0],[6,1],[6,2]],false,light,815);
network("K03","Connections and islands",["A","B","C","D","E","F","G","H"],[[0,1],[1,0],[1,2],[2,3],[4,5],[5,6]],true,dark,314);
function fiber(id,title,names,values,art=dark){
 const dataset={id:"data",type:"series",label:title,unit:"units",status:"illustrative",rows:names.map((label,i)=>({id:"r"+i,label,value:values[i]}))},marks=[text("heading",[45,25,870,65],title,42),{kind:"dataArt",id:"weave",box:[25,105,910,510],dataset:"data",label:"One strand per unit",mapping:"fiber_count",fiberStyle:"loom",seed:532,colors:art===dark?palette:["#49797A","#9B6145","#647B9D","#8B5E6E"]}];
 push(id,"data","Illustrative values "+names.map((n,i)=>n+": "+(values[i]===null?"missing":values[i])).join(", ")+". One strand per unit; exact labels.",{artboard:{title,summary:"Illustrative data; one strand per unit.",canvas:{width:960,height:640},art,datasets:[dataset],marks}});
}
fiber("L01","The energy weave",["Wind","Solar","Hydro"],[50,30,20]);fiber("L02","Library tapestry",["Poetry","Science","History"],[18,31,24],light);fiber("L03","Visible and absent",["A","B","C","D"],[36,24,0,null]);
const dataset={id:"data",type:"series",label:"Illustrative allocation",unit:"units",status:"scenario",rows:[{id:"a",label:"A",value:30},{id:"b",label:"B",value:30}]};
const artboard={title:"A conserved weave",summary:"Hypothetical allocation: total sixty units; one strand per unit.",canvas:{width:960,height:640},art:dark,datasets:[dataset],marks:[text("heading",[40,20,880,60],"A conserved weave",42),{kind:"dataArt",id:"weave",box:[25,98,910,520],dataset:"data",label:"One strand per unit",mapping:"fiber_count",fiberStyle:"loom",seed:19,colors:palette}]};
const explorer={variables:[{id:"a",label:"Allocation A",min:0,max:60,step:1,initial:30}],formulas:[{id:"b",label:"Allocation B",op:"subtract",a:{kind:"value",value:60},b:{kind:"variable",id:"a"},decimals:0}],bindings:[{element:"weave",field:"datasetValue",index:0,value:"a"},{element:"weave",field:"datasetValue",index:1,value:"b"}],assumptions:["Total stays at sixty units."]};
push("L04","interaction","Hypothetical interactive allocation. A from 0 to 60; B = 60 − A. Total always 60. One visible strand per unit.",{artboard,explorer},"explorer");
writeFileSync(out+"/authored.json",JSON.stringify(rows,null,2));writeFileSync(out+"/tasks.json",JSON.stringify(rows.map(({id,domain,mode,prompt})=>({id,domain,mode,prompt})),null,2));console.log("COMPILED",rows.length);
