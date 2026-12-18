import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {CatmullRomCurve3,Vector3} from 'three';
import {RoundedPart} from './rounded-part.jsx';
import {Box,Sign} from './yard.jsx';
import {DatHead,WalkerModel} from './dat-people.jsx';
import {worldPoint} from './driving.js';
import {stretcherFrame} from './game/dispatch.js';

const white='#f7f7ef',red='#ca382d',steel='#536370',glass='#254656';
export function MedicalVan({vehicle,exchange,pickup,signals}){
  const {front,rear,halfWidth:w}=vehicle.body;
  const length=rear-front,mid=(front+rear)/2;
  const doors=useRef([]);
  useFrame(()=>{
    const t=exchange?Math.min(1,(performance.now()-exchange.begin)/exchange.duration):0;
    const f=stretcherFrame(t,pickup);
    doors.current.forEach((door,i)=>{if(door)door.rotation.y=(i?1:-1)*f.door*2.6});
  });
  return <>
    <Box position={[0,.54,mid]} size={[2*w-.12,.48,length]} color={white}/>
    <Box position={[0,1.07,front+.44]} size={[2*w-.1,.62,.88]} color={white}/>
    <Box position={[0,1.63,front+.68]} size={[2*w-.16,.86,.32]} rotation={[-.38,0,0]} color={glass}/>
    <RoundedPart position={[0,2.12,mid+.34]} size={[2*w,.19,length-.68]} radius={.08} color={white}/>
    <Box position={[0,1.4,rear-2.03]} size={[2*w-.15,1.32,.09]} color={steel}/>
    <Box position={[0,.81,rear-1]} size={[1.4,.05,2]} color="#a9bfc1"/>
    {[-1,1].map((s,i)=><group key={s}>
      <Box position={[s*(w-.05),1.41,mid+.34]} size={[.1,1.36,length-.68]} color={white}/>
      <Box position={[s*w,1.64,front+1.22]} size={[.03,.7,.91]} color={glass}/>
      <Box position={[s*w,1.12,mid+.34]} size={[.04,.2,length-.68]} color={red}/>
      <Sign text="CẤP CỨU" position={[s*(w+.03),1.68,rear-.8]} width={1.35} height={.38} color={white} ink={red} post={false} rotation={s*Math.PI/2}/>
      <Box position={[s*w*.7,.94,front]} size={[.32,.18,.07]} color="#fff7c8"/>
      <Box position={[s*w*.86,.57,rear]} size={[.2,.32,.07]} color={red}/>
      <group ref={node=>{signals.current[s<0?'left':'right']=node}} visible={false}>
        {[front-.05,rear+.05].map(z=><mesh key={z} position={[s*w*.84,.74,z]}><boxGeometry args={[.18,.1,.045]}/><meshBasicMaterial color="#ffb214"/></mesh>)}
      </group>
      <group ref={node=>{doors.current[i]=node}} position={[s*w,.79,rear+.02]}>
        <Box position={[-s*w/2,.65,0]} size={[w-.015,1.31,.065]} color={white}/>
        <Box position={[-s*w/2,.96,.04]} size={[w*.8,.48,.03]} color={glass}/>
        <Box position={[-s*w/2,.32,.04]} size={[w,.2,.03]} color={red}/>
        <Box position={[-s*w*.8,.57,.05]} size={[.15,.05,.04]} color={steel}/>
      </group>
    </group>)}
    {exchange&&<Stretcher vehicle={vehicle} exchange={exchange} pickup={pickup}/>}
  </>;
}

export function Stretcher({vehicle,exchange,pickup}){
  const rear=vehicle.body.rear;
  const cot=useRef(),legs=useRef(),patient=useRef(),medic=useRef(),pose=useRef({});
  useFrame(()=>{
    const t=exchange?Math.min(1,(performance.now()-exchange.begin)/exchange.duration):0;
    const f=stretcherFrame(t,pickup);

    if(!cot.current)return;
    const align=vehicle.special==='ambulance'?f.roll:0;
    cot.current.position.set(-.35*align,f.height+.78*align,rear+f.offset);
    legs.current.scale.y=f.legs*(f.height-.08);
    patient.current.position.y=.12-f.height*(1-f.lift)+.33*Math.sin(f.lift*Math.PI);
    patient.current.position.x=.82*(1-f.lift);
    medic.current.position.set(-.72,0,rear+Math.max(1.23,f.offset+.48));
    pose.current.distance=f.roll*2;
    pose.current.moving=f.roll>0&&f.roll<.52;
  });
  return <>
      <group ref={cot}>
        <Box position={[0,0,0]} size={[.66,.13,1.89]} color="#ecae36"/>
        <Box position={[0,.085,0]} size={[.62,.09,1.84]} color={white}/>
        <group ref={legs}>{[-1,1].map(s=><group key={s} position-z={s*.68}>
          <Box position={[0,-.5,0]} size={[.08,1,.09]} color={steel}/>
          <Box position={[0,-.93,0]} size={[.55,.09,.09]} color={steel}/>
          {[-.25,.25].map(x=><mesh key={x} position={[x,-1,0]} rotation-z={Math.PI/2}><cylinderGeometry args={[.089,.089,.06,10]}/><meshStandardMaterial color="#222"/></mesh>)}
        </group>)}</group>
        <group ref={patient}>
          <group rotation-x={Math.PI/2}><DatHead position={[0,-.71,-.16]} index={3}/></group>
          <Box position={[0,.12,-.21]} size={[.46,.22,.67]} color="#68a7af"/>
          <RoundedPart position={[0,.115,.37]} size={[.49,.21,.93]} radius={.09} color="#a6cdd3"/>
          {[-1,1].map(s=><Box key={s} position={[s*.24,.14,-.2]} size={[.1,.11,.56]} color="#cd946b"/>)}
        </group>
      </group>
      <group ref={medic} rotation-y={-Math.PI/2}><WalkerModel index={1} color="#238c8b" state={()=>pose.current}/></group>

  </>;
}

export function FireBody(){
  return <>
    <Box position={[0,1.96,-.5]} size={[2.04,2,4.04]} color={red}/>
    {[-1,1].map(s=><group key={s} position-x={1.028*s}>
      {[-1.78,-.48,.82].map(z=><group key={z} position-z={z}>
        <Box position={[0,1.91,0]} size={[.036,1.58,1.15]} color="#a2acac"/>
        {[1.33,1.52,2.48,2.65].map(y=><Box key={y} position={[0,y,0]} size={[.05,.03,1.13]} color={steel}/>)}
      </group>)}
      <Box position={[0,1.12,-.5]} size={[.045,.14,4]} color="#ffda60"/>
    </group>)}
    <Box position={[0,1.59,1.55]} size={[1.85,1.04,.12]} color="#424a51"/>
    {[-.55,0,.55].map(x=><group key={x} position={[x,1.58,1.64]}>
      <mesh><torusGeometry args={[.2,.056,8,18]}/><meshStandardMaterial color="#d9dede"/></mesh>
      <Box position={[0,0,.06]} size={[.3,.06,.05]} color={red}/>
    </group>)}
  </>;
}

export function Hose({car,origin,angle,side,route}){
  const curve=useMemo(()=>{
    const p=worldPoint(car,0,1.72),dx=p.x-origin.x,dz=p.z-origin.z;
    const x=dx*Math.cos(angle)+dz*Math.sin(angle),z=-dx*Math.sin(angle)+dz*Math.cos(angle);
    const y=route.heightAt(p.x,p.z)-route.heightAt(origin.x,origin.z);
    return new CatmullRomCurve3([new Vector3(x,y+1.55,z),new Vector3(x-.34,y+.13,z-.36*side),
      new Vector3((x-4)/2,.08,(z-3*side)/2),new Vector3(-3.9,.1,-side*1.3),new Vector3(-3.45,1.1,-side*1.3)]);
  },[car,origin.x,origin.z,angle,side,route]);
  return <>
    <mesh><tubeGeometry args={[curve,34,.065,7,false]}/><meshStandardMaterial color="#efb335"/></mesh>
    <group position={[-3.48,0,-1.3*side]} rotation-y={-Math.PI/2}>
      <WalkerModel index={3} color="#e7a52d" state={()=>({carrying:true})}/>
      <Box position={[0,1.15,-.24]} rotation={[.33,0,0]} size={[.15,.16,.57]} color={steel}/>
      <RoundedPart position={[0,1.74,0]} size={[.35,.17,.4]} radius={.08} color="#ffc735"/>
    </group>
  </>;
}
