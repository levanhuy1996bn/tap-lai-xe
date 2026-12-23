import LotusParade from './lotus-parade.jsx';
import {parkPlaces} from './game/park-guide.js';
import Machines from './lotus-machines.jsx';
import React,{useEffect,useMemo,useRef} from 'react';
import {ConeGeometry,TorusGeometry,OctahedronGeometry} from 'three';
import {useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {avenueX,districts} from './game/lotus-park.js';
import {Sign} from './yard.jsx';
import {batch} from './primitive-batch.js';
import {person} from './winter-crowd.jsx';

const gold='#ffc451',cream='#fff1cf',dark='#183749',tau=2*Math.PI;
function landscape({theme,color,accent,lots}){
  const stone=staticModel(),lamp=staticModel();
  const {box,disk,bush,add}=stone;
  const cone=(c,x,y,z,r,h)=>add(new ConeGeometry(1,1,9),c,x,y,z,r,h,r);
  box('#67ad76',0,.005,0,62,.07,48);
  box(cream,0,.052,0,10,.045,48);
  box('#ecc39b',0,.074,0,7,.02,48);
  box(cream,0,.06,0,56,.04,5);
  for(let j=-7;j<=7;j++)box('#ca996f',0,.087,j*3,7,.008,.056);
  for(const side of [-1,1]){
    box(color,side*4,.08,0,.36,.02,48);
    for(let i=-11;i<=11;i++)lamp.box(cream,side*4,.1,i*2,.19,.02,.49);
    {
      const end=-1;
      for(let j=0;j<=12;j++){
        const x=side*(6+1.76*j),y=5.8-2.3*Math.sin(Math.PI*j/12);
        box(dark,x,y,end*20,1.92,.05,.055,0,-side*.33*Math.cos(Math.PI*j/12));
        lamp.bush(j%3?gold:accent,x,y-.17,end*20,.14);
      }
      disk(dark,side*27,2.91,end*20,.11,5.82);
      box('#23634f',side*17,.52,end*22,20,1,1.26);
      for(let j=-6;j<=6;j++)bush(j%2?accent:cream,side*17+j*1.48,1.14,end*22,.78,.48);
    }
    for(const end of [-1,1]){
      box(cream,side*17,.055,end*16,24,.04,3.6);
      box(cream,side*27,.059,end*8,3,.04,16);
      const x=side*6,z=end*14;
      box('#aa5936',x,.5,z,.83,.16,3);
      box('#bd7440',x+.39*side,.9,z,.14,.75,3);
      for(const s of [-1,1])box(dark,x,.24,z+s*1.15,.62,.48,.15);
    }
    for(let j=-2;j<=2;j++){
      const x=29*side,z=j*9,h=4+Math.cos(j*21+side),leaf=theme==='castle'?'#ef8ca6':'#217454';
      disk('#714934',x,h*.45,z,.26,h);
      for(let i=0;i<3;i++)bush(i===1?leaf:theme==='castle'?'#ffbec8':'#43995e',x+Math.sin(i*2)*1.1,h+i*.64,z+Math.cos(i*2),1.95);
      box('#235f48',x,.48,z,1.65,.93,8.9);
      for(let i=0;i<6;i++)bush(i%2?accent:cream,x,.99,z-3.6+i*1.4,.45,.32);
    }
    const x=5*side;
    disk(color,x,3,-20,.76,6);
    for(const y of [.37,4.2,6])disk(gold,x,y,-20,1,.38);
    if(theme==='castle')cone(accent,x,7.5,-20,1.42,3);
    if(theme==='jungle'){
      for(let j=0;j<4;j++)box(j%2?gold:accent,x,6.52+j*.61,-20,3.2-j*.7,.62,3.2-j*.7);
    }
    if(theme==='reef'){
      for(let i=0;i<4;i++)bush(accent,x+.41*Math.sin(i*2),6.5+i*.63,-20,.58);
    }
    if(theme==='volcano')lamp.add(new OctahedronGeometry(),accent,x,7.75,-20,1.06,2.18,1.06);
    if(theme==='stars'){
      add(new TorusGeometry(1.46,.11,6,24),gold,x,7.68,-20,1,1,1);
      lamp.bush(accent,x,7.68,-20,.83);
    }
    lamp.bush(gold,x,9,-20,.29);
    for(const z of [-9,8,20]){
      disk(dark,x,1.9,z,.095,3.8);
      lamp.bush('#ffe79d',x,4,z,.37,.54);
      cone(color,x,4.57,z,.53,.45);
      box(color,x+side*.78,3.1,z,1.19,1.86,.07);
      box(accent,x+side*.78,3.1,z,.68,.68,.09,0,.785);
    }
  }
  box(color,0,5.45,-20,10,1.86,1.1);
  for(let i=-11;i<=11;i++){
    const y=6.5+1.7*Math.cos(i*.14);
    box(color,i*.41,y,-20,.46,.44,1.35);
    lamp.bush(gold,i*.41,y-.16,-20.72,.103);
  }
  for(const lot of lots){
    const x=lot.x-avenueX;
    box(cream,x,.065,-6,16,.035,17);
    box(color,x,.088,-13,16,.015,.35);
  }
  if(theme==='stars'){
    // A lighted crown closes the vista at the south end.
    disk(dark,0,1,21,3,2);
    for(let i=0;i<10;i++){
      const a=tau*i/10;
      lamp.add(new OctahedronGeometry(),i%2?accent:gold,2*Math.cos(a),4,21+2*Math.sin(a),.48,3.6,.48,0,-.38*Math.cos(a));
    }
    lamp.bush(cream,0,8,21,1.15);
    add(new TorusGeometry(2,.17,8,24),gold,0,8,21,1,1,1);
  }
  return [stone.finish(),lamp.finish()];
}
function Quarter({zone,session}){
  const [base,lights]=useMemo(()=>landscape(zone),[zone]);
  const ref=useRef();
  useEffect(()=>()=>{base.dispose();lights.dispose()},[base,lights]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    ref.current.visible=Math.hypot(p.x-avenueX,p.z-zone.z)<(p.ride?.id==='cable'?250:155);
  });
  return <group ref={ref} position={[avenueX,0,zone.z]}>
    <mesh geometry={base} receiveShadow><meshStandardMaterial vertexColors emissive="#202028"/></mesh>
    <mesh geometry={lights}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
    {[1,-1].map(side=>{
      const stop=parkPlaces.find(p=>p.zone&&p.zone<6&&districts[p.zone-1]===zone&&(p.x-avenueX)*side>0);
      return <React.Fragment key={side}>
        <Sign text={side>0?'← '+stop.number+' '+stop.name:stop.number+' '+stop.name+' →'}
        position={[side*2.22,3.96,-20.54]} rotation={Math.PI} width={4.36} height={.7} post={false} color={dark} ink={gold}/>
        <Sign text={side<0?'← '+stop.number+' '+stop.name:stop.number+' '+stop.name+' →'}
          position={[side*2.22,3.96,-19.46]} width={4.36} height={.7} post={false} color={dark} ink={gold}/>
      </React.Fragment>;
    })}
    <Sign text={zone.name.toUpperCase()} position={[0,5.48,-20.58]} rotation={Math.PI} width={8.36} height={1.58} post={false} color={zone.color} ink={cream}/>
    <Sign text="↑  CỔNG CHÍNH  •  SÂN TUYẾT" position={[0,5.48,-19.42]} width={8.36} height={1.58} post={false} color={dark} ink={cream}/>
  </group>;
}
function Visitors({session,reducedMotion}){
  const people=useMemo(()=>batch(true,[140,440,280],true),[]);
  const last=useRef(-1);
  useEffect(()=>()=>people.dispose(),[people]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    if(Math.abs(t-last.current)<.05)return;
    last.current=t;
    people.update(api=>{
      districts.forEach(({z},j)=>{
        if(Math.hypot(p.x-avenueX,p.z-z)>65)return;
        for(let i=0;i<8;i++){
          const a=t*(.074+j*.003)+i*tau/8+j,dx=2.45*Math.sin(a),dz=17*Math.cos(a);
          person(api,{x:dx,y:.09,z:z+dz,yaw:Math.atan2(-dz*2.45,dx*17),walking:true},i+j,reducedMotion?0:t,false);
        }
      });
    });
  });
  return <group position={[avenueX,0,0]}>{people.meshes.map(m=><primitive key={m.uuid} object={m}/>)}</group>;
}
export default function LotusAvenue({session,reducedMotion}){
  return <>
    <mesh position={[-555,.04,391.5]} receiveShadow><boxGeometry args={[18,.08,17]}/><meshStandardMaterial color={cream}/></mesh>
    <mesh position={[-553,.068,359]}><boxGeometry args={[6,.03,74]}/><meshStandardMaterial color="#edbf91"/></mesh>
    <Sign text="←  ĐẠI LỘ HỒ SEN" position={[-554,2.25,322]} rotation={Math.PI/2} width={3.8} height={.92} color={dark} ink={cream}/>
    <Sign text="↑  ĐẠI LỘ HỒ SEN  •  5 KHU" position={[-551,1.85,331]} rotation={Math.PI} width={4.4} height={.94} color={dark} ink={cream}/>
    {districts.map(zone=><Quarter key={zone.theme} zone={zone} session={session}/>)}
    {districts.map(zone=><Machines key={zone.theme} zone={zone} session={session} reducedMotion={reducedMotion}/>)}
    <LotusParade session={session} reducedMotion={reducedMotion}/>
    <Visitors session={session} reducedMotion={reducedMotion}/>
  </>;
}
