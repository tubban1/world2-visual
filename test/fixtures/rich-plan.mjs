export const richPlan={title:"One measure, three perspectives",summary:"Synthetic values for layout validation only.",takeaway:"Compare two exact counts across views.",style:"technical",intent:"compare",items:[
{id:"trend",label:"Trend",visual:{kind:"engine",scene:{type:"series",title:"Comparison",chart:"bar",categories:["A","B"],series:[{label:"Count",values:[4,6]}]}}},
{id:"marks",label:"Exact marks",visual:{kind:"engine",scene:{type:"units",title:"Count marks",unit:"items",items:[{label:"A",count:4},{label:"B",count:6}]}}},
{id:"chart",label:"Compare totals",visual:{kind:"chart",chart:"bar",data:[{label:"A",value:4},{label:"B",value:6}]}}
],sources:[]};
export const richExplorer={plan:richPlan,explorer:{variables:[{id:"n",label:"Count",min:0,max:20,step:1,initial:4}],bindings:[{element:"trend-visual",field:"engineValue",series:0,index:0,value:"n"},{element:"marks-visual",field:"engineCount",index:0,value:"n"},{element:"chart-visual",field:"chartValue",index:0,value:"n"}]}};
