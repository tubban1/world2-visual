import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {references,selectReferences} from "../lib/reference-library.mjs";
import {directBrief} from "../lib/creative-brief.mjs";
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const canon=s=>{const u=new URL(s);return u.hostname.toLowerCase().replace(/^www\./,"")+u.pathname.replace(/\/$/,"")+u.search+u.hash};
test("500 indexed candidates remain distinct and unreviewed, excluded from runtime retrieval",()=>{
 const c=load("../research/references/candidates.json");
 assert.equal(c.candidates.length,500);assert.equal(new Set(c.candidates.map(x=>canon(x.url))).size,500);
 const curated=new Set(references.map(x=>canon(x.url)));
 assert.ok(c.candidates.every(x=>!curated.has(canon(x.url))&&x.visualReview==="pending"&&x.rights==="not-cleared"&&x.status==="indexed"));
 assert.equal(new Set(c.candidates.map(x=>x.source)).size,8);
 assert.ok(selectReferences("mechanism").every(x=>curated.has(canon(x.url))));
});
test("100 frozen development prompts preserve facts through actual director planning",()=>{
 const corpus=load("./fixtures/creative-benchmark-100.json");
 assert.equal(corpus.length,100);assert.equal(new Set(corpus.map(x=>x.id)).size,100);assert.equal(new Set(corpus.map(x=>x.prompt)).size,100);
 assert.equal(new Set(corpus.map(x=>x.mode)).size,3);assert.ok(new Set(corpus.map(x=>x.intent)).size>=10);
 for(const t of corpus){const p=directBrief({intent:t.intent,mode:t.mode,audience:"General",question:t.prompt,facts:t.invariants,uncertainties:[]});
  assert.equal(p.propositions.length,3);assert.deepEqual(p.invariants.facts,t.invariants);assert.equal(p.invariants.claim,null);
 }
});
