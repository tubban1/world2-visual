// Same explicitly supplied proposition, independently composed in three directions.
const common={title:"Learning through feedback",summary:"Try an approach, observe what happens, refine the approach. This is a conceptual learning cycle, not empirical data.",canvas:{width:1000,height:620},style:"clean",sources:[{id:"given",label:"Supplied concept",excerpt:"Try an approach, observe what happens, refine the approach."}]};
const text=(id,x,y,w,h,text,size,extra={})=>({kind:"text",id,x,y,w,h,text,size,...extra});
const part=(id,x,y,w,h,extra)=>({id,kind:"particles",x,y,w,h,label:"Decorative particle current",count:180,velocity:{type:"vortex",pull:.07},colors:["#F2C686","#A7C7FF","#78DBD2"],radius:2.5,speed:.45,trail:8,...extra});
const brush=(id,x,y,w,h,points,color,width,extra={})=>({id,kind:"brush",x,y,w,h,label:"Decorative ink stroke",points:points.map(([a,b,p])=>({at:[a,b],pressure:p})),color,width,wetness:.7,grain:.7,...extra});
const fig=(id,x,y,expression,arms)=>({id,kind:"figure",x,y,w:160,h:240,label:"Illustrated learner",skin:"#F4C49B",clothing:"#EDAA5D",ink:"#302942",hair:"#543B35",hairStyle:"bob",expression,arms,feet:[[30,90],[70,90]]});
const bubble=(id,x,y,content)=>({id,kind:"bubble",x,y,w:260,h:90,text:content,paper:"#FFF9EA",ink:"#302942",tail:"bottom",size:23,refs:["given"]});
const fact=(id,x,y,w,h,t,size=25)=>text(id,x,y,w,h,t,size,{weight:"bold",refs:["given"]});
export const cosmos={...common,art:{paper:"#091326",ink:"#E9F3F4",font:"system",texture:"dot"},elements:[
 part("current",238,130,524,424,{count:210,velocity:{type:"vortex",pull:.06,center:[50,50]},speed:.5}),
 {id:"orbit",kind:"field",x:236,y:120,w:528,h:440,label:"Decorative orbital lines",field:{type:"orbit",turns:1.15,inner:.2,eccentricity:.9,twist:.6},lines:24,colors:["#143B63","#435D93","#9E805D"],opacity:.48,taper:.3,stroke:1},
 text("kicker",45,24,900,30,"FEEDBACK / A LEARNING CYCLE",18,{lettering:{tracking:.18}}),
 text("title",45,64,910,74,"A cycle of discovery",53,{weight:"bold",lettering:{tracking:.025}}),
 fact("try",42,210,230,42,"01   TRY"),
 fact("observe",755,315,220,45,"02  OBSERVE"),
 fact("refine",42,458,230,45,"03   REFINE"),
 text("foot",45,571,900,30,"Conceptual illustration · the particle trajectories are decorative",17)
]};
export const ink={...common,art:{paper:"#F6F0E2",ink:"#293D37",font:"serif",texture:"grain",textureStrength:.07},elements:[
 brush("circle",302,155,390,380,[[90,35,.35],[81,13,.65],[57,2,.9],[28,9,1],[9,34,.87],[3,59,.78],[21,83,.6],[46,96,.48],[75,84,.23],[92,63,.1]],"#35483E",76,{wetness:.84,grain:.76}),
 brush("sweep",327,190,340,315,[[12,63,.1],[23,44,.65],[45,36,1],[73,44,.7],[90,66,.15]],"#A48B55",42,{wetness:.65,grain:.8}),
 text("kicker",48,28,900,35,"THE ART OF LEARNING",19,{lettering:{tracking:.16}}),
 text("title",48,75,900,85,"The unfinished circle",56,{weight:"bold"}),
 fact("try",56,235,230,48,"01  Try an approach",24),
 fact("observe",718,322,250,75,"02  Observe what happens",23),
 fact("refine",56,450,270,58,"03  Refine the approach",24),
 text("foot",48,570,900,32,"Conceptual illustration · brushwork is decorative",19)
]};
export const comic={...common,art:{paper:"#FFF2DC",ink:"#302942",font:"system",texture:"grain",textureStrength:.035},elements:[
 text("title",42,22,916,75,"TRY!  OBSERVE!  REFINE!",50,{weight:"bold",lettering:{tracking:.02,fill:"#302942",shadow:{color:"#E8A44C",x:2,y:3}}}),
 ...[0,1,2].map(i=>({id:"panel"+i,kind:"vector",x:35+i*312,y:112,w:306,h:430,commands:[{op:"M",to:[1,1]},{op:"L",to:[99,1]},{op:"L",to:[99,99]},{op:"L",to:[1,99]},{op:"Z"}],fill:"solid",stroke:3,paint:{type:"linear",from:[0,0],to:[100,100],stops:[{at:0,color:["#F8D477","#CDE6DF","#E4D8F5"][i]},{at:1,color:"#FFF8E7"}]}})),
 bubble("b1",58,140,"Let's try an approach."),bubble("b2",370,140,"What happened?"),bubble("b3",682,140,"Now refine it."),
 fig("f1",108,242,"smile",[[0,10],[95,60]]),fig("f2",420,242,"curious",[[5,45],[90,0]]),fig("f3",732,242,"smile",[[4,8],[97,10]]),
 text("caption1",50,494,270,32,"01   TRY",22,{align:"center",weight:"bold"}),text("caption2",362,494,270,32,"02   OBSERVE",22,{align:"center",weight:"bold"}),text("caption3",674,494,270,32,"03   REFINE",22,{align:"center",weight:"bold"}),
 text("foot",42,570,916,30,"Fictional dialogue illustrating the supplied learning cycle",18)
]};
export const expressiveCases={cosmos,ink,comic};
