import {lastMode} from './climate.jsx';
import {flightDensity} from './game/climate.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {Box} from './yard.jsx';

function cloudBank(wet,high){
  const {bush,finish}=staticModel();
  for(let i=0;i<32;i++){
    const x=(high?-1800:-500)+i*(high?120:100);
    const z=(i%2?1:-1)*(100+180*Math.abs(Math.sin(i*17)));
    const y=(high?240:wet?85:175)+32*Math.cos(i);
    for(let j=0;j<5;j++)bush(wet?'#8495a5':'#f9fcff',x+j*23,y+9*Math.sin(j),z+15*Math.sin(i+j),45,17+j*2);
  }
  return finish();
}
function FlightParticles({snow,plane}){
  const ref=useRef();
  const drops=useMemo(()=>{
    const {box,finish}=staticModel();
    for(let i=0;i<540;i++)box(snow?'#ffffff':'#cae5f1',30*Math.sin(i*79),i%51-25,32*Math.cos(i*33),snow?.1:.025,snow?.1:.69,snow?.1:.025,0,.2);
    return finish();
  },[snow]);
  useFrame(({camera,clock})=>{
    const fade=flightDensity(plane?.y??camera.position.y,!plane);
    ref.current.visible=fade>0;
    ref.current.material.opacity=.55*fade;
    ref.current.position.copy(camera.position);
    ref.current.position.y-=clock.elapsedTime*(snow?3:21)%8;
  });
  return <mesh name={snow?'flight-snow':'flight-rain'} ref={ref} geometry={drops}><meshBasicMaterial vertexColors transparent opacity={.55} depthWrite={false}/></mesh>;
}
export function FlightWeather({wet,high=false,plane}){
  const snow=useMemo(()=>!wet&&lastMode()==='snow',[wet]);
  const clouds=useMemo(()=>cloudBank(wet,high),[wet,high]);
  const ref=useRef();
  useFrame(({clock})=>{ref.current.position.z=24*Math.sin(clock.elapsedTime*.08)});
  return <>
    <mesh ref={ref} geometry={clouds}><meshStandardMaterial vertexColors transparent opacity={.72} depthWrite={false}/></mesh>
    {(wet||snow)&&<FlightParticles snow={snow} plane={plane}/>}
  </>;
}
export function ServiceTruck({truck}){
  return <group ref={truck} visible={false}>
    <Box position={[0,1.1,0]} size={[2.5,1.8,6]} color="#f5b126"/>
    <Box position={[0,2,-2]} size={[2.4,1.15,1.8]} color="#233d49"/>
    <Box position={[0,2.7,-2]} size={[1.8,.26,.6]} color="#ff891c"/>
    {[-1,1].flatMap(d=>[-2,2].map(z=><mesh key={d+':'+z} position={[d*1.24,.52,z]} rotation-z={Math.PI/2}>
      <cylinderGeometry args={[.48,.48,.24,10]}/><meshStandardMaterial color="#162535"/>
    </mesh>))}
  </group>;
}
