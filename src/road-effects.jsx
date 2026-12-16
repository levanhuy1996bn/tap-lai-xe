import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';

function Block({at,size,color,tilt=0}){
  return <mesh position={at} rotation-x={tilt}><boxGeometry args={size}/><meshStandardMaterial color={color}/></mesh>;
}
export function Beacon({height=1.65,z=-1,amber=false,flashing=false}){
  const lamps=useRef([]);
  useFrame(({clock})=>{
    if(!flashing)return;
    lamps.current.forEach((light,i)=>{
      if(light)light.material.color.set(i?'#007aff':'#ff3027').multiplyScalar((clock.elapsedTime%1<.5)===!!i?2.2:.38);
    });
  });
  return <group position={[0,height,z]}>
    <Block at={[0,0,0]} size={[1.05,.1,.24]} color="#20252b"/>
    {[-1,1].map((i,index)=><mesh key={i} ref={el=>{lamps.current[index]=el}} position={[i*.31,.12,0]}><boxGeometry args={[.41,.16,.23]}/>
      <meshBasicMaterial color={amber?'#ffaa00':i===1?'#007aff':'#ff3027'} toneMapped={false}/></mesh>)}
  </group>;
}
function TowTruck({start,front}){
  const root=useRef();
  useFrame(()=>{
    const t=Math.min(1,(performance.now()-start)/3500);
    root.current.position.z=front-2.8-14*(1-t)**2;
  });
  return <group ref={root}>
    <Block at={[0,.65,0]} size={[2.25,.33,5]} color="#283337"/>
    <Block at={[0,1.19,-1.65]} size={[2.2,.85,1.8]} color="#f6b525"/>
    <Block at={[0,2,-1.65]} size={[2.12,.8,1.69]} color="#254653"/>
    <Block at={[0,2.45,-1.65]} size={[2.2,.14,1.8]} color="#ffbf26"/>
    <Beacon height={2.58} z={-1.65} amber/>
    <Block at={[0,1.44,.6]} size={[.32,.32,3.15]} tilt={-.45} color="#ed9c1d"/>
    <Block at={[0,1.21,2]} size={[.07,1.85,.07]} color="#393d41"/>
    <Block at={[0,.35,2.18]} size={[1.8,.18,.48]} color="#ec9c17"/>
    {[-1,1].flatMap(i=>[-1.6,1.6].map(z=><mesh key={i+':'+z} position={[i,.42,z]} rotation-z={Math.PI/2}>
      <cylinderGeometry args={[.42,.42,.34,14]}/><meshStandardMaterial color="#17191b"/></mesh>))}
  </group>;
}
function Smoke({front}){
  const root=useRef();
  useFrame(()=>{
    root.current.children.forEach((m,i)=>{
      const t=(performance.now()/1950+i/6)%1;
      m.position.set(.26*Math.sin(5*t),1+2*t,front+.6+t);
      m.scale.setScalar(.14+.35*t);
      m.material.opacity=.52*(1-t);
    });
  });
  return <group ref={root}>{Array.from({length:6},(_,i)=><mesh key={i}>
    <icosahedronGeometry/><meshBasicMaterial transparent depthWrite={false} color="#434543"/>
  </mesh>)}</group>;
}
export function RoadEffects({car,damage}){
  const {front,rear,halfWidth:w}=car.vehicle.body;
  const side=car.hitSide??'front';
  const lateral=side==='left'||side==='right';
  return <>
    {car.towing&&<TowTruck start={car.towing} front={front}/>}
    {damage>=70&&<Smoke front={front}/>}
    {damage>=8&&side&&<group position={[lateral?(side==='left'?-w:w):w*.67,.68,lateral?(front+rear)/2:side==='front'?front:rear]}
      rotation-y={lateral?Math.PI/2:0}>
      <mesh scale={[.31,.092,.071]}><sphereGeometry args={[1,10,6]}/>
        <meshStandardMaterial color="#464747" roughness={.91}/></mesh>
      {[-1,0,1].map(i=><mesh key={i} rotation-z={.18+i*.12} position={[i*.15,i*.054,0]}>
        <boxGeometry args={[.34,.012,.132]}/><meshStandardMaterial color="#989b9b"/></mesh>)}
    </group>}
  </>;
}
