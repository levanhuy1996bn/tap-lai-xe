import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {Sign} from './yard.jsx';
import {booths,bays,center} from './game/north-center.js';

const mint='#08665d',cream='#fff0cb',gold='#f9b545',blue='#134455';
function build(){
  const {box,finish}=staticModel();
  box('#d7d7c1',0,-.075,.5,20,.2,13);
  box('#465663',0,-.07,11.8,20,.18,9.5);
  for(const x of [-9.5,-6.5,-3.5,3.5,6.5,9.5])box(cream,x,.04,11.6,.12,.03,5.7);
  for(const bay of bays)box(gold,bay.x-center.x,.06,8.8,2.65,.05,.18);
  for(let i=0;i<10;i++)box(cream,0,.044,7.4+i*.91,2.65,.03,.4);
  box('#b7dbc9',0,2.6,-5.6,19,5.2,.4);
  for(const s of [-1,1]){
    box('#337981',s*9.3,2.5,-.4,.36,5,10.4);
    for(let i=0;i<6;i++)box(cream,s*9.3,2.6,-5.4+i*2,.46,5.2,.12);
    box(mint,s*9.3,2.65,4.6,.5,5.3,.5);
    box(gold,s*9.3,2.5,4.88,.27,4.4,.08);
  }
  box(mint,0,5,4.62,19.6,1.42,.62);
  box(gold,0,4.28,4.65,19.6,.1,.7);
  box(cream,0,5.81,4.8,20,.21,1.45);
  for(const [zone,,x] of booths){
    const color=zone==='market'?mint:zone==='drinks'?'#b35031':blue;
    box(color,x,.54,-1,4.6,1.06,1.2);
    box(cream,x,1.12,-1,4.65,.12,1.25);
    box(gold,x,.87,-.39,4.6,.06,.04);
    box(color,x,3.48,-4.97,5.3,.96,.42);
    for(let j=0;j<3;j++){
      box('#975e3d',x,.62+j*.83,-4.95,4.8,.1,.58);
      for(let i=0;i<9;i++)box([gold,cream,'#bf5944',mint][(i+j)%4],x-2+i*.5,.94+j*.83,-4.93,.37,.54,.36);
    }
    if(zone==='checkout'){
      box('#1e3036',x,1.54,-1,1,.7,.23);
      box('#85d4cb',x,1.56,-.87,.88,.53,.04);
    }else for(let i=0;i<7;i++)box([gold,cream,mint][i%3],x-1.65+i*.54,1.39,-1,.34,.4,.36);
  }
  return finish();
}
export default function NorthCenter({lot,route,session}){
  const geometry=useMemo(build,[]);
  const roof=useRef();
  useFrame(({camera})=>{
    const p=session.current.onFoot;
    roof.current.visible=!(p&&Math.abs(p.x-lot.x)<11&&Math.abs(p.z-lot.z)<8)&&
      !(Math.abs(camera.position.x-lot.x)<11&&Math.abs(camera.position.z-lot.z)<7);
  });
  return <group position={[lot.x,route.heightAt(lot.x,lot.z),lot.z]}>
    <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors/></mesh>
    <mesh ref={roof} position={[0,5.65,-.5]}><boxGeometry args={[19.6,.24,10.5]}/><meshStandardMaterial color={mint}/></mesh>
    <Sign text="BẮC THÀNH   /   CENTER" position={[0,5,4.96]} width={13} height={1.28} post={false} color={mint} ink={cream}/>
    {booths.map(([zone,label,x])=><Sign key={zone} text={label.toUpperCase()} position={[x,3.48,-4.73]} width={5.1} height={.9} post={false} color={blue} ink={cream}/>)}
    <Sign text="P   •   4 Ô" position={[-8,2.4,7]} width={2.9} height={.94} color={blue} ink="white"/>
    <Sign text="TAXI" position={[2.6,2.3,15]} width={2.1} height={.86} color={gold} ink={blue}/>
  </group>;
}
