// Content-first fast path. Host supplies authorized excerpts and an explicit
// semantic model; the compiler never calls an LLM, fetches sources or infers facts.
import {z} from "zod";
const id=z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,39}$/),str=n=>z.string().trim().min(1).max(n),num=z.number().finite().min(-1e12).max(1e12);
const source=z.object({id,label:str(100),excerpt:str(1200)}).strict();
const fact=z.object({id,source:id,quote:str(240).optional()}).strict();
const metric=z.object({id,label:str(45),value:num,unit:str(24),source:id,quote:str(240).optional()}).strict();
const relation=z.object({from:str(42).describe("Short exact SOURCE PHRASE, not a fact ID"),to:str(42).describe("Short exact SOURCE PHRASE, not a fact ID"),source:id,quote:str(240).describe("Full verbatim relationship sentence containing from then to; predicate is derived automatically")}).strict();
const input=z.object({id,label:str(45),min:num,max:num,step:z.number().positive().finite(),initial:num,unit:str(24),source:id}).strict();
const formula=z.object({id,label:str(45),op:z.enum(["add","subtract","multiply","divide","percent","min","max"]),a:z.union([id,num]).describe("Earlier metric/input/formula ID, or source-backed numeric literal for add/subtract/min/max"),b:z.union([id,num]).describe("Earlier metric/input/formula ID, or source-backed numeric literal for add/subtract/min/max"),unit:str(24),source:id}).strict();
const scenario=z.object({inputs:z.array(input).min(1).max(4),formulas:z.array(formula).min(1).max(8),results:z.array(id).min(1).max(3),checks:z.array(z.object({inputs:z.record(id,num),expected:z.record(id,num.nullable())}).strict()).min(2).max(12).describe("Initial inputs and at least one alternative per input, with independently expected values for every result ID")}).strict();
export const explainSchema=z.object({
 question:str(100),goal:z.enum(["overview","process","explore"]),status:z.enum(["supplied","illustrative","scenario"]).default("supplied"),language:z.enum(["en","zh","de","fr"]).default("en"),mode:z.enum(["auto","brief","story","explorer"]).default("auto"),
 sources:z.array(source).min(1).max(16),facts:z.array(fact).min(1).max(10).describe("Choose essential verbatim conclusion and caveats; do not repeat every source sentence. Relations have their own endpoint phrases."),takeaway:id.describe("ID of one fact, never its text"),
 metrics:z.array(metric).max(8).default([]).describe("Fixed numeric quantities, including constants referenced by formula IDs. Omit when using supported literal operands."),relations:z.array(relation).max(6).default([]),scenario:scenario.optional(),
 voice:z.enum(["device","silent"]).default("device")
}).strict();
const fail=m=>{throw Error("Explain: "+m)};
const uniq=(xs,what)=>{if(new Set(xs).size!==xs.length)fail("duplicate "+what)};
const labels={
 en:{given:"Supplied evidence",assumptions:"Assumptions / limits",result:"Result",inputs:"Inputs",calculation:"Calculation",noVoice:"Captions available",supplied:"Supplied information · not independently verified",illustrative:"Illustrative example",scenario:"Scenario · assumptions, not observed results"},
 zh:{given:"原文依据",assumptions:"假设与限制",result:"结果",inputs:"当前输入",calculation:"计算关系",noVoice:"提供字幕",supplied:"依据所提供的内容 · 未独立核实",illustrative:"示例数据",scenario:"假设情景 · 非观测结果"},
 de:{given:"Gegebene Belege",assumptions:"Annahmen / Grenzen",result:"Ergebnis",inputs:"Eingaben",calculation:"Berechnung",noVoice:"Untertitel verfügbar",supplied:"Bereitgestellte Angaben · nicht unabhängig geprüft",illustrative:"Illustratives Beispiel",scenario:"Szenario · keine Beobachtung"},
 fr:{given:"Éléments fournis",assumptions:"Hypothèses / limites",result:"Résultat",inputs:"Entrées",calculation:"Calcul",noVoice:"Sous-titres disponibles",supplied:"Informations fournies · non vérifiées",illustrative:"Exemple illustratif",scenario:"Scénario · non observé"}
};
const ops={add:"+",subtract:"−",multiply:"×",divide:"÷",percent:"%",min:"min",max:"max"};
const fmt=(n,lang)=>n===null?"—":Number(n.toFixed(4)).toLocaleString(lang,{maximumFractionDigits:6});
const numericTokens=s=>Array.from(s.matchAll(/[+−-]?(?:\d{1,3}(?:[ ,’']\d{3})+|\d+)(?:\.\d+)?/g),m=>Number(m[0].replace(/[ ,’']/g,"").replace("−","-")));
const hasNumber=(s,n)=>numericTokens(s).some(v=>v===n);
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const sameExplanation=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function compileExplanation(raw,{evaluate}){
 const m=explainSchema.parse(raw),L=labels[m.language],src=new Map(m.sources.map(s=>[s.id,s]));
 uniq(m.sources.map(s=>s.id),"source");uniq([...m.facts,...m.metrics,...(m.scenario?.inputs??[]),...(m.scenario?.formulas??[])].map(x=>x.id),"semantic ID");
 const excerpt=(s,q)=>{const a=src.get(s);if(!a)fail("unknown source "+s);if(q!==undefined&&!a.excerpt.includes(q))fail("quote not present in "+s);return q??a.excerpt};
 const f=new Map(m.facts.map(x=>[x.id,{...x,text:excerpt(x.source,x.quote)}]));
 if([...f.values()].some(x=>x.text.length>240))fail("fact quote must be <=240 characters; select a verbatim excerpt");
 if(!f.has(m.takeaway))fail("takeaway must reference a fact");
 const metrics=new Map(m.metrics.map(x=>{const q=excerpt(x.source,x.quote);if(!hasNumber(q,x.value))fail("metric "+x.id+" value absent from source excerpt");if(numericTokens(q)[0]!==x.value)fail("metric "+x.id+" must use an exact excerpt whose first number is its value; narrow the quote to avoid ambiguous extraction");return [x.id,x]}));
 const fold=t=>t.replace(/[A-Z]/g,c=>c.toLowerCase()),nodesByPhrase=new Map(),nodesById=new Map();
 const node=(phrase,source)=>{const key=fold(phrase);if(!nodesByPhrase.has(key)){const n={id:"node_"+nodesByPhrase.size,text:phrase,source};nodesByPhrase.set(key,n);nodesById.set(n.id,n);}return nodesByPhrase.get(key).id;};
 const links=m.relations.map(r=>{const q=excerpt(r.source,r.quote),from=r.from,to=r.to,start=fold(q).indexOf(fold(from)),end=fold(q).indexOf(fold(to),start+from.length);
  if(fold(from)===fold(to)||start<0||end<0)fail("relation source must contain different from/to phrases in order");
  const between=q.slice(start+from.length,end).trim();if(!between)fail("relation requires an explicit predicate between its endpoint phrases");
  const label=between.replace(/\s+(?:the|a|an)$/i,"").trim();
  if(!label||label.length>70)fail("choose short endpoint phrases with a concise source predicate");
  return {...r,from:node(from,r.source),to:node(to,r.source),label};
 });
 uniq(links.map(r=>r.from+"|"+r.to+"|"+r.label),"relation");
 const mode=m.mode==="auto"?({overview:"brief",process:"story",explore:"explorer"})[m.goal]:m.mode;
 if(mode==="explorer"&&!m.scenario||mode!=="explorer"&&m.scenario)fail("scenario is required only for Explorer");
 if(mode==="story"&&m.relations.length<1)fail("Story requires at least one explicitly sourced relation");
 if(mode==="explorer"&&m.relations.length)fail("Quick Explorer cannot also include relation views; use an advanced composition");
 if(mode==="story"&&m.metrics.length)fail("Story quick path currently supports sourced relations, not quantitative time series; use advanced Story for that");
 const W=720, elements=[],steps=[],refs=(...ids)=>[...new Set(ids)],idOf=x=>"f_"+x;
 const put=(e)=>{elements.push(e);return e.id};
 const text=(id,x,y,w,h,t,size=26,sourceIds=[],tone="ink",weight="medium",align="left")=>put({id,kind:"text",x,y,w,h,text:t,size,refs:sourceIds,tone,weight,align});
 const factText=(a,id,x,y,w,h,size=25,tone="ink",weight="medium")=>text(id,x,y,w,h,a.text,size,[a.source],tone,weight);
 // Canvas layout is content-structure driven, never topic-specific. The headline
 // is the same sourced fact used everywhere, not an independently authored title.
 const chars=t=>Array.from(t).reduce((n,c)=>n+(/[\u2e80-\uffff]/u.test(c)?2:1),0),height=(t,w,size)=>Math.max(size*1.4,Math.ceil(chars(t)/Math.max(1,Math.floor(w/(size*.58))))*size*1.32+10);
 const headline=f.get(m.takeaway),headH=Math.ceil(Math.max(height(headline.text,656,37),...(mode==="story"?links.map(r=>height(r.quote,656,37)):[])));
 const questionH=Math.ceil(height(m.question,656,24));text("question",32,18,656,questionH,m.question,24,[],"muted");
 text("status",32,24+questionH,656,36,L[mode==="explorer"?"scenario":m.status],22,[],"muted");
 const headlineY=70+questionH;factText(headline,"takeaway",32,headlineY,656,headH,37,"ink","bold");
 let y=headlineY+headH+18,explorer,story;
 const other=[...f.values()].filter(x=>x.id!==m.takeaway);
 const appendFacts=(items)=>{for(const a of items){const h=Math.ceil(height(a.text,656,28));factText(a,idOf(a.id),32,y,656,h,28);y+=h+12;}};
 if(mode==="explorer"){
  const s=m.scenario,known=new Set(),vars=[],formulas=[],valuesById=new Map(metrics);
  for(const v of s.inputs){const q=excerpt(v.source);if(![v.min,v.max,v.initial].every(n=>hasNumber(q,n)))fail("input "+v.id+" range/initial must be present in supplied excerpt");if(v.min>=v.max||v.initial<v.min||v.initial>v.max||v.step>v.max-v.min||[v.initial,v.max].some(n=>Math.abs((n-v.min)/v.step-Math.round((n-v.min)/v.step))>1e-7))fail("invalid input range/grid "+v.id);vars.push({id:v.id,label:v.label,min:v.min,max:v.max,step:v.step,initial:v.initial,unit:v.unit});known.add(v.id);valuesById.set(v.id,v)}
  const operand=(k,a)=>{if(typeof k==="number"){if(!["add","subtract","min","max"].includes(a.op))fail("numeric literals require add/subtract/min/max; use a typed metric for other operations");if(!hasNumber(excerpt(a.source),k))fail("literal "+k+" absent from formula source");return {kind:"value",value:k};}return metrics.has(k)?{kind:"value",value:metrics.get(k).value}:known.has(k)?{kind:"variable",id:k}:fail("formula references unknown or later value "+k+"; define fixed quantities in metrics, or use a source-backed numeric literal for additive formulas");};
  for(const a of s.formulas){excerpt(a.source);const x=operand(a.a,a),b=operand(a.b,a),ua=typeof a.a==="number"?a.unit:valuesById.get(a.a).unit,ub=typeof a.b==="number"?a.unit:valuesById.get(a.b).unit;
   if(["add","subtract","min","max"].includes(a.op)&&(ua!==ub||a.unit!==ua))fail("incompatible units in "+a.id);
   if(a.op==="percent"&&(ua!==ub||a.unit!=="%"))fail("percent requires like units and % output");
   formulas.push({id:a.id,label:a.label,op:a.op,a:x,b,unit:a.unit,decimals:4});known.add(a.id);valuesById.set(a.id,a)}
  uniq(s.results,"result");if(s.results.some(k=>!formulas.some(f=>f.id===k)))fail("results must be derived formula IDs");
  const bindings=[],model={variables:vars,formulas,bindings,assumptions:other.map(x=>x.text)};
  const initial=evaluate(model),first=s.checks[0],seen=new Set();
  if(vars.some(v=>first.inputs[v.id]!==v.initial))fail("first check must match initial inputs");
  for(const c of s.checks){if(Object.keys(c.inputs).length!==vars.length||vars.some(v=>!Object.hasOwn(c.inputs,v.id)||Math.abs((c.inputs[v.id]-v.min)/v.step-Math.round((c.inputs[v.id]-v.min)/v.step))>1e-7))fail("check must specify every on-grid input");const key=JSON.stringify(vars.map(v=>c.inputs[v.id]));if(seen.has(key))fail("duplicate check inputs");seen.add(key);
   const a=evaluate(model,c.inputs);if(Object.keys(c.expected).length!==s.results.length||s.results.some(k=>!Object.hasOwn(c.expected,k)||c.expected[k]!==a[k]&&!(typeof c.expected[k]==="number"&&typeof a[k]==="number"&&Math.abs(c.expected[k]-a[k])<1e-8)))fail("expected result disagrees with formula");}
  if(vars.some(v=>!s.checks.some(c=>c.inputs[v.id]!==v.initial)))fail("each input requires an alternative check");
  const allIds=[...vars.map(v=>v.id),...s.results];uniq([...valuesById.values()].map(v=>v.label),"value label");
  // Units and labels are authored once. The compiler creates every binding,
  // not a second model maintained by the Agent.
  const addLabel=(k,i,result)=>{const v=valuesById.get(k),name="v_"+k,prefix=v.label+": ",suffix=" "+v.unit,size=result?37:28;
   const h=Math.max(result?60:44,Math.ceil(height(prefix+"−9,999,999.9999"+suffix,656,size)));
   text(name,32,y,656,h,prefix+fmt(initial[k],m.language)+suffix,size,[v.source],result?"green":"ink",result?"bold":"medium");
   bindings.push({element:name,field:"text",value:k,prefix,suffix});y+=h+10;};
  s.results.forEach((k,i)=>addLabel(k,i,true));vars.forEach((v,i)=>addLabel(v.id,i,false));
  // A generated expression has no independently authored plus/minus sign.
  const operandText=(k,a)=>typeof k==="number"?fmt(k,m.language)+" "+a.unit:valuesById.get(k).label;
  const formulaText=a=>a.label+" = "+(a.op==="min"||a.op==="max"?ops[a.op]+"("+operandText(a.a,a)+", "+operandText(a.b,a)+")":a.op==="percent"?operandText(a.a,a)+" ÷ "+operandText(a.b,a)+" × 100":operandText(a.a,a)+" "+ops[a.op]+" "+operandText(a.b,a));
  for(const a of s.formulas){const t=formulaText(a),h=Math.max(40,Math.ceil(t.length/48)*30+8);text("formula_"+a.id,32,y,656,h,t,23,[a.source],"muted");y+=h+8;}
  // A chart is useful only when comparing the same unit. Its categories and
  // values come from the same IDs as the text, for every interactive state.
  const chartIds=[...metrics.keys(),...allIds],groups=new Map();
  for(const k of chartIds){const v=valuesById.get(k);if(!groups.has(v.unit))groups.set(v.unit,[]);groups.get(v.unit).push(k);}
  const group=[...groups.values()].sort((a,b)=>b.length-a.length)[0]??[];
  for(const v of metrics.values())if(group.length<2||!group.slice(0,8).includes(v.id)){text("constant_"+v.id,32,y,656,46,v.label+": "+fmt(v.value,m.language)+" "+v.unit,27,[v.source]);y+=52;}
  if(group.length>=2){const cats=group.slice(0,8);put({id:"comparison",kind:"chart",chart:"horizontal",x:32,y,w:656,h:Math.max(180,cats.length*52),unit:valuesById.get(cats[0]).unit,data:cats.map(k=>({label:valuesById.get(k).label,value:metrics.has(k)?metrics.get(k).value:initial[k],tone:s.results.includes(k)?"green":"blue"}))});cats.forEach((k,index)=>{if(!metrics.has(k))bindings.push({element:"comparison",field:"chartValue",index,value:k})});y+=Math.max(180,cats.length*52)+22;}
  appendFacts(other);explorer=model;
 }else if(m.relations.length){
  const nodes=[...nodesById.keys()],extras=other.filter(a=>!links.some(r=>r.quote===a.text)&&!nodesByPhrase.has(fold(a.text)));
  if(mode==="brief"){
   const h=Math.max(330,Math.ceil(nodes.length/3)*160);
   put({id:"network",kind:"engine",x:32,y,w:656,h,scene:{type:"board",title:m.question,layout:"auto",nodes:nodes.map(k=>({id:k,label:nodesById.get(k).text,refs:[nodesById.get(k).source]})),edges:links.map(r=>({from:r.from,to:r.to,label:r.label,refs:[r.source]}))},refs:refs(...m.relations.map(r=>r.source))});y+=h+24;
   for(const v of metrics.values()){text("metric_"+v.id,32,y,656,50,v.label+": "+fmt(v.value,m.language)+" "+v.unit,29,[v.source],"green","bold");y+=60;}
   for(const [i,r] of links.entries()){if(r.quote===headline.text)continue;const h=Math.ceil(height(r.quote,656,25));text("relation_note_"+i,32,y,656,h,r.quote,25,[r.source]);y+=h+10;}
   appendFacts(extras);
  }else{
   const rowY=y+45,boxW=240,boxH=100,left=32,right=448,arrowY=rowY+boxH/2;
   for(const k of nodes){const a=nodesById.get(k);put({id:idOf(k),kind:"shape",shape:"rect",fill:"wash",tone:"green",x:left,y:rowY,w:boxW,h:boxH,label:a.text,refs:[a.source]});}
   const relations=links.map((r,i)=>{
    const path=put({id:"rel_"+i,kind:"path",arrow:true,x:left+boxW,y:arrowY-4,w:right-left-boxW,h:8,points:[[0,50],[100,50]],tone:"green",refs:[r.source]});
    const label=r.label.length<=22?text("label_"+i,left+boxW+3,arrowY-64,right-left-boxW-6,54,r.label,22,[r.source],"ink","bold","center"):null;
    const note=r.quote===headline.text?"takeaway":text("note_"+i,32,headlineY,656,headH,r.quote,37,[r.source],"ink","bold");
    return {path,label,note,from:idOf(r.from),to:idOf(r.to),quote:r.quote};
   });
   y=rowY+boxH+35;
   appendFacts(extras);
   const base=["question","status",...extras.map(a=>idOf(a.id))];
   steps.push({title:L.given,note:headline.text,show:[...base,"takeaway",relations[0].from]});
   const events=[];
   for(const [i,r] of relations.entries()){
    steps.push({title:links[i].label,note:r.quote,show:[...base,r.from,r.to,r.path,...(r.label?[r.label]:[]),...(r.note?[r.note]:[])],moves:[{id:r.to,x:right,y:rowY}]});
    const prev=relations[i-1];if(prev?.to===r.from)events.push({step:i+1,at:r.quote.slice(0,100),id:r.from,action:"move",x:left,y:rowY,fromPrevious:true,duration:.55,ease:"smooth"});
    events.push({step:i+1,at:r.quote.slice(0,100),id:r.path,action:"trace",delay:prev?.to===r.from ? .55 : 0,duration:.9,ease:"linear"});
   }
   story={voice:m.voice,rate:1,autoAdvance:true,semantic:{events}};
  }
 }else{
  if(m.metrics.length){const groups=new Map();for(const v of m.metrics){if(!groups.has(v.unit))groups.set(v.unit,[]);groups.get(v.unit).push(v);}
   for(const [unit,vs] of groups){if(vs.length>=2){const h=Math.max(170,vs.length*58);put({id:"metrics_"+y,kind:"chart",chart:"horizontal",x:32,y,w:656,h,unit,data:vs.map(v=>({label:v.label,value:v.value,tone:"green"})),refs:refs(...vs.map(v=>v.source))});y+=h+16;}else{const v=vs[0];text("metric_"+v.id,32,y,656,66,v.label+": "+fmt(v.value,m.language)+" "+v.unit,34,[v.source],"green","bold");y+=76;}}}
  appendFacts(other);
 }
 if(y+24>1600)fail("quick explanation exceeds one readable canvas; use fewer essentials or advanced composition");
 const document={title:m.question,summary:headline.text,language:m.language,style:"clean",canvas:{width:W,height:Math.max(360,Math.ceil(y+24))},sources:m.sources,elements,steps,explanation:m};
 return {mode,document,...(explorer?{explorer}:{}),...(story?{story}:{})};
}
