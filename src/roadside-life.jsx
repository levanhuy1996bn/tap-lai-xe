import {PlaneGeometry} from 'three';
import React,{useMemo,useEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {WalkerModel} from './dat-people.jsx';
import {RoadTrafficBody} from './dat-vehicles.jsx';
import {DAT_CARS} from './dat-vehicle-types.js';
import {datHour} from './dat-clock.js';
import {streetHours,rushLevel} from './game/street-life.js';

export function Attendant({session,place}){
  const actor=useRef(), pose=useRef({});
  useFrame(()=>{
    const car=session.current;
    const near=Math.hypot(car.x-place.x,car.z-place.z)<11;
    actor.current.visible=Math.hypot(car.x-place.x,car.z-place.z)<90;
    actor.current.rotation.y=Math.PI+Math.sin(car.datClock*1.3)*.18;
    pose.current.waving=near && Math.abs(car.speed)<4;
  });
  return <group ref={actor} position={[-1.28,.04,0]}>
    <WalkerModel index={3} color={place.color} state={()=>pose.current}/>
  </group>;
}

function Resident({session,index}){
  const actor=useRef(),pose=useRef({});
  useFrame(()=>{
    const car=session.current;
    const hour=datHour(car);
    actor.current.visible=index===0 || (rushLevel(hour)>.2 && car.trafficQuality!=='low');
    const phase=(car.datClock+index*6)%14;
    const t=Math.min(1,(phase%7)/5);
    const x=(phase<7?1:-1)*(t*5.6-2.8);
    actor.current.position.set(x,.09,2.02+index*.72);
    actor.current.rotation.y=t===1?0:phase<7?-Math.PI/2:Math.PI/2;
    Object.assign(pose.current,{distance:t*5.6,moving:t<1,waving:t===1&&index===0});
  });
  return <group ref={actor}><WalkerModel index={index+1} color={index?'#208591':'#b74740'} state={()=>pose.current}/></group>;
}

function Parking({place,route}){
  const apron=useMemo(()=>{
    const mesh=new PlaneGeometry(4,1.6,8,8);
    mesh.rotateX(-Math.PI/2);
    const points=mesh.attributes.position;
    const {angle,direction,x,z}=place;
    const level=route.heightAt(x,z);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(let i=0;i<points.count;i++){
      const u=points.getX(i),v=points.getZ(i)+3.8;
      const y=route.heightAt(x-direction*(u*c-v*s),z-direction*(u*s+v*c));
      points.setXYZ(i,u,y-level+.080,v);
    }
    mesh.computeVertexNormals();
    return mesh;
  },[place,route]);
  useEffect(()=>()=>apron.dispose(),[apron]);
  const wheels=useRef([]);
  return <>
    <mesh geometry={apron} receiveShadow><meshStandardMaterial color="#656d75"/></mesh>
    {[-1,1].map(side=><Box key={side} position={[side*.24,.089,1.78]} rotation={[0,side*.58,0]}
      size={[.115,.012,.95]} color="#ffe092"/>)}
    {[-3.75,-1.25,1.25,3.75].map(x=><Box key={x} position={[x,.09,0]} size={[.085,.018,5.55]} color="#fffbe6"/>)}
    {[-2.5,0,2.5].map(x=><Box key={x} position={[x,.14,-2.55]} size={[1.6,.14,.2]} color="#ffb842"/>)}
    {[-2.5,2.5].map(x=><group key={x} position={[x,.085,1.26]}>
      <RoadTrafficBody vehicle={DAT_CARS.find(v=>v.id===(x<0?'dat-mpv':'dat-van'))} wheelRefs={wheels}/>
    </group>)}
    <Box position={[-3.9,1.24,-2.8]} size={[.1,2.48,.1]} color="#687882"/>
    <Sign text="P" post={false} position={[-3.9,2.48,-2.8]} color="#2569ad" ink="#fff" width={.95} height={.95} fontSize={120}/>
  </>;
}

function Market({open}){
  return <>
    {[-1,1].map((side,i)=><group key={side} position={[side*1.89,0,0]}>
      <Box position={[0,.5,.8]} size={[3.5,.84,.91]} color="#9f633b"/>
      {[-1,1].map(x=><Box key={x} position={[x*1.65,1.35,-.46]} size={[.12,2.7,.12]} color="#75432d"/>)}
      {Array.from({length:7},(_,n)=><Box key={n} position={[(n-3)*.52,2.58,0]} size={[.52,.13,3.2]}
        rotation={[.13,0,0]} color={n%2?'#fff2cf':i?'#328577':'#cf5233'}/>)}
      {open && <>
        <group position={[0,.08,-.14]} rotation-y={Math.PI}><WalkerModel index={i} color={i?'#ad4c84':'#368d93'} state={()=>null}/></group>
        {Array.from({length:12},(_,n)=><mesh key={n} position={[(n%6-2.5)*.5,1.04,.61+Math.floor(n/6)*.38]}>
          <icosahedronGeometry args={[.213,0]}/><meshStandardMaterial color={['#e2472d','#f9b52d','#78a344'][Math.floor(n%6/2)]}/>
        </mesh>)}
      </>}
    </group>)}
    <Sign text="CHỢ LÀNG" post={false} position={[0,2.89,1.54]} width={3.2} height={.8} color="#a53628" ink="#fff4ba"/>
  </>;
}

function Shop({open}){
  return <>
    <Box position={[0,1.64,-.42]} size={[7.6,3.2,3.6]} color="#ffe6b9"/>
    {[-2.35,0,2.35].map(x=><Box key={x} position={[x,1.25,1.4]} size={[2.12,x?1.72:2.36,.08]} color={open?'#438194':'#45515b'}/>)}
    {open&&[-1,1].map(side=><group key={side}>
      {[0,1,2].map(i=><Box key={i} position={[side*2.35,.65+i*.49,1.47]} size={[2,.24,.05]} color={['#ffc04c','#e57156','#8bcf99'][i]}/>)}
    </group>)}
    <Box position={[0,2.48,1.84]} size={[7.9,.15,1.38]} color="#118877"/>
    <Sign text={open?'TIỆM NHỎ  •  06 – 23h':'TIỆM NHỎ  •  ĐÃ ĐÓNG'} post={false} position={[0,2.92,1.5]}
      width={5.6} height={.73} color="#096958" ink="#fffbe7"/>
    {open&&<mesh position={[0,2.39,2.38]}><boxGeometry args={[7.6,.055,.12]}/><meshBasicMaterial color="#fff4bf"/></mesh>}
  </>;
}

export function RoadsideLot({session,place,route}){
  const [near,setNear]=useState(false);
  const [open,setOpen]=useState(()=>streetHours(place.kind,datHour(session.current)).open);
  useFrame(()=>{
    const car=session.current;
    const visible=Math.hypot(car.x-place.x,car.z-place.z)<(near?145:125);
    if(visible!==near)setNear(visible);
    if(visible){
      const now=streetHours(place.kind,datHour(car)).open;
      if(now!==open)setOpen(now);
    }
  });
  if(!near)return null;
  return <>
    <Box position={[0,place.kind==='lot' ? -.109 : -.06,0]} size={[8,.28,6]} color={place.kind==='lot'?'#656d75':'#ccbba5'}/>
    {place.kind==='lot'?<group position-y={-.049}><Parking place={place} route={route}/></group>:<>
      {place.kind==='shop'?<Shop open={open}/>:<Market open={open}/>}
      {open&&[0,1].map(i=><Resident key={i} session={session} index={i}/>)}
    </>}
  </>;
}
