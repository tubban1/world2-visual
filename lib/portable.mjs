import {prepare} from "./presentation.mjs";
export function validatePortableWork(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw)||raw.format!=="world2-work-1"||!["brief","story","explorer"].includes(raw.mode)||Object.keys(raw).some(k=>!["format","mode","document","portrait","story","explorer"].includes(k))||JSON.stringify(raw).length>150000)throw Error("Invalid portable work");
 if(raw.mode!=="story"&&raw.story||raw.mode!=="explorer"&&raw.explorer)throw Error("Invalid portable mode");
 const args={document:raw.document,story:raw.story,explorer:raw.explorer},p=prepare(raw.mode,args);
 if(raw.portrait)p.portrait=prepare(raw.mode,{...args,document:raw.portrait}).document;
 return {format:"world2-work-1",mode:p.mode,document:p.document,...(p.portrait?{portrait:p.portrait}:{}),...(p.story?{story:p.story}:{}),...(p.explorer?{explorer:p.explorer}:{})};
}
