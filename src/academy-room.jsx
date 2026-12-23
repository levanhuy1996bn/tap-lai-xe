import React,{useMemo} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {WalkerModel} from './dat-people.jsx';
import {Sign} from './yard.jsx';
import {rooms} from './game/academy.js';
function build(r){
  const {box,finish}=staticModel();
  const wood='#c88e50',blue='#245679',milk='#fff5dc',green='#21715e',gold='#ffb738';
  const outside=r===2||r===4;
  box(outside?'#91b777':'#dcc7a0',0,-.11,0,20,.2,14);
  if(outside){
    for(const x of [-5.1,5.1]){
      box(wood,x,1.3,-2,.43,2.6,.43);
      box(green,x,3.5,-2,2.1,2.4,2.1);
    }
  }else{
    box(milk,0,2,-3.4,12,4,.17);
    box(green,0,2,-3.2,6.6,2.7,.08);
    for(let j=0;j<4;j++)box(milk,-1.4,2.35-j*.34,-3.12,2.6-j*.3,.04,.03);
    for(const x of [-5.6,5.6]){
      box(milk,x,2,0,.2,4,7);
      box('#8fcede',x*.98,2.3,0,.1,2,5);
      box(milk,x*.97,2.3,0,.1,2,.12);
    }
  }
  if(r===4){
    box('#63707b',0,.02,-1,18,.04,4);
    for(let x=-4;x<=4;x++)box(milk,x,.03,2,.49,.04,1.85);
  }else if(r===2){
    for(const x of [-3,3])box(milk,x,.02,0,.1,.04,7);
    for(const z of [-3.5,0,3.5])box(milk,0,.02,z,6,.04,.1);
    box(blue,0,1.6,-3.6,.14,3.2,.14);
    box(milk,0,3,-3.6,2,1.1,.13);
    box('#d4522b',0,2.75,-3.3,.75,.1,.62);
  }else{
    if(r===1)for(const x of [-4,4])for(let j=0;j<6;j++){
      box(wood,x,.35+j*.48,-2.4,2.66,.09,.8);
      for(let k=0;k<12;k++)box([blue,gold,green,'#bb5750'][k%4],x-1.1+k*.2,.59+j*.48,-2.3,.17,.38,.5);
    }
    for(const x of [-2.2,2.2])for(const z of [0,2.2]){
      box(wood,x,.93,z,2.63,.13,1);
      for(const dx of [-1,1])box(blue,x+dx,.46,z,.12,.92,.8);
      if(r===3){
        box(blue,x,1.43,z,1.26,.8,.21);
        box('#66c5ce',x,1.43,z+.12,1.1,.66,.04);
        box('#243741',x,1.03,z+.31,1,.06,.24);
      }else{
        box(milk,x,1.03,z,.6,.06,.48);
        box(blue,x,.48,z+.7,1.3,.96,.14);
      }
    }
  }
  return finish();
}
function Shuttle({until}){
  const bus=React.useRef(),wheels=React.useRef([]);
  useFrame(()=>{
    if(!until)return;
    const t=Math.max(0,Math.min(1,1-(until-Date.now())/5000));
    const x=10*t*t;
    bus.current.position.x=x;
    for(const wheel of wheels.current)wheel.rotation.z=-x/.46;
  });
  return <group ref={bus} position={[0,0,-1]}>
    <mesh position={[0,1.56,0]}><boxGeometry args={[7,2.22,2.2]}/><meshStandardMaterial color="#ffc347"/></mesh>
    <mesh position={[0,1,1.12]}><boxGeometry args={[7,.14,.06]}/><meshStandardMaterial color="#173854"/></mesh>
    {[-3,-2,-1,0,1,2,3].map(x=><mesh key={x} position={[x,x===3?1.54:2,1.13]}><boxGeometry args={[.84,x===3?2:1,.06]}/><meshStandardMaterial color="#29536c"/></mesh>)}
    {[-2.24,2.24].map((x,i)=><group key={x} ref={o=>wheels.current[i]=o} position={[x,.48,1.17]}>
      <mesh><circleGeometry args={[.46,32]}/><meshStandardMaterial color="#24303a"/></mesh>
      <mesh position-z={.02}><circleGeometry args={[.24,16]}/><meshStandardMaterial color="#b1bcc0"/></mesh>
      <mesh position-z={.04}><boxGeometry args={[.31,.06,.02]}/><meshStandardMaterial color="#455466"/></mesh>
    </group>)}
  </group>;
}
function Campus({room,until}){
  const geometry=useMemo(()=>build(room),[room]);
  return <>
    <color attach="background" args={['#b3e0ee']}/><hemisphereLight intensity={2}/><directionalLight position={[3,8,4]} intensity={1.7}/>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors/></mesh>
    <Sign text={room===4?'BM01 · BAN MAI':rooms[room]} post={false} position={[0,room===4?3.3:3.2,room===4?.2:-3]} width={4.8} height={.65} color="#17455c" ink="#fff"/>
    {room===4&&<Shuttle until={until}/>}
    {!until&&[-1,1].map((x,i)=><group key={i} position={[x*.62,0,room===4?1.5:-1]}><WalkerModel color={i?'#df8752':'#286392'} index={i+1} state={()=>null}/></group>)}
  </>;
}
export default function AcademyRoom({room,until}){
  return <Canvas dpr={1} camera={{position:[0,4,9.5],fov:43}}><Campus room={room} until={until}/></Canvas>;
}
