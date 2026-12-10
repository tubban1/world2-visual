import {mathjax} from "@mathjax/src/js/mathjax.js";
import {TeX} from "@mathjax/src/js/input/tex.js";
import {SVG} from "@mathjax/src/js/output/svg.js";
import {liteAdaptor} from "@mathjax/src/js/adaptors/liteAdaptor.js";
import {RegisterHTMLHandler} from "@mathjax/src/js/handlers/html.js";
import {MathJaxTexFont} from "@mathjax/mathjax-tex-font/js/svg.js";
import "@mathjax/src/js/input/tex/base/BaseConfiguration.js";
import "@mathjax/src/js/input/tex/ams/AmsConfiguration.js";
import {validateTex} from "../../lib/math-visual.mjs";
const a=liteAdaptor();RegisterHTMLHandler(a);
const math=mathjax.document("",{InputJax:new TeX({packages:["base","ams"],maxBuffer:4096,maxMacros:200,formatError:(_,e)=>{throw e}}),OutputJax:new SVG({fontCache:"none",fontData:MathJaxTexFont})});
function render(tex){validateTex(tex);const html=a.outerHTML(math.convert(tex,{display:true}));const xml=new DOMParser().parseFromString(html.slice(html.indexOf("<svg"),html.lastIndexOf("</svg>")+6),"image/svg+xml"),node=xml.documentElement;
 if(node.localName!=="svg"||node.querySelector("merror,[data-mml-node=merror],parsererror"))throw Error("Formula rendering failed");
 const tags=new Set(["svg","g","path","rect","line","polygon","polyline","circle","ellipse","text","title"]),attrs=new Set(["xmlns","viewBox","width","height","x","y","x1","y1","x2","y2","rx","ry","cx","cy","r","d","points","transform","fill","stroke","stroke-width","fill-rule","stroke-linecap","stroke-linejoin","font-size","font-family","text-anchor","role","focusable"]);
 for(const el of [node,...node.querySelectorAll("*")]){if(!tags.has(el.localName))throw Error("Unsafe formula geometry");for(const attr of [...el.attributes]){if(!attrs.has(attr.name))el.removeAttribute(attr.name);else if(/url\s*\(/i.test(attr.value))throw Error("Unsafe formula reference");}}
 return document.importNode(node,true);
}
(window.World2VisualEngines??={}).math={render};
