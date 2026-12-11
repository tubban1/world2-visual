// Artist-directed development probes: no claims of automatic creative generalization.
import {prepare} from "../lib/presentation.mjs";import {mkdirSync,writeFileSync} from "node:fs";
const out=process.argv[2]||".generative";mkdirSync(out,{recursive:true});
const studies=[];
const field=(id,x,y,w,h,colors,field,seed,stroke=1,opacity=.8,phase=0)=>({kind:"field",id,x,y,w,h,field,seed,lines:2,label:"Decorative procedural artwork",colors,stroke,opacity,phase});
const t=(id,x,y,w,h,text,size=26,weight="regular",align="left",family="system",tracking=0)=>({kind:"text",id,x,y,w,h,text,size,weight,align,lettering:{family,tracking}});
const make=(id,title,prompt,paper,ink,els,domain)=>{const document={title,summary:"Original illustrative generative study. "+prompt,art:{paper,ink,font:"system",texture:"none"},canvas:{width:960,height:640},elements:els};const args={document};prepare("brief",args);studies.push({id,domain,mode:"brief",ok:true,prompt,args})};
const sea=["#11344B","#285B79","#6CA8A5","#F6CF9D","#E4F0E6"],copper=["#1D3341","#4E7684","#B47E55","#F6D4A4"],ink=["#4C5757","#111C26","#2E3D4B"],rose=["#492D5D","#95638B","#D69381","#F3D9B9"],jade=["#102C3C","#24545E","#60958C","#C4CBA2","#F2DBA7"];
make("G01","Memory of a storm — current","Organic turbulent currents, layered density and deliberate empty space.","#0B1826","#F3E8D1",[
field("current",0,40,960,600,sea,{type:"stream",density:1350,steps:105,scale:2.4,angle:13,turbulence:1.1,twist:.12,mask:"ellipse",attractors:[{at:[37,49],strength:.75},{at:[72,39],strength:-.6}]},43,.75,.72,18),
t("title",44,22,800,56,"MEMORY OF A STORM",24,"medium","left","system",.18),
t("sub",690,585,228,34,"01 — CURRENT",16,"regular","right","mono",.1)],"stream");
make("G02","Migrating flock — passage","A coherent ribbon-shaped moving mass, not isolated chevrons.","#E9E4D8","#182D38",[
field("migration",30,65,900,510,["#C69A77","#324952","#1E333E","#957655"],{type:"stream",density:1700,steps:82,scale:1.8,angle:-12,turbulence:.46,twist:.1,mask:"ribbon"},726,.8,.74,-35),
t("title",52,23,850,63,"Passage",46,"regular","left","serif"),
t("note",52,571,840,45,"MIGRATING FLOCK  /  A STUDY IN COHERENCE",17,"medium","left","system",.09)],"stream");
make("G03","Tidal memory","An abstract diagonal confluence with two contrasting currents.","#101C20","#E2DEC9",[
field("flowA",10,35,930,570,["#153B43","#34857E","#B5CFAD","#EBDCB6"],{type:"stream",density:950,steps:82,angle:37,scale:2.1,turbulence:.86,mask:"ellipse",attractors:[{at:[29,60],strength:.7}]},881,1,.7,43),
field("flowB",150,130,650,420,["#6F413E","#CB6A54","#E0B274"],{type:"stream",density:650,steps:55,angle:-55,scale:1.4,turbulence:1.13,mask:"ribbon"},992,.7,.68,80),
t("title",45,24,800,46,"TIDAL MEMORY",24,"medium","left","system",.2)],"stream");
make("G04","Quiet vortex","An isolated orbit of interwoven filaments in warm paper space.","#F0E9DC","#24343D",[
field("vortex",220,35,535,535,["#1F333F","#4C746F","#AA744F","#D7B08B"],{type:"stream",density:1200,steps:100,angle:86,scale:1.5,turbulence:.53,twist:.95,mask:"ellipse"},201,.64,.62,15),
t("title",45,44,240,104,"Quiet\nvortex",42,"regular","left","serif"),t("num",48,570,260,35,"FIELD NOTES · 04",16,"medium","left","mono",.1)],"stream");
make("G05","墨迹 · 山气","Ink deposition and granular feathering, asymmetric landscape composition.","#F2EDE1","#263236",[
field("wash",0,95,960,490,["#A4ABA4","#4E6664","#12292F"],{type:"pigment",density:1600,steps:68,angle:8,scale:2.0,turbulence:.86,twist:.12,wetness:.8,grain:.9,sources:[{at:[14,59],radius:6},{at:[29,52],radius:5},{at:[45,43],radius:7},{at:[60,65],radius:5}]},512,1.55,.82,9),
t("title",55,36,790,90,"山气",56,"regular","left","serif"),t("sig",741,572,173,32,"INK STUDY 05",17,"regular","right","mono",.08)],"pigment");
make("G06","Nocturnal ink","A delicate ink gesture with controlled source clusters and open negative space.","#F1EEE6","#293637",[
field("ink",50,15,860,610,["#A2AEA7","#3E5E60","#172E39"],{type:"pigment",density:1250,steps:88,angle:-48,scale:1.8,turbulence:1.02,twist:.16,wetness:.65,grain:.85,sources:[{at:[24,73],radius:8},{at:[44,55],radius:4},{at:[60,38],radius:3}]},17,1.15,.75,51),
t("title",48,42,330,70,"Nocturnal ink",34,"regular","left","serif"),
t("note",49,570,420,34,"A study of accumulation",18,"regular","left","system",.05)],"pigment");
make("G07","Rift","Pigmented filaments in rust and ink, two separated source clusters.","#E9DED0","#202D30",[
field("rift",10,40,940,550,["#2A3438","#795345","#C16A4C","#CDA580"],{type:"pigment",density:1550,steps:64,angle:15,scale:3,turbulence:1.3,twist:-.14,grain:.9,wetness:.9,sources:[{at:[19,22],radius:8},{at:[47,54],radius:4},{at:[68,69],radius:8}]},385,1.2,.8,-24),
t("title",45,25,850,63,"RIFT",25,"medium","left","system",.23),t("number",730,570,182,40,"07",24,"medium","right","mono",.15)],"pigment");
make("G08","Woven landscape — ridgeline","Continuous thread geometry with two systems interlaced on folded relief.","#101C27","#E6DEC4",[
field("weave",15,54,930,555,["#25475C","#498F8D","#C2BFA0","#E4A66F","#C07159"],{type:"woven",threads:94,cross:71,folds:1.55,warp:.8,relief:1,angle:-7},67,1.05,.92,35),
t("title",45,23,900,54,"WOVEN LANDSCAPE",24,"medium","left","system",.17)],"woven");
make("G09","Silk topography","A folded silk-like textile on a warm pale ground, diagonal focal shape.","#E9E0CF","#38454A",[
field("silk",90,58,820,540,["#374D59","#637C83","#C4B3A0","#D1A477","#805D62"],{type:"woven",threads:82,cross:64,folds:2.3,warp:.67,relief:.95,angle:12},32,1.3,.9,-12),
t("title",44,24,870,62,"Silk topography",42,"regular","left","serif"),t("number",735,578,174,34,"09 / WEAVE",15,"medium","right","mono",.09)],"woven");
make("G10","Copper fold","Metallic color palette, a complex warped structure with layered thread density.","#151C24","#E7D9C4",[
field("fold",10,20,940,600,copper,{type:"woven",threads:96,cross:86,folds:3.1,warp:.95,relief:.92,angle:-12},821,1.12,.93,101),
t("title",43,25,780,48,"COPPER FOLD",22,"medium","left","system",.21)],"woven");
make("G11","Orbital sediment","High-density depth-sorted particle sculpture and open space.","#081521","#E7E5D7",[
field("torus",200,30,600,600,["#163D55","#438D9D","#B1E1CE","#F6D8A6","#FFFFFF"],{type:"volume",form:"torus",density:13000,dispersion:.14,relief:.9,azimuth:30,elevation:52,perspective:.92,structure:"striated",lighting:"directional",glow:.52},81,.92,.85,0),
t("title",42,41,280,108,"Orbital\nsediment",35,"regular","left","serif"),t("sub",42,570,280,35,"POINT SCULPTURE  /  11",15,"medium","left","mono",.08)],"volume");
make("G12","Luminous shell","Depth and a high-density turbulent shell; low-key spatial light.","#101321","#EDE2D0",[
field("shell",200,23,610,610,["#55335B","#A2639A","#EB9B88","#F7DDBD","#FFF6E7"],{type:"volume",form:"shell",density:13500,dispersion:.27,relief:1,elevation:20,azimuth:-27,perspective:.9,structure:"clustered",lighting:"rim",glow:.7},982,.9,.88,45),
t("title",46,27,900,55,"LUMINOUS SHELL",22,"medium","left","system",.2)],"volume");
make("G13","Resonance","An elongated particle helix with directional depth, not a simple object icon.","#0F222B","#F0E6D1",[
field("helix",250,10,570,620,["#214655","#4F8B83","#A8C6A9","#E9BE86","#F5E4C7"],{type:"volume",form:"helix",density:13500,turns:2.4,dispersion:.25,azimuth:45,elevation:26,perspective:.95,structure:"striated",lighting:"directional",glow:.48},398,.93,.87,15),
t("title",48,55,280,70,"Resonance",38,"regular","left","serif"),t("sub",50,548,185,65,"SPACE\nAND RHYTHM",17,"medium","left","system",.12)],"volume");
make("G14","A surface in motion","Layered folded point surface, optical depth and asymmetrical spatial orientation.","#0C1724","#EEE6D4",[
field("surface",65,13,830,610,sea,{type:"volume",form:"surface",density:14000,turns:1.35,dispersion:.14,relief:1,azimuth:-32,elevation:38,perspective:.95,structure:"clustered",lighting:"rim",glow:.45},39,1.05,.9,17),
t("title",45,32,870,48,"A SURFACE IN MOTION",23,"medium","left","system",.18)],"volume");
make("G15","The quiet field","Combined pigment and stream, distinct structure and restrained palette.","#ECE4D6","#2E3B3E",[
field("deposit",50,95,880,460,["#A1AAA0","#5E7676","#273B40"],{type:"pigment",density:850,steps:70,scale:2,angle:0,turbulence:.8,sources:[{at:[25,58],radius:6},{at:[46,43],radius:7}]},201,.9,.62,31),
field("lines",80,115,800,430,["#9F8663","#627F7A","#344E55"],{type:"stream",density:580,steps:64,scale:1.6,angle:-15,turbulence:.6,mask:"ribbon"},986,.55,.55,22),
t("title",47,36,870,60,"The quiet field",42,"regular","left","serif")],"hybrid");
make("G16","Earth in threads","A textile-like visual metaphor combining spatial particle relief and folded threads.","#11212A","#E9E3D1",[
field("weave",40,65,880,520,jade,{type:"woven",threads:80,cross:48,folds:1.2,warp:.85,relief:.9,angle:6},53,.8,.69,19),
field("volume",220,45,540,540,["#365C5C","#9BC1A3","#E9C894"],{type:"volume",form:"shell",density:8000,dispersion:.18,relief:.8,azimuth:30,elevation:17,structure:"clustered",lighting:"rim",glow:.48},95,.62,.44,35),
t("title",45,24,870,48,"EARTH IN THREADS",24,"medium","left","system",.2)],"hybrid");
writeFileSync(out+"/authored.json",JSON.stringify(studies,null,2));writeFileSync(out+"/tasks.json",JSON.stringify(studies.map(({id,domain,mode,prompt})=>({id,domain,mode,prompt})),null,2));console.log("COMPILED",studies.length,"art studies");
