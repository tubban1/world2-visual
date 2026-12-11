// Local SVG primitives. Data geometry is already computed and checked.
export function drawAtlasMark(svg,layer,m,ink,paper,uid){
 const attrs={"data-data-mark":m.id,"data-data-role":"atlas","data-atlas-value":m.value,fill:m.color,stroke:paper,"stroke-width":1.3};
 let x,y,size,shape;
 if(m.shape==="tile"){shape=svg("rect",{...attrs,x:m.x,y:m.y,width:m.w,height:m.h});x=m.x+m.w/2;y=m.y+m.h/2;size=Math.min(m.w,m.h)}
 else if(m.shape==="disc"){shape=svg("circle",{...attrs,cx:m.x,cy:m.y,r:m.r});x=m.x;y=m.y;size=m.r*2}
 else if(m.shape==="stratum"){
 const path=q=>"M "+q[0].join(" ")+" C "+q.slice(1).map(p=>p.join(" ")).join(" "),rev=[...m.b].reverse();
 const d=path(m.a)+" L "+rev[0].join(" ")+" C "+rev.slice(1).map(p=>p.join(" ")).join(" ")+" Z";
 const id=uid+"-tone",defs=svg("defs"),grad=svg("linearGradient",{id,x1:0,y1:0,x2:1,y2:1});
 for(const [offset,opacity] of [[0,.68],[.35,1],[.7,.84],[1,1]])grad.append(svg("stop",{offset,"stop-color":m.color,"stop-opacity":opacity}));defs.append(grad);layer.append(defs);
 shape=svg("path",{...attrs,d,fill:"url(#"+id+")","stroke-width":.9});
 layer.append(shape);
 const at=(q,t)=>q[0].map((_,i)=>q[0][i]*(1-t)**3+3*q[1][i]*t*(1-t)**2+3*q[2][i]*t*t*(1-t)+q[3][i]*t**3);
 const t=.13+.055*(m.index%4),p=at(m.a,t),q=at(m.b,t);x=(p[0]+q[0])/2;y=(p[1]+q[1])/2;size=Math.abs(p[1]-q[1]);
 if(size>12)for(const line of m.lines)layer.append(svg("path",{d:path(line),fill:"none",stroke:paper,"stroke-width":.65,"stroke-opacity":.25,"aria-hidden":"true"}));
 // Labels are placed inside bands with sufficient thickness. Tiny values
 // retain exact numbered labels in the reading key, no artificial minimum area.
 }else{const p=(r,a)=>[m.cx+r*Math.cos(a),m.cy+r*Math.sin(a)].join(" "),s=m.end-m.a,big=s>Math.PI?1:0;const d=s>=2*Math.PI-1e-9?"M "+p(m.R,m.a)+" A "+m.R+" "+m.R+" 0 1 1 "+p(m.R,m.a+Math.PI)+" A "+m.R+" "+m.R+" 0 1 1 "+p(m.R,m.a)+" L "+p(m.r,m.a)+" A "+m.r+" "+m.r+" 0 1 0 "+p(m.r,m.a+Math.PI)+" A "+m.r+" "+m.r+" 0 1 0 "+p(m.r,m.a)+" Z":"M "+p(m.R,m.a)+" A "+m.R+" "+m.R+" 0 "+big+" 1 "+p(m.R,m.end)+" L "+p(m.r,m.end)+" A "+m.r+" "+m.r+" 0 "+big+" 0 "+p(m.r,m.a)+" Z";shape=svg("path",{...attrs,d,"fill-rule":"evenodd"});const a=(m.a+m.end)/2,r=(m.R+m.r)/2;x=m.cx+r*Math.cos(a);y=m.cy+r*Math.sin(a);size=Math.min(m.R-m.r,s*r)}
 if(m.shape!=="stratum")layer.append(shape);if(size>=22){const rgb=m.color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4),lum=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;layer.append(svg("text",{x,y:y+5,"font-size":Math.min(24,size*.52),"font-weight":"700","text-anchor":"middle",fill:lum>.179?"#101820":"#FFFFFF","aria-hidden":"true"},String(m.index).padStart(2,"0")))}
}
