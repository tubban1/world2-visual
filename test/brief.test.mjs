import test from "node:test";import assert from "node:assert/strict";import {validateBrief,demo,extractText} from "../lib/brief.mjs";
test("demo covers metrics chart and story",()=>assert.equal(validateBrief(demo).blocks.length,3));
test("rejects unknown evidence",()=>{const x=structuredClone(demo);x.blocks[0].refs=["missing"];assert.throws(()=>validateBrief(x),/Unknown source/)});
test("rejects duplicate sources",()=>{const x=structuredClone(demo);x.sources.push(x.sources[0]);assert.throws(()=>validateBrief(x),/Duplicate source/)});
test("rejects nonfinite and unsupported blocks",()=>{let x=structuredClone(demo);x.blocks[1].points[0].value=Infinity;assert.throws(()=>validateBrief(x));x=structuredClone(demo);x.blocks[1].type="fake";assert.throws(()=>validateBrief(x))});
test("negative and zero values are allowed",()=>{let x=structuredClone(demo);x.blocks[1].points[0].value=-10;assert.equal(validateBrief(x).blocks[1].points[0].value,-10)});
test("extract retains verbatim excerpts",()=>{assert.deepEqual(extractText("Header\n- risk: DNS\nNext steps").candidates.map(i=>i.excerpt),["- risk: DNS","Next steps"])});
test("bounds",()=>assert.throws(()=>extractText("a".repeat(80001))));
test("rejects arbitrary markup structure",()=>{let x=structuredClone(demo);x.html="<script>bad</script>";assert.throws(()=>validateBrief(x))});