export const linkedExplorer={document:{title:"One variable, three renderers",summary:"Synthetic exact count; one slider controls the D3 chart, ECharts series and p5 marks.",style:"technical",canvas:{width:900,height:1080},elements:[
{id:"head",kind:"text",x:30,y:20,w:840,h:56,size:32,text:"Change the exact count"},
{id:"d3",kind:"chart",chart:"bar",x:30,y:100,w:840,h:240,data:[{label:"Dynamic",value:4},{label:"Reference",value:6}]},
{id:"ec",kind:"engine",x:30,y:360,w:840,h:330,scene:{type:"series",title:"Same values",chart:"bar",categories:["Dynamic","Reference"],series:[{label:"Count",values:[4,6]}]}},
{id:"p5",kind:"engine",x:30,y:720,w:840,h:300,scene:{type:"units",title:"Exact marks",unit:"items",items:[{label:"Dynamic",count:4},{label:"Reference",count:6}]}}
]},explorer:{variables:[{id:"n",label:"Count",min:0,max:20,step:1,initial:4}],bindings:[{element:"d3",field:"chartValue",index:0,value:"n"},{element:"ec",field:"engineValue",series:0,index:0,value:"n"},{element:"p5",field:"engineCount",index:0,value:"n"}],assumptions:["Synthetic demonstration only."]}};
