import {z} from "zod";
import {selectReferences,grammar} from "./reference-library.mjs";
import {cvaDomains,domainDirection} from "./cva-domains.mjs";
const text=z.string().trim().min(1).max(500);
export const creativeBriefSchema=z.object({intent:z.enum(["comparison","change","relationship","mechanism","sequence","space","culture","distribution","hierarchy","exploration","interaction","creative","uncertainty"]),domain:z.enum(Object.keys(cvaDomains)).optional(),audience:text,question:text,claim:text.optional(),facts:z.array(text).max(16),uncertainties:z.array(text).max(12),mode:z.enum(["brief","story","explorer"])}).strict();
const directions={
 comparison:["aligned magnitude with exact labels","subject-derived equal-unit mosaic","ranked or grouped small multiples without unsupported order"],
 change:["common-axis sequence","subject-derived evolving silhouette","synchronized snapshots with exact values"],
 relationship:["explicit topology","subject-derived relational metaphor","focus and context of the same edges"],
 mechanism:["isolated components","coordinated movement of components","controlled model with declared assumptions"],
 sequence:["successive states","continuous subject-specific journey","juxtaposed key states"],
 space:["scaled spatial structure","section or exploded view","focus and context"],
 culture:["meaningful object comparison","editorial illustration","annotated small multiples"],
 distribution:["shared scale","equal-unit marks when integer counts permit","density with explicit sampling meaning"],
 hierarchy:["nested groups","explicit tree","focus and context"],
 exploration:["overview and detail","linked views","bounded parameter experiment"],
 interaction:["direct manipulation","linked comparison","bounded scenario exploration"],
 creative:["single dominant shape","subject-derived visual metaphor","procedural art with separate factual labels"],
 uncertainty:["intervals on a shared scale","layered possible states","scenario comparison with assumptions"]
};
export function directBrief(raw){
 const b=creativeBriefSchema.parse(raw),domain=domainDirection(b.domain);
 return {brief:b,referencePrinciples:selectReferences(b.intent),grammar:grammar.map(g=>g.id),propositions:domain?domain.approaches.map(([structure,task,operators],i)=>({id:"concept-"+(i+1),structure,task,operators})):directions[b.intent].map((structure,i)=>({id:"concept-"+(i+1),structure,task:"Author an original subject-specific composition; explain its encoding and why it aids the question."})),...(domain?{domainAcceptance:{checks:domain.checks,review:domain.review}}:{}),invariants:{facts:b.facts,uncertainties:b.uncertainties,claim:b.claim??null,noClaimInvented:!b.claim},review:"Render all distinct candidates, compare actual images and relevant motion/interaction. No aesthetic score has been assigned."};
}
