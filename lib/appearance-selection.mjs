// Pure evidence checks for revision selection; no scoring or pixel synthesis.
export function verifyTaskInventory(tasks,rows,label){
 const ids=new Set(tasks.map(t=>t.id));
 if(ids.size!==tasks.length||rows.length!==tasks.length||new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!ids.has(r.id)))throw Error("Task inventory mismatch: "+label);
}
export function selectionFor(task,comparison,prior,current){
 if(comparison.id!==task.id)throw Error("Comparison identity mismatch");
 const choices=comparison.candidates??[];
 if(choices.length>2||new Set(choices.map(c=>c.origin)).size!==choices.length||choices.some(c=>!["prior","current"].includes(c.origin)))throw Error("Invalid candidate inventory");
 let selected=null;
 if(comparison.chosen){selected=choices.find(c=>c.origin===comparison.chosen.origin&&c.digest===comparison.chosen.digest);if(!selected||selected.status!==comparison.status||!["AI_APPEARANCE_THRESHOLD","REVISE"].includes(selected.status)||selected.reviewCount<2)throw Error("Unproven chosen candidate");}
 const fallback=selected??choices.find(c=>c.origin==="prior")??choices.find(c=>c.origin==="current")??null,origin=fallback?.origin??(prior?.ok?"prior":"current");
 return {origin,selected:fallback,approved:!!selected&&selected.status==="AI_APPEARANCE_THRESHOLD",status:selected?selected.status:"NO_QUALIFIED_CANDIDATE"};
}
