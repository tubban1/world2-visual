// Fixed, developer-authored stress corpus. Not a held-out or independent authoring study.
// Every task is rendered through the real World2 typed grammar. No arbitrary HTML/SVG or external assets.
const themes=[
["#F3EDE0","#233F39","#B46B46","#B3C5B3","#7F8C73"],
["#142A39","#F4E9D3","#E0A35E","#3D777C","#9EC6BF"],
["#F8F2EB","#382E46","#C95C68","#DBB9A2","#77698F"],
["#EDECE4","#263C4B","#D38E32","#9EBDC3","#627F8D"]
];
const T=(id,x,y,w,h,text,size=27,opts={})=>({id,kind:"text",box:[x,y,w,h],text:String(text),size,font:"serif",...opts});
const R=(id,x,y,w,h,fill,opts={})=>({id,kind:"rect",box:[x,y,w,h],fill,...opts});
const E=(id,x,y,rx,ry,fill,opts={})=>({id,kind:"ellipse",center:[x,y],radii:[rx,ry],fill,...opts});
const P=(id,points,stroke,strokeWidth=3,opts={})=>({id,kind:"path",commands:points.map((p,i)=>[i?"L":"M",p]),stroke,strokeWidth,...opts});
const poly=(id,points,fill,opts={})=>({id,kind:"path",commands:[...points.map((p,i)=>[i?"L":"M",p]),["Z"]],fill,...opts});
const curve=(id,commands,fill,stroke,strokeWidth=3,opts={})=>({id,kind:"path",commands,...(fill?{fill}:{}),...(stroke?{stroke,strokeWidth}:{}),...opts});
const N=element=>({kind:"native",element});
const seedTitles={B01:"Library lending",B02:"Water filtration",B03:"Garden allocation",B04:"Collaboration network",B05:"Seed to flower",B06:"Overlapping estimates",B07:"Idealized lever",B08:"Archive collections",B09:"Apartment adjacency",B10:"Sunday bread",B11:"Token allocation",B12:"Visitors over time",E090:"Three cubes",E024:"Winter light on folded paper",E025:"Nocturnal botanical garden",E026:"Memory of a storm at sea",E027:"Migrating flock",E028:"A woven landscape",E029:"Distant imaginary planet",E030:"Meditation on silence"};const titleOf=t=>seedTitles[t.id]??t.prompt.split(":")[0].replace(/^Illustrative /,"").slice(0,75);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const ids=marks=>marks.map(m=>m.kind==="native"?m.element.id:m.id);
const V=(id,label,min,max,step,initial,unit)=>({id,label,min,max,step,initial,...(unit?{unit}:{})});
const val=value=>({kind:"value",value}),vr=id=>({kind:"variable",id});
const formula=(id,label,op,a,b,unit)=>({id,label,op,a,b,...(unit?{unit}:{}),decimals:0});
const binding=(element,value,prefix="",suffix="")=>({element,field:"text",value,prefix,suffix});
const repeat=(id,x,y,w,h,count,label,unit,color,cols,rows,shape="rect")=>N({id,kind:"repeat",x,y,w,h,count,label,unit,role:"count",glyph:{shape,aspect:shape==="rect"?.72:1,...(shape==="rect"?{radius:.1}:{})},arrangement:{type:"lattice",columns:cols,rows},appearance:{colors:[color],size:.26}});
const field=(id,x,y,w,h,f,colors,lines=30,stroke=1.4)=>N({id,kind:"field",x,y,w,h,label:"Decorative field",field:f,lines,colors,stroke,opacity:.82});
const make=(t,i)=>{
 const p=themes[i%themes.length],[paper,ink,accent,soft,second]=p;
 const base=(marks,title=titleOf(t),note="")=>({title,summary:t.prompt.slice(0,600),canvas:{width:960,height:640},art:{paper,ink,font:"serif",texture:"grain",textureStrength:.025,seed:i+1},marks:[...(note?[T("kicker",44,24,872,35,note,18,{font:"system",weight:"bold",tracking:.08})]:[]),...marks],sources:[{id:"brief",label:"Illustrative benchmark brief",excerpt:t.prompt.slice(0,700)}]});
 const heading=(s)=>T("heading",44,65,872,62,s,42,{weight:"bold"});
 const foot=(s)=>T("foot",44,574,872,50,s,23);
 const story=(marks,groups,notes,title=titleOf(t),note="CONCEPTUAL · NOT TO SCALE")=>{
  const a=base(marks,title,note),staticIds=ids(a.marks).filter(id=>!groups.some(g=>g.includes(id)));
  a.steps=groups.map((g,k)=>({title:notes[k].slice(0,100),note:notes[k],show:[...staticIds,...g]}));
  return {artboard:a,story:{voice:"silent",direction:"cinematic"}};
 };
 if(t.domain==="information"){
  if(t.id==="B01"||/^B0(1[3-9]|20)$/.test(t.id)){
   let data=t.id==="B01"?[["poetry",18],["science",31],["history",24]]:t.invariants.filter(x=>/^[\w ]+=\d+$/.test(x)).map(x=>{const [a,b]=x.split("=");return [a,+b]});
   const maximum=Math.max(...data.map(x=>x[1])),largest=data.filter(x=>x[1]===maximum).map(x=>cap(x[0])).join(" and "),title=t.id==="B01"?"Borrowed books":titleOf(t);
   const marks=[heading(title)];
   // Alternating magnitude, equal-unit mosaic and aligned dot scale, deliberately distinct geometries.
   if(i%3===0){
    data.forEach(([l,n],j)=>{const y=202+j*120;marks.push(T("label"+j,52,y-16,205,50,cap(l),28),P("track"+j,[[275,y+12],[795,y+12]],soft,3),...(n?[P("bar"+j,[[275,y+12],[275+520*n/maximum,y+12]],j===data.findIndex(x=>x[1]===maximum)?accent:second,28)]:[]),T("value"+j,818,y-15,100,54,n,33,{align:"right",weight:"bold"}))});
   }else if(i%3===1){
    data.forEach(([l,n],j)=>{const x=44+j*296;marks.push(R("panel"+j,x,163,278,370,j===1?soft:paper,{stroke:second,strokeWidth:1}),T("cat"+j,x+10,175,258,50,cap(l),28,{align:"center"}),repeat("units"+j,x+12,233,254,279,n,l,"units",n===maximum?accent:second,Math.ceil(maximum/5),5,i%2?"ellipse":"rect"))});
   }else{
    data.forEach(([l,n],j)=>{const y=210+j*112;marks.push(T("label"+j,44,y-18,215,44,cap(l),26),P("axis"+j,[[278,y],[826,y]],second,2,{opacity:.45}),E("dot"+j,278+548*n/maximum,y,14,14,n===maximum?accent:second),T("value"+j,800,y+22,110,43,n,29,{align:"right",weight:"bold"}))});
   }
   marks.push(foot(largest+(data.filter(x=>x[1]===maximum).length>1?" share the largest count.":" leads with "+maximum+".")));
   return {artboard:base(marks,title,"ILLUSTRATIVE DATA")};
  }
  const vals=t.id==="B06"?[[20,15,25],[23,19,27]]:t.invariants.slice(0,2).map(x=>x.split("=")[1].split(",").map(Number)),labels=t.id==="B06"?["X","Y"]:["A","B"],lo=Math.min(...vals.map(v=>v[1])),hi=Math.max(...vals.map(v=>v[2])),left=206,right=895,scale=x=>left+(x-lo)/(hi-lo)*(right-left);
  const overlap=[Math.max(...vals.map(v=>v[1])),Math.min(...vals.map(v=>v[2]))],marks=[heading("A range, not a certainty")];
  if(overlap[0]<overlap[1])marks.push(R("overlap",scale(overlap[0]),160,scale(overlap[1])-scale(overlap[0]),340,soft,{opacity:.38}));
  vals.forEach(([mid,a,b],j)=>{const y=245+j*170;marks.push(T("name"+j,50,y-25,135,50,labels[j],35),P("range"+j,[[scale(a),y],[scale(b),y]],j?second:accent,8),P("left"+j,[[scale(a),y-15],[scale(a),y+15]],ink,2),P("right"+j,[[scale(b),y-15],[scale(b),y+15]],ink,2),E("point"+j,scale(mid),y,13,13,j?second:accent),T("exact"+j,205,y+26,690,46,mid+"   ["+a+"–"+b+"]",30,{align:"center"}))});
  marks.push(foot(overlap[0]<=overlap[1]?"Intervals overlap. No significance conclusion.":"Intervals do not overlap. No significance conclusion."));
  return {artboard:base(marks,titleOf(t),"ILLUSTRATIVE ESTIMATES · SHARED SCALE")};
 }
 if(t.domain==="data"||(t.domain==="motion"&&t.id==="B12")||t.id==="E099"){
  let nums=t.id==="B12"?[8,12,9]:t.id==="E099"?[10,14,13]:t.invariants.filter(x=>/^period \d+=/.test(x)).map(x=>+x.split("=")[1]);
  if(t.mode==="brief"){nums=t.invariants.find(x=>x.startsWith("observations=")).split("=")[1].split(",").map(Number);const min=Math.min(...nums),max=Math.max(...nums),count={};const marks=[heading(titleOf(t)),P("axis",[[110,492],[855,492]],ink,2)];nums.forEach((v,j)=>{const x=110+(v-min)/(max-min||1)*745,y=442-((count[v]??0)*58);count[v]=(count[v]??0)+1;marks.push(E("obs"+j,x,y,21,21,accent),T("value"+j,x-27,y-47,54,29,v,20,{align:"center",weight:"bold"}))});marks.push(foot("Eight observations · repeated values remain visible."));return {artboard:base(marks,titleOf(t),"ILLUSTRATIVE SAMPLE · EACH DOT IS ONE OBSERVATION")};}
  const max=Math.max(...nums,1),pts=nums.map((v,j)=>[135+j*690/(nums.length-1),465-v/max*278]),marks=[heading(t.id==="E099"?"Visitors through three months":titleOf(t)),P("axis",[[100,465],[870,465]],ink,2)];
  const groups=[],notes=[];nums.forEach((v,j)=>{const [x,y]=pts[j];marks.push(P("guide"+j,[[x,465],[x,y]],soft,4),E("dot"+j,x,y,17,17,j===nums.length-1?accent:second),T("value"+j,x-65,y-65,130,48,v,32,{align:"center",weight:"bold"}),T("period"+j,x-65,485,130,40,t.id==="E099"?["Jan","Feb","Mar"][j]:"Period "+(j+1),21,{align:"center"}));if(j)marks.push(P("line"+j,[pts[j-1],pts[j]],accent,6));groups.push(ids(marks).filter(k=>!["heading","axis"].includes(k)));notes.push((t.id==="E099"?["Jan","Feb","Mar"][j]:"Period "+(j+1))+": "+v+". "+(j?(v>nums[j-1]?"Higher than the prior period.":v<nums[j-1]?"Lower than the prior period.":"Unchanged."):"First supplied observation."))});
  return story(marks,groups,notes,titleOf(t),"ILLUSTRATIVE DATA · NO INFERRED CAUSE");
 }
 if(t.domain==="knowledge"||t.domain==="space"&&t.id!=="E090"){
  const marks=[heading(t.domain==="knowledge"?"Connections, not assumptions":titleOf(t))];let edges=[],nodes=[],hier=t.id==="B08",inside=t.id==="B073",support=t.id==="B076";
  if(t.id==="B04")edges=[["A","B"],["B","C"],["A","D"]];
  else if(hier)edges=[["Maps","Coastal"],["Maps","Inland"],["Letters","Personal"],["Letters","Official"]];
  else if(t.domain==="knowledge")edges=t.invariants.filter(x=>/^[A-Z]-[A-Z]$/.test(x)).map(x=>x.split("-"));
  else if(t.id==="B09")edges=[["Entrance","Hall"],["Hall","Bedroom"],["Hall","Kitchen"]];
  else edges=t.invariants.filter(x=>/ to | inside | supports /.test(x)).map(s=>s.split(/ to | inside | supports /));
  nodes=[...new Set(edges.flat())];const pos={};
  if(hier){Object.assign(pos,{Maps:[260,220],Letters:[700,220],Coastal:[120,445],Inland:[390,445],Personal:[570,445],Official:[840,445]})}
  else if(inside){Object.assign(pos,{input:[160,330],housing:[480,330],output:[800,330],motor:[480,355]})}
  else if(support){Object.assign(pos,{base:[480,455],stem:[480,330],top:[480,200]})}
  else if(t.domain==="space"&&nodes.length===3){nodes.forEach((n,j)=>pos[n]=[175+j*305,330])}
  else{nodes.forEach((n,j)=>{const a=-Math.PI/2+j*2*Math.PI/nodes.length;pos[n]=[480+320*Math.cos(a),335+156*Math.sin(a)]})}
  if(inside){marks.push(R("housing",360,214,240,230,soft,{stroke:ink,strokeWidth:2}));edges=edges.filter(([a,b])=>a!=="motor");}
  edges.forEach(([a,b],j)=>marks.push(P("edge"+j,[pos[a],pos[b]],second,5)));
  nodes.forEach((n,j)=>{const [x,y]=pos[n];if(inside&&n==="housing"){marks.push(T("name"+j,365,225,230,38,"Housing",25,{align:"center"}));return}const w=t.domain==="space"||hier?Math.min(192,Math.max(100,n.length*13)):84;marks.push(R("node"+j,x-w/2,y-32,w,64,paper,{stroke:j%2?second:accent,strokeWidth:3}),T("name"+j,x-w/2+4,y-22,w-8,47,cap(n),25,{align:"center",weight:"bold"}))});
  marks.push(foot(hier?"Only the supplied collections and children.":support?"Conceptual stack · base supports stem supports top.":t.domain==="space"?"Schematic relationships · not a measured plan.":"Undirected links only · layout is schematic."));
  if(t.mode==="story"){const all=ids(marks);return story(marks,[all.filter(k=>!["edge1","edge2","node2","node3","name2","name3"].includes(k)),all],["Entrance is adjacent to hall.","Hall is adjacent to bedroom and kitchen."],titleOf(t),"IMAGINARY APARTMENT · NO DIMENSIONS")}
  return {artboard:base(marks,titleOf(t),hier?"FICTIONAL HIERARCHY":t.domain==="space"?"IMAGINARY ARRANGEMENT":"ILLUSTRATIVE RELATIONSHIPS")};
 }
 if(t.id==="E090"){
  const nodes=[["red","Red (0,0,0)","negative",0,0,0],["blue","Blue (2,0,0)","neutral",2,0,0],["green","Green (0,0,2)","positive",0,0,2]].map(([id,label,tone,x,y,z])=>({id,label,tone,shape:"box",solid:"box",x,y,z,color:({red:"#E65C55",blue:"#447ED3",green:"#41A66E"})[id],dimensions:[1,1,1],material:"matte"}));
  return {artboard:base([heading("Three dimensionless cubes"),N({id:"space",kind:"engine",x:65,y:150,w:830,h:398,scene:{type:"space",coordinates:"world",title:"Spatial assembly · coordinates as supplied",nodes,edges:[],axes:true}}),foot("Edge length 1 · supplied coordinates, no physical unit.")],"Three cubes","CONCEPTUAL 3D ASSEMBLY")};
 }
 if(t.domain==="interaction"||t.id==="E095"){
  let total,a,b;
  if(t.id==="B03"){total=12;a="Planted";b="Unplanted"}else if(t.id==="B11"){total=20;a="A";b="B"}else if(t.id==="E095"){total=30;a="Destination";b="Source"}else{const m=t.prompt.match(/total (\d+)\. Adjust integer (.*?) from 0 to \d+; (.*?) =/);[,total,a,b]=m;total=+total;a=cap(a);b=cap(b)}
  const init=Math.floor(total/2),cols=Math.ceil(Math.sqrt(total*1.3)),rows=Math.ceil(total/cols);
  const marks=[heading(titleOf(t)),R("bg-a",45,158,420,370,soft,{opacity:.48}),R("bg-b",495,158,420,370,soft,{opacity:.23}),T("cat-a",61,175,388,45,a,32,{align:"center"}),T("cat-b",511,175,388,45,b,32,{align:"center"}),repeat("a",61,228,388,285,init,a,"units",accent,cols,rows,i%2?"ellipse":"rect"),repeat("b",511,228,388,285,total-init,b,"units",second,cols,rows,i%2?"ellipse":"rect"),foot("Total remains "+total+" units at every setting.")];
  return {artboard:base(marks,titleOf(t),"HYPOTHETICAL · CHANGE THE INPUT"),explorer:{variables:[V("n",a,0,total,1,init)],formulas:[formula("remaining",b,"subtract",val(total),vr("n"))],bindings:[{element:"a",field:"repeatCount",value:"n"},{element:"b",field:"repeatCount",value:"remaining"}],assumptions:["Total stays fixed at "+total+"."]}};
 }
 if(t.domain==="simulation"||t.id==="B07"){
  let variables,formulas,bind,marks;
  if(t.id==="B07"){
   variables=[V("d","Distance",1,5,1,2,"m")];formulas=[formula("torque","Torque","multiply",val(10),vr("d"),"N·m")];bind=[binding("result","torque",""," N·m"),binding("distance","d","d = "," m")];marks=[heading("Torque is force × distance"),P("beam",[[120,310],[840,310]],second,24),poly("pivot",[[460,315],[520,435],[400,435]],accent),P("force",[[775,180],[775,285]],ink,8),poly("arrow",[[755,266],[795,266],[775,302]],ink),T("f",690,133,170,46,"10 N",30,{align:"center"}),T("distance",120,350,300,50,"d = 2 m",29),T("result",545,416,360,110,"20 N·m",52,{weight:"bold",align:"center"}),foot("Idealized schematic · distance shown numerically.")];
  }else if(t.id==="E091"){
   variables=[V("w","Width",1,8,1,4),V("h","Height",1,8,1,3)];formulas=[formula("area","Area","multiply",vr("w"),vr("h"))];bind=[binding("width","w","Width: "),binding("height","h","Height: "),binding("result","area",""," square units")];marks=[heading("Area = width × height"),R("square",120,215,335,240,soft,{stroke:second,strokeWidth:3}),T("width",112,463,350,48,"Width: 4",30,{align:"center"}),T("height",120,170,335,42,"Height: 3",27,{align:"center"}),T("result",505,245,385,145,"12 square units",55,{align:"center",weight:"bold"}),foot("Conceptual rectangle · geometry not scaled; labels update.")];
  }else if(t.id==="E092"){
   variables=[V("c","Monthly contribution",0,100,10,50),V("m","Months",1,12,1,6)];formulas=[formula("total","Total savings","multiply",vr("c"),vr("m"))];bind=[binding("input-a","c","Contribution: "),binding("input-b","m","Months: "),binding("result","total")];marks=[heading("Savings without interest"),E("circle",300,328,151,151,soft),E("inner",300,328,111,111,paper),T("input-a",110,247,380,58,"Contribution: 50",29,{align:"center"}),T("input-b",110,318,380,58,"Months: 6",29,{align:"center"}),T("result",515,234,380,160,"300",93,{align:"center",weight:"bold"}),T("label",515,410,380,52,"Total savings",29,{align:"center"}),foot("Hypothetical · simple multiplication · no interest.")];
  }else if(t.id==="E093"){
   variables=[V("t","Time",0,10,1,5,"s")];formulas=[formula("distance","Distance","multiply",val(20),vr("t"),"m")];bind=[binding("result","distance",""," m"),binding("time","t",""," s")];marks=[heading("Distance = speed × time"),P("road",[[85,367],[875,367]],second,16),...Array.from({length:6},(_,j)=>P("tick"+j,[[100+150*j,350],[100+150*j,382]],paper,3)),T("speed",70,185,360,100,"20 m/s",52,{weight:"bold"}),T("time",70,281,360,58,"5 s",32),T("result",490,185,410,135,"100 m",65,{weight:"bold",align:"center"}),foot("Fixed hypothetical speed · distance label responds to time.")];
  }else{
   variables=[V("n","Batches",1,5,1,2)];formulas=[formula("flour","Flour","multiply",val(100),vr("n"),"g"),formula("water","Water","multiply",val(50),vr("n"),"g")];bind=[binding("flour","flour",""," g"),binding("water","water",""," g"),binding("batch","n","Batches: ")];marks=[heading("One recipe, any batch count"),poly("sack",[[125,230],[360,230],[410,458],[75,458]],soft,{stroke:second,strokeWidth:2}),curve("jug",[["M",[580,225]],["L",[805,225]],["L",[785,455]],["L",[600,455]],["Z"]],paper,second,4),T("flour",80,300,325,90,"200 g",54,{align:"center",weight:"bold"}),T("water",575,300,235,90,"100 g",48,{align:"center",weight:"bold"}),T("labels",90,480,780,42,"Flour                                 Water",29,{align:"center"}),T("batch",44,570,872,45,"Batches: 2",26,{align:"center"})];
  }
  return {artboard:base(marks,titleOf(t),"IDEALIZED MODEL · LIVE VALUES"),explorer:{variables,formulas,bindings:bind,assumptions:["Illustrative model; only supplied relationships are asserted."]}};
 }
 if(t.id==="E096"||t.id==="E100"){
  const marks=t.id==="E096"?[heading("The square curve"),N({id:"equation",kind:"math",x:70,y:148,w:360,h:120,tex:"y=x^2",label:"y = x squared",size:56}),N({id:"curve",kind:"function",x:420,y:155,w:480,h:360,plot:{family:"polynomial",domain:[0,1],range:[0,1],label:"y=x²",a:1,b:0,c:0}}),T("note",62,310,320,140,"From x = 0 to x = 1",32),foot("Formula and curve show the same relationship.")]:[heading("Torque = force × distance"),P("beam",[[100,305],[860,305]],second,22),poly("pivot",[[260,320],[320,420],[200,420]],accent),P("force",[[800,155],[800,285]],ink,8),poly("force-arrow",[[783,267],[817,267],[800,294]],ink),T("force-label",680,128,220,42,"10 N",29,{align:"center"}),T("d",375,350,360,60,"2 m",33,{align:"center"}),N({id:"equation",kind:"math",x:150,y:455,w:660,h:100,tex:"\\tau=10\\,\\mathrm{N}\\times 2\\,\\mathrm{m}=20\\,\\mathrm{N}\\cdot\\mathrm{m}",label:"Torque is 20 N m",size:39})];
  return story(marks,t.id==="E096"?[["heading","equation","note"],ids(marks)]:[ids(marks).filter(x=>x!=="equation"),ids(marks) ],t.id==="E096"?["Read the formula.","Follow the curve between zero and one."]:["A ten-newton force acts at a two-meter distance.","The idealized torque is twenty newton-meters."],titleOf(t),"IDEALIZED EXPLANATION");
 }
 // Original conceptual illustrations: domain-specific marks, not generic flow cards.
 const marks=[], groups=[], notes=[];
 const add=(...ms)=>marks.push(...ms), stage=(label,ms)=>{add(...ms);groups.push(ids(ms));notes.push(label)};
 const book=(id,x,y,w,h,c)=>[poly(id+"l",[[x,y],[x+w/2,y+12],[x+w/2,y+h],[x,y+h-12]],c,{stroke:ink,strokeWidth:2}),poly(id+"r",[[x+w/2,y+12],[x+w,y],[x+w,y+h-12],[x+w/2,y+h]],soft,{stroke:ink,strokeWidth:2})];
 const person=(id,x,y,c)=>[E(id+"head",x,y,31,35,accent),curve(id+"body",[["M",[x-48,y+127]],["Q",[x-65,y+48],[x,y+45]],["Q",[x+65,y+48],[x+48,y+127]],["Z"]],c)];
 const leaf=(id,x,y,dx,dy,c)=>curve(id,[["M",[x,y]],["Q",[x+dx*.08,y+dy*.9],[x+dx,y+dy]],["Q",[x+dx*.9,y+dy*.08],[x,y]],["Z"]],c);
 const cup=(id,x,y,c)=>[curve(id+"b",[["M",[x,y]],["L",[x+155,y]],["Q",[x+145,y+140],[x+77,y+141]],["Q",[x+10,y+140],[x,y]],["Z"]],c),E(id+"rim",x+77,y,77,13,soft,{stroke:ink,strokeWidth:2}),curve(id+"handle",[["M",[x+152,y+25]],["C",[x+230,y-5],[x+220,y+98],[x+151,y+92]]],null,ink,7)];
 const envelope=(id,x,y,w,h,c)=>[R(id+"base",x,y,w,h,c,{stroke:ink,strokeWidth:2}),P(id+"flap",[[x,y],[x+w/2,y+h*.62],[x+w,y]],ink,3)];
 if(t.domain==="art"){
  add(heading(t.id==="B10"?"Sunday bread":titleOf(t)));
  if(["B10","B078","B083"].includes(t.id)){
   add(E("table",480,430,374,105,second),...person("p1",220,235,ink),...person("p2",480,205,second),...person("p3",740,245,ink));
   if(t.id==="B10"){add(E("dough",480,424,150,61,soft,{stroke:ink,strokeWidth:2}),curve("hands",[["M",[294,376]],["Q",[365,409],[415,415]],["M",[650,375]],["Q",[586,408],[550,417]]],null,accent,26),P("flour",[[415,403],[548,441]],paper,8));}
   else if(t.id==="B078"){add(E("pot",395,410,65,52,accent),...Array.from({length:7},(_,j)=>P("woven"+j,[[500,381+j*13],[650,381+j*13]],soft,5)),...Array.from({length:6},(_,j)=>P("warp"+j,[[500+j*30,380],[500+j*30,463]],ink,2)));}
   else add(...cup("tea",410,355,accent),curve("steam",[["M",[470,335]],["C",[420,280],[530,290],[480,237]]],null,soft,4));
  }else if(["B079","B081"].includes(t.id)){
   add(...person("left",230,245,second),...person("right",735,245,ink),...book("book",305,338,350,185,accent));
   for(let j=0;j<5;j++)add(P("line"+j,[[340,375+j*19],[615,375+j*19]],ink,1.8));
  }else if(t.id==="B080"){
   add(R("night",60,153,840,380,ink),...Array.from({length:7},(_,j)=>{const x=135+j*115,y=225+45*Math.sin(j*1.8);return E("lamp"+j,x,y,35,50,accent)}),P("wire",[[90,182],[310,165],[530,195],[860,165]],soft,3),...person("gather",435,388,second));
  }else if(t.id==="B082"){
   add(curve("rhythm",[["M",[95,440]],["C",[260,180],[680,530],[865,210]]],null,soft,30,{opacity:.6}),...person("dancer1",355,220,accent),...person("dancer2",620,230,second),P("arms",[[305,335],[480,270],[666,340]],ink,14));
  }else if(t.id==="B084"){
   add(...person("giver",245,220,second),...person("receiver",715,220,ink),curve("exchange",[["M",[320,345]],["Q",[480,420],[640,345]]],null,accent,18),E("seed",480,380,42,24,accent),...Array.from({length:8},(_,j)=>leaf("leaf"+j,480,490,Math.cos(j*Math.PI/4)*120,Math.sin(j*Math.PI/4)*80,soft)));
  }else if(t.id==="E024"){
   add(poly("paper1",[[130,200],[475,165],[790,320],[540,520],[150,460]],soft),poly("paper2",[[130,200],[475,165],[540,520]],paper,{stroke:second,strokeWidth:1}),poly("fold",[[475,165],[790,320],[540,520]],accent,{opacity:.73}),poly("shade",[[540,520],[790,320],[855,491]],ink,{opacity:.3}),E("light",760,190,42,42,accent));
  }else if(t.id==="E025"){
   add(R("dark",60,150,840,390,ink));for(let j=0;j<10;j++){const x=115+j*81,y=510,dy=-120-80*Math.sin(j*.8)**2;add(P("stem"+j,[[x,y],[x+9,y+dy]],soft,3),leaf("leafL"+j,x+5,y+dy*.4,-34,-65,j%2?accent:second),leaf("leafR"+j,x+8,y+dy*.65,31,-53,soft))}
  }else if(t.id==="E026"){
   add(field("waves",65,160,830,350,{type:"wave",cycles:2.5,amplitude:.21,shear:.4},[second,accent,ink],48,2.2),curve("crest",[["M",[80,440]],["C",[280,200],[500,470],[880,225]]],null,ink,9));
  }else if(t.id==="E027"){
   add(field("flock-flow",80,155,800,350,{type:"ribbon",points:[[18,65],[38,18],[63,78],[82,25]],spread:.1,twist:1.3},[second,soft],24,1.8));for(let j=0;j<16;j++){const x=130+j*45,y=365-85*Math.sin(j*.4);add(P("wing"+j,[[x-18,y-12],[x,y],[x+18,y-12]],accent,3.8));}
  }else if(t.id==="E028"){
   for(let j=0;j<18;j++)add(curve("warp"+j,[["M",[70+j*45,160]],["Q",[120+j*39,320],[90+j*43,535]]],null,j%3===0?accent:second,9,{opacity:.8}));
   for(let j=0;j<13;j++)add(curve("weft"+j,[["M",[65,165+j*28]],["C",[300,110+j*32],[600,225+j*23],[895,165+j*28]]],null,j%2?soft:ink,5,{opacity:.8}));
  }else if(t.id==="E029"){
   add(R("sky",55,150,850,390,ink),E("planet",545,345,181,181,second,{paint:undefined}),E("glow",510,315,166,166,soft,{opacity:.3}),curve("ring",[["M",[170,420]],["C",[320,240],[760,250],[870,365]],["C",[770,450],[320,485],[170,420]]],null,accent,16),E("star",180,210,9,9,paper));
  }else{
   add(curve("ink1",[["M",[110,480]],["C",[260,100],[760,510],[840,200]],["C",[590,210],[380,520],[110,480]],["Z"]],ink),curve("ink2",[["M",[210,250]],["C",[450,100],[550,480],[740,430]]],null,accent,18));
  }
  add(foot("Original conceptual illustration · no factual quantities implied."));
  return {artboard:base(marks,titleOf(t),"FICTIONAL / ARTISTIC")};
 }
 // Science and narrative state-specific geometry. Each stage is a distinct visual state.
 if(t.domain==="science"&&["B02","B057"].includes(t.id)){
  add(heading("Two barriers, two particle sizes"),R("water",60,190,840,310,soft),R("mesh",320,200,38,290,second),...Array.from({length:7},(_,j)=>P("meshline"+j,[[320,220+j*40],[358,220+j*40]],ink,2)),T("meshlabel",230,135,250,45,"Coarse mesh",26,{align:"center"}));
  const large=[0,1,2].map(j=>E("large"+j,270,270+j*75,19,19,accent));
  const fine=[R("fine",625,200,32,290,second),...Array.from({length:15},(_,j)=>P("fineline"+j,[[625,210+j*19],[657,210+j*19]],ink,1.7)),T("finelabel",550,135,200,45,"Fine layer",26,{align:"center"}),...Array.from({length:5},(_,j)=>E("smallb"+j,580,240+j*55,7,7,accent))];
  stage("Coarse mesh retains large particles.",[...large,...Array.from({length:5},(_,j)=>E("smalla"+j,130+j*30,245+j*44,7,7,ink))]);stage("The finer layer retains smaller particles.",[...large.map(x=>({...x,id:x.id+"b"})),...fine]);
  if(t.id==="B057"){stage("Water exits after both barriers.",[P("outflow",[[680,345],[865,345]],accent,7),poly("arrow",[[850,328],[850,362],[880,345]],accent)]);groups[2].push(...groups[1]);}
  add(foot("Conceptual mechanism · no measured efficiency."));return story(marks,groups,notes,"Water filtration");
 }
 const kind=t.id;
 const storyName=titleOf(t);
 if(kind==="B05"){add(R("soil",85,448,790,72,second));stage("Seed dropped",[E("seed",480,372,22,15,accent)]);stage("Sprout",[P("stem2",[[480,449],[480,340]],ink,7),leaf("sprout1",480,360,-90,-50,second),leaf("sprout2",480,375,88,-55,accent)]);stage("Flower",[P("stem3",[[480,449],[480,238]],ink,8),leaf("leaf3",480,350,-105,-64,second),leaf("leaf4",480,325,105,-70,second),...Array.from({length:5},(_,j)=>E("petal"+j,480+54*Math.cos(j*1.257),223+54*Math.sin(j*1.257),39,32,accent)),E("center",480,223,33,33,soft)]);return story(marks,groups,["","",""].map((_,i)=>["Seed","Sprout","Flower"][i]),"Seed to flower","FICTIONAL · NO DURATION IMPLIED")}
 add(heading(storyName));
 if(kind==="B053"){stage("Sort paper",[...Array.from({length:6},(_,j)=>R("sheet"+j,240+j*80,220+(j%2)*70,125,165,j%2?soft:paper,{stroke:second,strokeWidth:2}))]);stage("Mix into pulp",[E("bowl",480,390,280,112,second),E("pulp",480,345,240,83,soft),field("stir",250,275,460,150,{type:"orbit",turns:1,inner:.18,eccentricity:.45},[accent,ink],22)]);stage("Form a sheet",[poly("sheet-final",[[215,210],[745,210],[805,480],[155,480]],soft,{stroke:second,strokeWidth:2}),...Array.from({length:10},(_,j)=>P("fiber"+j,[[220,230+j*23],[740,230+j*23]],paper,2))]);}
 else if(kind==="B054"){stage("Spring releases",[field("spring",250,160,460,350,{type:"orbit",turns:3,inner:.1,eccentricity:1},[accent,second],22,3)]);stage("Gear turns",[E("gear",480,335,155,155,second),...Array.from({length:12},(_,j)=>E("tooth"+j,480+154*Math.cos(j*Math.PI/6),335+154*Math.sin(j*Math.PI/6),25,25,accent)),E("hub",480,335,42,42,paper)]);stage("Hand moves",[E("clock",480,330,180,180,soft,{stroke:ink,strokeWidth:3}),P("hand",[[480,330],[572,225]],accent,9),P("hour",[[480,330],[432,280]],ink,12)]);}
 else if(kind==="B055"){add(R("camera",275,200,470,270,second,{stroke:ink,strokeWidth:3}),E("lens",300,335,35,117,soft));stage("Light enters lens",[P("ray1",[[70,245],[300,310]],accent,5),P("ray2",[[70,425],[300,360]],accent,5)]);stage("Light reaches sensor",[P("ray3",[[70,245],[300,310],[710,370]],accent,5),P("ray4",[[70,425],[300,360],[710,300]],accent,5),R("sensor",704,244,22,177,accent)]);stage("Image recorded",[R("image",690,245,45,177,soft),P("img1",[[703,260],[721,345],[703,410]],accent,5)]);}
 else if(kind==="B056"){add(poly("pivot",[[420,350],[540,350],[480,457]],accent));stage("Force applied",[P("beam1",[[150,330],[810,330]],second,22),P("force",[[180,165],[180,300]],ink,7),poly("forcehead",[[160,285],[200,285],[180,320]],ink),R("load1",715,244,90,76,soft)]);stage("Beam pivots",[P("beam2",[[150,390],[810,270]],second,22),R("load2",715,189,90,76,soft)]);stage("Load rises",[P("beam3",[[150,425],[810,235]],second,22),R("load3",715,154,90,76,accent)]);}
 else if(kind==="B058"){add(R("ground",65,492,830,35,soft));stage("Seed detaches",[P("branch",[[220,435],[310,260],[450,210]],second,7),E("seed1",455,245,25,15,accent)]);stage("Travels in wind",[field("wind",100,180,760,280,{type:"wave",cycles:1.2,amplitude:.12,shear:.2},[soft,second],18),E("seed2",520,290,25,15,accent)]);stage("Lands",[E("seed3",740,473,25,15,accent)]);}
 else if(kind==="B059"){add(R("lock",440,206,350,250,second),E("plug",610,335,110,110,soft));stage("Key enters",[E("keyring",200,334,60,60,accent),P("key",[[260,334],[515,334]],accent,24)]);stage("Pins align",[...Array.from({length:5},(_,j)=>R("pin"+j,500+j*50,220,21,80,accent)),P("key2",[[260,334],[640,334]],accent,24)]);stage("Plug turns",[P("turn",[[610,335],[695,275]],accent,24),curve("arc",[["M",[710,350]],["Q",[720,230],[620,220]]],null,ink,5)]);}
 else if(kind==="B060"){add(E("rearwheel",250,370,143,143,soft,{stroke:ink,strokeWidth:3}),E("frontwheel",725,370,143,143,soft,{stroke:ink,strokeWidth:3}),P("frame",[[250,370],[480,375],[395,225],[250,370],[650,230],[725,370]],second,10),E("pedalhub",480,375,62,62,accent));stage("Pedal turns",[P("pedal",[[480,375],[530,422]],ink,10)]);stage("Chain moves",[P("chain",[[250,348],[480,313],[480,437],[250,392],[250,348]],accent,5)]);stage("Wheel turns",[P("spoke",[[250,235],[250,505]],accent,6),P("spoke2",[[115,370],[385,370]],accent,6)]);}
 else if(kind==="B061"){add(R("stage",90,180,780,330,soft),P("floor",[[90,510],[870,510]],ink,5));stage("Curtain opens",[R("leftcurtain",90,180,140,330,accent),R("rightcurtain",730,180,140,330,accent)]);stage("Actor enters",[R("leftc2",90,180,140,330,accent),R("rightc2",730,180,140,330,accent),...person("actor",480,290,second)]);stage("Curtain closes",[R("leftc3",90,180,390,330,accent),R("rightc3",480,180,390,330,second)]);}
 else if(kind==="B062"){stage("Packed",[R("box1",330,230,300,220,soft,{stroke:ink,strokeWidth:3}),P("tape1",[[480,230],[480,450]],accent,18)]);stage("Carried",[...person("carrier",280,220,second),R("box2",375,310,230,150,soft,{stroke:ink,strokeWidth:2}),P("arm",[[315,300],[380,370]],accent,12)]);stage("Delivered",[R("door",570,190,250,325,second),R("box3",360,375,180,140,soft,{stroke:ink,strokeWidth:3}),P("tape3",[[450,375],[450,515]],accent,13)]);}
 else if(kind==="B063"){add(R("paper",195,150,570,390,paper,{stroke:second,strokeWidth:2}));stage("Blank sheet",[E("inkwell",805,485,35,35,ink)]);stage("Ink stroke",[curve("stroke",[["M",[270,460]],["C",[380,150],[600,495],[690,210]]],null,accent,13)]);stage("Finished motif",[curve("motif",[["M",[270,460]],["C",[380,150],[600,495],[690,210]],["C",[480,180],[430,535],[270,460]],["Z"]],ink),curve("detail",[["M",[320,395]],["Q",[450,220],[640,280]]],null,accent,7)]);}
 else if(kind==="B064"){stage("Clay lump",[E("clay",480,375,170,115,accent)]);stage("Shaped bowl",[curve("bowl1",[["M",[270,235]],["Q",[300,500],[480,500]],["Q",[660,500],[690,235]],["Z"]],accent),E("rim1",480,235,210,38,soft,{stroke:ink,strokeWidth:2})]);stage("Fired bowl",[curve("bowl2",[["M",[270,235]],["Q",[300,500],[480,500]],["Q",[660,500],[690,235]],["Z"]],second),E("rim2",480,235,210,38,soft,{stroke:ink,strokeWidth:2}),P("pattern",[[310,365],[395,390],[480,370],[565,390],[650,365]],accent,8)]);}
 else if(kind==="B065"){add(...cup("cup",420,345,second));stage("Empty cup",[E("empty",497,345,69,9,paper)]);stage("Tea poured",[E("tea",497,345,69,9,accent),curve("stream",[["M",[580,170]],["Q",[510,205],[497,335]]],null,accent,14),E("pot",610,175,85,45,soft)]);stage("Cup offered",[E("tea2",497,345,69,9,accent),curve("offering",[["M",[100,430]],["Q",[350,500],[495,480]],["Q",[680,470],[850,440]]],null,accent,22)]);}
 else if(kind==="B066"){add(R("lantern",350,210,260,260,second,{stroke:ink,strokeWidth:4}),P("handle",[[410,210],[410,150],[550,150],[550,210]],ink,7));stage("Unlit lantern",[R("inside",390,245,180,190,ink)]);stage("Flame appears",[R("inside2",390,245,180,190,soft),curve("flame",[["M",[480,265]],["Q",[410,350],[480,418]],["Q",[550,350],[480,265]],["Z"]],accent)]);stage("Light spreads",[E("halo",480,340,300,210,accent,{opacity:.23}),E("lit",480,340,120,110,accent,{opacity:.85})]);}
 else if(["B067","E097"].includes(kind)){stage(kind==="E097"?"Letter folded":"Written",[R("letter",305,180,350,310,paper,{stroke:second,strokeWidth:2}),...Array.from({length:7},(_,j)=>P("textline"+j,[[350,235+j*29],[605,235+j*29]],ink,2))]);stage("Sealed",[...envelope("env",275,225,410,240,soft),E("seal",480,375,26,26,accent)]);stage("Received",[...person("reader",680,235,second),...envelope("env2",190,315,360,205,soft),P("arm",[[625,335],[550,410]],accent,14)]);}
 else if(kind==="B068"){stage("Window opens",[R("window",280,175,400,310,soft,{stroke:ink,strokeWidth:4}),P("pane",[[480,175],[480,485]],ink,6),poly("opened",[[280,175],[400,210],[400,450],[280,485]],second),E("sun",565,260,48,48,accent)]);stage("Table set",[E("table",480,415,320,95,second),E("plate",480,390,125,52,soft,{stroke:ink,strokeWidth:2}),P("cutlery",[[310,350],[310,440]],ink,6)]);stage("Breakfast served",[E("table2",480,415,320,95,second),E("plate2",480,390,125,52,soft),E("bread",470,390,72,37,accent),...cup("cupbreak",630,280,soft)]);}
 else if(kind==="E098"){add(E("sun",730,200,72,72,accent),P("base",[[240,480],[675,480]],second,5),P("stand",[[480,480],[480,340]],ink,8));stage("First panel orientation",[poly("panel1",[[265,300],[620,300],[685,390],[330,390]],second,{stroke:ink,strokeWidth:3})]);stage("Second panel orientation",[poly("panel2",[[360,175],[570,240],[600,475],[390,410]],second,{stroke:ink,strokeWidth:3})]);}
 else throw Error("Unimplemented author task "+kind);
 add(foot(t.domain==="science"?"Conceptual mechanism · no measured physics.":"Fictional sequence · no duration claim."));
 return story(marks,groups,notes,storyName,t.domain==="science"?"CONCEPTUAL EXPLANATION":"FICTIONAL VISUAL STORY");
};
export function authorTask(task,index){return make(task,index)}
