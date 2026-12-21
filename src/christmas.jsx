import {ChristmasEnabled,LightBudget} from './season.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {AdditiveBlending,DoubleSide,BufferGeometry,Float32BufferAttribute} from 'three';
import {datHour} from './dat-clock.js';
import {christmasModel,eveningLight} from './game/christmas.js';

// One point per light. Soft halos share a draw call with the sparkling cores.
export const vertexShader=`
  attribute vec3 tint;
  attribute float diameter;
  uniform float time,scale;
  varying vec3 hue;
  varying float pulse;
  void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*eye;
    float phase=dot(position,vec3(34.52,14.28,25.11));
    pulse=.77+.16*sin(time*2.+phase)+.07*sin(time*3.1-phase*2.);
    hue=tint;
    gl_PointSize=clamp(diameter*scale*projectionMatrix[1][1]/max(.1,-eye.z),2.,190.);
  }
`;
export const fragmentShader=`
  uniform float power;
  varying vec3 hue;
  varying float pulse;
  void main(){
    vec2 p=abs(gl_PointCoord-.5)*2.;
    float r=length(p);
    if(r>1.)discard;
    float halo=exp(-4.8*r)*(1.-r);
    float glint=exp(-min(p.x,p.y)*55.-r*5.);
    vec3 core=mix(hue,vec3(1.),.64)*(1.-smoothstep(.055,.15,r));
    gl_FragColor=vec4((hue*(halo*1.33+glint*.45)+core)*pulse*power,1.);
  }
`;
function Snow({uniforms,snow}){
  const flakes=useMemo(()=>{
    const geometry=new BufferGeometry(),xyz=[];
    for(let i=0;i<1250;i++)xyz.push((i*17.613)%46-23,(i*7.239)%28,(i*5.819)%29+1);
    geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
    return geometry;
  },[]);
  useEffect(()=>()=>flakes.dispose(),[flakes]);
  return <points ref={snow} geometry={flakes}>
    <shaderMaterial transparent depthWrite={false} uniforms={uniforms}
      vertexShader={`
        uniform float time,scale;
        varying float alpha;
        void main(){
          vec3 p=position;
          p.y=mod(p.y-time*(.59+.31*sin(p.z*11.)),28.);
          p.x+=.82*sin(.72*time+p.y*.37+p.z);
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp(scale*.115/max(1.,-eye.z),1.25,6.);
          alpha=smoothstep(.5,4.,-eye.z)*smoothstep(0.,2.,p.y)*.91;
        }`}
      fragmentShader={`
        varying float alpha;
        void main(){
          float r=length(gl_PointCoord-.5);
          gl_FragColor=vec4(.86,.95,1.,alpha*(1.-smoothstep(.14,.5,r)));
        }`}/>
  </points>;
}
export default function Christmas(props){
  const enabled=React.useContext(ChristmasEnabled);
  return enabled?<Display {...props}/>:null;
}
function Display({site,inside=false,session,reducedMotion,festive,display}){
  const budget=React.useContext(LightBudget);
  const model=useMemo(()=>christmasModel(site,inside,festive,display),[site,inside,festive,display]);
  const uniforms=useMemo(()=>({time:{value:0},power:{value:0},scale:{value:1}}),[]);
  const snow=useRef(),bulbs=useRef(),wash=useRef(),stars=useRef();
  useEffect(()=>()=>{for(const g of Object.values(model))g.dispose()},[model]);
  useFrame(({gl},dt)=>{
    const car=session.current;
    const dusk=eveningLight(datHour(car));
    const active=bulbs.current.material.uniforms;
    if(!reducedMotion&&!car.photo)active.time.value+=Math.min(.1,dt);
    active.scale.value=gl.domElement.height*(budget==='economy' ? .34 : budget==='low' ? .43 : .5);
    active.power.value=dusk*(inside ? .84 : 1.28)*(festive?1.27:1);
    if(snow.current){
      snow.current.geometry.setDrawRange(0,budget==='economy'?240:budget==='low'?550:1250);
      const flakes=snow.current.material.uniforms;
      flakes.scale.value=active.scale.value;
      flakes.time.value=active.time.value;
    }
    bulbs.current.visible=dusk>.001;
    stars.current.color.setScalar(.75+dusk);
    if(wash.current)for(const lamp of wash.current.children)lamp.intensity=dusk*lamp.userData.brightness*(festive?1.65:1);
  });
  return <>
    <mesh geometry={model.solid}><meshStandardMaterial vertexColors side={DoubleSide} roughness={.68}/></mesh>
    <mesh geometry={model.bright}><meshBasicMaterial ref={stars} vertexColors side={DoubleSide} toneMapped={false}/></mesh>
    <points name={display?display.name:"christmas-bulbs"} ref={bulbs} geometry={model.bulbs}>
      <shaderMaterial uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending}
        vertexShader={vertexShader} fragmentShader={fragmentShader}/>
    </points>
    {!inside&&!display&&budget==='normal'&&<group ref={wash}>
      <pointLight position={[7,2.82,8.56]} color="#ffbe6c" userData={{brightness:7}} distance={6}/>
      <pointLight position={[-7,3.7,10]} color={(site.style??site.id)==='thien-an'?'#89daff':'#ffc473'} userData={{brightness:20}} distance={9}/>
    </group>}
    {!inside&&(site.style??site.id)==='thien-an'&&!reducedMotion&&<Snow snow={snow} uniforms={uniforms}/>}
  </>;
}
