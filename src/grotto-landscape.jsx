import React,{useMemo,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {AdditiveBlending,DataTexture,DoubleSide,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three';
import {grottoLandscape} from './game/grotto.js';

function limestone(){
  const n=256,data=new Uint8Array(n*n*4);
  let seed=379;
  const noise=Float32Array.from({length:n*n},()=>((seed=seed*16807%2147483647)/2147483647));
  function sample(x,y,step){
    const i=x&-step,j=y&-step,u=(x-i)/step,v=(y-j)/step;
    const row=k=>noise[(k%n)*n+i]*(1-u)+noise[(k%n)*n+(i+step)%n]*u;
    return row(j)*(1-v)+row(j+step)*v;
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=y*n+x;
    const strata=sample(x,y,32)+.52*sample(x,y,8)+.31*sample(x,y,4);
    const c=112+strata*74+noise[k]*61-(Math.abs(strata-.85)<.038?65:0);
    data.fill(Math.min(255,c),4*k,4*k+3);data[4*k+3]=255;
  }
  const map=new DataTexture(data,n,n);
  map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;
  map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}

const waterVertex=`
varying vec2 p;
void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const waterFragment=`
uniform float time,night;
varying vec2 p;
void main(){
  float u=p.x, t=p.y;
  float line=sin(u*105.+sin(t*6.+u*25.))*.5+.5;
  float ribbon=sin(39.*(t-time*1.32)+u*26.+3.*line)*.5+.5;
  float foam=smoothstep(.79,1.,t+.09*ribbon);
  float streams=smoothstep(-.83,.15,sin(23.*u+.3*sin(t*9.))+.31*line);
  vec3 tint=mix(vec3(.19,.48,.52),vec3(.05,.38,.52),night);
  gl_FragColor=vec4(mix(tint,vec3(.85,1.,1.),min(1.,.32*line+.26*ribbon+.59*foam+.09*night)),
    (.51+.27*line+.26*foam)*(.23+.77*streams)*smoothstep(0.,.09,min(u,1.-u)));
}`;
const sparkleVertex=`
uniform float pixels,time;
varying vec3 tint;
void main(){
  vec4 pos=modelViewMatrix*vec4(position,1.);
  float pulse=.78+.22*sin(time*1.68+position.x*24.+position.y*6.);
  tint=color*pulse;
  gl_Position=projectionMatrix*pos;
  gl_PointSize=clamp(pixels*.16*pulse/max(.1,-pos.z),2.,38.);
}`;
const sparkleFragment=`
varying vec3 tint;
void main(){
  vec2 p=gl_PointCoord-.5;
  float r=length(p);
  float glow=exp(-9.*r)*.69+1.4*exp(-200.*r*r);
  gl_FragColor=vec4(tint,glow*smoothstep(0.,.09,.5-r));
}`;
const poolFragment=`
uniform float time,night;
varying vec2 p;
void main(){
  float r=length((p-vec2(.5,.27))*vec2(1.,.68));
  float wave=.5+.5*sin(72.*r-10.*time+sin(p.x*38.));
  float foam=1.-smoothstep(.11,.27,r+.025*wave);
  gl_FragColor=vec4(mix(vec3(.04,.24,.26),vec3(.76,.97,1.),foam*.7+wave*.23+night*.06),1.);
}`;

export default function Landscape({id,compact,night,festive,still}){
  const model=useMemo(()=>grottoLandscape(id,compact),[id,compact]);
  const map=useMemo(limestone,[]);
  useEffect(()=>()=>map.dispose(),[map]);
  useEffect(()=>()=>{for(const g of Object.values(model))g.dispose?.()},[model]);
  const uniforms=useMemo(()=>({time:{value:0},night:{value:0},pixels:{value:0}}),[]);
  const water=useRef(),pool=useRef(),lights=useRef();
  useFrame(({gl},dt)=>{
    if(!still)uniforms.time.value+=Math.min(.1,dt);
    uniforms.night.value=Number(night);
    uniforms.pixels.value=gl.domElement.height;
    // Fiber copies each uniform wrapper when it mounts a shader material.
    for(const ref of [water,pool,lights]){
      if(!ref.current)continue;
      const target=ref.current.uniforms;
      target.time.value=uniforms.time.value;
      target.night.value=uniforms.night.value;
      target.pixels.value=uniforms.pixels.value;
    }
  });
  const illuminate=useMemo(()=>shader=>{
    shader.uniforms.dusk=uniforms.night;
    shader.vertexShader='attribute vec3 wash; varying vec3 bounced;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbounced=wash;');
    shader.fragmentShader='varying vec3 bounced; uniform float dusk;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=bounced*dusk;');
  },[uniforms]);
  return <>
    <mesh geometry={model.cliff}>
      <meshStandardMaterial vertexColors onBeforeCompile={illuminate} map={map} bumpMap={compact?null:map} bumpScale={.036} roughness={.93}/>
    </mesh>
    <mesh geometry={model.ivy}><meshStandardMaterial vertexColors side={DoubleSide} roughness={.83}/></mesh>
    <mesh geometry={model.cascade}>
      <shaderMaterial ref={water} transparent depthWrite={false} uniforms={uniforms} side={DoubleSide} vertexShader={waterVertex} fragmentShader={waterFragment}/>
    </mesh>
    <mesh position={[model.fallX,.355,.94]} scale={[.68,.43,1]} rotation-x={-Math.PI/2}>
      <circleGeometry args={[1,32]}/>
      <shaderMaterial ref={pool} uniforms={uniforms} vertexShader={waterVertex} fragmentShader={poolFragment}/>
    </mesh>
    {night&&festive&&<points geometry={model.bulbs}>
      <shaderMaterial ref={lights} transparent vertexColors depthWrite={false} blending={AdditiveBlending}
        uniforms={uniforms} vertexShader={sparkleVertex} fragmentShader={sparkleFragment}/>
    </points>}
  </>;
}
