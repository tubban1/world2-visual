const nodes=[{id:"a",label:"Request",lane:"client"},{id:"b",label:"Review",lane:"service",shape:"diamond"},{id:"c",label:"Approved",lane:"service"},{id:"d",label:"Revise",lane:"client"}];
const edges=[{from:"a",to:"b",label:"submit"},{from:"b",to:"c",label:"yes"},{from:"b",to:"d",label:"no"},{from:"d",to:"b",label:"retry"},{from:"c",to:"a",label:"feedback"}];
export const swimlane={type:"board",title:"Cross-team workflow",layout:"swimlane",lanes:[{id:"client",label:"Client"},{id:"service",label:"Service"}],nodes,edges};
export const autoBoard={type:"board",title:"Dependency network",layout:"auto",nodes:nodes.map(({lane,...n})=>n),edges};
export const boardFixture={title:"Automatic directed graph layout",summary:"Illustrative branching, feedback, reciprocal links and swimlanes.",style:"technical",canvas:{width:900,height:1080},elements:[
{id:"title1",kind:"text",x:30,y:15,w:840,h:45,text:"Automatic relationship network",size:30},
{id:"network",kind:"engine",x:30,y:70,w:840,h:430,scene:autoBoard},
{id:"title2",kind:"text",x:30,y:520,w:840,h:45,text:"Workflow with explicit swimlanes",size:30},
{id:"lanes",kind:"engine",x:30,y:575,w:840,h:460,scene:swimlane}
]};