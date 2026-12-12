import {z} from "zod";
import {validatePortableWork} from "./portable.mjs";
export const portableSchema=z.object({format:z.literal("world2-work-1"),mode:z.enum(["brief","story","explorer"]),document:z.record(z.string(),z.unknown()),portrait:z.record(z.string(),z.unknown()).optional(),story:z.record(z.string(),z.unknown()).optional(),explorer:z.record(z.string(),z.unknown()).optional()}).strict();
export const renderRequestSchema=z.object({work:portableSchema,format:z.enum(["png","svg","json"]),time:z.number().finite().min(0).max(180).optional(),step:z.number().int().min(0).max(7).optional(),values:z.record(z.string(),z.number().finite()).optional()}).strict();
export function portableFromPresentation(p){return validatePortableWork({format:"world2-work-1",mode:p.mode,document:p.document,...(p.portrait?{portrait:p.portrait}:{}),...(p.story?{story:p.story}:{}),...(p.explorer?{explorer:p.explorer}:{})})}
export function deliveryInfo(p,renderer=false){return {format:"world2-work-1",mode:p.mode,viewer:"https://visual.world2.co/",availableOutputs:renderer?["json","png","svg"]:["json"],interactive:"Open the portable JSON in Web Studio or an MCP Apps host. No stored work or public share link was created.",renderStatus:renderer?"on-request":"portable-only"}}
export function normalizeRender(raw){const r=renderRequestSchema.parse(raw),work=validatePortableWork(r.work);
 if((r.time!==undefined||r.step!==undefined)&&work.mode!=="story")throw Error("time/step apply only to story");
 if(r.time!==undefined&&r.step!==undefined)throw Error("Choose time or step, not both");
 if(r.step!==undefined&&r.step>=work.document.steps.length)throw Error("Step outside story");
 if(r.time!==undefined&&!work.story?.timeline&&!work.story?.semantic)throw Error("Step-only story: select step instead of time");
 if(r.values&&work.mode!=="explorer")throw Error("values apply only to explorer");
 if(r.values){for(const [id,n] of Object.entries(r.values)){const v=work.explorer.variables.find(v=>v.id===id);if(!v||n<v.min||n>v.max||Math.abs((n-v.min)/v.step-Math.round((n-v.min)/v.step))>1e-7)throw Error("Invalid scenario value: "+id)}}
 if(r.format==="json"&&(r.time!==undefined||r.step!==undefined||r.values))throw Error("JSON exports the original work; use PNG/SVG for a selected state");
 return {...r,work}
}
