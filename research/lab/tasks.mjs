// Original synthetic/educational fixtures. All facts needed to answer are contained in each task.
// No user documents, credentials, or private research samples enter this benchmark.
const groups={
 mathematics:[
 ["sequence","Recursion","Base case stops recursion|Recursive call reduces the problem|Return values combine","What stops the recursive process?","Base case stops recursion"],
 ["compare","Fractions","1/2 equals 0.5|1/4 equals 0.25|3/4 equals 0.75","Which fraction equals 0.75?","3/4 equals 0.75"],
 ["sequence","Proof by induction","Establish the base case|Assume the statement for n|Prove it for n+1","What follows the induction hypothesis?","Prove it for n+1"],
 ["compare","Mean and median","Mean uses the total divided by count|Median uses the middle ordered value|Outliers can shift the mean","Which measure uses the middle value?","Median uses the middle ordered value"],
 ["sequence","Solving a linear equation","Start with 2x+3=9|Subtract 3 from both sides|Divide both sides by 2","What is the operation immediately before division?","Subtract 3 from both sides"],
 ["compare","Probability","Certain event has probability 1|Impossible event has probability 0|Fair coin heads has probability 1/2","What is the probability of an impossible event?","Impossible event has probability 0"],
 ["layers","Set inclusion","Animals|Mammals|Cats","Which listed set is contained in mammals?","Cats"],
 ["compare","Growth rates","Linear adds a constant|Exponential multiplies by a constant|Constant remains unchanged","Which growth multiplies by a constant?","Exponential multiplies by a constant"],
 ["overview","Graph theory","Vertices represent objects|Edges represent connections|Degree counts incident edges","What does degree count?","Degree counts incident edges"],
 ["compare","Geometric area","Rectangle: width times height|Triangle: half base times height|Circle: pi times radius squared","Which rule includes one half?","Triangle: half base times height"]
 ],
 physics:[
 ["sequence","Energy transformation","Battery stores chemical energy|Circuit transfers electrical energy|Lamp emits light and heat","What does the battery initially store?","Battery stores chemical energy"],
 ["compare","Motion","Speed has magnitude only|Velocity has direction and magnitude|Acceleration changes velocity","Which quantity includes direction?","Velocity has direction and magnitude"],
 ["overview","Balanced forces","Equal opposing forces|Net force is zero|Velocity stays constant in an inertial frame","What is the net force?","Net force is zero"],
 ["sequence","Water cycle","Water evaporates|Vapor condenses|Water falls as precipitation","What follows condensation?","Water falls as precipitation"],
 ["compare","Heat transfer","Conduction transfers heat through contact|Convection transfers heat by fluid motion|Radiation transfers energy by waves","Which requires fluid motion?","Convection transfers heat by fluid motion"],
 ["overview","Simple circuit","Battery supplies voltage|Switch opens or closes circuit|Resistor limits current","Which component limits current?","Resistor limits current"],
 ["compare","Waves","Amplitude is maximum displacement|Frequency is cycles per second|Wavelength is distance between peaks","Which measures cycles per second?","Frequency is cycles per second"],
 ["overview","Gravity model","Mass attracts mass|Greater separation weakens attraction|Free fall neglects air resistance","Which change weakens attraction?","Greater separation weakens attraction"],
 ["sequence","Optical imaging","Light leaves an object|A lens refracts light|A screen receives an image","What happens at the lens?","A lens refracts light"],
 ["compare","States of matter","Solid has fixed shape|Liquid takes container shape|Gas expands to fill container","Which expands to fill the container?","Gas expands to fill container"]
 ],
 biology:[
 ["sequence","Cell division overview","DNA is copied|Chromosomes separate|Cell divides","Which precedes chromosome separation?","DNA is copied"],
 ["overview","Plant cell","Cell wall supports the cell|Chloroplast performs photosynthesis|Nucleus contains genetic information","Which performs photosynthesis?","Chloroplast performs photosynthesis"],
 ["sequence","Food chain","Grass captures solar energy|Rabbit eats grass|Fox eats rabbit","Which organism eats grass?","Rabbit eats grass"],
 ["compare","DNA and RNA","DNA usually has two strands|RNA usually has one strand|Both contain nucleotide units","Which usually has one strand?","RNA usually has one strand"],
 ["layers","Biological organization","Organism|Organ system|Organ|Tissue|Cell","Which listed level is smallest?","Cell"],
 ["overview","Enzymes","Substrate binds active site|Enzyme lowers activation energy|Products leave the enzyme","What does the enzyme lower?","Enzyme lowers activation energy"],
 ["sequence","Seed germination","Seed absorbs water|Root emerges|Shoot emerges","What happens first in this simplified sequence?","Seed absorbs water"],
 ["compare","Ecosystem roles","Producer makes organic matter|Consumer eats other organisms|Decomposer breaks down dead matter","Which breaks down dead matter?","Decomposer breaks down dead matter"],
 ["overview","Immune memory","Antigen triggers response|Memory cells persist|Later exposure can trigger faster response","Which cells persist?","Memory cells persist"],
 ["sequence","Oxygen transport","Air reaches alveoli|Oxygen enters blood|Blood carries oxygen to tissues","Where does oxygen enter next after alveoli?","Oxygen enters blood"]
 ],
 computing:[
 ["layers","Network stack","Application messages|Transport delivery|Network routing|Link frames","Which layer routes packets?","Network routing"],
 ["sequence","HTTP request","Client sends request|Server processes request|Client receives response","What happens between request and response?","Server processes request"],
 ["compare","Data structures","Stack removes last inserted item|Queue removes first inserted item|Map looks up by key","Which removes the first inserted item?","Queue removes first inserted item"],
 ["sequence","Version control","Edit working files|Stage changes|Commit a snapshot","What precedes commit?","Stage changes"],
 ["overview","Database transaction","Atomicity: all or nothing|Isolation limits interference|Durability preserves committed changes","Which means all or nothing?","Atomicity: all or nothing"],
 ["sequence","Binary search","Inspect middle of sorted range|Discard the irrelevant half|Repeat until found or empty","What is discarded after inspecting the middle?","Discard the irrelevant half"],
 ["compare","Authorization","Authentication verifies identity|Authorization checks permissions|Audit records actions","Which checks permissions?","Authorization checks permissions"],
 ["overview","Caching","Cache hit serves stored value|Cache miss fetches source|Expiry limits reuse duration","Which fetches the source?","Cache miss fetches source"],
 ["sequence","Build pipeline","Compile source|Run tests|Deploy verified artifact","What happens immediately before deployment?","Run tests"],
 ["compare","Execution models","Sequential runs one after another|Concurrent overlaps progress|Parallel executes at the same time","Which overlaps progress without requiring simultaneous execution?","Concurrent overlaps progress"]
 ],
 business:[
 ["sequence","Order fulfillment","Receive order|Pack goods|Dispatch shipment","What precedes shipment?","Pack goods"],
 ["compare","Revenue and profit","Revenue is sales income|Cost is expense|Profit equals revenue minus cost","What is subtracted from revenue?","Cost is expense"],
 ["overview","Business risk","Demand may fluctuate|Suppliers may be delayed|Cash reserves buffer shocks","Which buffers shocks?","Cash reserves buffer shocks"],
 ["sequence","Customer discovery","Interview potential customers|Identify repeated needs|Test a prototype","What comes before testing?","Identify repeated needs"],
 ["compare","Pricing models","Subscription charges periodically|Usage pricing charges per unit|One-time purchase charges once","Which charges per unit?","Usage pricing charges per unit"],
 ["overview","Inventory","Opening stock: 20|Received: 10|Sold: 8|Closing stock: 22","What is the closing stock in this example?","Closing stock: 22"],
 ["sequence","Invoice process","Deliver service|Issue invoice|Receive payment","What follows delivery?","Issue invoice"],
 ["compare","Marketing funnel measures","Impressions count displays|Clicks count visits via link|Conversions count target actions","Which counts target actions?","Conversions count target actions"],
 ["overview","Budget tradeoff","Fixed budget: 100 units|Research allocation: 40 units|Delivery allocation: 60 units","What allocation goes to delivery?","Delivery allocation: 60 units"],
 ["compare","Customer segments","New users need onboarding|Returning users need continuity|Administrators need controls","Which group needs onboarding?","New users need onboarding"]
 ],
 economics:[
 ["compare","Opportunity cost","Choice uses scarce resources|Next best alternative is forgone|Opportunity cost is the value forgone","What defines opportunity cost?","Opportunity cost is the value forgone"],
 ["overview","Supply and demand","Demand slopes down in standard model|Supply slopes up in standard model|Equilibrium is their intersection","Where is equilibrium?","Equilibrium is their intersection"],
 ["compare","Inflation measures","Nominal price uses current currency|Real price adjusts for price level|Inflation is change in general price level","Which adjusts for price level?","Real price adjusts for price level"],
 ["sequence","Simple production chain","Obtain inputs|Transform inputs|Sell output","What is between inputs and sales?","Transform inputs"],
 ["compare","Public and private goods","Private good is excludable and rival|Pure public good is nonexcludable and nonrival|Common resource is rival and nonexcludable","Which is both nonexcludable and nonrival?","Pure public good is nonexcludable and nonrival"],
 ["overview","Household budget","Income: 100|Consumption: 80|Saving: 20","How much is saved?","Saving: 20"],
 ["compare","Tax concepts","Marginal rate applies to next unit|Average rate is total tax divided by income|Tax base is amount subject to tax","Which applies to the next unit?","Marginal rate applies to next unit"],
 ["overview","Trade specialization","Region A produces 8 units of X|Region B produces 6 units of X|Absolute advantage means higher output with same inputs","Who has absolute advantage in X with equal inputs?","Region A produces 8 units of X"],
 ["sequence","Circular flow","Households supply labor|Firms pay wages|Households buy goods","What do firms pay in this simplified flow?","Firms pay wages"],
 ["compare","Market structures","Monopoly has one seller|Oligopoly has few sellers|Competitive market has many sellers","Which has few sellers?","Oligopoly has few sellers"]
 ],
 history:[
 ["sequence","Printing and publication","Hand-copying precedes printing in this sequence|Movable type improves reproduction|Printed books circulate widely","Which stage improves reproduction?","Movable type improves reproduction"],
 ["sequence","Archaeological workflow","Document excavation context|Catalog recovered objects|Interpret findings against evidence","What follows documentation?","Catalog recovered objects"],
 ["compare","Historical sources","Primary source originates in studied period|Secondary source interprets prior evidence|Tertiary source summarizes other works","Which interprets prior evidence?","Secondary source interprets prior evidence"],
 ["sequence","Timeline exercise","Event A: 1750|Event B: 1800|Event C: 1850","Which event is latest?","Event C: 1850"],
 ["overview","Historical interpretation","Sources may disagree|Context matters|Uncertainty should be stated","What should be stated when evidence is limited?","Uncertainty should be stated"],
 ["sequence","Archive research","Define research question|Locate relevant records|Compare records","What follows defining the question?","Locate relevant records"],
 ["compare","Evidence types","Letters reveal individual accounts|Census records aggregate populations|Objects preserve material evidence","Which aggregates populations?","Census records aggregate populations"],
 ["sequence","Industrial process history","Hand production|Mechanized production|Mass production","Which follows mechanized production in this simplified sequence?","Mass production"],
 ["overview","Chronology and causation","Earlier event precedes later event|Precedence alone does not prove causation|Causal claims require evidence","What is insufficient to prove causation?","Precedence alone does not prove causation"],
 ["compare","Museum labels","Provenance records ownership history|Date records period of creation|Material describes physical substance","Which records ownership history?","Provenance records ownership history"]
 ],
 philosophy:[
 ["sequence","Argument evaluation","Identify premises|Identify conclusion|Check whether conclusion follows","What follows identifying premises?","Identify conclusion"],
 ["compare","Deduction and induction","Deduction aims at necessary consequence|Induction supports probable conclusions|Abduction seeks best explanation","Which seeks best explanation?","Abduction seeks best explanation"],
 ["overview","Necessary and sufficient conditions","Necessary condition must hold|Sufficient condition guarantees result|A condition can be both","Which guarantees the result?","Sufficient condition guarantees result"],
 ["compare","Knowledge claims","Belief concerns what one accepts|Evidence supports a claim|Truth concerns what is the case","Which supports a claim?","Evidence supports a claim"],
 ["sequence","Socratic inquiry","State a claim|Test the claim with questions|Revise if contradictions emerge","What precedes revision?","Test the claim with questions"],
 ["overview","Ethical reasoning","Identify affected parties|Consider principles and consequences|Explain the justification","Which step explains the decision?","Explain the justification"],
 ["compare","Logical operators","AND requires both propositions true|OR requires at least one true|NOT reverses truth value","Which reverses truth value?","NOT reverses truth value"],
 ["overview","Thought experiment","State assumptions|Derive implications|Evaluate limits of the scenario","What should be evaluated after deriving implications?","Evaluate limits of the scenario"],
 ["compare","Types of disagreement","Factual disagreement concerns evidence|Value disagreement concerns priorities|Semantic disagreement concerns meaning","Which concerns meaning?","Semantic disagreement concerns meaning"],
 ["sequence","Counterexample reasoning","State universal claim|Find one violating case|Reject or qualify claim","What can refute a universal claim?","Find one violating case"]
 ],
 engineering:[
 ["sequence","Design cycle","Define requirements|Build prototype|Test against requirements","What must testing use?","Test against requirements"],
 ["layers","Control system","Setpoint|Controller|Actuator|Plant","Which component drives the plant?","Actuator"],
 ["compare","Structural loading","Tension pulls apart|Compression pushes together|Shear slides adjacent parts","Which pushes together?","Compression pushes together"],
 ["overview","Reliability model","Redundancy adds alternative path|Monitoring detects faults|Maintenance restores performance","Which detects faults?","Monitoring detects faults"],
 ["sequence","Quality inspection","Measure component|Compare with tolerance|Accept or reject","What is compared to tolerance?","Measure component"],
 ["compare","Manufacturing methods","Casting fills a mold|Machining removes material|Additive manufacturing builds layers","Which removes material?","Machining removes material"],
 ["overview","Tolerance example","Nominal width: 50 mm|Allowed range: 49–51 mm|Measured width: 52 mm","Which value falls outside the allowed range?","Measured width: 52 mm"],
 ["sequence","Energy storage control","Charge storage|Hold energy|Discharge to load","What follows charging?","Hold energy"],
 ["overview","Safety layers","Prevent hazardous condition|Detect abnormal condition|Mitigate consequences","Which reduces consequences?","Mitigate consequences"],
 ["compare","Engineering constraints","Cost limits expenditure|Mass limits weight|Power limits energy per time","Which limits energy per time?","Power limits energy per time"]
 ],
 education:[
 ["sequence","Learning cycle","Retrieve prior knowledge|Practice a new skill|Receive corrective feedback","What follows practice?","Receive corrective feedback"],
 ["compare","Assessment types","Formative assessment guides learning|Summative assessment judges achievement|Diagnostic assessment identifies gaps","Which identifies gaps?","Diagnostic assessment identifies gaps"],
 ["overview","Learning objective","Observable action|Conditions of performance|Criterion of success","Which specifies how success is judged?","Criterion of success"],
 ["sequence","Spaced practice","Initial practice|Delayed retrieval|Further delayed retrieval","What follows initial practice?","Delayed retrieval"],
 ["compare","Feedback","Task feedback addresses correctness|Process feedback addresses strategy|Self-regulation feedback addresses monitoring","Which addresses strategy?","Process feedback addresses strategy"],
 ["overview","Worked example","Show problem|Show solution steps|Explain reason for each step","Which gives reasons rather than just steps?","Explain reason for each step"],
 ["sequence","Project-based lesson","Frame authentic problem|Investigate options|Present supported solution","What follows investigation?","Present supported solution"],
 ["compare","Memory tasks","Recognition identifies seen item|Recall retrieves without seeing item|Transfer applies knowledge to new case","Which applies knowledge to a new case?","Transfer applies knowledge to new case"],
 ["overview","Accessible learning","Captions support audio access|Text alternatives support images|Keyboard controls support navigation","Which supports images?","Text alternatives support images"],
 ["sequence","Skill scaffold","Teacher demonstrates|Learner practices with support|Learner practices independently","What is the final stage?","Learner practices independently"]
 ],
 environment:[
 ["sequence","Waste handling","Separate recyclable material|Collect sorted material|Process into secondary material","What follows sorting?","Collect sorted material"],
 ["compare","Energy sources","Solar converts sunlight|Wind uses moving air|Hydropower uses moving water","Which uses moving water?","Hydropower uses moving water"],
 ["overview","Carbon accounting","Direct emissions occur on site|Purchased energy has indirect emissions|Value chain adds other indirect emissions","Which occurs on site?","Direct emissions occur on site"],
 ["sequence","Water treatment example","Screen large debris|Filter smaller particles|Disinfect water","What follows filtration?","Disinfect water"],
 ["compare","Resource use","Reuse preserves an item|Repair restores function|Recycle recovers material","Which restores function?","Repair restores function"],
 ["overview","Habitat conservation","Protect existing habitat|Restore degraded habitat|Connect fragmented habitat","Which addresses fragmentation?","Connect fragmented habitat"],
 ["compare","Weather and climate","Weather is short-term conditions|Climate summarizes long-term patterns|Climate change is change in those patterns","Which summarizes long-term patterns?","Climate summarizes long-term patterns"],
 ["sequence","Product lifecycle","Extract raw materials|Manufacture product|Use product|Manage end of life","Which stage comes after use?","Manage end of life"],
 ["overview","Water budget example","Inflow: 100 units|Outflow: 70 units|Storage increase: 30 units","What is the storage increase?","Storage increase: 30 units"],
 ["compare","Pollution control","Source control avoids release|Treatment removes contaminants|Monitoring measures conditions","Which avoids release?","Source control avoids release"]
 ],
 health_education:[
 ["sequence","Handwashing education","Wet hands|Apply soap and rub|Rinse and dry","What follows applying soap and rubbing?","Rinse and dry"],
 ["overview","Basic nutrition concepts","Carbohydrates supply energy|Protein provides amino acids|Fat supplies concentrated energy","Which provides amino acids?","Protein provides amino acids"],
 ["compare","Activity concepts","Aerobic exercise trains endurance|Resistance exercise trains strength|Flexibility exercise trains range of motion","Which trains strength?","Resistance exercise trains strength"],
 ["overview","Sleep education","Regular schedule supports rhythm|Dark environment reduces light exposure|Quiet environment reduces noise","Which reduces noise?","Quiet environment reduces noise"],
 ["compare","Health evidence","Anecdote describes an individual experience|Observational study records associations|Randomized trial can test interventions","Which can test interventions through random assignment?","Randomized trial can test interventions"],
 ["sequence","Preparing a medical appointment","List questions|Bring relevant records|Discuss concerns with clinician","What is brought to the appointment?","Bring relevant records"],
 ["overview","Hydration education","Water is lost through sweat|Fluid intake replenishes water|Needs vary by activity and environment","What affects individual needs?","Needs vary by activity and environment"],
 ["compare","Prevention concepts","Primary prevention aims to avoid disease|Secondary prevention detects disease early|Tertiary prevention reduces complications","Which aims at early detection?","Secondary prevention detects disease early"],
 ["overview","Measurement uncertainty","Device readings may vary|Repeated measurements can reveal pattern|Clinical context affects interpretation","What can reveal a pattern?","Repeated measurements can reveal pattern"],
 ["sequence","Public health communication","Identify audience|Explain evidence and uncertainty|Provide practical guidance","What precedes practical guidance?","Explain evidence and uncertainty"]
 ],
 design:[
 ["compare","Visual hierarchy","Title communicates main claim|Supporting labels explain relationships|Details contain evidence","Which communicates main claim?","Title communicates main claim"],
 ["sequence","Design research","Observe user task|Identify friction|Test a revised design","What precedes the revised design test?","Identify friction"],
 ["compare","Chart selection","Bar chart compares categories|Line chart shows ordered trends|Scatter plot shows paired variables","Which shows paired variables?","Scatter plot shows paired variables"],
 ["overview","Accessibility","Contrast helps text legibility|Labels convey meaning without color|Focus indicators show keyboard position","Which shows keyboard position?","Focus indicators show keyboard position"],
 ["compare","Typography","Font size creates hierarchy|Line spacing improves line separation|Line length affects scanning","Which improves line separation?","Line spacing improves line separation"],
 ["sequence","Prototype iteration","Build candidate|Observe actual use|Revise based on evidence","What precedes revision?","Observe actual use"],
 ["overview","Information density","Main claim remains visible|Supporting facts stay accessible|Decorations should not obscure meaning","Which remains visible?","Main claim remains visible"],
 ["compare","Layout patterns","Grid aligns repeated items|Flow diagram expresses process|Network diagram expresses connections","Which expresses connections?","Network diagram expresses connections"],
 ["sequence","Visual verification","Check source facts|Render actual layout|Inspect legibility and errors","What follows rendering?","Inspect legibility and errors"],
 ["overview","Color semantics","Consistent color marks related items|Labels preserve meaning without color|Excess colors can distract","What preserves meaning without color?","Labels preserve meaning without color"]
 ]};
export const version="benchmark-1";
export const tasks=Object.entries(groups).flatMap(([domain,rows])=>rows.map(([intent,title,facts,question,answer],i)=>{
 const statements=facts.split("|");const options=statements.map((x,j)=>({id:"f"+(j+1),text:x}));
 if(!options.some(o=>o.text===answer))throw Error(title+" oracle");
 return {id:domain+"-"+String(i+1).padStart(2,"0"),domain,intent,title,source:statements.join(". ")+".",facts:options,question,answerId:options.find(o=>o.text===answer).id,features:{relation:intent,unitCount:statements.length,quantitative:/\d/.test(facts),language:"en",audience:"general",complexity:"introductory"},sourceKind:"original-educational-fixture",version};
}));
export const publicTasks=()=>tasks.map(({answerId,...t})=>t);
export function taskPlan(t,style="clean"){return {title:t.title,summary:"Use only the supplied facts. This is an educational benchmark.",takeaway:t.title+": key information",language:"en",style,intent:t.intent,items:t.facts.map(f=>({id:f.id,label:f.text,detail:f.text,refs:["fixture"]})),sources:[{id:"fixture",label:"Benchmark source "+t.id,excerpt:t.source}]}};
export const arms=["brief-clean","brief-sketch","story-clean"];
export function armInput(t,arm){if(!arms.includes(arm))throw Error("Unknown arm");return {mode:arm.startsWith("story")?"story":"brief",args:{plan:taskPlan(t,arm.endsWith("sketch")?"sketch":"clean"),...(arm.startsWith("story")?{story:{voice:"silent",autoAdvance:false}}:{})}}}
