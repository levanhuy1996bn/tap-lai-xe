import React,{useRef,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {Sign} from './yard.jsx';
import {riverX,dockZ} from './game/ferry.js';

const white='#fff6df',teal='#116b70',gold='#ffc142',red='#c94431',glass='#1c4050';
function banks(){
  const {box,disk,bush,finish}=staticModel();
  for(const s of [-1,1]){
    box('#997c62',40.3*s,-.65,30,.9,1.3,200);
    box('#bdac90',40.4*s,.03,30,1,.12,200);
    box('#555d61',50*s,-.12,0,20,.30,10);
    box(white,51*s,1.5,-9,6,3,5);
    box(teal,51*s,3,-9,7,.38,6);
    box(glass,51*s,1.67,-6.47,4.4,1.3,.1);
    box(white,51*s,1.67,-6.38,.12,1.3,.12);
    box(glass,51*s,1.67,-9,6.1,1.3,3);
    for(const j of [-1,1]){
      box(white,s*45,.86,5*j,10,.15,.15);
      for(let i=0;i<6;i++)disk(i%2?white:red,(40+i*2)*s,.47,5*j,.14,.98);
      box(gold,51*s,.086,3.65*j,12,.032,.16);
    }
    box(gold,45*s,.086,0,.18,.032,7.4);
    for(let i=0;i<17;i++){
      const z=-62+i*11;
      if(Math.abs(z)<16)continue;
      disk('#806344',45*s,1.6,z,.23,3.2);
      bush(i%2?'#619348':'#2b7352',45*s,4,z,2.4,2);
    }
  }
  return finish();
}

function deck(){
  const {box,disk,finish}=staticModel();
  box(teal,0,-.64,0,24,1.16,10.5);
  box('#67767a',0,-.03,0,24,.12,10.4);
  for(const side of [-1,1]){
    box(gold,side*3,.048,0,.14,.022,5);
    box(gold,0,.048,side*2.5,6,.022,.14);
    box(white,0,1,side*5,24,.12,.12);
    box(red,0,.27,side*5,24,.32,.25);
    for(let j=-11;j<=11;j+=2)disk(white,j,.55,side*5,.07,1.05);
    for(let j=-11;j<12;j+=3)box(white,j,.05,side*3.2,1.7,.03,.14);
    box(white,side*11.6,.051,0,.5,.035,9);
  }
  box(white,0,1.52,-5,4,3,2.4);
  box(glass,0,2.45,-5,4.1,.94,2.5);
  box(red,0,3.2,-5,4.6,.35,3);
  disk(white,0,4.1,-5,.055,1.9);
  box(red,.57,4.72,-5,1.1,.64,.04);
  return finish();
}

function boat(cargo){
  const {box,disk,finish}=staticModel();
  const l=cargo?19:8,w=cargo?5:2.8;
  box(cargo?red:teal,0,.14,0,w,1.1,l);
  box(white,0,.72,0,w+.12,.12,l);
  box(white,0,1.55,-l*.32,w*.84,1.6,2.35);
  box(glass,0,2,-l*.32,w*.87,.64,2.4);
  box(teal,0,2.45,-l*.32,w,.22,2.8);
  if(cargo){
    for(let i=0;i<3;i++)for(const side of [-1,1])
      box([gold,teal,'#a65038'][(i+(side+1)/2)%3],side*1.14,1.59,i*4-1,2.17,1.65,3.8);
  }else{
    disk('#574738',0,2.3,.4,.09,4.4);
    box('#87563c',0,3,.4,4.5,.12,.12);
    for(const s of [-1,1])box('#dca35f',s*1.1,1.88,.4,2,.12,2.1,0,s*.92);
  }
  return finish();
}

export default function Ferry({session}){
  const root=useRef(),raft=useRef(),ships=useRef([]),ripples=useRef();
  const models=useMemo(()=>[banks(),deck(),boat(false),boat(true)],[]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    root.current.visible=Math.hypot(p.x-riverX,p.z-dockZ)<245;
    if(!root.current.visible)return;
    raft.current.position.x=car.ferry?car.ferry.x-riverX:p.x<riverX?-28:28;
    ripples.current.position.z=(t*1.4)%5;
    ships.current.forEach((ship,i)=>{
      const a=t*(i?.084:.16)+i;
      const r=i?39:18;
      ship.position.set(23*Math.cos(a),-.69+.065*Math.sin(t*2+i),(i?70:-39)+r*Math.sin(a));
      ship.rotation.set(.024*Math.sin(t*1.8),Math.atan2(-23*Math.sin(a),r*Math.cos(a)),.035*Math.cos(t*2),'YXZ');
    });
  });
  return <group ref={root} position={[riverX,0,dockZ]}>
    <mesh geometry={models[0]}><meshStandardMaterial vertexColors/></mesh>
    <mesh position={[0,-.62,30]} rotation-x={-Math.PI/2}>
      <planeGeometry args={[81,200]}/><meshStandardMaterial color="#328c9b" roughness={.32}/>
    </mesh>
    <group ref={ripples}>
      <mesh geometry={useMemo(()=>{
        const {box,finish}=staticModel();
        for(let i=0;i<150;i++)box('#7ac6c7',Math.sin(i*83)*36,-.608,i*37%190-69,1+i%5,.012,.12);
        return finish();
      },[])}><meshStandardMaterial vertexColors/></mesh>
    </group>
    {[-1,1].map(s=><Sign key={s} text="BẾN PHÀ HỒ SEN" position={[51*s,3.9,-9]} rotation={-s*Math.PI/2}
      width={6} height={1.25} color={teal} ink={white} post={false}/>)}
    <group ref={raft}><mesh geometry={models[1]}><meshStandardMaterial vertexColors/></mesh></group>
    {models.slice(2).map((geometry,i)=><mesh key={i} geometry={geometry} ref={m=>ships.current[i]=m}>
      <meshStandardMaterial vertexColors/></mesh>)}
  </group>;
}
