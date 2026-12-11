// Built-in, fixed GLSL ES 3.0. All uniforms originate in validated documents.
export const vertex=`#version 300 es
in vec2 position;
out vec2 vUv;
void main(){vUv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
`;
const common=`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;out vec4 fragColor;
uniform vec2 uResolution;
uniform uint uSeed;
uniform float uPhase,uScale,uWarp,uContrast,uStrength,uCurl;
uniform vec3 uColorA,uColorB,uColorC;
uint hash32(uint x){x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;return x;}
float hash2(ivec2 p){return float(hash32(uint(p.x)^hash32(uint(p.y)+uSeed))&0x00ffffffu)/16777215.;}
float noise2(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+ivec2(1,0)),u.x),mix(hash2(i+ivec2(0,1)),hash2(i+ivec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise2(p);p=mat2(.8,-.6,.6,.8)*p*2.03+vec2(13.1,7.7);a*=.5;}return v;}
vec3 palette(float t){return mix(mix(uColorA,uColorB,smoothstep(0.,.55,t)),uColorC,smoothstep(.45,1.,t));}
float ridge(float phase,float width){float d=max(fwidth(phase),.001),e=min(d,.6);return (1.-smoothstep(max(0.,width-e),width+e,abs(sin(phase))))*(1.-smoothstep(.45,1.4,d));}
vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(1.055*pow(c,vec3(1./2.4))-.055,12.92*c,lessThanEqual(c,vec3(.0031308)));}
vec2 coord(){return (vUv-.5)*vec2(uResolution.x/uResolution.y,1.)*uScale;}
`;
export const noise=common+`
void main(){
 vec2 p=coord()+.8*vec2(cos(uPhase)-1.,sin(uPhase));
 vec2 b=.35*vec2(sin(uPhase),1.-cos(uPhase));
 vec2 q=vec2(fbm(p+b),fbm(p+vec2(5.2,1.3)-b));
 vec2 r=vec2(fbm(p+uWarp*q+vec2(1.7,9.2)),fbm(p+uWarp*q+vec2(8.3,2.8)));
 float f=clamp((fbm(p+2.*uWarp*r)-.5)*uContrast+.5,0.,1.);
 fragColor=vec4(srgb(mix(palette(f),uColorC,.10*ridge(f*11.,.16))),1.);
}`;
export const flow=common+`
vec2 velocity(vec2 p,float t){vec2 v=vec2(sin(p.y*1.8+t),cos(p.x*1.6-t)),r=p/max(length(p),.001);v+=vec2(-r.y,r.x)*uCurl*exp(-.35*dot(p,p));return v/max(length(v),1.);}
void main(){
 vec2 q=coord();float dt=.08*uStrength;
 for(int i=0;i<8;i++){float t=uPhase-float(i)*dt;vec2 v=velocity(q,t);q-=dt*velocity(q-.5*dt*v,t-.5*dt);}
 float f=fbm(q*1.8),line=ridge(q.x*14.+f*7.,.11);
 fragColor=vec4(srgb(palette(f)+uColorC*line*smoothstep(.4,.8,f)*.24),1.);
}`;
