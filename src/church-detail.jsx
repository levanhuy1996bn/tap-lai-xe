import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Vector2} from 'three';
import {datHour} from './dat-clock.js';
import {architecture} from './game/church-architecture.js';

const profile=[[.03,0],[.26,0],[.29,-.21],[.44,-.28],[.49,-.44],[.55,-1.04],
  [.68,-1.33],[.85,-1.45],[.86,-1.55],[.71,-1.55],[.43,-1.07],[.33,-.47],[.03,-.36]]
  .map(([x,y])=>new Vector2(x,y));

function Tower({spec,session,reducedMotion}){
  const [x,z,d,h]=spec;
  const square=spec[4]==='parapet';
  const hour=useRef([]),minute=useRef([]),bell=useRef(),clapper=useRef();
  useFrame(()=>{
    const car=session.current,t=datHour(car),strike=car.liturgy?.chime;
    for(const hand of hour.current)hand.rotation.z=-t*Math.PI/6;
    for(const hand of minute.current)hand.rotation.z=-t*Math.PI*2;
    const length=car.liturgy?.bell==='midnight'?27.92:17.4;
    const swing=reducedMotion||strike==null?0:Math.max(0,Math.min(1,strike*2,length-strike));
    bell.current.rotation.x=swing*.71*Math.sin(strike*4.4||0);
    clapper.current.rotation.x=-swing*.41*Math.sin(strike*4.4-.56||0);
  });
  return <group position={[x,h,z]}>
    {(square?[0,1,2,3]:[0]).map(i=><group key={i} rotation-y={i*Math.PI/2}>
    <group position={[0,-5.5,d/2+.27]}>
      <group ref={el=>{hour.current[i]=el}}><mesh position={[0,.19,0]}><boxGeometry args={[.096,.58,.06]}/><meshBasicMaterial color={square?"#28242a":"#ffc553"}/></mesh></group>
      <group ref={el=>{minute.current[i]=el}}><mesh position={[0,.28,.06]}><boxGeometry args={[.056,.85,.06]}/><meshBasicMaterial color={square?"#28242a":"#fff3d5"}/></mesh></group>
    </group>
    </group>)}
    <group ref={bell} position={[0,-.69,0]}>
      <mesh><latheGeometry args={[profile,32]}/><meshStandardMaterial color="#ca8a42" metalness={.38} roughness={.41}/></mesh>
      <group ref={clapper}>
        <mesh position={[0,-1,0]}><cylinderGeometry args={[.055,.055,1.45,8]}/><meshStandardMaterial color="#483a33"/></mesh>
        <mesh position={[0,-1.68,0]}><sphereGeometry args={[.18,12,8]}/><meshStandardMaterial color="#795332"/></mesh>
      </group>
    </group>
  </group>;
}
export function Towers({site,session,reducedMotion}){
  return architecture[site.id].towers.map(spec=><Tower key={spec[0]} spec={spec} session={session} reducedMotion={reducedMotion}/>);
}
