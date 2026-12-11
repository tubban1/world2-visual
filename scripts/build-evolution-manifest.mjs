import {readFileSync,writeFileSync} from "node:fs";import {domainTargets,benchmarkManifest,evaluateEvolutionGate} from "../lib/evolution-gate.mjs";
const root=new URL("../test/fixtures/",import.meta.url),prior=JSON.parse(readFileSync(new URL("creative-benchmark-100.json",root))),tasks=[],dev="world2-development";
const take=(domain,ids)=>{for(const id of ids){const t=prior.find(x=>x.id===id);if(!t)throw Error("Missing prior "+id);tasks.push({id:t.id,domain,mode:t.mode,prompt:t.prompt,invariants:t.invariants,authorId:dev,partition:"development"});}};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>"B"+String(a+i).padStart(3,"0"));
const add=(domain,mode,prompt,invariants)=>tasks.push({id:"E"+String(tasks.length+1).padStart(3,"0"),domain,mode,prompt,invariants,authorId:dev,partition:"development"});
take("information",["B01","B06",...range(13,20),...range(29,33)]);
take("art",["B10",...range(78,84)]);
for(const [subject,rule] of [["Winter light on folded paper","use original layered planar forms and a single focal light source"],["An imagined nocturnal botanical garden","use non-quantitative rhythm and contrasting silhouettes"],["Memory of a storm at sea","express turbulence using bounded procedural fields, not measured weather"],["A fictional migrating flock","suggest flow through a single coherent silhouette; no count claim"],["A woven landscape","integrate original texture and topology, not copied cultural patterns"],["A distant imaginary planet","create atmospheric depth, no real astronomical claims"],["A calligraphic meditation on silence","create an original non-lettering abstract form and deliberate negative space"]])add("art","brief",subject+": "+rule+". Compose an original editorial artwork.",["fictional or artistic","no invented measured facts","original forms",rule]);
take("science",["B02","B07",...range(53,60)]);
take("data",[...range(21,28),"B093","B094"]);
take("motion",["B05","B12",...range(61,68)]);
take("knowledge",["B04","B08",...range(37,44)]);
take("interaction",["B03","B11",...range(85,92)]);
take("space",["B09",...range(69,76)]);
add("space","brief","A conceptual spatial assembly of three blocks: red cube at (0,0,0), blue cube at (2,0,0), green cube at (0,0,2), edge length 1, dimensionless. Provide rotatable 3D view and legible reference axes.",["three exact positions","edge length 1","dimensionless","rotatable view"]);
for(const [title,prompt,invariants] of [
["Rectangular area","Width and height vary independently 1 to 8 integers; area = width × height. Bind geometry or exact area labels.",["area=w*h","1–8","all values illustrative"]],
["Savings scenario","Illustrative simple savings, monthly contribution 0–100 in increments of 10, months 1–12, no interest; total=contribution×months.",["no interest","total=c*m","bound ranges"]],
["Travel model","Hypothetical fixed speed 20 m/s, time 0–10 s in integers; distance=speed×time. Show moving position or clear numeric response.",["20 m/s","0–10 s","distance=20*t"]],
["Scaling recipe","Fictional recipe requires 100 g flour and 50 g water per batch. Adjust batches integer 1–5; amounts scale linearly.",["100g flour","50g water","1–5 batches","linear scaling"]],
["Conservation","Hypothetical 30 tokens, transfer integer 0–30 from source to destination. Show both exact values and invariant total at every state.",["30 total","source=30-transfer","destination=transfer","0–30"]]
])add("simulation","explorer",title+": "+prompt,invariants);
for(const [title,prompt,invariants] of [
["Mathematics","Explain y=x² from x=0 to 1, using an actual formula and matching curve. Use two narrated steps and an explicit visual cue.",["y=x²","domain 0–1","no unsupported integral result"]],
["Fictional letter","Show a letter being folded, sealed, and delivered. Combine original illustrations, labels, and time-based transitions.",["folded","sealed","delivered","fictional"]],
["Conceptual solar geometry","Show a fixed stylized sun and two different panel orientations; explain only that orientation changes. Combine spatial illustration and captioned steps.",["two orientations","no efficiency or energy estimates","conceptual"]],
["Data story","Illustrative monthly visits Jan 10, Feb 14, Mar 13. Combine an exact chart, meaningful motif, and paced explanation.",["10","14","13","Jan Feb Mar","illustrative","no cause"]],
["Mechanism and equation","Illustrate an idealized lever with a 10 N force at a 2 m distance, torque 20 N·m; integrate equation, diagram, and two-step narration.",["10 N","2 m","20 N·m","idealized"]]
])add("multimedia","story",title+": "+prompt,invariants);
const m=benchmarkManifest.parse({version:"evolution-development-1",developerIds:[dev],tasks});
for(const [d,n] of Object.entries(domainTargets))if(tasks.filter(t=>t.domain===d).length!==n)throw Error("Domain mismatch "+d);
if(new Set(tasks.map(t=>t.id)).size!==100)throw Error("Expected 100 unique IDs");
writeFileSync(new URL("evolution-development-100.json",root),JSON.stringify(m,null,2)+"\n");
console.log("Development matrix",Object.fromEntries(Object.keys(domainTargets).map(d=>[d,tasks.filter(t=>t.domain===d).length])));
console.log("Current formal gate",evaluateEvolutionGate({manifest:m,items:[]}).status);
