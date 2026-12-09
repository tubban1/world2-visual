import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {demo} from '../lib/brief.mjs';
const child=spawn(process.execPath,['scripts/dev.mjs'],{stdio:['ignore','pipe','pipe']});
const base=process.env.VISUAL_TEST_URL || 'http://127.0.0.1:4182';
async function rpc(method,params,id=1){
const r=await fetch(base+'/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
const t=await r.text();if(!r.ok)throw Error(r.status+' '+t.slice(0,300));let j=JSON.parse(t);if(j.error)throw Error(JSON.stringify(j.error));return j.result;}
try{
await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('startup timeout')),7000);child.stdout.on('data',b=>{if(String(b).includes('4182')){clearTimeout(t);resolve()}});child.once('exit',c=>{clearTimeout(t);reject(Error('server exited '+c))});child.stderr.on('data',b=>process.stderr.write(b));});
const init=await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'visual-check',version:'1'}});console.log('initialize',init.protocolVersion,init.serverInfo);
const list=await rpc('tools/list',{});console.log('tools',list.tools.map(t=>t.name));assert.equal(list.tools.length,2);
const resources=await rpc('resources/list',{});console.log('resources',resources.resources.map(r=>r.uri));
const result=await rpc('tools/call',{name:'visualize_information',arguments:demo});assert.equal(result.structuredContent.brief.title,demo.title);console.log('visual result',result.structuredContent.brief.blocks.map(b=>b.type));
const resource=await rpc('resources/read',{uri:resources.resources[0].uri});console.log('widget MIME',resource.contents[0].mimeType,resource.contents[0].text.length);assert.ok(resource.contents[0].text.includes('WORLD2 / VISUAL'));
const extract=await rpc('tools/call',{name:'extract_information',arguments:{text:'- completed: build\n- risk: DNS'}});assert.equal(extract.structuredContent.candidates.length,2);console.log('extract OK');
}finally{child.kill();}
