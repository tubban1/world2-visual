const source={id:"given",label:"Illustrative source",excerpt:"A 15, B 35, C 25; intervals [10,20], [27,43], [19,31]."};
export const series={id:"obs",type:"series",label:"Three observations",unit:"units",status:"illustrative",ordered:true,refs:["given"],rows:[{id:"a",label:"A",value:15},{id:"b",label:"B",value:35},{id:"c",label:"C",value:25}]};
export const interval={...series,id:"range",rows:series.rows.map((r,i)=>({...r,interval:[[10,20],[27,43],[19,31]][i]}))};
export const network={id:"net",type:"network",label:"Supplied relations",status:"illustrative",directed:true,refs:["given"],nodes:[{id:"a",label:"Input"},{id:"b",label:"Review"},{id:"c",label:"Revision"},{id:"d",label:"Delivery"}],edges:[{from:"a",to:"b"},{from:"b",to:"c"},{from:"c",to:"b"},{from:"b",to:"d"}]};
const base={title:"Illustrative data art",summary:"Synthetic data, no real outcome or inference.",style:"clean",canvas:{width:1000,height:620},sources:[source]};
const text=(id,x,y,w,h,text,size=24,extra={})=>({id,kind:"text",x,y,w,h,text,size,...extra});
const data=(id,d,mapping,extra={})=>({id,kind:"dataArt",x:38,y:124,w:924,h:446,label:d.label,dataset:d.id,mapping,colors:["#80D8D2","#EABF79","#85A8E9"],...extra});
const material=(id,x,y,w,h,material,color,highlight,shadow,extra={})=>({id,kind:"material_surface",x,y,w,h,label:material,material,color,highlight,shadow,grain:.8,gloss:.85,...extra});
const dark={paper:"#111D30",ink:"#F4F1E3",font:"system",texture:"dot"},light={paper:"#F3EDDC",ink:"#263A33",font:"serif",texture:"grain"};
export const mappings=Object.fromEntries([["trend_flow",series],["value_topography",series],["uncertainty_ink",interval],["network_constellation",network],["particle_count",series]].map(([mapping,d])=>[mapping,{...base,art:mapping==="uncertainty_ink"||mapping==="value_topography"?light:dark,datasets:[d],sources:[mapping==="network_constellation"?{...source,excerpt:"Input to Review; Review to Revision; Revision to Review; Review to Delivery."}:source],elements:[text("title",42,24,920,80,{trend_flow:"The current of observations",value_topography:"A landscape of values",uncertainty_ink:"What we know, what we do not",network_constellation:"A constellation of relationships",particle_count:"A living mosaic of quantities"}[mapping],46,{weight:"bold"}),data("art",d,mapping,{colors:mapping==="uncertainty_ink"||mapping==="value_topography"?["#3D6759","#A67B42","#4C6D87"]:["#80D8D2","#EABF79","#85A8E9"]}),text("foot",42,580,920,32,"ILLUSTRATIVE  /  exact values and evidence available in the work",18)]}]));
export const materialScene={...base,title:"A workshop of ideas",summary:"Illustrated workshop, with material studies and an imaginary learner; not a real location.",art:light,sources:[],elements:[
text("title",38,22,920,78,"Ideas take shape",53,{weight:"bold",lettering:{tracking:.02,motion:{type:"wave",amplitude:4}}}),
{id:"studio",kind:"sceneGroup",x:40,y:125,w:560,h:420,label:"Illustrated workshop",parts:[
{id:"wall",kind:"rect",role:"environment",x:0,y:0,w:100,h:100,color:"#E4D9C4",radius:2},
{id:"window",kind:"rect",role:"environment",x:8,y:9,w:30,h:35,color:"#91B1BA",stroke:"#567177",strokeWidth:2,radius:3},
{id:"pane",kind:"rect",role:"object",x:22,y:9,w:1,h:35,color:"#F8F4E5"},
{id:"desk",kind:"rect",role:"object",x:15,y:70,w:80,h:12,color:"#8C6046",radius:1},
{id:"leg",kind:"rect",role:"object",x:20,y:80,w:4,h:20,color:"#604B3B"},
{id:"leg2",kind:"rect",role:"object",x:85,y:80,w:4,h:20,color:"#604B3B"},
{id:"learner",kind:"actor",role:"actor",x:12,y:28,w:41,h:70,label:"Curious learner",skin:"#F0C7A0",clothing:"#647A8B",ink:"#333034",hair:"#503A30",expression:"curious",arms:[[5,50],[96,0]],feet:[[30,80],[70,80]]},
{id:"book",kind:"rect",role:"object",x:57,y:62,w:26,h:10,color:"#547E72",stroke:"#384A40",strokeWidth:1,radius:2},
{id:"lamp",kind:"vector",role:"object",x:70,y:15,w:24,h:45,color:"#B68B43",commands:[{op:"M",to:[0,45]},{op:"L",to:[30,0]},{op:"L",to:[70,0]},{op:"L",to:[100,45]},{op:"L",to:[53,45]},{op:"L",to:[53,90]},{op:"L",to:[84,90]},{op:"L",to:[84,100]},{op:"L",to:[16,100]},{op:"L",to:[16,90]},{op:"L",to:[47,90]},{op:"L",to:[47,45]},{op:"Z"}]}
]},
{id:"bubble",kind:"bubble",x:310,y:148,w:270,h:90,text:"What if we try another material?",paper:"#FFF9EE",ink:"#302942",tail:"left",size:20},
...[
["ink","#4B665A","#C2D0BD","#263D35"],["silk","#AC6049","#F7CBA4","#683B42"],["metal","#9AA6A9","#F9F6EA","#46525C"],["paper","#D0B893","#FFF6DE","#A89476"]].flatMap(([m,c,h,s],i)=>[material(m,640+(i%2)*170,136+Math.floor(i/2)*204,145,155,m,c,h,s,{shape:"ellipse",angle:65}),text("label"+i,640+(i%2)*170,296+Math.floor(i/2)*204,145,33,m.toUpperCase(),18,{align:"center",weight:"bold"})]),
text("foot",40,575,920,32,"An imaginary workspace · procedural material approximations",19)]};
export const directed={title:"Three observations",summary:"Illustrative values only.",dataset:series,sources:[source],preference:"auto"};
