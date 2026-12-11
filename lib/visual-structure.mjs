// Detect limited structural repetition, not subjective aesthetics.
const visual=e=>!["text","bubble"].includes(e.kind);
const op=e=>[e.kind,e.shape??null,e.kind==="vector"?e.commands:null,e.kind==="path"?e.points:null,e.kind==="repeat"?[e.glyph?.shape,e.arrangement?.type,e.role]:null,e.kind==="dataArt"?[e.mapping,e.layout,e.fiberStyle]:null,e.kind==="field"?[e.field.type,e.silhouette?.commands]:null,e.kind==="engine"?[e.scene.type,e.scene.sculpture?.form]:null,e.kind==="material_surface"?[e.material,e.physics?.type,e.commands]:null,e.kind==="sceneGroup"?e.parts.map(p=>[p.kind,p.x,p.y,p.w,p.h,p.commands]):null,e.kind==="chart"?e.chart:null,e.kind==="particles"?e.velocity?.type:null];
const aspect=e=>Math.round(Math.log2(e.w/e.h)*2);
export function structureSignature(d){
 const a=d.elements.filter(visual);const items=a.map(e=>[op(e),aspect(e),Math.floor((e.x+e.w/2)/d.canvas.width*4),Math.floor((e.y+e.h/2)/d.canvas.height*4)]);
 // Text-only work needs an actual typography hierarchy change, not just title motion.
 return JSON.stringify(items.length?items:d.elements.filter(e=>e.kind==="text").map(e=>[Math.round(e.size/8),e.align,aspect(e),Math.floor((e.x+e.w/2)/d.canvas.width*4),Math.floor((e.y+e.h/2)/d.canvas.height*4)]));
}
export function templateWarnings(d){
 const shapes=d.elements.filter(e=>e.kind==="shape"&&e.shape==="rect"&&e.fill!=="none"),content=d.elements.filter(e=>e.kind==="text"),major=d.elements.some(e=>["dataArt","chart","engine","function","math","field","particles","sceneGroup","rig","glyphMorph","repeat","material_surface"].includes(e.kind));
 if(major||shapes.length<3)return [];
 for(const a of shapes){const group=shapes.filter(b=>Math.abs(b.w-a.w)<a.w*.08&&Math.abs(b.h-a.h)<a.h*.08&&content.some(t=>t.x>=b.x-1&&t.y>=b.y-1&&t.x+t.w<=b.x+b.w+1&&t.y+t.h<=b.y+b.h+1));if(group.length>=3)return [{code:"template_bias",ids:group.map(e=>e.id),message:"Repeated same-sized text panels dominate this composition. If the user did not request a card grid, revise toward a subject-specific visual structure. This is a structural heuristic, not an aesthetic verdict."}];}
 return [];
}
