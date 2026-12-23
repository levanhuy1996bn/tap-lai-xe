import {LivingWater} from './living-water.jsx';
import {SeasonGrove} from './season-grove.jsx';
import {lakeBank} from './sen-ground.js';
import {SenFrontages} from './sen-frontages.jsx';
import {pave,pavementGeometry} from './sen-pavement.js';
import {streets,wheel,steel} from './lake-geometry.js';
import {SenBench} from './sen-bench.jsx';
import {Color,Matrix4} from 'three';
import {floors,occupied} from './game/smart-parking.js';
import {lakeSites,guests} from './game/lake-life.js';
import {datHour} from './dat-clock.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {sway} from './tree-wind.js';
import {facades} from './lake-district.js';
import {Sign} from './yard.jsx';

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

export function LakeDistrict({evening,session,low,reducedMotion}){
  const bank=useMemo(lakeBank,[]);
  const paving=useMemo(pavementGeometry,[]),stone=useRef();
  const geometry=useMemo(streets,[]),ride=useMemo(wheel,[]);
  const puddles=useRef();
  const rotor=useRef(),roof=useRef(),deck=useRef();
  useFrame(({camera},dt)=>{
    rotor.current.rotation.z+=dt*.13;
    const wet=session.current.roadWet??0;
    puddles.current.visible=session.current.drivingWeather==='rain';
    stone.current.roughness=.93-.55*wet;
    stone.current.color.setScalar(1-.27*wet);
    const {x,y,z}=camera.position;
    roof.current.visible=y<3.6||Math.abs(x+205)>10||Math.abs(z-320)>33;
    deck.current.visible=y<3.6||Math.abs(x+280)>34||Math.abs(z-343)>14;
  });
  return <group>
    <mesh geometry={bank} receiveShadow><meshStandardMaterial vertexColors roughness={.94}/></mesh>
    <SeasonGrove session={session} low={low} reduced={reducedMotion}/>
    <LivingWater at={[-480,.185,326]} size={[56,48]} session={session} mode={2} low={low} reduced={reducedMotion}/>
    <group ref={puddles}>{lakeSites.filter(site=>site.type==='promenade').map(site=>
      <mesh key={site.id} position={[site.x+1.8,.151,site.z]} scale={[.64,.005,.34]}>
        <sphereGeometry args={[1,14,6]}/><meshStandardMaterial color="#75959c" roughness={.12} transparent opacity={.68}/>
      </mesh>)}</group>
    <SenBench/>
    <SenFrontages evening={evening} session={session} low={low}/>
    <mesh geometry={paving} receiveShadow><meshStandardMaterial ref={stone} vertexColors onBeforeCompile={pave}/></mesh>
    {lakeSites.filter(s=>s.label).map(s=><Entrance key={s.id} session={session} x={s.x} type={s.type}/>)}
    <mesh geometry={geometry} castShadow={!low} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={sway}/></mesh>
    <mesh ref={rotor} geometry={ride} position={[-480,12,281]}><meshBasicMaterial vertexColors/></mesh>
    <mesh ref={roof} position={[-205,4,320]}><boxGeometry args={[12.2,.55,44]}/><meshStandardMaterial color={steel}/></mesh>
    <mesh ref={deck} position={[-280,4,337]}><boxGeometry args={[42,.4,28]}/><meshStandardMaterial color={steel}/></mesh>
    {facades.filter(f=>f[4]).map(([x,z,,,name])=><Sign key={name} text={name} position={[x,5,z-7.6]} rotation={Math.PI}
      post={false} color="#402250" ink={evening?'#ff8fcb':'#ffe6a5'} width={12} height={2.1} fontSize={116}/>)}
    <Sign text="SẢNH HỒ SEN   •   09–22H" position={[-367,3.47,258]} rotation={Math.PI} post={false} width={9} height={.78} color="#166b68" ink="#fff1bb"/>
    <Sign text="HỒ SEN" position={[-415,2,250]} rotation={-Math.PI/2} width={6} height={1.6} post={false}/>
    {floors.map(floor=><ParkingLights key={floor.id} floor={floor} session={session}/>)}
    <Sign text="CAO TỐC · 90" position={[-403,2,399]} rotation={-Math.PI/2} width={6} height={1.4} color="#175947" ink="white"/>
  </group>;
}
