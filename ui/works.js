import {prepare} from "../lib/presentation.mjs";
const hex=v=>Array.from(v,x=>x.toString(16).padStart(2,"0")).join("");
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const bytes=s=>Uint8Array.from(s.match(/.{2}/g),x=>parseInt(x,16));
const b64=v=>{let s="";for(let i=0;i<v.length;i+=8192)s+=String.fromCharCode(...v.subarray(i,i+8192));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
const id=v=>typeof v==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(v);
const secret=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
export function validateRecovery(r){if(!r||Object.keys(r).length!==4||r.format!=="world2-work-recovery-1"||!id(r.id)||!secret(r.token)||!secret(r.key))throw Error("Invalid recovery file");return {format:r.format,id:r.id,token:r.token,key:r.key}}
export function newRecovery(){return {format:"world2-work-recovery-1",id:crypto.randomUUID(),token:random(),key:random()}}
export function validateBundle(raw){
 if(!raw||raw.format!=="world2-work-1"||Object.keys(raw).some(k=>!["format","mode","document","story","explorer","portrait"].includes(k)))throw Error("Invalid work format");
 const p=prepare(raw.mode,{document:raw.document,story:raw.story,explorer:raw.explorer});
 const bundle={format:"world2-work-1",mode:p.mode,document:p.document,...(p.story?{story:p.story}:{}),...(p.explorer?{explorer:p.explorer}:{})};
 if(raw.portrait){if(p.story?.timeline)throw Error("Explicit timeline cannot use alternate layout");const narrow=prepare(p.mode,{document:raw.portrait,story:p.story,explorer:p.explorer}).document;if(JSON.stringify(narrow.elements.map(e=>e.id).sort())!==JSON.stringify(p.document.elements.map(e=>e.id).sort()))throw Error("Inconsistent alternate layout");bundle.portrait=narrow}
 return bundle;
}
const aad=(r,v)=>enc.encode("world2-work-1:"+r.id+":"+v);
async function key(r){return crypto.subtle.importKey("raw",bytes(r.key),"AES-GCM",false,["encrypt","decrypt"])}
export async function seal(r,v,raw){r=validateRecovery(r);if(!Number.isInteger(v)||v<1||v>20)throw Error("Invalid version");let plain=enc.encode(JSON.stringify(validateBundle(raw)));if(plain.length>119980)throw Error("Work exceeds storage budget");const nonce=crypto.getRandomValues(new Uint8Array(12)),ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce,additionalData:aad(r,v)},await key(r),plain));return {nonce:b64(nonce),ciphertext:b64(ciphertext)}}
export async function unseal(r,v,c){r=validateRecovery(r);const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(c.nonce),additionalData:aad(r,v)},await key(r),un64(c.ciphertext));return validateBundle(JSON.parse(dec.decode(plain)))}
export async function workRequest(r,action,data={},fetcher=fetch){r=validateRecovery(r);const url=(location.hostname==="127.0.0.1"||location.hostname==="localhost"?location.origin:"https://visual.world2.co")+"/works";const res=await fetcher(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,id:r.id,token:r.token,...data}),credentials:"omit",cache:"no-store"});let j;try{j=await res.json()}catch{throw Error("storage_unavailable")}if(!res.ok)throw Error(j.error??"storage_unavailable");return j}
