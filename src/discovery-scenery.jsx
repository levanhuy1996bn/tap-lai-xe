import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box } from './yard.jsx';

function Tower({ y, height, radius, color, taper=1, sides=10 }) {
  return <mesh position-y={y}>
    <cylinderGeometry args={[radius*taper,radius,height,sides]}/>
    <meshStandardMaterial color={color}/>
  </mesh>;
}

function Turbine() {
  const rotor = useRef();
  useFrame((_,dt)=>{ rotor.current.rotation.z += dt*.68; });
  return <>
    <Tower y={3.1} height={6.2} radius={.24} taper={.5} color="#e5ebe9"/>
    <group ref={rotor} position={[0,6.2,.26]}>
      {[0,1,2].map(i=><group key={i} rotation-z={i*Math.PI*2/3}>
        <Box position={[0,1,0]} size={[.17,2,.08]} color="#f9faf4"/>
        <Box position={[0,2,0]} size={[.17,.23,.08]} color="#e7814e"/>
      </group>)}
      <mesh><sphereGeometry args={[.22,10,6]}/><meshStandardMaterial color="#277286"/></mesh>
    </group>
  </>;
}

export default function DiscoveryScenery({region}) {
  if (region==='industry') return <Turbine/>;
  if (region==='coast') return <>
    {[0,1,2,3].map(i=><Tower key={i} y={.72+i*1.44} radius={.8-i*.09} height={1.44} taper={.89} color={i%2?'#d64c38':'#fff6dc'}/>)}
    <Tower y={5.85} height={.18} radius={.91} color="#203c57"/>
    <mesh position-y={6.3}><cylinderGeometry args={[.48,.48,.78,10]}/><meshBasicMaterial color="#ffed98"/></mesh>
    <Tower y={7} height={.65} radius={.86} taper={0} color="#cc4231"/>
  </>;
  if (region==='desert') return <>{[-1,0,1].map((x,i)=>
    <group key={x} position-x={x*.62} rotation-z={-x*.14}>
      <Tower y={i===1?2.6:1.8} height={i===1?5.2:3.6} radius={.57} taper={.61} sides={6} color={['#b7593a','#dc8150','#aa4a30'][i]}/>
    </group>)}</>;
  if (region==='highlands') return <>
    <Tower y={2} height={4} radius={.2} color="#724e3c"/>
    {[0,1,2].map(i=><Tower key={i} y={2.3+i*1.4} height={2.8} radius={1.18-i*.18} taper={0} color={['#13504a','#247061','#398568'][i]}/>)}
  </>;
  if (region==='steppe') return <>
    <Box position={[0,.34,0]} size={[2.4,.68,1]} color="#a76242"/>
    {Array.from({length:13},(_,i)=><group key={i} position={[(i%7-3)*.32,.62,i%2?.28:-.24]}>
      <Tower y={.4} height={.8} radius={.035} color="#4a8032"/>
      <mesh position-y={.77+Math.sin(i)*.16}><dodecahedronGeometry args={[.23]}/><meshStandardMaterial color={['#ffb538','#f287af','#faf2df'][i%3]}/></mesh>
    </group>)}
  </>;
  return <>
    {[-1,1].map(x=><Box key={x} position={[x,1.9,0]} size={[.16,3.8,.16]} color="#703f30"/>)}
    <Box position={[0,.5,0]} size={[2.3,.15,.76]} color="#aa7243"/>
    <group position-y={4.1} rotation-y={Math.PI/4} scale={[1.5,1,.94]}>
      <Tower y={0} height={1.2} radius={1.48} taper={.08} sides={4} color={region==='city'?'#2b4751':'#c45334'}/>
    </group>
    {region==='city' && [-1,0,1].map(i=><mesh key={i} position={[i*.78,3.19,.68]}>
      <sphereGeometry args={[.26,10,8]}/><meshStandardMaterial color="#ff4736" emissive="#d04213"/>
    </mesh>)}
  </>;
}
