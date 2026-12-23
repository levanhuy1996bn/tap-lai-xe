import {FlightWeather} from './air-weather.jsx';
import {airportWait,cabinPose} from './game/air-weather.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import {Hall,Apron} from './terminal.jsx';
import {board} from './game/terminal.js';
import {stops} from './game/city-trips.js';
import {airProgress,airTags,cancellable,durations,passCode,seats} from './game/air-passenger.js';
import './air-passenger.css';

const ivory='#fff4dd',navy='#173d4c',gold='#f2af34';
function Taxi({t,destination}){
  const taxi=useRef();
  useFrame(({camera})=>{
    const x=taxi.current.position.x=65*airProgress(t,Date.now());
    const r=camera.aspect<1?10:6;
    camera.position.set(x-3,2.9,r);
    camera.lookAt(x+1,.7,0);
  });
  return <>
    <Box position={[30,-.2,0]} size={[180,.4,60]} color="#96bf8c"/>
    <Box position={[30,0,0]} size={[165,.06,9]} color="#52636a"/>
    {Array.from({length:15},(_,i)=><group key={i} position={[i*7-14,0,0]}>
      <Box position={[0,.05,1.6]} size={[3,.04,.12]} color={ivory}/>
      <Box position={[0,4,-13]} size={[6,8+i%3*2,7]} color={i%2?'#93a7ac':'#d6bf9e'}/>
      <Box position={[0,4,-9.4]} size={[5,2,.2]} color="#477887"/>
      <Box position={[0,1.4,-6]} size={[.35,3,.35]} color="#865b3a"/>
      <mesh position={[0,3.8,-6]}><dodecahedronGeometry args={[1.7]}/><meshStandardMaterial color="#3a875e"/></mesh>
    </group>)}
    <Sign position={[66,4,-4]} text={destination} width={8} height={1.5} color={navy} ink={ivory}/>
    <group ref={taxi}>
      <Box position={[0,.76,0]} size={[4.5,.84,1.86]} color={gold}/>
      <Box position={[-.18,1.36,0]} size={[2.65,.77,1.72]} color={navy}/>
      <Box position={[-.18,1.78,0]} size={[2.73,.12,1.8]} color={gold}/>
      <Sign position={[0,2,.18]} post={false} width={.95} height={.36} text="TAXI" color={ivory} ink={navy} fontSize={125}/>
      {[-1,1].map(d=><group key={d} position={[0,0,d*.94]}>
        <Box position={[0,.83,0]} size={[4.46,.18,.03]} color={ivory}/>
        <Box position={[0,1.42,0]} size={[.09,.72,.07]} color={gold}/>
        {[-1.42,1.42].map(x=><mesh key={x} position={[x,.42,0]} rotation-x={Math.PI/2}><cylinderGeometry args={[.39,.39,.14,16]}/><meshStandardMaterial color="#202c33"/></mesh>)}
      </group>)}
    </group>
  </>;
}
function landscape(){
  const {box,bush,finish}=staticModel();
  box('#1b849e',0,-3,0,5600,2,3800);
  for(const x of [-1500,1500]){
    box('#90ac74',x,-1,0,940,2,2200);
    box('#49565c',x,0,0,880,.15,40);
    for(let i=-20;i<=20;i++)box(ivory,x+i*20,.13,0,9,.06,.5);
    for(let i=0;i<75;i++){
      const h=10+(i*41)%37;
      box(i%2?'#96adb3':'#dfcca9',x+(i%15-7)*58,h/2,(i%2?1:-1)*(170+i%5*52),44,h,43);
    }
  }
  for(let i=0;i<32;i++){
    const x=920*Math.sin(i*23),z=(i%2?1:-1)*(130+i*18);
    bush('#cbbb86',x,-3,z,88,15);
    bush('#4b9272',x,0,z,78,26+i%5*10);
    for(let j=0;j<4;j++)bush('#f4f7fa',x+j*28,124+j%2*12,z*1.75,48,17);
  }
  return finish();
}
export function Window({t,look,progress,driver}){
  const world=useMemo(landscape,[]),wing=useRef();
  const side=/[AB]$/.test(t.seat)?-1:1;
  const row=t.seat[0]==='1'?1:-1;
  useFrame(({camera})=>{
    const f=progress?progress():t.stage==='flight'?airProgress(t,Date.now()):0;
    const {p,x,y}=cabinPose(f,t.back);
    wing.current.position.set(x, y-1.3,0);
    wing.current.rotation.x=.08*Math.sin(2*Math.PI*p);
    camera.position.set(x+row*2,y,side*1.1);
    if(driver){
      camera.position.set(x+4,y+1,0);
      camera.lookAt(x+(t.back?-25:25),y-5,0);
    }else camera.lookAt(x+look.current*16,y-2-6*Math.sin(Math.PI*p),side*17);
  });
  return <>
    <FlightWeather wet={t.rain} high/>
    <mesh geometry={world}><meshStandardMaterial vertexColors/></mesh>
    <group ref={wing}>
      <Box position={[-1,0,side*7]} size={[3,.2,13]} rotation={[0,-side*.22,0]} color="#e1ebef"/>
      <Box position={[-2.4,.45,side*13.3]} size={[2.6,1,.15]} color="#ee9443"/>
      <mesh position={[.6,-.62,side*5]} rotation-z={Math.PI/2}><cylinderGeometry args={[.74,.74,2.7,24]}/><meshStandardMaterial color="#335d73"/></mesh>
    </group>
  </>;
}

export default function AirPassenger({life,act,busy,error}){
  const t=life.airTrip,s=t.stage,code=passCode(t),labels=airTags(t);
  const [now,tick]=useState(Date.now),look=useRef(.25),drag=useRef(null);
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),150);return ()=>clearInterval(timer)},[]);
  const arrival=['inbound','belt','complete','transfer'].includes(s);
  const b=board(arrival?!t.back:t.back,now);
  const cabin=s==='cabin'||s==='flight';
  const taxi=s==='taxi'||s==='transfer';
  const dest=s==='taxi'?'Sân bay '+b.origin:t.back?stops[life.visit.back].name:'Khách sạn Hải Đăng';
  const wait=Math.ceil(airportWait(t,now)/1000);
  const delayed=wait&&s==='belt'?labels.at(-1):null;
  const f=durations[s]?airProgress(t,now):0;
  const button=(k,v,disabled=false)=><button key={k} disabled={busy||disabled} onClick={()=>act('air_trip',k)}>{v}</button>;
  const exits={taxi:'Vào ga đi',outbound:'Lên máy bay',flight:'Xuống máy bay',inbound:'Vào ga đến',transfer:'Xuống xe · '+dest};
  return <main className="hm-city hm-port air-passenger">
    <div className={cabin?'air-window '+(/[BC]$/.test(t.seat)?'aisle':''):'air-scene'}
      onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(drag.current!=null){look.current=Math.max(-1,Math.min(1,look.current+(e.clientX-drag.current)/170));drag.current=e.clientX}}}
      onLostPointerCapture={()=>{drag.current=null}}>
      <Canvas dpr={[1,1.3]} camera={{fov:58,near:.1,far:4500}}>
        <color attach="background" args={[t.rain?'#8799ae':'#acdff1']}/><fog attach="fog" args={t.rain?['#8799ae',90,740]:['#baddf2',400,1850]}/>
        <hemisphereLight args={['#fff7ea','#bbd3de',2]}/><directionalLight position={[7,10,6]} intensity={1.7}/>
        {taxi?<Taxi t={t} destination={dest}/>:cabin?<Window t={t} look={look}/>:
          s==='inbound'||s==='outbound'?<Apron t={t}/>:<Hall t={s==='seat'?{...t,stage:'board'}:t} b={b} labels={labels.filter(k=>k!==delayed)}/>}
      </Canvas>
    </div>
    <header><strong>{t.number} · {t.back?'Hải Minh → Bắc Thành':'Bắc Thành → Hải Minh'}</strong>
      {cancellable.includes(s)&&button('cancel',t.back?'Hủy lượt về':'Hủy · Hoàn 16.000 ₫')}</header>
    <section>
      <b>{code} · {t.seat?'Ghế '+t.seat:'Chưa chọn ghế'} · {t.bags} kiện</b>
      {s==='seat'&&!t.rain&&button('rain','Thử mưa và chậm chuyến')}
      {t.rain&&<p>Mưa · {wait?(delayed?'Kiện '+delayed+' đến muộn':'Hoãn mở cửa')+' · '+wait+' giây':'Tầm nhìn giảm'}</p>}
      {s==='flight'&&<p>{cabinPose(f,t.back).region} · {Math.round(cabinPose(f,t.back).y)} m</p>}
      {s==='seat'&&<><p>Chọn ghế · A và D gần cửa sổ</p>
        <div className="air-seats">{seats.map(k=>button(k,k))}</div></>}
      {s==='counter'&&<><p>Quầy 01 · Chọn hành lý ký gửi</p>{[0,1,2].map(n=>button('bags:'+n,n?n+' kiện':'Không ký gửi'))}</>}
      {s==='security'&&<><p>{labels.join(' · ')}</p>{button(code,'Soát vé · '+code)}</>}
      {s==='lounge'&&<><p>Phòng chờ · {wait?'Chờ thông báo':'Mời lên xe buýt'}</p>{button(b.gate,'Cửa '+b.gate,wait>0)}</>}
      {s==='gate'&&button('bus','Lên xe buýt sân đỗ')}
      {cabin&&<p>{s==='cabin'?'Đã vào ghế':f<.2?'Cất cánh':f<.8?'Đang bay qua biển':'Hạ cánh'} · Kéo ngang để ngắm cảnh</p>}
      {s==='cabin'&&button('fly','Cài dây an toàn · Khởi hành')}
      {s==='flight'&&f<1&&button('skip','Tua đến ga đến')}
      {s==='belt'&&<><p>Băng {b.belt} · Đã nhận {t.claimed.length}/{t.bags}</p>
        {labels.map(k=>button(k,'Nhận '+k,t.claimed.includes(k)||k===delayed))}</>}
      {s==='complete'&&button('ride','Đón xe tới '+dest)}
      {taxi&&<p>Taxi · {dest}</p>}
      {durations[s]&&<><progress max={1} value={f}/>{button('exit',exits[s],f<1)}
        {f<1&&<small> Còn {Math.ceil((1-f)*durations[s]/1000)} giây</small>}</>}
      {error&&<p role="alert">{error}</p>}
    </section>
  </main>;
}
