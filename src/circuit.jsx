import React,{useEffect,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {DoubleSide} from 'three';
import {Sign} from './yard.jsx';
import {Exterior} from './vehicle-model.jsx';
import {VEHICLES} from './vehicles.js';
import {lap,pose,gates,gateLane,raceState,stepRace} from './game/circuit.js';
import './circuit.css';

const car=VEHICLES.find(v=>v.id==='bmw-330i');
const sec=t=>t.toFixed(2)+' s';
const recordKey=n=>'vdo:circuit:1:'+n;
function record(n){
  try{return Number(localStorage.getItem(recordKey(n)))||null}catch{return null}
}
// Bake the road, kerbs, rails and start grid into a single draw call.
function track(){
  const vertices=[],colors=[];
  function strip(start,end,left,right,y,color,top=y){
    const corners=[[start,left,y],[start,right,top],[end,right,top],[end,left,y]];
    for(const i of [0,1,2,0,2,3]){
      const [d,l,h]=corners[i],p=pose(d,l);
      vertices.push(p.x,h,p.z);
      colors.push(...color);
    }
  }
  const white=[.94,.92,.83],red=[.85,.06,.03];
  for(let i=0;i<240;i++){
    const a=lap*i/240,b=lap*(i+1)/240;
    strip(a,b,-7,7,0,[.053,.068,.083]);
    if(i%4===0)strip(a,b,-.07,.07,.015,white);
    for(const side of [-1,1]){
      strip(a,b,side*7,side*8,.01,i%2?red:white);
      strip(a,b,side*9,side*9,0,i%12<6?[.01,.17,.18]:white,1);
    }
  }
  for(let i=0;i<28;i++)for(let j=0;j<3;j++)
    strip(j*.5,j*.5+.5,i*.5-7,i*.5-6.5,.03,(i+j)%2?white:[0,0,0]);
  return [new Float32Array(vertices),new Float32Array(colors)];
}
const [points,colors]=track();
function Box({at,size,color}){
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color}/></mesh>;
}
function Tribune({side}){
  return <group position={[side*61,0,0]} rotation-y={side>0?Math.PI:0}>
    <Box at={[-5,3,0]} size={[1,6,98]} color="#254558"/>
    {Array.from({length:6},(_,i)=><Box key={i} at={[4-i*1.5,i*.48,0]} size={[1.6,1.2+i*.9,98]} color={['#d54835','#f7e9ae','#156589'][i%3]}/>)}
    <Box at={[0,8,0]} size={[12,.55,100]} color="#153c4b"/>
    {[-45,-15,15,45].map(z=><Box key={z} at={[-4,4,z]} size={[.6,8,.6]} color="#e2eadc"/>)}
    <Sign position={[5,1,0]} rotation={Math.PI/2} width={22} height={2} post={false} text="HẢI VÂN   /   CIRCUIT" color="#123734" ink="#ffc851" fontSize={114}/>
  </group>;
}
function Arena(){
  return <>
    <color attach="background" args={['#a4dbef']}/><fog attach="fog" args={['#cbe6e7',65,255]}/>
    <hemisphereLight intensity={2}/><directionalLight position={[36,55,23]} intensity={2}/>
    <Box at={[0,-.55,0]} size={[600,1,600]} color="#76a657"/>
    <mesh><bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[points,3]}/>
      <bufferAttribute attach="attributes-color" args={[colors,3]}/>
    </bufferGeometry><meshBasicMaterial vertexColors side={DoubleSide}/></mesh>
    {Array.from({length:28},(_,i)=>{
      const p=pose(i*lap/28,-40-i%4*9);
      return <mesh key={i} position={[p.x,-10,p.z]}><coneGeometry args={[46,62+i%5*12,7]}/><meshStandardMaterial color={i%2?'#51847b':'#476d72'}/></mesh>
    })}
    <Tribune side={1}/><Tribune side={-1}/>
    <Sign position={[-42,6,75.55]} width={14} height={1.55} text="HẢI VÂN   /   FINISH" color="#17382e" ink="#ffce53" fontSize={112} post={false}/>
    {gates.map((d,i)=>{
      const p=pose(d,gateLane(i));
      return <group key={d} position={[p.x,0,p.z]} rotation-y={p.yaw}>
        {[-2.5,2.5].map(x=><Box key={x} at={[x,2,0]} size={[.22,4,.25]} color="#ffb41d"/>)}
        <Box at={[0,4,0]} size={[5.22,.45,.25]} color="#ffb41d"/>
        <Box at={[0,.04,0]} size={[5,.02,1]} color="#ffd456"/>
      </group>
    })}
    {[-8,8].map(x=><Box key={x} at={[x-42,3,75]} size={[.5,6,.5]} color="#17382e"/>)}
    <Box at={[-42,6,75]} size={[17,1,1]} color="#17382e"/>
  </>;
}
function Driver({race,keys,update}){
  const body=useRef(),front=useRef([]),wheels=useRef([]),signals=useRef({}),last=useRef(-4);
  useEffect(()=>{last.current=-4},[race]);
  useFrame(({camera},delta)=>{
    if(race.done)return;
    for(let t=Math.min(delta,.2);t>0;t-=1/120)stepRace(race,keys,Math.min(t,1/120));
    const p=pose(race.d,race.lane),behind=pose(race.d-9,race.lane*.8),ahead=pose(race.d+9,race.lane*.5);
    body.current.position.set(p.x,.02,p.z);
    body.current.rotation.y=p.yaw;
    camera.position.set(behind.x,4.6,behind.z);
    camera.lookAt(ahead.x,.5,ahead.z);
    if(race.done||race.time-last.current>.05){last.current=race.time;update({...race})}
  });
  return <group ref={body}><Exterior vehicle={car} plate="HV-01" decal="" frontWheels={front} spinningWheels={wheels} signals={signals}/></group>;
}
const controls={a:'←',d:'→',s:'Phanh',w:'Ga'};
export default function Circuit({exit}){
  const [race,start]=useState(null),[hud,update]=useState(null);
  const keys=useRef(new Set()).current;
  const playing=race&&!hud.done;
  function begin(laps){
    keys.clear();
    const next=raceState(laps);
    update({...next});start(next);
  }
  useEffect(()=>{
    if(!playing)return;
    const press=e=>{
      const key=({ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s'})[e.key]??e.key.toLowerCase();
      if(!Object.hasOwn(controls,key))return;
      e.preventDefault();
      if(e.type==='keydown')keys.add(key);else keys.delete(key);
    };
    const clear=()=>keys.clear();
    window.addEventListener('keydown',press);window.addEventListener('keyup',press);window.addEventListener('blur',clear);
    return ()=>{window.removeEventListener('keydown',press);window.removeEventListener('keyup',press);window.removeEventListener('blur',clear);clear()};
  },[playing,keys]);
  const score=hud&&hud.time+hud.penalty;
  const best=hud&&record(hud.laps);
  useEffect(()=>{
    if(hud?.done&&(!best||score<best)){
      try{localStorage.setItem(recordKey(hud.laps),String(score))}catch{}
    }
  },[hud,best,score]);
  return <section className="hv-race">
    <Canvas camera={{position:[-55,10,95],fov:68}} dpr={[1,1.5]}>
      <Arena/>{race&&<Driver key={race.laps} race={race} keys={keys} update={update}/>}
    </Canvas>
    {playing?<><div className="hv-time">Vòng {Math.min(hud.laps,1+Math.floor(hud.d/lap))}/{hud.laps} · {sec(Math.max(0,hud.time))} · +{hud.penalty} s<br/>
      {Math.round(hud.speed*3.6)} km/h · {hud.index===hud.laps*4?'Về đích':gateLane(hud.index)>0?'Cổng phải →':'← Cổng trái'}</div>
      <button className="hv-exit" onClick={()=>{start(null);update(null)}}>Dừng đua</button>
      {hud.time<0&&<b>{Math.ceil(-hud.time)}</b>}
      <div className="hv-controls">{Object.entries(controls).map(([key,label])=><button key={key}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(key)}}
        onLostPointerCapture={()=>keys.delete(key)}>{label}</button>)}</div></>:
      <article><small>HẢI VÂN　/　BMW 330i</small>
        <h2>{hud?'Về đích · '+sec(score):'Đua tính giờ'}</h2>
        {hud?<p>{sec(hud.time)} + {hud.penalty} s phạt · {best&&score>=best?'Kỷ lục trên máy '+sec(best):'Thành tích tốt nhất'}</p>:
        <p>Xe tự theo hướng đường. Giữ W để tăng ga, S để phanh, A/D đổi làn. Giảm còn 85 km/h trước cua để tránh trượt. Mỗi cổng vàng bỏ lỡ cộng 3 giây.</p>}
        {[1,3].map(n=><button key={n} onClick={()=>begin(n)}>{n} vòng · {Math.round(n*lap)} m {record(n)?' · '+sec(record(n)):''}</button>)}
        <button onClick={exit}>Về Khám phá</button></article>}
  </section>;
}
