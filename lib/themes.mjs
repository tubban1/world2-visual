import {contrast,luminance} from "./creative.mjs";
// Shared visual design tokens. Semantic meanings and numeric data never change.
export const styles=["auto","sketch","clean","technical","illustrative"];
const themes={
 sketch:{name:"Sketch",font:"system-ui, sans-serif",heading:"system-ui, sans-serif",roughness:1.15,bowing:.65,stroke:2,fill:"hachure",wash:.10,radius:7,duration:.65,paper:"#fffdf7",surface:"#f6f4ec",grid:"#d4dace",light:["#253d3b","#5a706c","#24735b","#94641f","#a34448","#3c6d93","#775b94"],dark:["#e9f1e8","#aabdb5","#81c6a4","#e7bb76","#f0a0a1","#9dc2e5","#c8b1e4"],darkPaper:"#202b29",darkSurface:"#17211f"},
 clean:{name:"Editorial",font:"system-ui, sans-serif",heading:"Georgia, 'Songti SC', 'Noto Serif CJK SC', serif",roughness:0,bowing:0,stroke:1.45,fill:"solid",wash:.065,radius:2,duration:.36,paper:"#ffffff",surface:"#f6f6f5",grid:"#d9dce0",light:["#20262c","#5d6871","#17674e","#8b5917","#a43140","#2457a6","#7350a1"],dark:["#f1f3f6","#aab6c4","#78c9a5","#efbd72","#f5a5ac","#91b9ff","#c7a8f7"],darkPaper:"#1c222b",darkSurface:"#14191f"},
 technical:{name:"Technical",font:"system-ui, sans-serif",heading:"ui-monospace, 'SFMono-Regular', Consolas, monospace",roughness:0,bowing:0,stroke:1.35,fill:"solid",wash:.09,radius:0,duration:.28,paper:"#f4f9fc",surface:"#eaf2f8",grid:"#b8cfdf",light:["#18384d","#49677b","#176b5e","#8b581c","#a2394c","#176b9e","#65518d"],dark:["#e2f1fc","#a8c3d7","#7bc9b1","#ecc080","#f0a0ae","#84c9fa","#c1adf0"],darkPaper:"#162b3b",darkSurface:"#10202e"},
 illustrative:{name:"Illustrative",font:"system-ui, sans-serif",heading:"system-ui, sans-serif",roughness:.38,bowing:.25,stroke:2.6,fill:"solid",wash:.20,radius:18,duration:.8,paper:"#fff9f1",surface:"#f8efe5",grid:"#e2cdbb",light:["#40302c","#755e53","#247257","#996018","#a2384d","#3c649b","#78519a"],dark:["#f5ebe0","#ccb7a9","#82c9a6","#efbf7c","#f5a4ac","#9fc2f0","#d0b0ea"],darkPaper:"#302727",darkSurface:"#241d20"}
};
export function resolveStyle(doc,mode="brief"){if(doc.style&&doc.style!=="auto"&&themes[doc.style])return doc.style;const elements=doc.elements??[];if(mode==="story")return "sketch";if(mode==="explorer"||elements.some(e=>e.kind==="engine"&&["space","board"].includes(e.scene?.type)))return "technical";if(elements.some(e=>e.kind==="chart"||e.kind==="engine"&&e.scene?.type==="series"))return "clean";if(elements.filter(e=>e.kind==="symbol").length>=3)return "illustrative";return "sketch";}
export function design(style="sketch",dark=false){const t=themes[style]??themes.sketch;const tones=Object.fromEntries(["ink","muted","green","amber","red","blue","violet"].map((k,i)=>[k,(dark?t.dark:t.light)[i]]));return {...t,tones,semantic:{neutral:tones.muted,positive:tones.green,warning:tones.amber,negative:tones.red},series:[tones.blue,tones.green,tones.amber,tones.violet,tones.red,tones.muted],paper:dark?t.darkPaper:t.paper,surface:dark?t.darkSurface:t.surface,grid:dark?"#48606b":t.grid};}
export const typography=Object.freeze({caption:14,body:18,subtitle:24,heading:36,display:48,lineHeight:1.25,spacing:8});
export function browserDesign(style){if(style&&typeof style==="object")return style;return design(style,globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches??false)}
export function themeVariables(t){return {"--paper":t.paper,"--surface":t.surface,"--ink":t.tones.ink,"--muted":t.tones.muted,"--accent":t.tones.green,"--grid":t.grid,"--theme-font":t.font,"--heading-font":t.heading,"--theme-radius":t.radius+"px","--visual-body-size":typography.body+"px","--visual-caption-size":typography.caption+"px","--visual-spacing":typography.spacing+"px","--visual-line-height":typography.lineHeight}}

// Viewer chrome stays neutral; visual material belongs to the document.
// All authored controls are independent parameters, not named style presets.
export function authoredDesign(art){
 const a=art??{paper:"#FFFFFF",ink:"#20262C",font:"system"};
 const t=design("clean",luminance(a.paper)<.35);t.name="Authored";t.paper=a.paper;t.surface=a.paper;t.tones.ink=a.ink;
 for(const key of Object.keys(t.tones)){if(key==="ink")continue;const c=a.palette?.[key]??t.tones[key];t.tones[key]=contrast(c,a.paper)>=4.5?c:a.ink}
 t.font=t.heading={system:"system-ui, sans-serif",serif:"Georgia, 'Songti SC', serif",mono:"ui-monospace, monospace"}[a.font]??"system-ui, sans-serif";
 t.stroke=a.stroke??1.45;t.roughness=a.roughness??0;t.bowing=a.bowing??0;t.wash=a.wash??.08;t.fill="hachure";t.radius=0;
 t.semantic={neutral:t.tones.muted,positive:t.tones.green,warning:t.tones.amber,negative:t.tones.red};t.series=[t.tones.blue,t.tones.green,t.tones.amber,t.tones.violet,t.tones.red,t.tones.muted];return t;
}
