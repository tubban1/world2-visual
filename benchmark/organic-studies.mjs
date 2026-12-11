import {prepare} from "../lib/presentation.mjs";import {mkdirSync,writeFileSync} from "node:fs";
const out=process.argv[2]||".organic";mkdirSync(out,{recursive:true});const studies=[];
const field=(id,x,y,w,h,colors,field,seed,stroke=1,opacity=.85)=>({kind:"field",id,x,y,w,h,field,seed,lines:2,label:"Original artistic field",colors,stroke,opacity});
const t=(id,x,y,w,h,text,size=26,family="system",tracking=0)=>({kind:"text",id,x,y,w,h,text,size,weight:"regular",lettering:{family,tracking}});
const make=(id,title,prompt,paper,ink,elements,domain,datasets=[])=>{const document={title,summary:prompt,art:{paper,ink,font:"system",texture:"none"},canvas:{width:960,height:640},elements,datasets};const args={document};prepare("brief",args);studies.push({id,domain,mode:"brief",ok:true,prompt,args})};
const organic=(form,extra={})=>({type:"growth",form,targets:900,maxNodes:2200,iterations:90,influence:13,step:.9,curvature:.55,tips:.25,filaments:5,...extra});
const wash=(sources,extra={})=>({type:"wash",sources,steps:72,diffusion:.21,drying:.018,grain:.92,edge:.9,...extra});
const src=(x,y,r,angle,aspect,amount)=>({at:[x,y],radius:r,angle,aspect,amount});
const deep=["#3C7377","#79B4A9","#F0DBB5"],bronze=["#4D5151","#A68E70","#E8D1A6"],sea=["#17364B","#336A83","#91B8A9","#F0D09B"],ink=["#A9B0A4","#57736D","#233B41","#0D2029"],ash=["#A1A3A0","#6B6B66","#2A3032","#12191E"];
make("A01","Sea fan","An organic branching sculpture, delicate hierarchy and atmospheric negative space.","#10212A","#F2E5CF",[
field("fan",132,35,738,590,deep,organic("fan",{tips:.14,curvature:.8}),211,1.75,.92),
t("title",45,38,300,95,"Sea fan",47,"serif"),t("note",45,579,300,30,"ORGANIC STRUCTURES  /  01",15,"mono",.07)],"growth");
make("A02","The language of veins","Leaf venation as a fine organic branching print, not botanical measurements.","#EEE8D8","#293B3C",[
field("leaf",210,8,550,615,["#294A42","#507C5D","#997B4A"],organic("leaf",{step:.8,targets:1000,curvature:.4,tips:.08,filaments:4}),78,1.4,.89),
t("title",45,45,270,110,"The language\nof veins",36,"serif"),t("note",45,580,340,30,"FORM STUDY / NOT BOTANICAL DATA",14,"mono")],"growth");
make("A03","Coral memory","Radially growing fine organic branches with natural asymmetry and contrasting tips.","#111B29","#E8DDC8",[
field("coral",198,24,570,570,["#455B85","#B4818D","#E6C4A3"],organic("coral",{step:.8,curvature:.9,tips:.42,filaments:5}),314,1.5,.9),
t("title",46,38,320,90,"Coral memory",35,"serif"),t("note",46,579,270,30,"EMERGENT FORM  /  03",15,"mono")],"growth");
make("A04","冬山","An abstract ink landscape, soft deposits and dark ridges with restrained negative space.","#F2ECE1","#273238",[
field("mist",25,110,910,480,ink,wash([src(21,54,21,-18,.45,.55),src(37,42,19,32,.36,.73),src(52,61,25,-32,.36,.5),src(72,38,21,45,.32,.7),src(86,63,12,10,.43,.33)]),35,1,.93),
field("branches",122,155,650,400,["#3A5853","#728B7E","#ACB5A1"],{type:"growth",form:"fan",targets:420,maxNodes:750,iterations:50,influence:13,step:1.35,curvature:.8,tips:0,filaments:3},9,.75,.55),
t("title",50,36,420,85,"冬山",55,"serif"),t("note",739,580,174,28,"INK STUDY  04",15,"mono")],"hybrid");
make("A05","Cloud atlas","Broad atmospheric pigment washes with softly irregular concentrations and paper detail.","#F0E9DB","#2C3B40",[
field("cloud",12,64,936,540,["#CCD1C5","#819C9D","#425E70","#1F344A"],wash([src(23,38,29,22,.4,.37),src(43,50,26,-40,.45,.49),src(66,38,31,12,.35,.58),src(71,69,15,-32,.5,.38)],{drying:.035}),678,1,.9),
t("title",45,31,860,55,"Cloud atlas",42,"serif"),t("note",45,580,400,29,"PIGMENT AND PAPER  /  05",15,"mono")],"wash");
make("A06","Ink / fault line","A sweeping calligraphic deposit, irregular soft edges and weighted dark center.","#EDE6D9","#28343B",[
field("ink",30,10,900,610,ash,wash([src(16,69,19,-38,.23,.95),src(33,54,21,-36,.23,.92),src(51,42,22,-22,.24,.8),src(72,31,22,17,.22,.9),src(86,39,13,54,.31,.6)],{steps:56,drying:.03}),29,1,.97),
t("title",45,30,650,60,"Ink / fault line",39,"serif"),t("note",45,575,350,32,"ORIGINAL PIGMENT STUDY",15,"mono")],"wash");
make("A07","Ochre tide","Two layered mineral deposits, asymmetric pigment boundaries and subtle translucency.","#F0E6D6","#4A3833",[
field("first",10,40,940,550,["#CFB095","#AC7C59","#8D4E43","#624037"],wash([src(24,60,28,-24,.52,.62),src(53,43,29,-38,.37,.84),src(79,28,17,-45,.47,.65)]),19,1,.91),
field("second",95,65,775,505,["#B9C7C1","#748D8A","#405A58"],wash([src(31,26,19,28,.45,.36),src(61,60,22,-15,.56,.58)],{steps:48}),94,1,.62),
t("title",44,32,850,50,"OCHRE TIDE",24,"system",.18)],"wash");
make("A08","Root of the tide","An emergent root sculpture embedded in a soft marine pigment field.","#E9E5D8","#233B40",[
field("wash",20,50,920,550,["#CBD0C0","#7C9C90","#476A66"],wash([src(35,52,29,10,.65,.42),src(67,33,24,-22,.5,.54)]),62,1,.72),
field("root",180,20,610,590,["#264E51","#497B75","#8A9E8D"],organic("fan",{tips:.17,curvature:1}),387,1.4,.88),
t("title",44,35,800,62,"Root of the tide",42,"serif")],"hybrid");
const data=(id,title,labels,values,colors,paper,ink,unit="units")=>{const dataset={id:"d",type:"series",label:title,unit,status:"illustrative",rows:labels.map((label,i)=>({id:"r"+i,label,value:values[i]}))};make(id,title,"Illustrative values; one strand per "+unit+". Exact labels are required.",paper,ink,[t("title",45,28,870,66,title,40,"serif"),{kind:"dataArt",id:"art",x:30,y:108,w:900,h:516,dataset:"d",mapping:"fiber_count",fiberStyle:id==="A10"?"current":id==="A11"?"botanical":"orbit",label:"Data woven into strands",colors,seed:35}],"data-art",[dataset])};
data("A09","Energy currents",["Wind","Solar","Hydro"],[50,30,20],["#58B9B3","#F1B66F","#83A6DA"],"#10232C","#F1E7D2","points");
data("A10","A library in threads",["Poetry","Science","History"],[18,31,24],["#A97055","#355D65","#648477"],"#EEE6D6","#263C41","books");
data("A11","Four paths",["North","East","South","West"],[46,36,24,12],["#CF8874","#87A6BC","#D6C27F","#7AB4A0"],"#111D29","#F5E7D1","units");
data("A12","What is absent",["A","B","C","D"],[30,12,0,null],["#517F80","#C07D57","#78939D","#A9947F"],"#F2EADD","#33434A","units");
const d={type:"series",id:"director-data",label:"Illustrative energy shares",unit:"percentage points",status:"illustrative",rows:[{id:"wind",label:"Wind",value:50},{id:"solar",label:"Solar",value:30},{id:"hydro",label:"Hydro",value:20}]};
const args={director:{title:"The energy weave",summary:"Illustrative energy shares, wind 50, solar 30, hydro 20 percentage points.",dataset:d,preference:"artistic",preferMapping:"fiber_count"}};
prepare("brief",args);studies.push({id:"A13",domain:"data-art",mode:"brief",ok:true,prompt:"Illustrative energy shares: wind 50, solar 30, hydro 20 percentage points. Art-directed data composition; exact values.",args});
writeFileSync(out+"/authored.json",JSON.stringify(studies,null,2));writeFileSync(out+"/tasks.json",JSON.stringify(studies.map(({id,domain,mode,prompt})=>({id,domain,mode,prompt})),null,2));console.log("COMPILED",studies.length);
