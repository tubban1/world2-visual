import test from "node:test";import assert from "node:assert/strict";import {issuesFor} from "../ui/render-evidence.js";
const bounds={x:0,y:0,w:100,h:100};
test("detect distinct quality defects including edge-label intersection",()=>{
 const labels=[{id:"node:x",x:43,y:43,w:15,h:15,fontPx:9,fontAvailable:false,fontFallbackSuspected:true},{id:"node:y",x:45,y:45,w:15,h:15,fontPx:13,truncated:true},{id:"overflow",x:95,y:1,w:25,h:12,fontPx:13}];
 const edges=[{id:"a",from:"a",to:"b",a:[0,0],b:[100,100]},{id:"b",from:"c",to:"d",a:[0,100],b:[100,0]}];
 const got=new Set(issuesFor(labels,bounds,edges).map(i=>i.reason));for(const reason of ["label_overflow","small_label","font_unavailable_or_pending","font_fallback_suspected","text_truncated","label_overlap","edge_crossing","edge_label_collision"])assert.ok(got.has(reason),reason);
});
test("shared endpoints and disjoint labels are not automatically defects",()=>{
 assert.deepEqual(issuesFor([{id:"node:a",x:3,y:3,w:15,h:15,fontPx:13},{id:"node:b",x:70,y:70,w:15,h:15,fontPx:14}],bounds,[{id:"a",from:"a",to:"b",a:[18,18],b:[70,70]},{id:"b",from:"a",to:"c",a:[18,18],b:[10,90]}]),[]);
});