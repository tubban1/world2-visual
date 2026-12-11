// Reference metadata only: no third-party assets, code or license grants.
const r=(id,title,url,intents,principle,operators,guard)=>Object.freeze({id,title,url,intents:Object.freeze(intents),principle,operators:Object.freeze(operators),guard,rights:"Link and original analytical notes only; asset/code reuse not cleared"});
export const references=Object.freeze([
r("watch","Mechanical Watch","https://ciechanow.ski/mechanical-watch/",["mechanism","sequence","space"],"Isolate moving parts, then reveal their coordinated operation.",["rig","sceneGroup","follow"],"Preserve actual part relationships; do not invent gear ratios."),
r("bicycle","Bicycle","https://ciechanow.ski/bicycle/",["mechanism","space","interaction"],"Connect an observable component to an explanatory model.",["vector","sceneGroup","explorer"],"Label simplified physics and avoid unsupported measurements."),
r("gears","Gears","https://ciechanow.ski/gears/",["mechanism","change","interaction"],"Expose the relationship between coupled components.",["rig","transform","explorer"],"Enforce the actual relationship before animating it."),
r("atlas","Activation Atlas","https://distill.pub/2019/activation-atlas/",["relationship","space","exploration"],"Make a complex feature space explorable at multiple scales.",["dataArt","camera","sceneGroup"],"Do not imply a measured embedding without data."),
r("circuits","Zoom In: An Introduction to Circuits","https://distill.pub/2020/circuits/zoom-in/",["relationship","mechanism","hierarchy"],"Move between individual components and the containing system.",["camera","vector","sceneGroup"],"Distinguish observed connections from explanatory hypotheses."),
r("banknotes","Who's in Your Wallet?","https://pudding.cool/2022/04/banknotes/",["comparison","culture","distribution"],"Use culturally meaningful objects to anchor comparison.",["repeat","sceneGroup","text"],"Do not substitute decorative objects for measured counts."),
r("clocks","Data Clocks","https://pudding.cool/projects/clocks/",["change","sequence","creative"],"Reinterpret a familiar cyclic input as a visual constraint.",["field","repeat","timeline"],"Distinguish clock position from measured values."),
r("hamilton","An Interactive Visualization of Every Line in Hamilton","https://www.datasketch.es/project/an-interactive-visualization-of-every-line-in-hamilton",["sequence","culture","relationship"],"Let the structure of the source material determine visual organization.",["dataArt","vector","timeline"],"Do not imply links not present in the source."),
r("love","Send Me Love","https://www.datasketch.es/project/send-me-love",["culture","interaction","creative"],"Treat user interaction as part of the expressive experience.",["explorer","repeat","text"],"Keep interaction bounded and do not simulate missing user input."),
r("revolutions","Data Driven Revolutions","https://www.datasketch.es/project/data-driven-revolutions",["change","comparison","creative"],"Explore subject-specific graphic forms rather than selecting a chart by habit.",["vector","dataArt","repeat"],"Explain the encoding and retain exact values.")
]);
export const grammar=Object.freeze([
{id:"semantics",question:"What relationship is supported?",rules:["Identify comparison, sequence, topology, mechanism or uncertainty before selecting marks.","Keep source facts, assumptions and decoration separate."]},
{id:"syntax",question:"What marks can express it?",rules:["Use position, path, size, repetition, connection or controlled motion with explicit meaning.","Do not use decoration as evidence."]},
{id:"composition",question:"Where does attention go?",rules:["Use one dominant focal point and readable secondary labels.","Reserve space for negative space and mobile reading."]},
{id:"metaphor",question:"Why does this visual belong to the subject?",rules:["Derive a metaphor from the content and specify the decoding rule.","Prefer literal representation if metaphor adds confusion."]},
{id:"time",question:"What changes and why?",rules:["Use meaningful state changes and stable object identity.","Do not imply causal or chronological order without evidence."]},
{id:"interaction",question:"What can the viewer learn by acting?",rules:["Each control must answer a question and update a real bound value.","Explain bounds and assumptions."]},
{id:"art",question:"What visual character supports meaning?",rules:["Choose palette, typography, material and rhythm deliberately.","Preserve contrast, readable labels and non-color cues."]}
]);
export function selectReferences(intent,limit=3){
 if(typeof intent!=="string"||!Number.isInteger(limit)||limit<1||limit>5)throw Error("Invalid reference query");
 const terms=new Set(intent.toLowerCase().split(/[^a-z]+/).filter(Boolean));
 return references.map(ref=>({ref,score:ref.intents.filter(x=>terms.has(x)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.ref.id.localeCompare(b.ref.id)).slice(0,limit).map(x=>x.ref);
}
export function referenceGuide(intent){
 return {topic:"creative",section:"references"+(intent?":"+intent:""),description:"Use these analytical references as inspiration, not templates or factual sources. No external assets are embedded. Match content intent first; adapt a principle using the current typed grammar. Unmatched intent returns no recommendation rather than an irrelevant fallback.",example:{grammar,references:intent?selectReferences(intent):references.map(({id,title,intents,principle})=>({id,title,intents,principle})),intents:[...new Set(references.flatMap(r=>r.intents))].sort()}};
}
