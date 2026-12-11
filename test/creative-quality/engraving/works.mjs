// Original illustrative benchmark; no measurements from the reference artists.
const source={id:"given",label:"Illustrative design study",excerpt:"Hypothetical spacecraft instrument readings: light 84/100 lux, temperature 35/50 °C, charge 64/100 %, signal 7/10 units, drift 12/40 mm, pressure 80/120 kPa. Maxima are chosen visualization scales, not physical limits."};
const axes=[["light","Light",84,100,"lux"],["heat","Temperature",35,50,"°C"],["charge","Charge",64,100,"%"],["signal","Signal",7,10,"units"],["drift","Drift",12,40,"mm"],["pressure","Pressure",80,120,"kPa"]];
const T=(id,x,y,w,h,text,size,extra={})=>({id,kind:"text",box:[x,y,w,h],text,size,...extra});
const P=(id,commands,extra)=>({id,kind:"path",commands,...extra});
const E=(id,center,radii,extra)=>({id,kind:"ellipse",center,radii,...extra});
const data={id:"instrument",type:"series",label:"Six hypothetical readings",unit:"mixed",status:"illustrative",rows:axes.map(([id,label,value,max,unit])=>({id,label,value,unit})),refs:["given"]};
const base={title:"Instrument readings — an illustrative fingerprint",summary:"Six hypothetical measurements, each shown as a radial distance from zero on its stated scale. The scale limits are chosen for display only. Curves and textures are decorative.",canvas:{width:1000,height:800},sources:[source],datasets:[data]};
const native=(finish,colors,extra={})=>({kind:"native",element:{id:"profile",kind:"dataArt",x:25,y:132,w:950,h:626,dataset:"instrument",label:"Illustrative instrument profile",mapping:"profile_engraving",colors,engraving:{axes:axes.map(([row,,value,max])=>({row,max})),rotation:-90,twist:.55,spread:.78,strands:28,hub:.17,finish,...extra}}});
const dark={...base,art:{paper:"#101D2B",ink:"#F1E9D3",font:"system",texture:"none"},marks:[
 T("kicker",46,27,908,30,"INSTRUMENT / 06   •   ILLUSTRATIVE READINGS",22,{font:"mono",tracking:.065,color:"#A0CBD4"}),
 T("headline",42,57,916,66,"Anatomy of a signal",58,{font:"serif",weight:"bold"}),
 P("rule",[["M",[46,127]],["L",[954,127]]],{stroke:"#537482",strokeWidth:1}),
 native("glass",["#F2C479","#EF8C70","#87D6D0","#B3ADFE","#A6D6A0","#8AB7EF"],{twist:.7,spread:.79,strands:32}),
 T("foot",46,762,908,28,"SIX MEASURES   /   DISPLAY SCALES, NOT OPERATING LIMITS",22,{font:"mono",align:"center",tracking:.035})
]};
const light={...base,art:{paper:"#F6E9D0",ink:"#2C433E",font:"serif",texture:"grain",textureStrength:.035},marks:[
 T("kicker",46,27,900,32,"ATLAS  /  SPECIMEN 06",22,{font:"mono",tracking:.055}),
 T("headline",44,62,912,62,"The six winds of an instrument",54,{font:"serif",weight:"bold"}),
 P("rule",[["M",[45,127]],["L",[955,127]]],{stroke:"#A5AA8E",strokeWidth:1}),
 native("etch",["#8C5D35","#B66150","#347F75","#706194","#687844","#507693"],{twist:-.65,spread:.78,strands:30,axes:axes.map(([row,,value,max],i)=>({row,max,geometry:[
 {zero:[48,72],limit:[17,24],labelAt:[13,15],anchor:"middle"},
 {zero:[48,72],limit:[40,7],labelAt:[40,4],anchor:"middle"},
 {zero:[48,72],limit:[73,12],labelAt:[74,6],anchor:"middle"},
 {zero:[48,72],limit:[91,38],labelAt:[91,26],anchor:"end"},
 {zero:[48,72],limit:[85,76],labelAt:[90,81],anchor:"end"},
 {zero:[48,72],limit:[11,65],labelAt:[9,74],anchor:"start"}
 ][i]}))}),
 T("foot",48,765,904,30,"Illustrative values · individual scales · no inferred physical relationship",22,{font:"serif",italic:true,align:"center"})
]};
export const works=[{id:"signal",artboard:dark},{id:"portrait",artboard:light}];
export const series=data;
