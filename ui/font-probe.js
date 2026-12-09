// Browser font availability is a risk signal, never proof that all requested glyphs exist.
const generic=new Set(["system-ui","ui-sans-serif","ui-serif","ui-monospace","sans-serif","serif","monospace","cursive","fantasy","emoji","math","fangsong"]);
export function fontProbe(family,size=16){
 if(!family||typeof document==="undefined")return {fontAvailable:null,fontFallbackSuspected:null};
 try{
  const font=size+"px "+family,ready=document.fonts?.check(font)??null;
  const first=family.split(",")[0].trim().replace(/^['"]|['"]$/g,"");
  if(!first||generic.has(first.toLowerCase()))return {fontAvailable:ready,fontFallbackSuspected:false};
  const ctx=document.createElement("canvas").getContext("2d");if(!ctx)return {fontAvailable:ready,fontFallbackSuspected:null};
  // A missing named family yields exactly the fallback metrics in all three probes.
  const probe="MmWw0123456789@# 汉字 Äé",safe=first.replace(/["\\]/g,"");
  const equal=["serif","sans-serif","monospace"].every(f=>{ctx.font=size+"px "+f;const a=ctx.measureText(probe).width;ctx.font=size+'px "'+safe+'", '+f;return Math.abs(ctx.measureText(probe).width-a)<.01});
  return {fontAvailable:ready,fontFallbackSuspected:equal};
 }catch{return {fontAvailable:null,fontFallbackSuspected:null}}
}
