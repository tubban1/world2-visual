export const statsFixture={title:"Statistical analysis",summary:"Synthetic explicit observations and supplied intervals, not inferred statistics.",style:"technical",canvas:{width:900,height:1060},elements:[
{id:"scatter-title",kind:"text",x:30,y:20,w:840,h:50,size:30,text:"Scatter: measured points and supplied intervals"},
{id:"scatter",kind:"engine",x:30,y:75,w:840,h:420,scene:{type:"series",title:"Numeric coordinates",chart:"scatter",categories:["A","B","C","D"],xValues:[1,2,3,4],xUnit:"x",unit:"y",referenceLines:[{axis:"x",value:2.5,label:"x threshold"},{axis:"y",value:5,label:"target"}],series:[{label:"Observed",values:[2,5,null,9],intervals:[{low:1,high:3},{low:3,high:6},null,{low:8,high:10}]}]}},
{id:"combo-title",kind:"text",x:30,y:520,w:840,h:48,size:30,text:"Combination: raw counts and rolling average"},
{id:"combo",kind:"engine",x:30,y:580,w:840,h:420,scene:{type:"series",title:"Raw and smoothed",chart:"combo",categories:["A","B","C","D","E"],unit:"items",referenceLines:[{axis:"y",value:4,label:"Baseline"}],series:[{label:"Raw",kind:"bar",values:[2,4,6,null,8]},{label:"Smoothed",kind:"line",values:[2,4,6,null,8],transform:{op:"movingAverage",window:2}}]}}
]};
