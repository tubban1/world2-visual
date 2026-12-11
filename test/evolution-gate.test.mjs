import test from "node:test";import assert from "node:assert/strict";
import {evaluateEvolutionGate,domainTargets} from "../lib/evolution-gate.mjs";
import {weights} from "../lib/creative-gate.mjs";
const hash="a".repeat(64),other="b".repeat(64),scores=n=>Object.fromEntries(Object.keys(weights).map(k=>[k,n]));
const tasks=Object.entries(domainTargets).flatMap(([domain,n])=>Array.from({length:n+1},(_,i)=>({id:domain+"-"+i,domain,mode:domain==="motion"?"story":domain==="interaction"?"explorer":"brief",prompt:"Synthetic unit fixture",invariants:["Synthetic invariant"],authorId:i===n?"independent-task-author":"developer",partition:i===n?"holdout":"development"})));
const manifest={version:"synthetic-only",developerIds:["developer"],tasks};
const items=tasks.map((t,i)=>({taskId:t.id,sha256:hash,authorId:"creator",checks:{facts:true,security:true,render:true,behavior:true,regression:true},reviews:["review-a","review-b"].map((reviewerId,j)=>({reviewerId,sha256:hash,kind:j?"human":"agent",blind:true,scope:t.domain==="multimedia"?"multimedia":t.mode==="story"?"motion":t.mode==="explorer"?"interaction":"still",scores:scores(5),factError:false,reason:"Synthetic test only"})),comparisons:[{opponent:["chatgpt","claude","codex"][i%3],reviewerId:"review-c",artifactSha256:hash,opponentSha256:other,blind:true,preferred:"candidate",reason:"Synthetic test only"}]}));
test("coverage gate refuses partial or still-only animation evidence, no incomplete aggregate score",()=>{
 const empty=evaluateEvolutionGate({manifest,items:[]});assert.equal(empty.status,"INCOMPLETE");assert.equal(empty.mean,null);
 const x=structuredClone(items),m=x.find((_,i)=>tasks[i].mode==="story");m.reviews.forEach(r=>r.scope="still");const incomplete=evaluateEvolutionGate({manifest,items:x});assert.equal(incomplete.status,"INCOMPLETE");assert.equal(incomplete.mean,null);
});
test("complete synthetic fixture passes and vetoes cannot be averaged away",()=>{
 assert.equal(evaluateEvolutionGate({manifest,items}).status,"PASS");
 const x=structuredClone(items);x[0].checks.facts=false;assert.equal(evaluateEvolutionGate({manifest,items:x}).status,"FAIL_VETO");
 const y=structuredClone(items);y[0].reviews[0].factError=true;assert.equal(evaluateEvolutionGate({manifest,items:y}).status,"FAIL_VETO");
 const z=structuredClone(items);z[0].reviews.forEach(r=>r.scores=scores(3));assert.equal(evaluateEvolutionGate({manifest,items:z}).status,"FAIL_SCORE");
});
test("rejects reviewers who authored tasks and invalid digests, holdout developer leakage",()=>{
 const x=structuredClone(items);x[0].reviews[0].sha256=other;assert.throws(()=>evaluateEvolutionGate({manifest,items:x}));
 const y=structuredClone(manifest);y.tasks.find(t=>t.partition==="holdout").authorId="developer";assert.throws(()=>evaluateEvolutionGate({manifest:y,items:[]}));
 const z=structuredClone(items);z[0].comparisons[0].opponentSha256=hash;assert.throws(()=>evaluateEvolutionGate({manifest,items:z}));
});
test("checked-in development matrix has exact ten-domain coverage and no fictional holdout or scores",async()=>{
 const {readFileSync}=await import("node:fs"),m=JSON.parse(readFileSync(new URL("./fixtures/evolution-development-100.json",import.meta.url)));
 assert.equal(m.tasks.length,100);for(const [d,n] of Object.entries(domainTargets))assert.equal(m.tasks.filter(t=>t.domain===d&&t.partition==="development").length,n);
 assert.equal(evaluateEvolutionGate({manifest:m,items:[]}).mean,null);
});
