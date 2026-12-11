// Native SVG, fixed local rendering. Radial distance is the sole quantitative channel.
export function drawDecisionOrbit(svg,layer,a,ink,paper,uid){
 const o=a.orbit,{cx,cy,R,thresholdRadius:tr,zh}=o;
 const add=(tag,attrs,text)=>{const e=svg(tag,attrs,text);layer.append(e);return e};
 const line=(x1,y1,x2,y2,attrs={})=>add("line",{x1,y1,x2,y2,...attrs});
 const txt=(x,y,text,size,fill=ink,attrs={})=>add("text",{x,y,fill,"font-size":size,"font-weight":550,...attrs},text);
 const defs=svg("defs"),g=svg("radialGradient",{id:uid+"-halo"});for(const [offset,opacity] of [[0,.18],[.54,.07],[1,0]])g.append(svg("stop",{offset,"stop-color":"#58D9D2","stop-opacity":opacity}));defs.append(g);layer.append(defs);
 add("circle",{cx,cy,r:R*1.28,fill:"url(#"+uid+"-halo)","aria-hidden":"true"});
 // A deterministic, engraved orbital field: decorative, never a count or scale.
 for(let j=0;j<32;j++){
  const r=R*(.82+j*.011),a=-2.86+j*.029,b=.15+j*.021;
  const p=t=>[cx+r*Math.cos(t),cy+r*Math.sin(t)].join(" ");
  add("path",{d:"M "+p(a)+" A "+r+" "+r+" 0 0 1 "+p(b),fill:"none",stroke:j%7===0?"#D9BA84":"#6ABBBF","stroke-opacity":j%7===0?.21:.07,"stroke-width":.75,"aria-hidden":"true"});
 }
 for(let j=0;j<24;j++){
  const r=R*(.84+j*.014),a=.52-j*.013,b=2.6+j*.012,p=t=>[cx+r*Math.cos(t),cy+r*Math.sin(t)].join(" ");
  add("path",{d:"M "+p(a)+" A "+r+" "+r+" 0 0 1 "+p(b),fill:"none",stroke:"#6ABBBF","stroke-opacity":.07,"stroke-width":.75,"aria-hidden":"true"});
 }
 for(let j=1;j<=5;j++)add("circle",{cx,cy,r:R*j/5,fill:"none",stroke:ink,"stroke-width":.7,"stroke-opacity":.13,"aria-hidden":"true"});
 // Decorative engraving ticks, not values or time.
 for(let i=0;i<120;i++){const a=i*Math.PI/60,rr=R*1.12,rr2=rr+(i%10===0?8:3);line(cx+rr*Math.cos(a),cy+rr*Math.sin(a),cx+rr2*Math.cos(a),cy+rr2*Math.sin(a),{stroke:ink,"stroke-opacity":i%10===0?.38:.13,"stroke-width":.8,"aria-hidden":"true"})}
 add("circle",{cx,cy,r:tr,fill:"none",stroke:"#F4D99C","stroke-width":1.8,"stroke-dasharray":"5 5","data-threshold-ring":o.threshold});
 // Labels for zero and threshold, separated from the sample points.
 txt(cx,cy+5,"0",15,"#A7C5CC",{"text-anchor":"middle"});
 txt(cx,cy-R*1.36,o.thresholdLabel+" "+o.rule+" "+o.threshold+" "+o.unit, o.wide?19:20,"#F4D99C",{"text-anchor":"middle","font-weight":700});
 for(const m of a.marks){
  const co=m.color,angle=m.angle,xx=cx+R*1.08*Math.cos(angle),yy=cy+R*1.08*Math.sin(angle);
  line(cx,cy,xx,yy,{stroke:ink,"stroke-opacity":.15,"stroke-dasharray":"2 5","aria-hidden":"true"});
  if(m.rad!==null){
   const x=m.x,y=m.y;
   // Fine curved trail ends at the actual marker; only marker radius carries data.
   for(let j=0;j<9;j++){const bend=(j-4)*R*.026;add("path",{d:`M ${cx} ${cy} Q ${(cx+x)/2-Math.sin(angle)*bend} ${(cy+y)/2+Math.cos(angle)*bend} ${x} ${y}`,fill:"none",stroke:co,"stroke-width":.8,"stroke-opacity":.16,"aria-hidden":"true"})}
   for(const [r,opacity] of [[17,.06],[11,.13],[6,.24]])add("circle",{cx:x,cy:y,r,fill:co,"fill-opacity":opacity,"aria-hidden":"true"});
   add("circle",{cx:x,cy:y,r:4.8,fill:co,stroke:paper,"stroke-width":1,"data-data-mark":m.id,"data-data-role":"decision-orbit","data-orbit-value":m.value,"data-orbit-pass":String(m.pass)});
   const lx=cx+R*1.20*Math.cos(angle),ly=cy+R*1.20*Math.sin(angle);
   txt(lx,ly+6,String(m.index).padStart(2,"0"),18,co,{"text-anchor":"middle","font-weight":700});
  }
  const y=o.listY+(m.index-1)*o.rowH;
  const color=m.value===null?"#A7C5CC":co;
  txt(o.listX,y+18,String(m.index).padStart(2,"0"),18,color,{"font-weight":700});
  const label=txt(o.listX+38,y+18,m.label,o.wide?20:20,ink);
  const available=o.listW-(o.wide?38:152);
  if(m.label.length*20>available){label.setAttribute("textLength",Math.max(50,available));label.setAttribute("lengthAdjust","spacingAndGlyphs")}
  if(o.wide){
   txt(o.listX+38,y+47,m.value===null?"—":String(m.value)+" "+o.unit,27,color,{"font-weight":700});
   txt(o.listX+o.listW,y+47,m.pass===null?(zh?"未知":"Unknown"):m.pass?(zh?"达门槛":"Meets"):(zh?"未达":"Outside"),14,color,{"text-anchor":"end"});
   line(o.listX,y+57,o.listX+o.listW,y+57,{stroke:ink,"stroke-opacity":.13});
  }else {txt(o.listX+o.listW-18,y+18,m.value===null?"—":String(m.value)+" "+o.unit,23,color,{"text-anchor":"end","font-weight":700});txt(o.listX+o.listW,y+18,m.pass===null?"?":m.pass?"✓":"×",18,color,{"text-anchor":"end"});}
 }
}
