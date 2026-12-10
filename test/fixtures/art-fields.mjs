import {proseInk} from "./creative.mjs";
const text=(id,x,y,w,h,text,size,weight="medium",align="left",tone="ink")=>({kind:"text",id,x,y,w,h,text,size,weight,align,tone});
const M=(x,y)=>({op:"M",to:[x,y]}),L=(x,y)=>({op:"L",to:[x,y]}),C=(x,y,a,b,c,d)=>({op:"C",control:[x,y],control2:[a,b],to:[c,d]}),Z={op:"Z"};
const gradient=(a,b)=>({type:"linear",from:[0,0],to:[0,100],stops:[{at:0,color:a},{at:1,color:b,opacity:0}]});
const halo=(a,b)=>({type:"radial",center:[50,50],radius:50,stops:[{at:0,color:a,opacity:.9},{at:.5,color:b,opacity:.25},{at:1,color:b,opacity:0}]});
const disk=[M(50,0),C(77,0,100,23,100,50),C(100,77,77,100,50,100),C(23,100,0,77,0,50),C(0,23,23,0,50,0),Z];
const field=(id,x,y,w,h,spec,colors,extra={})=>({kind:"field",id,x,y,w,h,label:"Decorative "+id,field:spec,lines:40,samples:90,colors,stroke:1.2,opacity:.8,...extra});
const vector=(id,x,y,w,h,commands,paint,extra={})=>({kind:"vector",id,x,y,w,h,commands,paint,fill:"solid",stroke:.5,...extra});
export const signal={title:"How a signal travels",summary:"An illustrative concept: input is received, processed and delivered as output. The luminous lines are artistic, not measured signals.",canvas:{width:1000,height:620},style:"clean",art:{paper:"#07101F",ink:"#E5F5F3",font:"system",texture:"dot",textureStrength:.025},elements:[
 vector("halo",260,90,480,420,disk,halo("#117C9F","#0A294C"),{opacity:.52,tone:"muted"}),
 field("signal",80,168,840,310,{type:"wave",cycles:1.45,amplitude:.20,shear:.35},["#164C79","#13DDD5","#D7FFDD","#3479D8"],{lines:54,stroke:1.4,taper:.3,motion:{cycles:1}}),
 text("kicker",48,28,900,32,"SIGNAL  /  A CONCEPTUAL EXPLORATION",19,"medium"),
 text("heading",48,70,900,95,"Information in motion",62,"bold"),
 ...["INPUT","PROCESS","OUTPUT"].flatMap((name,i)=>[{kind:"shape",id:"node"+i,x:105+365*i,y:302,w:60,h:60,shape:"ellipse",fill:"solid",tone:i===1?"green":"blue"},text("label"+i,50+365*i,480,170,45,name,23,"bold","center")]),
 text("foot",48,566,900,35,"Conceptual illustration • luminous paths are decorative",18,"medium")
]};
export const editorial={title:"A design for attention",summary:"Three principles for focused reading: remove distraction, establish hierarchy, give important content room. Curves are decorative, not measurements.",canvas:{width:1000,height:620},style:"clean",art:{paper:"#F0E8D9",ink:"#27241F",font:"serif",texture:"grain",textureStrength:.04},elements:[
 vector("sun",517,76,430,430,disk,halo("#C48344","#E5BA80"),{tone:"amber",opacity:.85}),
 field("engraving",490,52,480,500,{type:"contour",lobes:5,amplitude:.24,twist:1.2},["#946132","#B58C51","#4C402C"],{lines:51,stroke:1.1,taper:.14}),
 text("edition",52,38,420,34,"A STUDY IN ATTENTION  /  02",18),
 text("heading",52,116,485,170,"Less,\nbut more.",78,"bold"),
 text("sub",56,314,420,65,"Clarity is a composition.",26),
 ...["Remove distraction","Establish hierarchy","Give ideas room"].map((v,i)=>text("item"+i,56,401+i*44,440,40,"0"+(i+1)+"   "+v,22)),
 text("footer",56,566,880,30,"THREE PRINCIPLES  •  THE GEOMETRY IS ORNAMENTAL",16)
]};
export const ink={...structuredClone(proseInk),elements:proseInk.elements.map(e=>e.id==="distant"?{...e,fill:"solid",paint:gradient("#859B91","#F4F0E5"),opacity:.45}:e.id==="mountain"?{...e,fill:"solid",paint:gradient("#29483E","#8FA89A"),opacity:.75}:e.id==="lake"?{...e,fill:"solid",paint:gradient("#759A99","#C8D4C9"),opacity:.75}:e).filter(e=>e.id!=="mist").flatMap(e=>e.id==="rain"?[field("mist",70,180,320,185,{type:"wave",cycles:1.4,amplitude:.15,shear:.4},["#A6B3A9","#718B83"],{lines:20,stroke:1,opacity:.35,taper:.5}),e]:[e])};
export const orbit={title:"Learning through feedback",summary:"An abstract illustration of a learning loop: try, observe, refine. The orbital traces are decorative and do not represent physical trajectories.",canvas:{width:1000,height:620},style:"clean",art:{paper:"#171A2F",ink:"#F6E8DC",font:"system",texture:"grain",textureStrength:.025},elements:[
 vector("light",266,100,468,468,disk,halo("#EEA86A","#5D3D8F"),{opacity:.8,tone:"muted"}),
 field("ribbons",238,95,524,470,{type:"orbit",turns:1.5,inner:.25,eccentricity:.8,twist:.5},["#8E77C5","#EFAE80","#F9D2AA"],{lines:44,stroke:1.5,taper:.2}),
 text("heading",45,35,910,75,"Learning is a loop.",54,"bold"),
 text("try",52,195,180,50,"01   Try",30,"bold"),
 text("observe",755,310,200,50,"02  Observe",28,"bold"),
 text("refine",52,450,200,50,"03  Refine",30,"bold"),
 text("footer",45,570,910,32,"Conceptual illustration · orbital traces are decorative",18)
]};
export const artFieldCases={signal,editorial,ink,orbit};
