import test from "node:test";
import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {createServer} from "../lib/server.mjs";
import {illustratedStory,responseExplorer} from "./fixtures/explanation-art.mjs";

test("Public explanation inventory is compact; full illustration and scenario runtime validation survives",async()=>{
 const client=new Client({name:"wire-test",version:"1"});const [a,b]=InMemoryTransport.createLinkedPair();const server=createServer();await server.connect(a);await client.connect(b);
 try {
  const {tools}=await client.listTools(),t=tools.find(t=>t.name==="explain");
  assert.ok(t,"explain present");assert.ok(Buffer.byteLength(JSON.stringify(t.inputSchema))<12500,"compact explanation schema");
  const scan=o=>{if(!o||typeof o!=="object")return;assert.ok(!Array.isArray(o.items),"No positional tuple items in tool discovery");for(const v of Object.values(o))scan(v)};scan(t.inputSchema);
  for(const raw of [illustratedStory,responseExplorer]){
   const result=await client.callTool({name:"explain",arguments:raw});assert.ok(!result.isError,JSON.stringify(result).slice(0,1000));
   assert.equal(result.structuredContent.presentation.mode,raw.goal==="process"?"story":"explorer");
  }
  const invalid=structuredClone(illustratedStory);invalid.illustrations[0].parts[0].arbitraryScript="alert(1)";
  const bad=await client.callTool({name:"explain",arguments:invalid});assert.equal(bad.isError,true);
  const wrong=structuredClone(illustratedStory);wrong.illustrations[0].parts[0].w="wide";assert.equal((await client.callTool({name:"explain",arguments:wrong})).isError,true);
  const vector=structuredClone(illustratedStory);vector.illustrations[0].parts.find(p=>p.kind==="vector").commands[0]={op:"M",to:[0]};assert.equal((await client.callTool({name:"explain",arguments:vector})).isError,true);
  const outside=structuredClone(illustratedStory);outside.illustrations[0].parts[0].x=110;
  assert.equal((await client.callTool({name:"explain",arguments:outside})).isError,true);
 }finally{await client.close();}
});
