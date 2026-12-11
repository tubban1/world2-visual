import test from "node:test";
import assert from "node:assert/strict";
import {directBrief} from "../lib/creative-brief.mjs";
import {evaluateCreativeGate,weights} from "../lib/creative-gate.mjs";
const a={id:"a",sha256:"a".repeat(64),mode:"brief",checks:{facts:true,security:true,render:true,behavior:true}};
const r={artifactId:a.id,sha256:a.sha256,reviewerId:"one",kind:"agent",blind:true,actualRender:true,scores:Object.fromEntries(Object.keys(weights).map(k=>[k,5])),reason:"Synthetic test fixture only",flags:[]};
const run=(reviews,artifact=a)=>evaluateCreativeGate({artifacts:[artifact],reviews,authorId:"author"});
test("director retains evidence and returns three structure proposals, not beauty claims",()=>{
 const b=directBrief({intent:"mechanism",audience:"Students",question:"How do components move?",facts:["A is connected to B"],uncertainties:["Ratios unknown"],mode:"story"});
 assert.equal(b.propositions.length,3);assert.equal(b.invariants.claim,null);assert.equal(b.invariants.facts[0],"A is connected to B");assert.ok(b.referencePrinciples.length);
});
test("gate never passes missing review, technical veto or AI-only review",()=>{
 assert.equal(run([r]).status,"INCOMPLETE");
 assert.equal(run([r,{...r,reviewerId:"two"}]).status,"AI_THRESHOLD_ONLY");
 assert.equal(run([r,{...r,reviewerId:"two",kind:"human"}]).status,"PASS");
 assert.equal(run([r,{...r,reviewerId:"two",kind:"human"}],{...a,checks:{...a.checks,facts:false}}).status,"FAIL_VETO");
 assert.equal(run([r,{...r,reviewerId:"two",flags:["fact error"]}]).status,"FAIL_VETO");
});
test("gate rejects duplicate or mismatched or author-supplied reviews",()=>{
 assert.throws(()=>run([r,r]));assert.throws(()=>run([{...r,sha256:"b".repeat(64)}]));assert.throws(()=>run([{...r,reviewerId:"author"}]));
});
test("strong average cannot compensate for weak individual review",()=>{
 const low={...r,reviewerId:"two",scores:Object.fromEntries(Object.keys(weights).map(k=>[k,3]))};
 assert.equal(run([r,low]).status,"FAIL_SCORE");
});
