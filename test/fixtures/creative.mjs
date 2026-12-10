// Original authored compositions using the same generic primitives; not special runtime templates.
const title="Energy in three forms",summary="Illustrative values only: wind 50, solar 30, hydro 20 units. Each small repeated mark represents one example unit.";
const values=[["wind","Wind",50],["solar","Solar",30],["hydro","Hydro",20]];
const text=(id,x,y,w,h,text,size,weight="medium",align="left")=>({kind:"text",id,x,y,w,h,text,size,weight,align});
const petal={shape:"vector",commands:[{op:"M",to:[50,100]},{op:"C",control:[0,64],control2:[0,18],to:[50,0]},{op:"C",control:[100,18],control2:[100,64],to:[50,100]},{op:"Z"}]};
const star={shape:"vector",commands:[{op:"M",to:[50,0]},{op:"L",to:[63,37]},{op:"L",to:[100,50]},{op:"L",to:[63,63]},{op:"L",to:[50,100]},{op:"L",to:[37,63]},{op:"L",to:[0,50]},{op:"L",to:[37,37]},{op:"Z"}]};
const repeat=(id,x,y,w,h,role,count,glyph,arrangement,appearance,extra={})=>({id,kind:"repeat",x,y,w,h,label:id,role,count,glyph,arrangement,appearance,...extra});
const art=(paper,ink,font,texture)=>({paper,ink,font,texture,textureStrength:.05,seed:27});
const base={title,summary,canvas:{width:960,height:620},style:"clean",sources:[{id:"sample",label:"Illustrative data",excerpt:"Wind: 50; solar: 30; hydro: 20 example units."}]};
export const creativeCases={
 garden:{...base,art:art("#F3EDDD","#292E23","serif","grain"),elements:[
 text("kicker",44,24,870,34,"THE GARDEN OF ENERGY",24,"bold"),text("hero",44,67,870,85,"A garden of energy sources",49,"bold"),
 ...values.flatMap(([id,label,count],i)=>{const x=40+i*298,pal=[["#32694D","#97A85B"],["#D19A31","#9C531B"],["#2F637B","#7B9BA4"]][i];return [
 repeat(id+"-crown",x+8,168,274,276,"decorative",18,petal,{type:"radial",rings:1,phase:12},{colors:pal,colorMode:"gradient",size:.24,endSize:.32,rotation:"radial",angle:90,opacity:.12,endOpacity:.26}),
 repeat(id,x+52,213,186,277,"count",count,{shape:"ellipse",aspect:.56},{type:"phyllotaxis"},{size:.048,colors:pal,rotation:"radial",colorMode:"gradient"},{label,unit:"units",refs:["sample"]}),
 {id:id+"-stem",kind:"vector",x:x+130,y:492,w:34,h:55,commands:[{op:"M",to:[38,0]},{op:"Q",control:[100,50],to:[50,100]}],tone:"green",stroke:2,fill:"none"}]}),
 text("legend",44,570,870,36,"Illustrative values · one inner seed = one unit · outer petals are decorative",20,"medium","center")
 ]},
 constellation:{...base,art:art("#0B152B","#F4F2E8","mono","dot"),elements:[
 repeat("dust",18,145,924,340,"decorative",100,{shape:"ellipse",aspect:1},{type:"scatter",seed:81},{size:.005,endSize:.009,opacity:.12,endOpacity:.22,colors:["#6476B4","#375A83","#C0D9F5"],colorMode:"gradient"}),
 text("kicker",42,28,860,34,"// ENERGY ATLAS     001",23,"bold"),text("hero",42,70,870,80,"A constellation of sources",48,"bold"),
 ...values.flatMap(([id,label,count],i)=>{let x=34+i*310,c=["#5EEAD4","#FBCB64","#8CB7FF"][i];return [
 {kind:"vector",id:id+"-orbit",x:x+15,y:160,w:270,h:280,commands:[{op:"M",to:[0,50]},{op:"C",control:[0,0],control2:[100,0],to:[100,50]},{op:"C",control:[100,100],control2:[0,100],to:[0,50]}],tone:"muted",stroke:1,opacity:.32,fill:"none"},
 repeat(id,x+19,167,272,340,"count",count,star,{type:"radial",rings:3,inner:.3,phase:13},{size:.029,colors:[c],rotation:"radial"},{label,unit:"units",refs:["sample"]})
 ]}),
 text("legend",42,552,870,42,"ILLUSTRATIVE • ONE COLOURED STAR = ONE UNIT • FAINT DOTS: DECORATION",19,"medium","center")
 ]},
 textile:{...base,art:art("#F4E6D2","#3E2926","system","hatch"),elements:[
 text("kicker",44,24,870,32,"WOVEN / 01",24,"bold"),text("hero",44,66,870,80,"The threads of our energy",48,"bold"),
 ...values.map(([id,label,count],i)=>repeat(id,52,154+i*132,856,124,"count",count,{shape:"vector",commands:[{op:"M",to:[25,0]},{op:"C",control:[75,30],control2:[25,70],to:[75,100]},{op:"L",to:[90,100]},{op:"C",control:[40,70],control2:[90,30],to:[40,0]},{op:"Z"}]},{type:"grid",columns:25,stagger:.35},{size:.22,colors:[["#95492D","#CF7C50"],["#D19A36","#8E6A25"],["#386D76","#568C91"]][i],rotation:"fixed",angle:12},{label,unit:"units",refs:["sample"]})),
 text("legend",44,570,870,36,"Illustrative values · each thread = one unit",20,"medium","center")
 ]}
};

const V=(id,x,y,w,h,commands,tone,opacity=.8,fill="wash",stroke=1.5)=>({kind:"vector",id,x,y,w,h,commands,tone,opacity,fill,stroke});
const M=(x,y)=>({op:"M",to:[x,y]}),L=(x,y)=>({op:"L",to:[x,y]}),Q=(x,y,a,b)=>({op:"Q",control:[x,y],to:[a,b]}),C=(x,y,a,b,c,d)=>({op:"C",control:[x,y],control2:[a,b],to:[c,d]}),Z={op:"Z"};
export const proseInk={title:"Water returns",summary:"Water evaporates, cools and condenses into clouds, falls as precipitation, and collects in rivers and lakes. A conceptual landscape, not a map or numerical model.",language:"en",style:"clean",art:art("#F4F0E5","#263B37","serif","grain"),canvas:{width:960,height:620},sources:[{id:"cycle",label:"Supplied explanation",excerpt:"Water evaporates, cools and condenses, falls as precipitation and collects in rivers and lakes."}],elements:[
 text("kicker",42,24,860,34,"THE WATER CYCLE  /  AN INK LANDSCAPE",22,"medium"),
 text("heading",42,65,850,70,"Water returns to itself.",52,"bold"),
 V("distant",40,182,880,265,[M(0,87),Q(10,37,23,64),Q(32,0,43,58),Q(50,35,62,69),Q(78,12,100,77),L(100,100),L(0,100),Z],"muted",.39,"wash",.6),
 V("mountain",35,208,850,315,[M(0,89),Q(9,55,16,69),L(32,8),Q(34,0,39,26),L(50,60),Q(56,28,64,54),L(76,13),Q(80,5,84,31),L(100,88),L(100,100),L(0,100),Z],"ink",.8,"wash",1.2),
 V("lake",40,444,880,112,[M(0,45),C(20,13,35,80,54,46),C(70,18,85,44,100,12),L(100,100),L(0,100),Z],"blue",.9,"wash",1.1),
 V("river",485,280,290,215,[M(52,0),C(70,26,10,29,40,58),C(73,86,0,72,12,100)],"blue",.9,"none",3),
 repeat("mist",68,190,320,155,"decorative",36,{shape:"ellipse",aspect:.25},{type:"scatter",seed:10},{size:.12,endSize:.21,colors:["#4D6D68","#A8ADA4"],colorMode:"gradient",angle:90,opacity:.1,endOpacity:.25}),
 repeat("rain",618,184,245,230,"decorative",48,{shape:"rect",aspect:.19,radius:.4},{type:"grid",columns:12,stagger:.35},{colors:["#64848A"],size:.07,angle:20,opacity:.35}),
 V("rise",160,195,100,210,[M(28,100),C(0,69,90,30,52,0)],"blue",.8,"none",2),
 {kind:"path",id:"evaporate",x:142,y:218,w:58,h:178,points:[[20,100],[80,0]],arrow:true,tone:"blue",refs:["cycle"],detail:"Evaporation: water becomes vapor and rises."},
 {kind:"path",id:"fall",x:816,y:210,w:60,h:180,points:[[0,0],[100,100]],arrow:true,tone:"blue",refs:["cycle"],detail:"Precipitation falls from clouds."},
 text("vapor",62,158,300,34,"01  Evaporation",22,"bold"),
 text("cloud",379,153,280,45,"02  Condensation",22,"bold","center"),
 text("precipitation",690,407,230,55,"03  Precipitation",22,"bold","center"),
 text("collection",300,528,360,30,"04  Collection",22,"bold","center"),
 text("note",40,570,880,32,"Conceptual illustration · rain and mist marks are decorative, not quantities",19,"medium","center")
]};
