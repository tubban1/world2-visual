import test from "node:test";
import assert from "node:assert/strict";
import {references,grammar,selectReferences} from "../lib/reference-library.mjs";
import {visualGuide} from "../lib/visual-guide.mjs";
test("references have distinct IDs, URLs and explicit reuse limits",()=>{
 assert.equal(new Set(references.map(r=>r.id)).size,references.length);
 assert.equal(new Set(references.map(r=>r.url)).size,references.length);
 for(const r of references){assert.match(r.url,/^https:\/\//);assert.ok(r.guard&&r.principle&&r.rights&&r.operators.length);}
});
test("semantic selection ranks relevance and never invents matches",()=>{
 assert.ok(selectReferences("mechanism space").every(r=>r.intents.some(i=>["mechanism","space"].includes(i))));
 assert.equal(selectReferences("mechanism space")[0].id,"bicycle");
 assert.deepEqual(selectReferences("unmatched"),[]);
 assert.throws(()=>selectReferences("mechanism",9));
});
test("existing guide exposes all seven layers and bounded reference retrieval",()=>{
 assert.equal(grammar.length,7);
 assert.equal(visualGuide("creative",undefined,"references").example.references.length,references.length);
 const guide=visualGuide("creative",undefined,"references:mechanism");
 assert.equal(guide.example.references.length,3);
 assert.ok(guide.example.references.every(r=>r.url&&r.guard));
});
