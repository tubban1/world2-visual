// Original fictional short story. The route is a narrative metaphor, not a map or a physical simulation.
const T=(id,x,y,w,h,text,size,extra={})=>({id,kind:"text",box:[x,y,w,h],text,size,...extra});
const P=(id,commands,extra)=>({id,kind:"path",commands,...extra});
const E=(id,center,radii,extra)=>({id,kind:"ellipse",center,radii,...extra});
const rect=(id,box,fill,extra={})=>({id,kind:"rect",box,fill,...extra});
const source={id:"given",label:"Fictional story brief",excerpt:"A paper boat carrying a message leaves one bank, passes a bend and reaches the opposite shore. The landscape is imaginary; no geography, speed, distance or travel duration is measured."};
const first=[["M","origin"],["C",[256,224],[300,416],"bend"]];
const second=[["M","bend"],["C",[628,263],[691,468],"destination"]];
const river=[...first,...second.slice(1)];
const riverbank=[["M",[42,189]],["C",[106,165],[174,175],[240,230]],["C",[319,301],[375,370],[480,288]],["C",[605,200],[686,338],[764,368]],["C",[848,401],[907,396],[957,418]],["L",[957,501]],["C",[880,489],[831,502],[746,467]],["C",[639,420],[609,306],[480,388]],["C",[352,467],[273,362],[208,300]],["C",[143,242],[94,275],[42,265]],["Z"]];
const boat={kind:"native",element:{id:"boat",kind:"vector",x:118,y:204,w:64,h:32,fill:"solid",fillColor:"#FFF4D8",strokeColor:"#132F3C",stroke:1.5,refs:["given"],detail:"One illustrated paper boat carrying the message.",commands:[{op:"M",to:[0,52]},{op:"L",to:[35,52]},{op:"L",to:[50,0]},{op:"L",to:[66,52]},{op:"L",to:[100,52]},{op:"L",to:[79,100]},{op:"L",to:[21,100]},{op:"Z"},{op:"M",to:[0,52]},{op:"L",to:[50,80]},{op:"L",to:[100,52]},{op:"M",to:[35,52]},{op:"L",to:[50,80]},{op:"L",to:[66,52]}]}};
const marks=[
 // Art direction: one continuous illustrated landscape, paper-cut layers and restrained accents.
 E("sun",[803,205],[69,69],{fill:"#E4B977",opacity:.78}),
 P("far-bank",[["M",[42,175]],["C",[154,151],[251,94],[385,170]],["C",[523,236],[621,134],[733,159]],["C",[838,187],[894,145],[957,184]],["L",[957,280]],["L",[42,280]],["Z"]],{fill:"#BCC4A9",opacity:.8}),
 P("far-ridge",[["M",[42,215]],["C",[175,196],[231,137],[360,201]],["C",[486,265],[556,199],[705,215]],["C",[824,229],[897,191],[957,225]],["L",[957,386]],["L",[42,386]],["Z"]],{fill:"#8FABA0",opacity:.78}),
 P("near-bank",[["M",[42,288]],["C",[205,221],[295,276],[412,331]],["C",[586,407],[721,278],[957,304]],["L",[957,556]],["L",[42,556]],["Z"]],{fill:"#D6C8A6"}),
 P("near-ridge",[["M",[42,417]],["C",[166,354],[282,473],[393,444]],["C",[551,402],[634,508],[789,466]],["C",[879,440],[920,479],[957,460]],["L",[957,556]],["L",[42,556]],["Z"]],{fill:"#A6AE91",opacity:.9}),
 // Subtle contours convey terrain, not measured elevation.
 ...Array.from({length:6},(_,i)=>P("ridge"+i,[["M",[55,463+i*12]],["C",[177,402+i*12],[268,538+i*2],[409,476+i*11]],["C",[533,423+i*10],[669,547-i*2],[790,499+i*8]]],{stroke:"#778F7B",strokeWidth:1.1,opacity:.5})),
 P("water",riverbank,{paint:{type:"linear",from:[8,0],to:[90,100],stops:[{at:0,color:"#395F67"},{at:.46,color:"#649692"},{at:1,color:"#31565F"}]}}),
 P("shore-light",[["M",[43,190]],["C",[106,165],[174,175],[240,230]],["C",[319,301],[375,370],[480,288]],["C",[605,200],[686,338],[764,368]],["C",[848,401],[907,396],[956,418]]],{stroke:"#DAE0BD",strokeWidth:2.2,opacity:.9}),
 ...Array.from({length:7},(_,i)=>P("waterline"+i,[["M",[62+i*6,213+i*5]],["C",[195+i*2,190+i*8],[312+i*2,412-i*4],[479,327+i*4]],["C",[605,248+i*6],[695,443+i*5],[929,446+i*4]]],{stroke:"#D0E1C4",strokeWidth:.8,opacity:.18+i*.025})),
 // Deliberate broken reflection streaks instead of a uniform outline.
 ...[[120,249,63],[257,309,41],[365,372,54],[535,293,45],[663,379,66],[806,456,79]].map(([x,y,w],i)=>P("glint"+i,[["M",[x,y]],["Q",[x+w*.55,y-3],[x+w,y]]],{stroke:"#E2D7A1",strokeWidth:1.6,opacity:.52})),
 P("route1",first,{stroke:"#F6F1D7",strokeWidth:3.4,dash:[5,8],refs:["given"]}),
 P("route2",second,{stroke:"#F6F1D7",strokeWidth:3.4,dash:[5,8],refs:["given"]}),
 // Trace the very same route, synchronized with boat position. This is a narrative encoding, not distance or time data.
 P("progress1",first,{stroke:"#FFD080",strokeWidth:5,refs:["given"]}),
 P("progress2",second,{stroke:"#FFD080",strokeWidth:5,refs:["given"]}),
 // Dock endpoints are recognizable signs of origin and destination, not extra stops.
 P("dock-start",[["M",[111,181]],["L",[150,220]]],{stroke:"#6A503F",strokeWidth:14}),
 ...[0,1,2,3].map(i=>P("plank"+i,[["M",[108+i*9,190+i*9]],["L",[120+i*9,178+i*9]]],{stroke:"#D8BF94",strokeWidth:1.1})),
 P("dock-end",[["M",[835,435]],["L",[877,473]]],{stroke:"#795D45",strokeWidth:12}),
 E("bend-ring",[480,340],[11,11],{stroke:"#F4E4B9",strokeWidth:2.5}),
 E("harbour-ring",[835,435],[13,13],{stroke:"#F4E4B9",strokeWidth:2.5}),
 // Labels sit above the landscape but outside the route.
 T("origin-label",56,140,210,36,"01  Departure",24,{font:"mono",weight:"bold"}),
 T("bend-label",350,415,260,38,"02  The bend",24,{font:"mono",weight:"bold",align:"center"}),
 T("dest-label",735,506,212,39,"03  Arrival",24,{font:"mono",weight:"bold",align:"right"}),
 boat,
 T("kicker",44,26,912,29,"A FICTIONAL JOURNEY  /  ONE MESSAGE",22,{font:"mono",tracking:.04}),
 T("hero",42,60,916,69,"A message across the water",57,{font:"serif",weight:"bold"}),
 P("rule",[["M",[44,131]],["L",[956,131]]],{stroke:"#7A9386",strokeWidth:1}),
 P("bottom-rule",[["M",[44,571]],["L",[956,571]]],{stroke:"#7A9386",strokeWidth:1}),
 T("note",45,582,910,50,"Gold traces the journey. The landscape is imaginary.",24,{font:"serif",italic:true,align:"center"})
];
const ids=marks.map(m=>m.id??m.element.id);
export const artboard={title:"One fictional paper boat journey",summary:"A paper boat leaves the first bank, passes the bend, and reaches the far shore. The image and timing are illustrative, not geography or a physical simulation.",canvas:{width:1000,height:650},art:{paper:"#F2E7CE",ink:"#173E43",font:"serif",texture:"grain",textureStrength:.06},sources:[source],anchors:{origin:[150,220],bend:[480,340],destination:[835,435]},marks,steps:[
 {title:"Departure",note:"A message leaves the first bank.",show:ids.filter(id=>!["bend-label","dest-label","bend-ring","harbour-ring","progress2"].includes(id)),moves:[{id:"boat",x:118,y:204}]},
 {title:"The bend",note:"The same boat passes the bend.",show:ids.filter(id=>!["dest-label","harbour-ring"].includes(id)),moves:[{id:"boat",x:448,y:324}]},
 {title:"Arrival",note:"It reaches the opposite shore.",show:ids,moves:[{id:"boat",x:803,y:419}]}
]};
export const story={voice:"silent",semantic:{timings:[0,2.4,4.8,6.5],events:[
 {step:0,at:"A message",id:"boat",action:"follow",path:"route1",continuous:true,duration:2.4,ease:"smooth"},
 {step:0,at:"A message",id:"progress1",action:"trace",duration:2.4,ease:"smooth"},
 {step:1,at:"The same",id:"boat",action:"follow",path:"route2",continuous:true,duration:2.4,ease:"smooth"},
 {step:1,at:"The same",id:"progress2",action:"trace",duration:2.4,ease:"smooth"}
]}};
