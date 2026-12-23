import React,{useMemo} from 'react';
import {Canvas} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {WalkerModel} from './dat-people.jsx';
import {Sign} from './yard.jsx';
import {rooms} from './game/hospital.js';

function build(room){
  const {box,finish}=staticModel();
  const steel='#405e67',white='#f6fcf9',oak='#d7ad79',teal=room===3?'#be443b':'#187d7a';
  box('#c7dfde',0,-.11,0,10,.2,7);
  box(white,0,1.85,-3.4,10,3.7,.15);
  for(const side of [-1,1]){
    box('#dcf4ef',side*4.9,1.8,0,.15,3.6,7);
    box(teal,side*4.78,.87,0,.09,.21,7);
    box('#96cbe2',side*3.4,2.15,-3.3,2,1.82,.08);
    box(white,side*3.4,2.15,-3.2,.12,1.85,.08);
    box(white,side*3.4,2.15,-3.2,2,.12,.08);
  }
  box(teal,0,.87,-3.24,10,.21,.08);
  for(let i=-4;i<=4;i++)box('#aac7c6',i,0,0,.015,.018,7);
  for(let i=-3;i<=3;i++)box('#aac7c6',0,0,i,10,.018,.015);
  function bed(x){
    box(steel,x,.5,0,1.54,.16,3);
    box(white,x,.72,0,1.52,.29,2.94);
    box('#9ed3db',x,.89,.46,1.56,.12,1.92);
    box(white,x,.95,-1.04,1.18,.18,.62);
    for(const dx of [-.68,.68])for(const z of [-1.34,1.34])box(steel,x+dx,.26,z,.1,.5,.1);
    for(const z of [-1.5,1.5])box(teal,x,.9,z,1.63,.67,.12);
    box(steel,x-1,1.58,-2.91,1.14,.82,.14);
    for(let i=0;i<13;i++)box('#72e69c',x-1.45+i*.074,1.58+Math.sin(i*2)*.15,-2.83,.08,.07,.03);
  }
  if(room===1){
    for(const z of [-1.7,.2,2])for(const x of [-3.5,-2.3,1.5,2.7]){
      box(steel,x,.27,z,.19,.54,.21);
      box(teal,x,.54,z,1.06,.14,.9);
      box(teal,x,1,z-.42,1.06,.86,.13);
    }
  }else if(room===3||room===4){
    bed(-2.15);bed(2.15);
    box('#99cbc4',0,1.95,-.82,.07,2.75,2.8);
  }else{
    if(room===2)bed(2.45);
    const x=room===2?-2:0,width=room===2?3:6;
    box(teal,x,.51,.4,width,1,.92);
    box(oak,x,1.06,.4,width+.15,.13,1);
    box(steel,x-.64,1.49,.28,1,.74,.14);
    box('#b2e1ee',x-.64,1.5,.37,.9,.59,.08);
    if(room===5)for(const side of [-1,1])for(let j=0;j<5;j++){
      box(oak,side*3.35,.6+j*.46,-2.87,2.7,.1,.7);
      for(let k=0;k<8;k++)box([white,teal,'#f6b756'][k%3],side*3.35-1.1+k*.31,.81+j*.46,-2.74,.24,.31,.33);
    }
  }
  return finish();
}
function Interior({room}){
  const geometry=useMemo(()=>build(room),[room]);
  return <>
    <color attach="background" args={['#dfecea']}/>
    <hemisphereLight intensity={2}/><directionalLight position={[2,8,4]} intensity={1.65}/>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors/></mesh>
    <Sign position={[0,2.83,-3.08]} post={false} width={4.2} height={.73} color="#12565d" ink="#fff" text={rooms[room]}/>
    <group position={[room===2?-1.63:.78,0,room===1?1:room===3||room===4?1.4:-.65]}>
      <WalkerModel index={2} color="#197e87" state={()=>null}/>
    </group>
  </>;
}
export default function HospitalRoom({room}){
  return <Canvas camera={{position:[0,3.7,8.6],fov:41}} dpr={1}><Interior room={room}/></Canvas>;
}
