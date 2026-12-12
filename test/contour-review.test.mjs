import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {preflight} from "../lib/authoring-workflow.mjs";
import {crossing} from "../lib/contour-review.mjs";

test("crossing is advisory and names the affected part and commands",()=>{
  for(const name of ["hourglass-autonomous-draft","hourglass-operator-revision","shell-args"]){
    const file=new URL("../docs/examples/audit-0311/"+name+".json",import.meta.url);
    const result=preflight({mode:"brief",...JSON.parse(readFileSync(file,"utf8"))});
    assert.equal(result.ok,true);
    const hint=result.warnings.find(w=>w.code==="contour_crossing");
    if(name==="hourglass-autonomous-draft") {
      assert.deepEqual(hint.ids,["hourglass"]);
      assert.ok(hint.message.includes("glass commands[2] / commands[3]"));
    } else assert.equal(hint,undefined);
  }
});
test("proper crossings only, ignore open lines and shared endpoints",()=>{
  const path=[[0,0],[100,100],[0,100],[100,0]].map((to,i)=>({op:i?"L":"M",to}));
  assert.equal(crossing(path),undefined);
  assert.deepEqual(crossing([...path,{op:"Z"}]),[1,3]);
  assert.equal(crossing([...path.slice(0,3),{op:"Z"}]),undefined);
});
