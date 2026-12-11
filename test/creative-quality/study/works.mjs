// Original synthetic works. Reference research informs visual principles; no copied art/assets.
const T=(id,x,y,w,h,text,size,extra={})=>({id,kind:"text",box:[x,y,w,h],text,size,...extra});
const P=(id,commands,extra)=>({id,kind:"path",commands,...extra});
const C=(id,center,radii,extra)=>({id,kind:"ellipse",center,radii,...extra});
const data={id:"archive",type:"series",label:"Three example collections",unit:"specimens",status:"illustrative",rows:[{id:"a",label:"Amber",value:24},{id:"b",label:"Jade",value:12},{id:"c",label:"Coral",value:8}],refs:["given"]};
const source={id:"given",label:"Synthetic benchmark data",excerpt:"Illustrative specimen counts: Amber 24, Jade 12, Coral 8. No real observation or causal claim."};
const glyph={shape:"vector",commands:[{op:"M",to:[50,0]},{op:"C",control:[91,19],control2:[91,53],to:[50,100]},{op:"C",control:[9,53],control2:[9,19],to:[50,0]},{op:"Z"}]};
const common={kind:"dataArt",id:"collection",x:22,y:139,w:956,h:483,dataset:"archive",label:"Example collection counts",mapping:"motif_collection",colors:["#B07432","#427B70","#AA5655"]};
const base={title:"Three illustrative specimen collections",summary:"Example counts of 24 amber, 12 jade and 8 coral specimens. One equal-sized symbol represents one specimen. Arrangement is artistic, not a measured property.",canvas:{width:1000,height:700},sources:[source],datasets:[data]};
const N=({glyph,arrangement="phyllotaxis",rotation="tangent",diameter=48,cells,outline,outlineWidth=.025,labelSize=28,colors,...position})=>({kind:"native",element:{...common,...position,...(colors?{colors}:{}),motif:{glyph,arrangement,rotation,diameter,cells,outline,outlineWidth,labelSize}}});
const artA={...base,art:{paper:"#F4E9D1",ink:"#293F3B",font:"serif",texture:"grain",textureStrength:.055},marks:[
 T("kicker",46,29,900,32,"FIELD NOTES  /  A STUDY IN QUANTITY",22,{font:"mono",tracking:.065}),
 T("headline",42,65,916,72,"A cabinet of small things",56,{font:"serif",weight:"bold"}),
 P("rule",[["M",[44,147]],["L",[956,147]]],{stroke:"#8C9B85",strokeWidth:1}),
 // Dominant large collection and two smaller, offset collections. Non-overlapping cells.
 C("contour1",[284,343],[207,177],{stroke:"#BDA97E",strokeWidth:1}),
 C("contour2",[284,343],[197,167],{stroke:"#CDBB96",strokeWidth:1}),
 P("divider",[["M",[553,174]],["L",[553,581]]],{stroke:"#BDA97E",strokeWidth:1}),
 N({glyph,diameter:70,outline:"#615642",cells:[{row:"a",box:[0,0,55,96]},{row:"b",box:[56,0,44,49]},{row:"c",box:[56,50,44,46]}],x:42,y:151,w:916,h:500}),
 P("rule2",[["M",[44,652]],["L",[956,652]]],{stroke:"#8C9B85",strokeWidth:1}),
 T("foot",44,658,912,35,"ILLUSTRATIVE SPECIMENS  /  one symbol per specimen",22,{font:"mono",align:"center"})
]};
const facet={shape:"vector",commands:[{op:"M",to:[50,0]},{op:"L",to:[88,28]},{op:"L",to:[74,75]},{op:"L",to:[50,100]},{op:"L",to:[26,75]},{op:"L",to:[12,28]},{op:"Z"}]};
const artB={...base,title:"Three collections — a nocturnal register",art:{paper:"#111F31",ink:"#F3E6C8",font:"system",texture:"none"},marks:[
 T("kicker",47,37,905,31,"REGISTER / ILLUSTRATIVE DATA",22,{font:"mono",tracking:.08,color:"#9CC9D0"}),
 T("headline",43,73,914,83,"An atlas of glints",65,{font:"serif",weight:"bold"}),
 // A restrained geometric engraving with a different hierarchy, orientation and material language.
 ...[0,1,2,3,4,5].map(i=>P("arc"+i,[["M",[56,208+i*5]],["C",[294,136+i*9],[709,156+i*9],[944,238+i*5]]],{stroke:"#2E455C",strokeWidth:1,opacity:.65})),
 N({glyph:facet,arrangement:"radial",rotation:"radial",diameter:70,outline:"#E9D3A5",outlineWidth:.018,colors:["#E3B26C","#8EC4C6","#DE8277"],cells:[{row:"a",box:[0,8,42,83]},{row:"b",box:[43,17,30,74]},{row:"c",box:[74,27,26,64]}],x:40,y:173,w:920,h:463}),
 P("rule",[["M",[44,641]],["L",[956,641]]],{stroke:"#465D70",strokeWidth:1}),
 T("foot",44,652,912,31,"Equal symbols. Different collections. No implied rank or geography.",22,{align:"center",font:"serif",italic:true})
]};
export const studies=[{id:"cabinet",artboard:artA},{id:"register",artboard:artB}];
export const sourceData=data;
