// Original deterministic decorative material. No physical height or data is encoded.
// Coherent broad relief and local fine texture are evaluated separately.
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function hash(x,y,seed){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(seed,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y,s){const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b),p=hash(a,b,s)*(1-u)+hash(a+1,b,s)*u,q=hash(a,b+1,s)*(1-u)+hash(a+1,b+1,s)*u;return p*(1-v)+q*v;}
function broad(x,y,s){return noise(x,y,s)*.64+noise(x*2.13+17,y*2.13-5,s+31)*.26+noise(x*4.3-7,y*4.3+11,s+43)*.10;}
export function printFinish(e){
 const f=e.silhouette.finish,S=512,pixels=new Uint8ClampedArray(S*S*4),seed=e.seed,ang=f.angle*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang),pal=e.colors.map(rgb),shade=t=>{const q=clamp(t)*(pal.length-1),i=Math.floor(q),p=pal[i],b=pal[Math.min(i+1,pal.length-1)],u=q-i;return p.map((v,j)=>v+(b[j]-v)*u)};
 function relief(x,y){const u=(x*ca+y*sa)*f.scale,v=(-x*sa+y*ca)*f.scale,w=u+.82*(broad(u*.62+3,v*.7,seed)-.5),z=v+.74*(broad(u*.66,v*.68+12,seed+5)-.5),a=broad(w,z,seed+9);return clamp(.53*a+.47*(.5+.5*Math.sin(4.4*z+6*a+2*Math.sin(w*1.2))));}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
 const u=(x+.5)/S,v=(y+.5)/S,h=relief(u,v),dx=relief(u+.004,v)-h,dy=relief(u,v+.004)-h,light=clamp(.56+(dx+dy*.8)*12),grain=hash(x,y,seed+23),patch=smooth((noise(u*4+2,v*4-9,seed+15)-.20)*1.75),phase=h*(f.style==="silk"?42:26),ridge=Math.abs(phase-Math.round(phase));
 const line=1-smooth(ridge*5),fiber=f.style==="paper"?.06:f.style==="silk"?.20:.29;
 const q=clamp(.18+.49*h+.33*light+fiber*line*patch+(grain-.5)*(f.style==="paper"?.15:.07)),color=shade(q),alpha=f.strength*(.23+.45*patch+.20*light);
 const k=(y*S+x)*4;pixels.set([Math.round(color[0]),Math.round(color[1]),Math.round(color[2]),Math.round(alpha*255)],k);
 }return {size:S,pixels};
}
