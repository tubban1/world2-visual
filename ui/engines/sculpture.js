import {Scene,PerspectiveCamera,WebGLRenderer,BufferGeometry,BufferAttribute,ShaderMaterial,Points,Color,Vector3,NormalBlending} from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {sculptureGeometry} from "../../lib/spatial-art.mjs";
const vertex=`
attribute vec3 target;
attribute float seed;
attribute float tone;
attribute vec3 sourceNormal;
attribute vec3 targetNormal;
uniform float progress;
uniform float size;
uniform float pixelRatio;
varying float vTone;
varying float vDepth;
varying float vSeed;
varying float vLight;
varying float vRim;
void main(){
 float p=progress*progress*(3.0-2.0*progress);
 vec3 pos=mix(position,target,p);
 pos+=sin(vec3(pos.y,pos.z,pos.x)*3.3+seed*6.283)*sin(p*3.14159)*0.075;
 vec4 mv=modelViewMatrix*vec4(pos,1.0);
 float centerZ=(modelViewMatrix*vec4(0.0,0.0,0.0,1.0)).z;
 vDepth=clamp(0.5+(mv.z-centerZ)/3.0,0.0,1.0);
 vec3 localN=mix(sourceNormal,targetNormal,p);vec3 N=normalize(normalMatrix*(length(localN)>0.0001?localN:vec3(0.0,1.0,0.0)));
 vec3 L=normalize(vec3(-0.55,0.75,0.52));
 vLight=abs(dot(N,L));vRim=pow(1.0-abs(N.z),2.1);
 vTone=tone;vSeed=seed;
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(size*pixelRatio*(0.85+1.65*pow(seed,2.0))*(-centerZ/max(1.0,-mv.z)),0.7,9.0);
}`;
const fragment=`
uniform vec3 palette[6];
uniform float paletteLength;
uniform float glow;
uniform float lightingMode;
varying float vTone;
varying float vDepth;
varying float vSeed;
varying float vLight;
varying float vRim;
void main(){
 float r=length(gl_PointCoord-0.5)*2.0;
 if(r>1.0)discard;
 float light=lightingMode<0.5?clamp(0.12+0.70*vLight+0.15*vRim,0.0,1.0):lightingMode<1.5?clamp(0.15+0.75*vRim+0.18*vLight,0.0,1.0):clamp(0.42+0.40*vLight,0.0,1.0);
 float lit=clamp(light*0.64+vTone*0.24+vDepth*0.22,0.0,1.0);
 float q=lit*(paletteLength-1.0);
 vec3 col=palette[0];
 for(int i=0;i<5;i++){float a=clamp(q-float(i),0.0,1.0);col=mix(col,palette[i+1],a);}
 float core=exp(-r*r*3.8);
 float halo=exp(-r*r*2.1)*glow*0.46;
 float alpha=clamp((core+halo)*(0.24+0.40*vDepth+0.32*light+0.17*vSeed),0.0,0.98)*(1.0-smoothstep(0.75,1.0,r));
 gl_FragColor=vec4(col*(0.65+0.45*vDepth+0.33*light),alpha);
 #include <colorspace_fragment>
}`;
export function mountSculpture(mount,s){
 const scene=new Scene();scene.background=new Color(s.background);
 const cam=new PerspectiveCamera(32,1,.05,60);
 const az=s.azimuth*Math.PI/180,el=s.elevation*Math.PI/180,dir=new Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az));cam.position.copy(dir).multiplyScalar(5.4);
 const r=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});r.setPixelRatio(Math.min(2,devicePixelRatio));r.domElement.style.cssText="width:100%;display:block;touch-action:none";
 const panel=document.createElement("div");panel.className="space-viewport";panel.append(r.domElement);mount.append(panel);
 const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=false;ctl.enablePan=false;ctl.minDistance=3;ctl.maxDistance=12;ctl.update();
 const geo=new BufferGeometry(),data=sculptureGeometry(s);geo.setAttribute("position",new BufferAttribute(data.positions,3));geo.setAttribute("target",new BufferAttribute(data.targets,3));geo.setAttribute("seed",new BufferAttribute(data.seeds,1));geo.setAttribute("tone",new BufferAttribute(data.tones,1));geo.setAttribute("sourceNormal",new BufferAttribute(data.normals,3));geo.setAttribute("targetNormal",new BufferAttribute(data.targetNormals,3));geo.computeBoundingSphere();
 const palette=Array.from({length:6},(_,i)=>new Color(s.colors[Math.min(i,s.colors.length-1)]));
 const material=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{progress:{value:0},size:{value:s.pointSize},pixelRatio:{value:r.getPixelRatio()},palette:{value:palette},paletteLength:{value:s.colors.length},glow:{value:s.glow},lightingMode:{value:s.lighting==="rim"?1:s.lighting==="soft"?2:0}},transparent:true,depthWrite:false,depthTest:true,blending:NormalBlending});
 const cloud=new Points(geo,material);cloud.frustumCulled=false;scene.add(cloud);
 let frame=0,lost=false,disposed=false,progress=0,pending=null,initialFit=true;
 function frameDistance(aspect){const right=new Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right),tan=Math.tan(cam.fov*Math.PI/360),v=new Vector3();let max=3;
  for(const arr of [data.positions,data.targets])for(let i=0;i<arr.length;i+=3){v.fromArray(arr,i);const depth=v.dot(dir),vertical=Math.abs(v.dot(up)),horizontal=Math.abs(v.dot(right));max=Math.max(max,depth+Math.max(vertical/tan,horizontal/(tan*aspect)));}
  return Math.min(11,max*1.10+.32);
 }
 const controls=document.createElement("div");controls.className="space-extra-controls";controls.style.cssText="display:flex;align-items:center;gap:12px;flex-wrap:wrap";
 let seek;
 const reset=document.createElement("button");reset.type="button";reset.textContent="Reset view";reset.onclick=()=>{cam.position.copy(dir).multiplyScalar(frameDistance(cam.aspect));ctl.target.set(0,0,0);ctl.update();setProgress(0)};controls.append(reset);
 if(s.target){const label=document.createElement("label");label.textContent="Morph ";seek=document.createElement("input");seek.type="range";seek.min="0";seek.max="100";seek.step="1";seek.value="0";seek.setAttribute("aria-label","Sculpture morph");seek.oninput=()=>setProgress(Number(seek.value)/100);label.append(seek);controls.append(label)}
 const note=document.createElement("span");note.textContent="Decorative 3D • drag to orbit";note.style.fontSize="12px";controls.append(note);mount.append(controls);
 function render(){if(disposed||lost)return;r.render(scene,cam);frame++}
 function setProgress(p){progress=Math.max(0,Math.min(1,p));material.uniforms.progress.value=progress;if(seek)seek.value=String(Math.round(progress*100));render()}
 function resize(){if(disposed)return;const w=Math.max(280,mount.clientWidth||600),parent=mount.closest(".embedded-engine"),h=Math.max(200,Math.min(620,(parent?.clientHeight||400)-76));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(initialFit){initialFit=false;cam.position.copy(dir).multiplyScalar(frameDistance(cam.aspect));ctl.update()}render()}
 const ro=new ResizeObserver(()=>{if(pending===null)pending=requestAnimationFrame(()=>{pending=null;resize()})});ro.observe(mount);ctl.addEventListener("change",render);
 const onLost=()=>{lost=true};r.domElement.addEventListener("webglcontextlost",onLost);mount.__setTimelineProgress=setProgress;mount.__setStoryCamera=position=>{cam.position.set(...position);ctl.update();render()};
 mount.__visualEvidence=()=>{const rect=panel.getBoundingClientRect();return {painted:frame>0&&!lost,error:lost?"WebGL context lost":null,frame,width:rect.width,height:rect.height,viewport:panel,labels:[],edges:[],issues:lost?[{id:"webgl",reason:"context_lost"}]:[],interaction:{kind:"decorative-gpu-particles",particleCount:geo.attributes.position.count,morph:progress,camera:cam.position.toArray(),source:s.form,target:s.target??null}}};
 resize();return()=>{disposed=true;ro.disconnect();if(pending!==null)cancelAnimationFrame(pending);ctl.dispose();r.domElement.removeEventListener("webglcontextlost",onLost);geo.dispose();material.dispose();r.dispose();r.forceContextLoss();delete mount.__visualEvidence;delete mount.__setTimelineProgress;delete mount.__setStoryCamera};
}
