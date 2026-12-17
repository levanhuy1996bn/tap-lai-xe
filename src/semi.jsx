import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {couplingHint,hitchAngle,tow} from './game/semi.js';

export function Coupler({car,pickup,busy,refresh}){
  const t=car.semi;
  const gap=Math.hypot((car.onFoot??car).x-t.x,(car.onFoot??car).z-t.z);
  if(car.onFoot)return <button disabled={gap>3} onClick={()=>{t.checked=true;refresh()}}>
    {gap>3?'Đến khớp nối · '+Math.ceil(gap)+' m':t.checked?(t.attached?'Chốt đã khóa · 3.200 kg':'Chân chống đã hạ'):'Kiểm tra chốt'}
  </button>;
  if(pickup)return <span>Lùi vào vòng vàng · Kéo phanh tay</span>;
  return <>
    <span>{t.attached?'3.200 kg · Góc '+Math.round(hitchAngle(car,t)*180/Math.PI)+'°':couplingHint(car)??'Sẵn sàng ghép'}</span>
    {Math.abs(car.speed)<.1&&car.handbrake&&<button disabled={busy||(!t.attached&&!!couplingHint(car))}
      onClick={()=>{tow(car,!t.attached);t.checked=false;refresh()}}>{t.attached?'Tháo tạm':'Ghép lại'}</button>}
  </>;
}

export function Semi({session,route,pickup}){
  const body=useRef(),wheels=useRef([]),legs=useRef();
  const t=session.current.semi;
  useFrame(()=>{
    const trailer=session.current.semi;
    if(!trailer||!body.current)return;
    body.current.position.set(trailer.x,route.heightAt(trailer.x,trailer.z),trailer.z);
    body.current.rotation.y=trailer.yaw;
    legs.current.visible=!trailer.attached;
    wheels.current.forEach(w=>{if(w)w.rotation.x=-trailer.travel/.43});
  });
  if(!t)return null;
  const d=pickup?t.origin:!t.attached?t:t.destination;
  return <>
    <group ref={body}>
      <Box position={[0,1.12,2.85]} size={[2.32,.18,7.4]} color="#29323a"/>
      <Box position={[0,2.36,2.85]} size={[2.28,2.32,7.32]} color="#12636a"/>
      <group ref={legs}>{[-1,1].map(s=><Box key={s} position={[s*.9,.53,2.2]} size={[.16,1.06,.2]} color="#373b46"/>)}</group>
      {[-1,1].map(s=><group key={s}>
        {Array.from({length:20},(_,i)=><Box key={i} position={[s*1.15,2.36,-.62+i*.36]} size={[.04,2.18,.075]} color="#14555b"/>)}
        <Sign position={[s*1.19,2.4,2.8]} text="HỒ SEN LOGISTICS" rotation={s*Math.PI/2} width={4.7} height={.86} color="#123d49" ink="#ffd77c" post={false}/>
        <Box position={[s*.56,2.36,6.54]} size={[1.08,2.23,.08]} color="#185259"/>
        <Box position={[s*.34,2.36,6.6]} size={[.05,2,.05]} color="#d4d6cc"/>
        <Box position={[s*.88,1.07,6.59]} size={[.4,.14,.08]} color="#ff4039"/>
        {[4.75,5.85].map((z,i)=><group key={z} position={[s*.97,.43,z]} ref={o=>wheels.current[i+(s+1)]=o}>
          <mesh rotation-z={Math.PI/2}><cylinderGeometry args={[.43,.43,.37,20]}/><meshStandardMaterial color="#212127"/></mesh>
          <Box position={[s*.19,0,0]} size={[.04,.36,.36]} color="#9da9ab"/>
        </group>)}
      </group>)}
      <Sign text="CẢNG  •  32" position={[0,2.9,6.65]} width={1.6} height={.42} post={false}/>
    </group>
    <group position={[d.x,route.heightAt(d.x,d.z)+.12,d.z]} rotation-y={d.yaw}>
      {[-1,1].map(s=><group key={s}>
        <Box position={[s*1.7,0,1.2]} size={[.13,.04,12]} color="#ffbd27"/>
        <Box position={[s*.43,0,-5.4]} rotation={[0,-s*.7,0]} size={[.18,.04,1.5]} color="#ffbd27"/>
      </group>)}
      <mesh rotation-x={-Math.PI/2}><ringGeometry args={[.53,.72,32]}/><meshBasicMaterial color="#ffbe18"/></mesh>
      <Sign text={pickup||!t.attached?'GHÉP MOÓC':'GIAO CONTAINER'} position={[0,4.7,0]} post={false} width={3.6} height={.85} color="#ffd570"/>
    </group>
  </>;
}
