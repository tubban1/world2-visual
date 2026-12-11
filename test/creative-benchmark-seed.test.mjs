import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {directBrief} from "../lib/creative-brief.mjs";
const tasks=JSON.parse(readFileSync(new URL("./fixtures/creative-benchmark-seed.json",import.meta.url)));
test("development benchmark seed covers three modes and varied intents without claiming reviewed results",()=>{
 assert.equal(tasks.length,12);assert.equal(new Set(tasks.map(t=>t.id)).size,12);
 assert.equal(new Set(tasks.map(t=>t.mode)).size,3);assert.ok(new Set(tasks.map(t=>t.intent)).size>=10);
 for(const t of tasks){assert.ok(t.prompt&&t.invariants.length);assert.equal(directBrief({intent:t.intent,mode:t.mode,audience:"General",question:t.prompt,facts:t.invariants,uncertainties:[]}).propositions.length,3);}
});
