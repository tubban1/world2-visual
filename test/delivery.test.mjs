import test from "node:test";import assert from "node:assert/strict";
import {normalizeRender,portableFromPresentation,deliveryInfo} from "../lib/delivery.mjs";
import {prepare,exampleExplorer} from "../lib/presentation.mjs";
test("portable work reuses validated canonical document without UI or storage",()=>{
 const p=prepare("explorer",exampleExplorer),w=portableFromPresentation(p);
 assert.equal(w.format,"world2-work-1");assert.deepEqual(normalizeRender({work:w,format:"json"}).work,w);
 assert.equal(deliveryInfo(p).renderStatus,"portable-only");
 assert.throws(()=>normalizeRender({work:w,format:"png",values:{unknown:1}}));
 assert.throws(()=>normalizeRender({work:w,format:"png",time:1}));
 assert.throws(()=>normalizeRender({work:w,format:"json",values:{r:10}}));
});
