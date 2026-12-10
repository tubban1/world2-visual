import {rigPose} from "../../lib/advanced-art.mjs";
import {works} from "./works.mjs";
const M=to=>({op:"M",to}),L=to=>({op:"L",to}),Q=(control,to)=>({op:"Q",control,to}),C=(control,control2,to)=>({op:"C",control,control2,to}),Z={op:"Z"};
const txt=(id,x,y,w,h,text,size=28,extra={})=>({id,kind:"text",x,y,w,h,text,size,weight:"medium",...extra});
const label=(id,x,y,w,h,text,size=28,extra={})=>txt(id,x,y,w,h,text,size,{weight:"bold",...extra});
const gradient=(a,b)=>({type:"linear",from:[0,0],to:[100,100],stops:[{at:0,color:a},{at:1,color:b}]});
const path=(id,x,y,w,h,commands,color,extra={})=>({id,kind:"vector",x,y,w,h,commands,fill:"solid",stroke:.5,paint:gradient(color,color),...extra});
const rect=(id,x,y,w,h,color,extra={})=>path(id,x,y,w,h,[M([0,0]),L([100,0]),L([100,100]),L([0,100]),Z],color,extra);
const oval=(id,x,y,w,h,color,extra={})=>path(id,x,y,w,h,[M([50,0]),C([78,0],[100,22],[100,50]),C([100,78],[78,100],[50,100]),C([22,100],[0,78],[0,50]),C([0,22],[22,0],[50,0]),Z],color,extra);
const line=(id,x,y,w,h,points,tone="ink",extra={})=>({id,kind:"path",x,y,w,h,points,tone,...extra});
const field=(id,x,y,w,h,f,colors,extra={})=>({id,kind:"field",x,y,w,h,label:"Decorative visual field",field:f,lines:34,colors,stroke:1.3,opacity:.65,taper:.45,...extra});
const paper={paper:"#F4EEDF",ink:"#253B35",font:"serif",texture:"grain",textureStrength:.035};
const navy={paper:"#111F31",ink:"#F5EBD6",font:"system",texture:"none"};
const inkBlack={paper:"#22202A",ink:"#F7EBD3",font:"system",texture:"grain",textureStrength:.025};
const cream={paper:"#F7E9D5",ink:"#2D393D",font:"system",texture:"grain",textureStrength:.035};
const doc=(id,title,summary,art,elements,extra={})=>({title:"Visual study / "+title,summary,canvas:{width:1000,height:650},style:"clean",art,elements,...extra});
const foot=(s)=>txt("foot",42,599,916,39,s,23,{align:"center"});
const head=(s,sz=53)=>label("head",42,26,916,80,s,sz);
const cap=(id,x,y,w,text)=>label(id,x,y,w,50,text,29,{align:"center"});
const sources=id=>works[id]?.expressive.sources??[];
const data=(id)=>works[id]?.expressive.datasets??[];
const material=(id,x,y,w,h,material,color,highlight,shadow,physics,extra={})=>({id,kind:"material_surface",x,y,w,h,label:"Illustrative "+material,material,shape:"rect",color,highlight,shadow,grain:.8,gloss:.8,physics,...extra});
const clothShape=[M([4,25]),C([32,0],[60,36],[98,7]),C([82,50],[96,78],[89,94]),C([65,68],[25,100],[3,76]),C([20,54],[0,40],[4,25]),Z];
const pigmentField={type:"diffusion",diffusivity:.23,steps:96,fiber:.8,anisotropy:.26,adsorption:.009,paperDetail:1,sources:[{at:[15,42],radius:9,amount:.9},{at:[29,47],radius:13,amount:1},{at:[43,42],radius:10,amount:1},{at:[55,50],radius:14,amount:.9},{at:[72,44],radius:11,amount:.95},{at:[85,50],radius:7,amount:.8}]};
const pigment=(id,x,y,w,h,phase)=>material(id,x,y,w,h,"ink","#1B4039",paper.paper,"#112E2B",{...pigmentField,phase,animate:false},{seed:1948,gloss:.2});
const letters={from:[M([13,7]),L([87,7]),L([87,20]),L([62,20]),Q([57,23],[57,30]),L([57,70]),Q([57,77],[62,80]),L([87,80]),L([87,93]),L([13,93]),L([13,80]),L([38,80]),Q([43,77],[43,70]),L([43,30]),Q([43,23],[38,20]),L([13,20]),Z],to:[M([7,7]),L([93,7]),L([93,35]),L([80,35]),Q([82,20],[63,20]),L([58,20]),L([58,75]),Q([58,80],[72,80]),L([72,93]),L([28,93]),L([28,80]),Q([42,80],[42,75]),L([42,20]),L([37,20]),Q([18,20],[20,35]),L([7,35]),Z]};
const glyph=(id,x,y,w,h,phase,color,paint)=>({id,kind:"glyphMorph",x,y,w,h,label:"Custom serif I to T contour",fromLabel:"I",toLabel:"T",...letters,method:"resampled",color,paint,phase,animate:false});
const j=(id,parent,length,angle,width,color)=>({id,...(parent?{parent}:{}),length,angle,width,color});
const skin="#E5B58F",red="#D36A53",creamCloth="#F0CAA0",pants="#6DA09D",hair="#3B3439";
const bones=[j("body",null,25,-90,9,red),j("neck","body",11,0,6,skin),j("upperL","body",17,-120,4,skin),j("foreL","upperL",15,12,4,skin),j("upperR","body",17,120,4,skin),j("foreR","upperR",15,-12,4,skin),j("thighL",null,18,111,6,pants),j("shinL","thighL",17,-9,5,pants),j("thighR",null,18,69,6,pants),j("shinR","thighR",17,9,5,pants)];
const pose=(at,angles)=>({at,angles:bones.map((b,i)=>({joint:b.id,angle:angles[i]??0}))});
const rawDancer={id:"dancer",kind:"rig",label:"Illustrative dancer with weighted skin",x:250,y:120,w:500,h:440,root:[50,55],joints:bones,frames:[pose(0,[]),pose(.5,[10,-14,38,-65,-46,60,28,-40,-17,35]),pose(1,[-13,15,-32,45,-35,20,-19,27,21,-34])],skin:[],hideBones:true,animate:true};
const bind=rigPose(rawDancer,0),get=id=>bind.find(j=>j.id===id);
const weights=(...ids)=>ids.map(id=>({joint:id,weight:1/ids.length}));
const vertex=(at,...ids)=>({at:at.map(v=>Math.max(0,Math.min(100,v))),weights:weights(...ids)});
const poly=(id,fill,pts,joint,stroke)=>({id,fill,stroke,smooth:true,vertices:pts.map(p=>vertex(p,joint))});
const ellipsePts=(c,rx,ry,n=12)=>Array.from({length:n},(_,i)=>[c[0]+rx*Math.cos(i*2*Math.PI/n),c[1]+ry*Math.sin(i*2*Math.PI/n)]);
const offset=(p,j,d)=>{const a=j.angle*Math.PI/180;return [p[0]-Math.sin(a)*d,p[1]+Math.cos(a)*d]};
function limb(id,upper,lower,color,a,b,c){const u=get(upper),v=get(lower),mid=[(u.start[0]+u.end[0])/2,(u.start[1]+u.end[1])/2];return {id,fill:color,smooth:true,vertices:[vertex(offset(u.start,u,a),upper),vertex(offset(mid,u,(a+b)/2),upper),vertex(offset(u.end,u,b),upper,lower),vertex(offset(v.end,v,c),lower),vertex(offset(v.end,v,-c),lower),vertex(offset(u.end,v,-b),upper,lower),vertex(offset(mid,u,-(a+b)/2),upper),vertex(offset(u.start,u,-a),upper)]}}
const hc=get("neck").end;
const meshes=[
 limb("legleft","thighL","shinL",pants,5.5,3.8,2.7),limb("legright","thighR","shinR","#507D85",5.5,3.8,2.7),
 limb("armleft","upperL","foreL",skin,3.6,2.6,1.7),limb("armright","upperR","foreR",skin,3.6,2.6,1.7),
 {id:"tunic",fill:red,smooth:true,vertices:[vertex([39,29],"body"),vertex([47,30],"body"),vertex([53,30],"body"),vertex([61,29],"body"),vertex([59,41],"body"),vertex([57,52],"body"),vertex([65,64],"body","thighR"),vertex([54,66],"body","thighR"),vertex([40,66],"body","thighL"),vertex([35,64],"body","thighL"),vertex([43,51],"body"),vertex([41,41],"body")]},
 poly("collar",creamCloth,[[44,29],[50,34],[56,29],[54,37],[46,37]],"body"),
 poly("head",skin,ellipsePts(hc,6.3,7.3),"neck"),
 poly("hair",hair,[[hc[0]-6.5,hc[1]+.5],[hc[0]-6.8,hc[1]-6],[hc[0],hc[1]-9],[hc[0]+6.8,hc[1]-6],[hc[0]+6.5,hc[1]+1],[hc[0]+2,hc[1]-2],[hc[0]-2,hc[1]-1]],"neck"),
 poly("shoeleft",hair,ellipsePts(get("shinL").end,3.2,2),"shinL"),poly("shoeright",hair,ellipsePts(get("shinR").end,3.2,2),"shinR"),
 {id:"scarf",fill:"#EBC58A",smooth:true,vertices:[vertex([53,31],"body"),vertex([63,36],"body","upperR"),vertex([78,29],"upperR","foreR"),vertex([94,36],"foreR"),vertex([81,35],"upperR","foreR"),vertex([66,43],"body","upperR"),vertex([55,35],"body")]}
];
export const dancer={...rawDancer,meshes};
const dance=(id,x,y,w,h,phase)=>({...dancer,id,x,y,w,h,phase,animate:false});
const silk=(id,x,y,w,h,phase)=>material(id,x,y,w,h,"silk","#9C4B52","#F7C89C","#47293D",{type:"lighting",roughness:.28,metalness:.15,lightAngle:-70,elevation:43,relief:.72,phase,animate:false},{shape:"vector",commands:clothShape,grain:.48,gloss:.92});
export const improved={
 pigment:doc("pigment","The way ink finds water",works.pigment.prompt.prompt,paper,[
  label("head",42,26,725,82,"The way ink finds water",49),txt("kicker",750,38,200,60,"MATERIAL STUDY  /  01",22,{weight:"bold",align:"right"}),
  ...[0,.45,1].flatMap((phase,i)=>[txt("index"+i,42+i*310,130,290,42,"0"+(i+1)+"  /  "+["Beginning","Drift","Rest"][i],24,{weight:"bold"}),pigment("ink"+i,44+i*310,180,292,325,phase)]),
  line("rule",42,535,916,8,[[0,50],[100,50]],"muted"),
  label("main",42,554,916,40,"Pigment spreads",30,{align:"center"}),foot("Same illustrative field at three phases · no measured rate")
 ],{sources:sources("pigment")}),
 silk:doc("silk","Light crosses silk",works.silk.prompt.prompt,inkBlack,[
  head("Light crosses silk",58),txt("sub",44,105,912,38,"Three positions of the same moving highlight",25),
  ...[0,.5,1].flatMap((phase,i)=>[silk("silk"+i,47+i*305,174,296,335,phase),cap("label"+i,45+i*310,523,290,["Light left","Light shifts","Light right"][i])]),
  foot("Highlight follows the light · illustrative surface lighting")
 ],{sources:sources("silk")}),
 dance:doc("dance","A gesture travels",works.dance.prompt.prompt,{paper:"#152A34",ink:"#F3E7CA",font:"serif",texture:"grain",textureStrength:.035},[
  head("A gesture travels",55),txt("intro",42,106,910,40,"A single movement can travel through a whole body.",25),
  oval("stage1",75,194,238,238,"#314B4E",{paint:{type:"radial",center:[50,40],radius:75,stops:[{at:0,color:"#446763"},{at:1,color:"#152A34",opacity:0}]}}),
  oval("stage2",381,194,238,238,"#314B4E",{paint:{type:"radial",center:[50,40],radius:75,stops:[{at:0,color:"#446763"},{at:1,color:"#152A34",opacity:0}]}}),
  oval("stage3",687,194,238,238,"#314B4E",{paint:{type:"radial",center:[50,40],radius:75,stops:[{at:0,color:"#446763"},{at:1,color:"#152A34",opacity:0}]}}),
  ...[0,.5,1].flatMap((phase,i)=>[dance("pose"+i,35+i*310,160,310,390,phase),cap("poseLabel"+i,44+i*310,542,290,["Prepare","Turn","Release"][i])]),
  foot("Parent joint → child joint")
 ],{sources:sources("dance")}),
 glyph:doc("glyph","Letterform / metamorphosis",works.glyph.prompt.prompt,{paper:"#222B4C",ink:"#F9E9C8",font:"serif",texture:"none"},[
  label("head",42,25,730,80,"Letterform / metamorphosis",47),txt("index",790,44,165,38,"TYPE  /  01",22,{align:"right",weight:"bold"}),
  rect("panel1",42,142,300,376,"#E9BA6D"),rect("panel2",350,142,300,376,"#AA674E"),rect("panel3",658,142,300,376,"#E9BA6D"),
  glyph("left",65,158,255,344,0,"#25324D",gradient("#25324D","#3E4766")),glyph("mid",373,158,255,344,.5,"#FBE4B7",gradient("#FBE4B7","#E2B968")),glyph("right",681,158,255,344,1,"#25324D",gradient("#25324D","#3E4766")),
  cap("label1",44,533,295,"I"),cap("label2",352,533,295,"In between"),cap("label3",660,533,295,"T"),
  foot("I → T   ·   resampled closed outlines")
 ],{sources:sources("glyph")})
};
export const motionStudies={
 pigment:{...improved.pigment,elements:[head("The way ink finds water",55),{...pigment("ink",100,135,800,400,0),physics:{...pigmentField,animate:true}},label("main",42,552,916,40,"Pigment spreads",31,{align:"center"}),foot("Illustrative diffusion and adsorption · no measured rate")]},
 silk:{...improved.silk,elements:[head("Light crosses silk",58),{...silk("silk",175,125,650,415,0),physics:{...silk("s",0,0,100,100,0).physics,animate:true}},cap("main",42,550,916,"Highlight follows the light"),foot("Illustrative surface lighting")]},
 dance:{...improved.dance,elements:[head("A gesture travels",56),oval("light",245,123,510,440,"#324B4F",{paint:{type:"radial",center:[50,50],radius:75,stops:[{at:0,color:"#446763"},{at:1,color:"#152A34",opacity:0}]}}),{...dancer,x:230,y:116,w:540,h:470,animate:true},foot("Parent joint → child joint")]},
 glyph:{...improved.glyph,elements:[head("Letterform / metamorphosis",52),rect("panel",245,122,510,455,"#E9BA6D"),{...glyph("glyph",280,132,440,430,0,"#25324D",gradient("#25324D","#3E4766")),animate:true},foot("I → T   ·   resampled closed outlines")]}
};
const prompt=(id,p,labels)=>({id,prompt:p,labels,modes:["brief"]});
const fresh=[
 prompt("delta","A fictional river splits into two branches that reach separate outlets. Depict exactly that relationship, no geography, flow rates or measured quantities.","Source|West outlet|East outlet".split("|")),
 prompt("glass","Make a visual narrative for a supplied sequence: molten glass, shaped bubble, cooled vessel. No measurements or operating instructions.","Molten glass|Shaped bubble|Cooled vessel".split("|")),
 prompt("sound","Two abstract sound motifs meet and diverge. Make a concert-poster-like visualization, not actual music or audio. No frequencies or notes supplied.","Motif A|Motif B|Meet|Diverge".split("|")),
 prompt("rain","A fictional rooftop collects rainwater: roof → gutter → tank. Show the three components and supplied order, no capacity or rainfall rate.","Roof|Gutter|Tank".split("|")),
 prompt("heat","Illustrative temperatures: park 18°C, courtyard 23°C, street 26°C. Encode exact supplied values, and label example data. No causal claims.","Park 18°C|Courtyard 23°C|Street 26°C".split("|")),
 prompt("orbit","Show the supplied idea of one fictional object orbiting another. Create an evocative astronomical illustration; not to scale, no orbital period, no prediction.","Central body|Orbiting body".split("|"))
];
const freshBy=Object.fromEntries(fresh.map(p=>[p.id,p]));
const fdoc=(id,title,art,elements,extra={})=>doc(id,title,freshBy[id].prompt,art,elements,{sources:[{id:"given",label:"Supplied illustrative concept",excerpt:freshBy[id].prompt}],...extra});
const river=(id,x,y,w,h,commands,color,extra={})=>path(id,x,y,w,h,commands,color,extra);
const riverBand=[M([42,0]),C([24,24],[60,29],[48,49]),C([36,67],[15,77],[4,100]),L([22,100]),C([33,84],[46,71],[53,62]),C([62,73],[75,85],[80,100]),L([98,100]),C([79,72],[65,62],[59,51]),C([76,32],[43,20],[59,0]),Z];
const eastBand=[M([47,45]),C([70,55],[69,70],[96,100]),L([77,100]),C([54,74],[52,64],[39,55]),Z];
const deltaDoc=fdoc("delta","One river, two endings",{paper:"#EADDBF",ink:"#254844",font:"serif",texture:"grain",textureStrength:.055},[
 label("head",42,24,916,80,"One river, two endings",53),
 ...Array.from({length:12},(_,i)=>path("contour"+i,44+i*13,132+i*9,916-i*26,410-i*14,[M([0,75]),C([16,30],[36,45],[50,15]),C([67,-0+8],[85,36],[100,7])],"#B99C76",{fill:"none",opacity:.45,paint:undefined,stroke:.7,tone:"muted"})),
 river("river",224,155,552,350,riverBand,"#427C78",{paint:gradient("#356965","#79ABA5")}),
 label("src",343,105,310,44,"Source",28,{align:"center"}),label("west",110,518,350,50,"West outlet",31,{align:"center"}),label("eastLabel",540,518,350,50,"East outlet",31,{align:"center"}),
 foot("Fictional branching relationship · not a geographic map")
]);
const glassShape=[M([35,5]),Q([50,0],[65,5]),L([65,18]),C([95,28],[100,72],[76,94]),Q([50,100],[24,94]),C([0,72],[5,28],[35,18]),Z];
const glassDoc=fdoc("glass","From heat to hollow form",{paper:"#1F2631",ink:"#F8EACB",font:"serif",texture:"none"},[
 head("From heat to hollow form",52),txt("small",44,104,916,42,"A sequence of three illustrative forms",24),
 oval("glow",50,182,285,285,"#D45D46",{paint:{type:"radial",center:[50,50],radius:80,stops:[{at:0,color:"#FACF80"},{at:.38,color:"#E78247"},{at:.7,color:"#9A433D",opacity:.65},{at:1,color:"#1F2631",opacity:0}]}}),
 oval("molten",96,230,194,194,"#F0B65F",{paint:{type:"radial",center:[30,24],radius:75,stops:[{at:0,color:"#FFE5AC"},{at:.48,color:"#DA6C45"},{at:1,color:"#6C3B3C"}]}}),
 oval("bubble",390,184,220,300,"#A1C7C7",{paint:{type:"radial",center:[42,36],radius:70,stops:[{at:0,color:"#1F2631",opacity:0},{at:.64,color:"#4C8C8C",opacity:.24},{at:.84,color:"#A9D7CE",opacity:.65},{at:1,color:"#D2E5C5",opacity:.75}]}}),
 path("vessel",700,172,225,320,glassShape,"#8FC1BF",{paint:{type:"linear",from:[0,0],to:[100,100],stops:[{at:0,color:"#C4E1CE",opacity:.8},{at:.28,color:"#4B868A",opacity:.45},{at:.57,color:"#1F2631",opacity:.1},{at:.76,color:"#8FC1BF",opacity:.55},{at:1,color:"#44676E",opacity:.7}]}}),
 ...["Molten glass","Shaped bubble","Cooled vessel"].map((s,i)=>cap("l"+i,45+i*310,535,290,s)),foot("Illustrative sequence · not process instructions")
]);
const soundDoc=fdoc("sound","Two voices, one moment",{paper:"#211C34",ink:"#F8E8CD",font:"system",texture:"none"},[
 head("Two voices, one moment",53),
 field("a",42,155,916,395,{type:"ribbon",points:[[10,18],[37,61],[63,61],[90,18]],spread:.075,twist:.8},["#F0A66C","#F6D29E"],{lines:42,opacity:.85,stroke:1.7}),
 field("b",42,155,916,395,{type:"ribbon",points:[[10,82],[37,39],[63,39],[90,82]],spread:.075,twist:.8},["#75C1D4","#ABD1C9"],{lines:42,phase:90,opacity:.85,stroke:1.7}),
 txt("a1",46,118,250,46,"Motif A",27,{weight:"bold",lettering:{fill:"#F0A66C"}}),txt("b1",46,515,250,46,"Motif B",27,{weight:"bold",lettering:{fill:"#ABD1C9"}}),
 cap("meet",375,123,250,"Meet"),cap("diverge",720,520,250,"Diverge"),foot("Abstract motifs · not musical notation or audio")
]);
const rainDoc=fdoc("rain","A roof becomes a reservoir",{paper:"#E8EEE7",ink:"#254046",font:"system",texture:"grain"},[
 head("A roof becomes a reservoir",49),
 rect("wall",110,320,580,220,"#D4C4A8",{paint:gradient("#F0DFC3","#C8B394")}),
 rect("foundation",95,531,610,14,"#647E78"),
 ...[0,1,2].flatMap(i=>[rect("frame"+i,152+i*146,363,102,95,"#F1E2C5"),rect("glass"+i,159+i*146,370,88,81,"#739D9D",{paint:gradient("#BAD6C9","#5B858B")}),rect("mullion"+i,199+i*146,370,8,81,"#F1E2C5")]),
 rect("door",600,389,62,141,"#627E7C",{paint:gradient("#77908B","#4F6769")}),
 path("roof",100,175,600,180,[M([0,80]),L([42,0]),L([100,65]),L([96,80]),L([43,20]),L([0,95]),Z],"#A15D4E"),
 ...Array.from({length:11},(_,i)=>path("rain"+i,125+i*52,123+(i%3)*15,12,58,[M([80,0]),Q([98,40],[0,100])],"#71A7AE",{paint:undefined,fill:"none",tone:"blue",stroke:2.4})),
 rect("gut",660,291,70,21,"#578E92"),rect("pipe",708,312,22,161,"#578E92"),rect("elbow",708,452,78,21,"#578E92"),
 path("tank",768,361,170,178,[M([12,8]),Q([50,0],[88,8]),L([88,93]),Q([50,100],[12,93]),Z],"#608D88",{paint:gradient("#A4C3B5","#4F7878")}),
 path("water",790,428,125,86,[M([0,12]),C([22,2],[32,22],[54,12]),C([73,2],[84,17],[100,7]),L([100,100]),L([0,100]),Z],"#6FA9AF",{paint:gradient("#A7D3C7","#508B92"),opacity:.88}),
 label("roofLabel",52,225,125,50,"Roof",31),label("gutterLabel",736,256,210,50,"Gutter",31),label("tankLabel",757,553,185,40,"Tank",31,{align:"center"}),foot("Roof → gutter → tank · illustrative, not a capacity estimate")
]);
const heatRows=[{id:"park",label:"Park",value:18},{id:"court",label:"Courtyard",value:23},{id:"street",label:"Street",value:26}];
const heatDataset={id:"temp",type:"series",label:"Illustrative temperatures",unit:"°C",status:"illustrative",rows:heatRows,refs:["given"]};
const heatColors=["#4F8E83","#CB7254"];
const heatDoc=fdoc("heat","Three places, three temperatures",{paper:"#F4EADD",ink:"#35423C",font:"serif",texture:"grain",textureStrength:.04},[
 head("Three places, three temperatures",46),txt("sub",43,107,915,41,"Illustrative observations · color encodes the supplied value",24),
 ...heatRows.flatMap((r,i)=>[material("tile"+i,54+i*310,172,274,310,"ceramic","#8E9C82","#F7D1A1","#483C3C",{type:"lighting",roughness:.63,metalness:0,relief:.26,lightAngle:-55,elevation:55},{shape:"vector",commands:[M([0,22]),L([50,0]),L([100,22]),L([100,78]),L([50,100]),L([0,78]),Z]}),rect("swatch"+i,145+i*310,486,92,16,"#8E9C82"),label("name"+i,43+i*310,507,290,50,r.label+" "+r.value+"°C",29,{align:"center"})]),
 rect("legend",352,560,296,20,"#8E9C82",{paint:{type:"linear",from:[0,50],to:[100,50],stops:[{at:0,color:heatColors[0]},{at:1,color:heatColors[1]}]}}),
 txt("lo",222,554,120,37,"18°C",23,{align:"right"}),txt("hi",658,554,120,37,"26°C",23),foot("Illustrative values only · no causal interpretation")
],{datasets:[heatDataset],channels:heatRows.flatMap((r,i)=>[{element:"tile"+i,dataset:"temp",row:r.id,channel:"pigmentColor",domain:[18,26],range:heatColors,missing:"#96908A",label:"Temperature base color"},{element:"swatch"+i,dataset:"temp",row:r.id,channel:"vectorColor",domain:[18,26],range:heatColors,missing:"#96908A",label:"Exact temperature palette swatch"}])});
const orbitDoc=fdoc("orbit","A quiet orbit",{paper:"#121E32",ink:"#F2E6CD",font:"serif",texture:"none"},[
 head("A quiet orbit",59),
 field("starfield",72,140,856,440,{type:"orbit",turns:1.5,inner:.17,eccentricity:.58,twist:.6},["#344E76","#557C91","#C9A879"],{lines:28,opacity:.22,stroke:.9}),
 oval("halo",253,155,450,370,"#E9C47F",{paint:{type:"radial",center:[50,50],radius:68,stops:[{at:0,color:"#F5D8A1",opacity:.6},{at:.45,color:"#D6945A",opacity:.25},{at:1,color:"#121E32",opacity:0}]}}),
 oval("center",382,250,170,170,"#D99B5B",{paint:{type:"radial",center:[28,28],radius:80,stops:[{at:0,color:"#FCE7B1"},{at:.5,color:"#DDA46A"},{at:1,color:"#8F5B56"}]}}),
 path("orbit",143,212,714,290,[M([0,50]),C([0,0],[100,0],[100,50]),C([100,100],[0,100],[0,50]),Z],"#B5AB87",{fill:"none",paint:undefined,stroke:1.5,opacity:.75,tone:"muted"}),
 oval("satellite",824.5,324.5,65,65,"#A5C9CB",{paint:{type:"radial",center:[25,25],radius:80,stops:[{at:0,color:"#C5E6D9"},{at:1,color:"#3C6A89"}]}}),
 label("central",285,432,360,45,"Central body",29,{align:"center"}),label("orbiting",696,406,260,45,"Orbiting body",29,{align:"center"}),foot("Fictional orbit · no scale, period or prediction")
]);
export const unfamiliar=Object.fromEntries([[freshBy.delta,deltaDoc],[freshBy.glass,glassDoc],[freshBy.sound,soundDoc],[freshBy.rain,rainDoc],[freshBy.heat,heatDoc],[freshBy.orbit,orbitDoc]].map(([prompt,document])=>[prompt.id,{prompt,document}]));
