import {Color,Matrix4} from 'three';
import {floors,occupied} from './game/smart-parking.js';
import {lakeSites,guests} from './game/lake-life.js';
import {datHour} from './dat-clock.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {sway} from './tree-wind.js';
import {staticModel} from './static-model.js';
import {facades} from './lake-district.js';
import {Sign} from './yard.jsx';

const ivory='#ffedcc',glass='#27586a',steel='#384e59',coral='#da6148',gold='#ffbb48';
function streets(){
  const {box,disk,bush,finish}=staticModel(true);
  const tree=(x,z)=>{
    disk('#855033',x,1.45,z,.23,3);
    bush('#428958',x,4,z,2,2.6);
    bush('#81ae57',x+.8,4.7,z,1.45);
  };
  for(const [i,[x,z,w,n,name]] of facades.entries()){
    const side=name?-1:1,front=z+side*6.5,h=n*3.4;
    box([ivory,'#c1ded3','#eab483','#efc7ad'][i%4],x,h/2,z,w,h,13);
    box(n===2?coral:ivory,x,h+.22,z,w+.65,.46,13.7);
    for(let j=0;j<n;j++){
      for(const edge of [-1,1]){
        box(glass,x+edge*w/2,1.7+j*3.4,z,.12,1.7,9);
        box(ivory,x+edge*w/2,2.65+j*3.4,z,.48,.18,9.5);
      }
      box(glass,x,1.7+j*3.4,front,w-.9,2.35,.16);
      box(ivory,x,3.3+j*3.4,front,w,.22,1.85);
      if(j>0)box(steel,x,.78+j*3.4,front+side*.8,w,.12,.12);
    }
    for(let k=-w/2+1;k<w/2;k+=3)box(ivory,x+k,h/2,front+side*.15,.19,h,.33);
    box([coral,glass,gold][i%3],x,3,front+side*.8,w,.24,2.2,side*.23);
    if(n===2&&!name){
      for(const s of [-1,1])box('#af4735',x,h+1.2,z+s*3.5,w+1,.35,7.5,s*.3);
      tree(x+7,241);
    }
  }
  for(const [x,z,w] of [[-310,242,174],[-469,242,73],[-335,258,108]]){
    box('#ccbfab',x,.04,z,w,.2,5);
    for(let k=x-w/2;k<x+w/2;k+=4)box('#a69988',k,.146,z,.035,.01,5);
  }
  for(let x=-390;x<=-230;x+=20){
    disk(steel,x,4,242,.17,8);
    box(steel,x,7.6,242,.16,.2,3);
    box(gold,x,6.6,243.5,.7,.22,1.5);
    if(x< -230)for(const s of [-1,1])for(const k of [-1,1])
      box('#292c30',x+10+k*5,7.38,242+s,10.03,.06,.06,0,k*.062);
  }
  disk(ivory,-415,.2,250,10,.5);
  disk('#369baf',-415,.5,250,9.4,.18);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    disk('#b2f6ff',-415+5*Math.cos(a),1.5,250+5*Math.sin(a),.14,2);
  }
  disk(gold,-415,2,250,.58,4);
  bush(coral,-415,4.6,250,1.6);
  box('#80a858',-480,0,318,84,.12,109);
  box('#e3ca9e',-480,.08,326,64,.08,56);
  box('#348fa1',-480,.14,326,56,.09,48);
  for(let i=0;i<10;i++){
    for(const s of [-1,1])tree(-480+36*s,276+i*10);
    box('#92d5cb',-500+i*4,.2,310+i*13%32,3,.02,.12);
    disk('#578e49',-504+i*5,.21,346-i%3,.75,.06);
  }
  for(const s of [-1,1])box(steel,-480+s*4,6,281,.6,15,.6,0,s*.58);
  for(const s of [-1,1]){
    box(ivory,-205+s*5.8,.2,320,.6,7.5,44);
    box(gold,-205+s*5.45,1.6,320,.16,.23,44);
    box(steel,-325,4.45,390+s*8,32,1,.4);
    for(const z of [315,343]){
      const y=z===315?4.2:0;
      box(steel,-281,y+.5,z+s*6.6,45,1,.4);
      for(let i=0;i<12;i++)box(ivory,-300+i*3.5,y+.085,z+s*4,.12,.04,4);
    }
  }
  for(const z of [294.4,363.6])box(steel,-282,z<330?4.7:.5,z,76,1,.4);
  for(const z of [308,350])box(coral,-244,(z===308?4.2:0)+.5,z,.5,1,27);
  for(let x=-300;x<=-260;x+=10)for(const z of [336,350])box(steel,x,2,z,.5,4,.5);
  box('#37939a',-325,.1,390,19,.3,13);
  box(steel,-325,3.72,390,32,.52,16);
  for(const x of [-335,-315])box(ivory,x,1.65,390,1.5,3.6,14);
  return finish();
}

function wheel(){
  const {box,finish}=staticModel();
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
    box(ivory,c*4.5,s*4.5,0,9,.19,.18,0,a);
    box(coral,8.7*c,8.7*s,0,.26,4.75,.24,0,a);
    box(i%2?gold:glass,9*c,9*s,0,1.7,1.7,1.8);
  }
  return finish();
}

function Entrance({x,session,type}){
  const panels=useRef();
  useFrame((_,dt)=>{
    const car=session.current,p=car.onFoot;
    const open=p&&!p.bike&&Math.hypot(p.x-x,p.z-260.8)<3.6&&guests(type,datHour(car))>0;
    for(const door of panels.current.children){
      const target=Math.sign(door.position.x)*(open?1.6:.54);
      door.position.x+=(target-door.position.x)*(1-Math.exp(-9*dt));
    }
  });
  return <group position={[x,1.41,261.1]}>
    <mesh><boxGeometry args={[2.2,2.8,.12]}/><meshBasicMaterial color="#ffe4a2"/></mesh>
    <group ref={panels}>{[-1,1].map(side=><mesh key={side} position={[side*.54,0,-.11]}>
      <boxGeometry args={[1.08,2.8,.09]}/><meshStandardMaterial color="#143648"/>
      <mesh position={[-side*.4,0,-.08]}><boxGeometry args={[.05,.72,.06]}/><meshStandardMaterial color="#ffcd68"/></mesh>
    </mesh>)}</group>
  </group>;
}

function ParkingLights({floor,session}){
  const lamps=useRef(),last=useRef(null),elapsed=useRef(1);
  const [count,setCount]=React.useState(floor.bays.length);
  useFrame((_,dt)=>{
    elapsed.current+=dt;
    if(elapsed.current<.25)return;
    elapsed.current=0;
    const busy=occupied(floor,session.current),key=busy.map(b=>b.id).join();
    if(last.current===key)return;
    last.current=key;
    const mesh=lamps.current;
    floor.bays.forEach((bay,i)=>{
      mesh.setMatrixAt(i,new Matrix4().makeTranslation(bay.x,floor.y+1.15,floor.z+bay.side*6.35));
      mesh.setColorAt(i,new Color(busy.includes(bay)?'#ff3636':'#29ff9c'));
    });
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    mesh.computeBoundingSphere();
    setCount(floor.bays.length-busy.length);
  });
  return <>
    <instancedMesh ref={lamps} args={[null,null,floor.bays.length]}>
      <boxGeometry args={[.85,.22,.25]}/><meshBasicMaterial toneMapped={false}/>
    </instancedMesh>
    {[-1,1].map(side=><Sign key={side} text={floor.id+' · Trống '+count}
      position={[side<0?-302:-258,floor.y+2,floor.z+5.8]} rotation={side*Math.PI/2}
      color="#123b37" ink="#85ffd0" width={4} height={1.35}/>)}
  </>;
}

export function LakeDistrict({evening,session}){
  const geometry=useMemo(streets,[]),ride=useMemo(wheel,[]);
  const rotor=useRef(),roof=useRef(),deck=useRef();
  useFrame(({camera},dt)=>{
    rotor.current.rotation.z+=dt*.13;
    const {x,y,z}=camera.position;
    roof.current.visible=y<3.6||Math.abs(x+205)>10||Math.abs(z-320)>33;
    deck.current.visible=y<3.6||Math.abs(x+280)>34||Math.abs(z-343)>14;
  });
  return <group>
    {lakeSites.filter(s=>s.label).map(s=><Entrance key={s.id} session={session} x={s.x} type={s.type}/>)}
    <mesh geometry={geometry}><meshStandardMaterial vertexColors onBeforeCompile={sway}/></mesh>
    <mesh ref={rotor} geometry={ride} position={[-480,12,281]}><meshBasicMaterial vertexColors/></mesh>
    <mesh ref={roof} position={[-205,4,320]}><boxGeometry args={[12.2,.55,44]}/><meshStandardMaterial color={steel}/></mesh>
    <mesh ref={deck} position={[-280,4,337]}><boxGeometry args={[42,.4,28]}/><meshStandardMaterial color={steel}/></mesh>
    {facades.filter(f=>f[4]).map(([x,z,,,name])=><Sign key={name} text={name} position={[x,5,z-7.6]} rotation={Math.PI}
      post={false} color="#402250" ink={evening?'#ff8fcb':'#ffe6a5'} width={12} height={2.1} fontSize={116}/>)}
    <Sign text="HỒ SEN" position={[-415,2,250]} rotation={-Math.PI/2} width={6} height={1.6} post={false}/>
    {floors.map(floor=><ParkingLights key={floor.id} floor={floor} session={session}/>)}
    <Sign text="CAO TỐC · 90" position={[-403,2,399]} rotation={-Math.PI/2} width={6} height={1.4} color="#175947" ink="white"/>
  </group>;
}
