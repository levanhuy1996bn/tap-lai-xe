import React,{useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {DoubleSide,Vector2,Vector4,UniformsLib,UniformsUtils} from 'three';
import {airAt} from './game/landscape.js';

const common=`
uniform float t,mode,wet;
uniform vec2 wind,extent;
uniform vec4 craft;
float beachDistance(vec2 p){
  return min(length(p-vec2(-924.,830.)),min(length(p-vec2(-1110.,630.)),length(p-vec2(-934.,404.))))-30.;
}
float wave(vec2 p){
  if(mode<1.5||mode>3.5){
    float openSea=mode<.5?.14+.86*smoothstep(20.,158.,p.y):1.;
    if(mode>3.5)openSea=smoothstep(16.,60.,beachDistance(p));
    return openSea*(.38+.18*length(wind))*(.21*sin(dot(p,vec2(.14,.23))-1.36*t)
      +.115*sin(dot(p,vec2(.3,-.19))-1.68*t)+.064*sin(dot(p,vec2(.15,.47))-2.12*t));
  }
  float k=mode<2.5?.013:.027;
  return k*(sin(dot(p,vec2(.7,1.3))-1.6*t)+.6*sin(dot(p,vec2(2.,-.6))-2.1*t));
}`;
const vertexShader=common+`
#include <fog_pars_vertex>
varying vec3 world;
varying vec2 coast;
void main(){
  vec3 center=modelMatrix[3].xyz;
  vec2 local=position.xy*extent;
  if(mode<1.5||mode>2.5){
    // Quadratic spacing around the eye with fixed outer boundaries.
    vec2 eye=clamp(cameraPosition.xz-center.xz,-extent*.43,extent*.43);
    vec2 q=position.xy*2.;
    local=eye+(sign(q)*extent*.5-eye)*mix(abs(q),q*q,.968);
  }
  coast=extent*.5-abs(local);
  world=center+vec3(local.x,0.,local.y);
  world.y+=wave(world.xz);
  vec4 mvPosition=viewMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
const fragmentShader=common+`
#include <fog_pars_fragment>
varying vec3 world;
varying vec2 coast;
float ring(vec2 p,float age){
  return exp(-abs(length(p)-age*1.8)*24.)*(1.-age);
}
void main(){
  vec2 p=world.xz;
  float shore=min(coast.x,coast.y);

  if(mode>3.5){
    float coastX=-747.+22.*sin(p.y*.027)+9.*sin(p.y*.061)-max(0.,max(240.-p.y,p.y-970.))*2.;
    if(p.x>coastX)discard;
    shore=min(beachDistance(p),coastX-p.x);
  }
  vec2 q=p-.16*wind*t;
  if(mode>2.5&&mode<3.5){
    q.y-=1.4*t;
    q.x+=.42*sin(p.y*.3-t);
    vec2 eddy=vec2(abs(p.x+325.)-9.,p.y-394.);
    q+=vec2(-eddy.y,eddy.x)*exp(-.28*dot(eddy,eddy));
  }
  float a=dot(q,vec2(4.1,2.6))+1.7*sin(q.y*1.3-t);
  float b=dot(q,vec2(-2.3,5.4))+.7*sin(q.x*3.+t);
  float h=wave(p);
  vec2 slope=vec2(wave(p+vec2(.12,0.))-h,wave(p+vec2(0.,.12))-h)/.12;
  // Fade only subpixel ripples, preserving the long swell and the boat wake.
  float footprint=max(fwidth(a),fwidth(b));
  float small=(.032+.018*length(wind))*(1.-smoothstep(1.4,3.14,footprint))
    *(1.-.65*smoothstep(20.,100.,length(world-cameraPosition)));
  slope+=small*vec2(cos(a)+.54*cos(b),sin(b)+.43*sin(a));
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 eye=normalize(cameraPosition-world);
  float fresnel=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  vec3 sky=mix(vec3(.27,.54,.72),vec3(.42,.51,.56),wet);
  vec3 deep=(mode<1.5||mode>3.5)?vec3(.005,.083,.135):vec3(.026,.23,.215);
  vec3 sea=mix(vec3(.12,.52,.43),deep,smoothstep(.1,(mode<1.5||mode>3.5)?40.:6.,shore));
  vec3 color=mix(sea,sky,.055+.62*fresnel);
  color*=.94+.36*dot(n,normalize(vec3(.8,.1,.6)))+.38*h;
  if(mode<1.5)color+=vec3(.065,.112,.099)*smoothstep(.08,.29,h);
  color+=vec3(1.,.9,.69)*pow(max(dot(reflect(-eye,n),normalize(vec3(.48,.6,.64))),0.),145.)*(1.-.74*wet);
  float foam=0.;
  if(mode>3.5)foam+=.67*exp(-abs(shore-1.5-.91*sin(t*1.8+p.y*.47)));
  if(mode<1.5||mode>3.5)foam+=smoothstep(.24,.36,h)*(.42+.28*sin(3.*b));
  if(mode<.5){
    float edge=abs(p.y-12.+2.2*sin(t*1.4+p.x*.36));
    foam+=.3*exp(-edge*1.7);
    vec2 pier=vec2(abs(p.x-100.)-27.,mod(p.y-130.,30.)-15.);
    if(p.y>130.&&p.y<220.)foam+=.6*exp(-3.*abs(length(pier)-1.55));
  }
  if(mode>1.5&&mode<3.5){
    foam+=wet*ring(fract(p*.82)-.5,fract(t*1.3+sin(dot(floor(p*.82),vec2(7.,21.)))*17.)*.48)*.45;
    if(mode<2.5)foam+=.35*ring(p-vec2(-493.,315.),fract(t*.29));
  }
  vec2 relative=p-craft.xy;
  vec2 forward=vec2(sin(craft.z),cos(craft.z));
  float aft=-dot(relative,forward),side=abs(dot(relative,vec2(forward.y,-forward.x)));
  foam+=clamp(craft.w*.24,0.,1.)*smoothstep(-1.,1.,aft)*exp(-.065*abs(aft))*
    (exp(-abs(side-.34*aft-1.)*2.)+.54*exp(-side*side));
  color+=vec3(.72,.8,.76)*foam*(.76+.23*sin(a+b));
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export function LivingWater({mode=0,at,size,session,boat,preview,low=false,reduced=false}){
  const u=useMemo(()=>({...UniformsUtils.clone(UniformsLib.fog),wind:{value:new Vector2()},craft:{value:new Vector4()},extent:{value:new Vector2(...size)},
    wet:{value:0},t:{value:0},mode:{value:mode}}),[mode,size[0],size[1]]);
  useFrame(({clock})=>{
    const car=session?.current;
    const t=reduced?0:preview?.time??boat?.time??car?.datClock??clock.elapsedTime;
    const wet=preview?.rain??car?.roadWet??0;
    const w=airAt(t,mode===0?0:at[0],mode===0?0:at[2],Math.max(wet,car?.climate?.gust??0),0,preview);
    u.wind.value.set(w.x,w.z);u.wet.value=wet;u.t.value=t;
    const b=boat??car?.skiff??car?.onFoot;
    if(b)u.craft.value.set(b.x??0,b.z??0,b.yaw??0,Math.abs(b.speed??(b.water&&b.moving?1:0)));
    else u.craft.value.w=0;
  });
  const segments=mode<1.5||mode>3.5?(low?96:208):mode===3?(low?76:128):low?32:76;
  return <mesh position={at} frustumCulled={false}>
    <planeGeometry args={[1,1,segments,segments]}/>
    <shaderMaterial fog side={DoubleSide} uniforms={u} vertexShader={vertexShader} fragmentShader={fragmentShader}/>
  </mesh>;
}
