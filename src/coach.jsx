import React,{useState,useEffect,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {coachSeat,nextCoach} from './game/coach.js';

const rows=n=>Array.from({length:n},(_,i)=>i);
export function Timetable(){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(timer)},[]);
  return <aside className="coach-table"><b>Bảng giờ · Sân A</b>
    <span>{[0,1,2].map(i=>new Date(nextCoach(now)+i*10000).toLocaleTimeString('vi-VN',{hour12:false})).join('　')}</span>
    <small>Chuyến kế sau khi lên xe · 24 giây gồm 6 giây nghỉ tại Bến Gió</small>
  </aside>;
}
function Bus({sleeper,bags=0}){
  const color=sleeper?'#146c75':'#b6412e';
  return <group>
    <Box position={[0,1.8,0]} size={[10.6,2.92,2.54]} color={color}/>
    <Box position={[0,3.32,0]} size={[10.55,.18,2.55]} color="#fcf0d4"/>
    {rows(8).map(i=><Box key={i} position={[i*1.29-4.53,2.48,0]} size={[1.16,1.27,2.59]} color="#173340"/>)}
    <Box position={[0,1.72,0]} size={[10.65,.13,2.61]} color="#f3bb59"/>
    <Box position={[4.48,1.56,1.31]} size={[1.18,2.45,.12]} color="#1b3542"/>
    {[-3.5,3.35].map(x=><mesh key={x} position={[x,.58,0]} rotation-x={Math.PI/2}>
      <cylinderGeometry args={[.59,.59,2.66,22]}/><meshStandardMaterial color="#17242d"/>
    </mesh>)}
    <Box position={[0,.99,1.31]} size={[4.4,1.12,.08]} color="#122632"/>
    <Box position={[0,1.54,1.79]} size={[4.4,.08,1.04]} color="#e8cb94"/>
    {rows(bags).map(i=><Box key={i} position={[i*1.2-.6,.94,1.55]} size={[.94,.81,.56]} color={i?'#cf6437':'#ffba31'}/>)}
    <Sign post={false} text={sleeper?'GIƯỜNG NẰM':'GHẾ NGỒI'} position={[-3.55,1.45,1.32]} width={2.65} height={.44} color={color} ink="#fff"/>
  </group>;
}
export function CoachStation({coast=false}){
  return <group rotation-y={0}>
    <Box position={[0,.02,0]} size={[16,.06,6]} color="#7c9193"/>
    <Box position={[0,.07,2.31]} size={[15,.045,.15]} color="#fcc461"/>
    <Bus sleeper={coast}/>
    <Sign text={coast?'HẢI MINH  •  A':'BẾN ĐÔ THỊ  •  A'} position={[0,4.1,.8]} post={false} width={7.8} height={.88} color="#134758" ink="#fff"/>
  </group>;
}
export function MainlandStation({session}){
  const [near,show]=useState(false);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const visible=Math.hypot(p.x-394,p.z+113)<55;
    if(near!==visible)show(visible);
  });
  return near?<group position={[397,0,-124]}><CoachStation coast={false}/></group>:null;
}
function Cabin({seat,service}){
  const sleeper=seat>4;
  return <group>
    <Box position={[0,-.11,0]} size={[3,.2,13]} color="#213c4a"/>
    <Box position={[0,2.62,0]} size={[3,.2,13]} color="#efe0c9"/>
    {[-1,1].map(side=><group key={side}>
      <Box position={[side*1.48,.42,0]} size={[.12,.9,13]} color="#237779"/>
      {service==="bus"&&<Box position={[side*.51,1.25,-.5]} size={[.055,2.5,.055]} color="#ffb622"/>}
      {rows(service==="van"?3:5).map(i=><group key={i} position={[side*.99,0,4-i*2.15]}>
        <Box position={[side*.47,1.46,0]} size={[.11,2.1,.1]} color="#e5c6a3"/>
        {(sleeper?[.36,1.46]:[.48]).map(y=><group key={y} position={[0,y,0]}>
          <Box position={[0,0,0]} size={[.84,.17,sleeper?1.92:.81]} color={service==='van'?'#914832':'#17737a'}/>
          <Box position={[0,sleeper?.14:.55,sleeper?.72:.37]} size={[.8,sleeper?.14:1.12,sleeper?.39:.14]} color={sleeper?'#fff3de':'#24636a'}/>
          <Box position={[0,sleeper?.13:1,.16]} size={[.8,.1,.22]} color="#eeb44d"/>
        </group>)}
      </group>)}
    </group>)}
    <Sign post={false} text={coachSeat(seat)} position={[0,2.2,-2]} width={1.72} height={.35} color="#093d43" ink="#fff"/>
    <Box position={[0,.48,-5.7]} size={[3,.94,.6]} color="#28444c"/>
  </group>;
}
export function CoachView({ticket,stage,stopped,progress,driver}){
  const moving=stage==='seated'||stage==='sleeper';
  const trees=useRef();
  useFrame(({camera,clock})=>{
    if(moving){
      const level=ticket.seat>4?(ticket.seat%2?1:2.06):1.35;
      const n=ticket.seat;
      const side=n<=4?(n%2?-1:1):n<=6?-1:1;
      camera.position.set(side*.62,level,n===3||n===4?1.8:3.95);
      if(driver){
        camera.position.set(-.72,1.52,-4.9);
        camera.lookAt(-.72,1.32,-13);
      }else camera.lookAt(0,1.1,-2);
      if(progress)trees.current.position.z=progress()*216%5;
      else if(!stopped)trees.current.position.z=clock.elapsedTime*9%5;
    }else{
      camera.position.set(4,3.1,12);
      camera.lookAt(0,1.55,0);
    }
  });
  return <>
    <color attach="background" args={['#a5dce6']}/>
    <hemisphereLight args={['#fffbd8','#c4d0c6',2]}/>
    <directionalLight position={[6,7,4]} intensity={2}/>
    <Box position={[0,-.32,0]} size={[160,.4,160]} color="#a1be79"/>
    <Box position={[0,-.09,0]} size={[moving?7:26,.15,100]} color="#637583"/>
    <group ref={trees}>{rows(16).map(i=><group key={i} position={[i%2?8:-8,0,-30+Math.floor(i/2)*5]}>
      <Box position={[0,1,0]} size={[.26,2,.26]} color="#806049"/>
      <mesh position-y={3}><coneGeometry args={[1.45,4,9]}/><meshStandardMaterial color="#327a58"/></mesh>
    </group>)}</group>
    {moving?<Cabin service={ticket.service} seat={ticket.seat}/>:<>
      <Bus sleeper={ticket.seat>4} bags={ticket.bags}/>
      <Box position={[0,2,-4]} size={[18,4,3]} color="#ffe2ae"/>
      <Sign text={stage==='rest'?'TRẠM BẾN GIÓ · NƯỚC UỐNG · WC':'SÂN A · KHOANG HÀNH LÝ'} position={[0,4,-2.3]} width={13} height={1.1} post={false} ink="white" color="#114b55"/>
    </>}
  </>;
}
export function CoachScene({ticket,stage,stopped}){
  return <div style={{height:'min(32vh,270px)',overflow:'hidden',borderRadius:14}}>
    <Canvas dpr={1} camera={{fov:53}}><CoachView stopped={stopped} ticket={ticket} stage={stage}/></Canvas>
  </div>;
}
