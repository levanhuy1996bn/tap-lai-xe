import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {Parked} from './walk-garage.jsx';
import {bayXs,garagePosts,garageWalls,lotX,lotZ} from './game/garage-lot.js';

function Shutters({shutter}){
  const rows=useRef([]),status=useRef();
  useFrame(()=>{
    rows.current.forEach((row,i)=>{
      const y=shutter.height+.114+i*.226;
      row.visible=y<4.58;
      row.position.y=y;
    });
    status.current.color.set(shutter.height>=4.35?'#5fffb7':'#ff9e42');
  });
  return <group position={[0,0,5.9]}>
    {Array.from({length:20},(_,i)=><group key={i} ref={node=>rows.current[i]=node}>
      <Box position={[0,0,0]} size={[48.6,.228,.12]} color={i===0?'#ffb440':i===5?'#268886':'#405860'} metalness={.22}/>
      <Box position={[0,.09,.064]} size={[48.6,.023,.018]} color="#90a6ae"/>
    </group>)}
    {garagePosts.map(x=><group key={x} position-x={x}>
      <Box position={[0,2.26,.16]} size={[.24,4.52,.22]} color="#162d36"/>
      {[.28,.68,1.08].map(y=><Box key={y} position={[0,y,.28]} size={[.24,.15,.04]} color="#ffbe48"/>)}
      <Box position={[0,4.32,.22]} size={[.46,.46,.36]} color="#142229"/>
    </group>)}
    <mesh position={[0,4.34,.4]}><boxGeometry args={[4.8,.08,.08]}/><meshBasicMaterial ref={status}/></mesh>
  </group>;
}
export default function GarageLot({lot,session}){
  const [visible,show]=useState(false),roof=useRef(),back=useRef();
  useFrame(({camera})=>{
    const car=session.current,p=car.onFoot??car;
    const distance=Math.hypot(p.x-lotX,p.z-lotZ);
    if(visible?distance>145:distance<130)show(!visible);
    if(back.current)back.current.visible=camera.position.z>lotZ-5.7||p.z<lotZ-6;
    if(roof.current)roof.current.visible=camera.position.y<4.55||Math.abs(p.x-lotX)>26||p.z> -111;
  });
  if(!visible)return null;
  return <group position={[lotX,0,lotZ]}>
    <Box position={[0,.005,5]} size={[49,.024,22]} color="#919b9c"/>
    <Box position={[0,.019,0]} size={[49,.02,12]} color="#73818b" metalness={.16} roughness={.46}/>
    <Shutters shutter={lot.shutter}/>
    {[-1,1].map(side=><group key={side}>
      {[0,1,2].map(i=><group key={i} position={[side*1.2,.048,8.4+i*1.7]}>
        <Box position={[0,0,0]} size={[.82,.01,.15]} rotation={[0,-side*.46,0]} color="#fff2c5"/>
      </group>)}
      {Array.from({length:10},(_,i)=><Box key={i} position={[side*(3.7+i*2.1),2.56,-5.7]} size={[1.92,1.85,.11]} color={i%2?'#37535d':'#2c4650'}/>)}
      {[-3.5,1.3].map(z=><mesh key={z} position={[side*12,4.78,z]}><boxGeometry args={[23,.06,.16]}/><meshBasicMaterial color="#e2faff"/></mesh>)}
    </group>)}
    <group ref={back}>
    {garageWalls.map(([x,z,w,d],i)=><Box key={i} position={[x,2.5,z]} size={[w,5,d]} color="#263e45"/>)}
    <Box position={[0,1.25,-5.95]} size={[48.6,.24,.05]} color="#efac41"/>
    {[-23,-17,-12,-7,0,7,12,17,23].map(x=><Box key={x} position={[x,2.5,-5.85]} size={[.15,5,.12]} color="#526a6d"/>)}
    <Sign text="GARA CỦA TÔI" position={[0,3.26,-5.73]} post={false} width={6.4} height={1.04} ink="#ffdc7c" color="#214e50"/>
    <Box position={[0,.6,-5.6]} size={[3.8,1.2,.72]} color="#aa422c"/>
    <Box position={[0,1.24,-5.6]} size={[3.95,.09,.84]} color="#aab6b0"/>
    {[.32,.61,.9].map(y=><Box key={y} position={[0,y,-5.22]} size={[3.5,.046,.045]} color="#392e2a"/>)}
    </group>
    <group ref={roof}>
      <Box position={[0,5.1,0]} size={[50,.22,13]} color="#20333a"/>
      <Box position={[0,4.95,6.23]} size={[50,.74,.3]} color="#183239"/>
      <Box position={[0,4.58,6.4]} size={[50,.07,.07]} color="#fdc258"/>
      <Sign text="GARA CỦA TÔI" position={[0,5.22,6.46]} post={false} width={8} height={1.28} ink="#ffdb87" color="#153337"/>
    </group>
    {[-1,1].map(side=><group key={side}>
      <Box position={[side*2.7,.034,5]} size={[.09,.012,21]} color="#ffbf50"/>
      <Box position={[side*7.25,1.1,14]} size={[.25,2.2,.25]} color="#22343e"/>
      <Sign text="P" position={[side*7.25,2.32,14]} post={false} width={1.15} height={1.15} color="#1758a0" ink="#fff"/>
    </group>)}
    {[-4,-2,0,2,4].map(z=><Box key={z} position={[0,.031,z]} size={[48,.002,.026]} color="#495968"/>)}
    {lot.cars.map((v,i)=><group key={i} position-x={bayXs[i]}>
      <mesh position={[0,4.94,0]}><boxGeometry args={[.21,.07,8]}/><meshBasicMaterial color="#fff6db"/></mesh>
      {[-2,2].map(x=><Box key={x} position={[x,.034,0]} size={[.07,.01,10.7]} color="#f8f1dd"/>)}
      <Sign text={String(i+1).padStart(2,'0')} position={[0,3.96,-5.91]} post={false} width={1.45} height={1} color="#183239" ink="#ffce65"/>
      {v&&<group position-y={.035}>
        <mesh rotation-x={-Math.PI/2} position-y={.005} scale={[v.footprint.halfLength*1.18,v.footprint.halfWidth*1.1,1]}>
          <circleGeometry args={[1,24]}/><meshBasicMaterial color="#16232c" transparent opacity={.45}/>
        </mesh>
        <Parked key={v.vehicle.id} vehicle={v.vehicle} plate={v.plate}/>
      </group>}
    </group>)}
  </group>;
}
