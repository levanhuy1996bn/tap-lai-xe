import {FlightWeather,ServiceTruck} from './air-weather.jsx';
import {pilotWorld,crossingTruck,snapshot,resumePlane} from './game/air-weather.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {aircraft,facilities} from './airport.jsx';
import {islandGeometry} from './airfield-model.js';
import {bacThanh} from './game/airfields.js';
import {flightInput,circuit} from './game/flight-school.js';
import {pilotSteps,pilotLabels,pilotPlane,advancePilot} from './game/pilot.js';
import {money} from './game/career.js';
import './flight-school.css';

export function RouteScene({b,keys,refresh}){
  const jet=useMemo(aircraft,[]),south=useMemo(islandGeometry,[]),north=useMemo(facilities,[]);
  const truck=useRef(),hm=useRef(),bt=useRef();
  const body=useRef(),last=useRef(-1);
  useFrame(({camera,clock},dt)=>{
    const pad=Array.from(navigator.getGamepads?.()??[]).find(Boolean);
    if(!b.hold)advancePilot(b,flightInput(keys,pad),Math.min(.15,dt));
    const {x,z,y,angle}=pilotWorld(b);
    // Both areas overlap before the coordinate handoff. Cull only behind fog.
    hm.current.visible=x<2150;
    bt.current.visible=x> -150;
    const obstacle=crossingTruck(b);
    truck.current.visible=!!obstacle;
    if(obstacle)truck.current.position.set(obstacle.x,.1,obstacle.z);
    body.current.position.set(x,y,z);
    body.current.rotation.set(-b.roll,angle,b.pitch,'YZX');
    const distance=camera.aspect<1?56:34;
    const c=Math.cos(angle),s=Math.sin(angle);
    if(b.rearView){
      camera.position.set(x+distance*c,y+12,z-distance*s);
      camera.lookAt(x-14*c,y,z+14*s);
    }else if(b.step<3){
      camera.position.set(x+distance*.65,14,z+distance*.8);
      camera.lookAt(x,1,z);
    }else{
      camera.position.set(x-distance*c,y+12,z+distance*s);
      camera.lookAt(x+14*c,y+b.pitch*8,z-14*s);
    }
    if(clock.elapsedTime-last.current>.1){
      last.current=clock.elapsedTime;
      refresh({...b});
    }
  });
  return <>
    <color attach="background" args={[b.rain?'#8495a5':'#b3dfef']}/>
    <fog attach="fog" args={b.rain?['#8495a5',110,560]:['#b3dfef',680,1740]}/>
    <FlightWeather plane={b} wet={b.rain}/><ServiceTruck truck={truck}/>
    <hemisphereLight args={['#fffbe4','#b2c4d0',1.8]}/><directionalLight position={[70,100,50]} intensity={1.6}/>
    <mesh rotation-x={-Math.PI/2} position-y={-1.3}><planeGeometry args={[9000,9000]}/><meshStandardMaterial color="#187c98"/></mesh>
    <mesh ref={hm} geometry={south}><meshStandardMaterial vertexColors/></mesh>
    <group ref={bt}><mesh position={[2000,-1,0]}><boxGeometry args={[780,2,550]}/><meshStandardMaterial color="#75a47c"/></mesh>
    <mesh position={[2000-bacThanh.x,0,-bacThanh.z]} geometry={north}><meshStandardMaterial vertexColors/></mesh>
    </group><mesh ref={body} geometry={jet}><meshStandardMaterial vertexColors/></mesh>
  </>;
}
const controls=[['KeyW','Ga +'],['KeyS','Ga −'],['ArrowDown','Nâng'],['ArrowUp','Hạ'],['ArrowLeft','Nghiêng trái'],['ArrowRight','Nghiêng phải'],['KeyA','Trái'],['KeyD','Phải'],['Space','Phanh']];
const hints=['Nguồn điện dự phòng sẵn sàng · Nhiên liệu đủ chuyến','Độ cao 0 m · Tốc độ 0 · Cánh lái trung tính','Tiếp viên báo đủ 18/18 khách · Hành lý đã xếp','Theo vạch vàng từ H2 · Giữ phanh để chờ','Đạt 30 m trong hành lang cất cánh','Giữ 75 m đến điểm bàn giao','Giữ tim đường băng, hạ nhẹ và phanh','Lăn theo xe dẫn đường tới vị trí đỗ'];
export function Duty({t,send,busy,manifest}){
  const [b]=useState(()=>{
    const fresh={...pilotPlane(t),paused:true};
    try{return resumePlane(t,fresh,sessionStorage.getItem('vdo:pilot:flight'))}catch{return fresh}
  });
  useEffect(()=>{
    if(t.step<3)return;
    const save=()=>{
      if(b.result)return;
      try{sessionStorage.setItem('vdo:pilot:flight',snapshot(t,b))}catch{}
    };
    const timer=setInterval(save,750);
    window.addEventListener('pagehide',save);
    return ()=>{clearInterval(timer);window.removeEventListener('pagehide',save)};
  },[b,t]);
  const [h,refresh]=useState({...b});
  const keys=useRef(new Set()).current;
  const step=t.step,taxi=!!b.route,air=step>=3&&!taxi;
  function pause(flag){b.paused=flag;keys.clear();refresh({...b})}
  useEffect(()=>{
    const key=e=>{
      if(!controls.some(([k])=>k===e.code))return;
      e.preventDefault();
      if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code);
    };
    const blur=()=>pause(true);
    window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('orientationchange',blur);window.addEventListener('blur',blur);
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('orientationchange',blur);window.removeEventListener('blur',blur)};
  },[]);
  async function commit(key){
    if(b.hold)return;
    b.hold=true;
    try{await send(key,b)}finally{b.hold=false}
  }
  const command=(key,label)=><button disabled={busy} onClick={()=>commit(key)}>{label}</button>;
  const label=t.cargo&&step===2?'Kiểm tra chốt hàng và khóa cửa':pilotLabels[step];
  const landing=step===6&&!h.touched;
  return <>
    <Canvas dpr={[1,1.35]} camera={{fov:58,near:.4,far:3600}}><RouteScene b={b} keys={keys} refresh={refresh}/></Canvas>
    <aside>
      <b>{t.cargo?'TX246C':'TX246'} · {t.diverted?'Hải Minh H2':'Bắc Thành B2'}</b>
      <div>{Math.round(h.speed*3.6)} km/h · {h.y.toFixed(1)} m · Ga {Math.round(h.throttle*100)}%</div>
      <div>Nghiêng {Math.round(h.roll*57.3)}° · Lên/xuống {h.vertical.toFixed(1)} m/s</div>
      <div>{pilotWorld(h).region} · {h.rain?'Mưa, đường băng ướt':'Trời quang'}</div>
      {air&&<div>Lệch tim {Math.round(h.z)} m · Gió {h.windNow.toFixed(1)} m/s</div>}
      {t.cargo&&<div>3 khách · 3 kiện · 780 kg {manifest}</div>}
      {step===5&&<progress max={1050} value={h.x}/>}
      {landing&&<div>{h.turn?'Đang vòng về Hải Minh':h.lesson==='circuit'&&h.index<circuit.length-1?'Bay lại · Điểm '+(h.index+1):'Tới ngưỡng '+Math.max(0,Math.round(-240-h.x))+' m'}</div>}
    </aside>
    <section>
      <b>{step+1}/8 · {label}</b>
      <p role="status">{h.result==='fail'?h.reason:h.result==='pass'?'Hoàn thành chặng · Xác nhận để lưu':t.cargo&&step===2?'Ba khách đã thắt dây · Khoang A 420 kg · Khoang B 360 kg':hints[step]}</p>
      {h.resumed&&h.paused&&<p>Đã khôi phục vị trí trong tab này</p>}
      {step===0&&!t.rain&&command('rain','Tập bay trong mưa')}
      {crossingTruck(h)&&!h.result&&<p role="alert">Xe phục vụ cắt ngang · Giữ phanh {Math.ceil(12-h.elapsed)} giây</p>}
      {step<3?command(pilotSteps[step],label):h.result==='pass'?
        command(pilotSteps[step],step===7?'Chốt ca':'Xác nhận chặng'):h.result==='fail'?
        <button onClick={()=>{Object.assign(b,pilotPlane(t),{resumed:false});pause(true)}}>Thử lại chặng</button>:<>
        <button aria-pressed={!!b.rearView} onClick={()=>{b.rearView=!b.rearView;refresh({...b})}}>{b.rearView?'Căn lại góc':'Nhìn sau'}</button>
        <button onClick={()=>pause(!b.paused)}>{h.paused?'Tiếp tục':'Tạm dừng'}</button>
        {air&&<button onClick={()=>{b.assist=!b.assist;refresh({...b})}}>Trợ lái {h.assist?'bật':'tắt'}</button>}
        {landing&&!h.turn&&<>
          {command('around','Bay lại')}
          {!t.diverted&&command('divert','Chuyển sân về Hải Minh')}
        </>}
        {!h.paused&&<nav>{controls.filter(([k])=>air||k==='Space').map(([k,text])=>
          <button key={k} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(k)}}
            onLostPointerCapture={()=>keys.delete(k)}>{text}</button>)}</nav>}
      </>}
    </section>
  </>;
}
export default function Pilot({profile,car,act,busy,error,close}){
  const {pilot:t,pilotReceipt:r}=profile.driver_life;
  const [notice,tell]=useState(''),[cancel,confirm]=useState(false);
  async function send(key,b){
    if(busy)return;
    if(b)car.pilotPlane=b;
    try{
      const next=await act('pilot',key);
      tell(next?'':'Chưa xác nhận được chặng. Hãy thử lại.');
      confirm(false);
    }finally{delete car.pilotPlane}
  }
  return <main className="hm-city hm-port school">
    {t?<Duty key={t.step+'-'+t.started+'-'+t.retries+'-'+t.diverted} {...{t,send,busy}}/>:<section>
      {r&&<p>Ca gần nhất · {r.diverted?'Hải Minh H2':'Bắc Thành B2'} · Bay lại {r.retries} lần · {money(r.paid)}</p>}
      <b>TX246 · Hải Minh → Bắc Thành · 18 khách</b>
      <p>Chuyến mô phỏng riêng · 480.000 ₫ khi đỗ B2. Chuyển sân về H2 nhận 240.000 ₫. Kết ca trở lại Hải Minh.</p>
      <p>Lưu sau mỗi chặng. Tải lại để bắt đầu từ đầu chặng đang làm. Dùng điều khiển trường bay hoặc trợ lái.</p>
      <button disabled={busy} onClick={()=>send('TX246')}>Nhận chuyến TX246</button>
    </section>}
    <header><strong>Phi công chở khách</strong>
      {!t?<button disabled={busy} onClick={close}>Về sân bay</button>:cancel?<>
        <button disabled={busy} onClick={()=>send('abort')}>Hủy không lương</button>
        <button onClick={()=>confirm(false)}>Quay lại</button></>:<button onClick={()=>confirm(true)}>Hủy ca</button>}
    </header>
    {(notice||error)&&<div role="alert" style={{position:'absolute',top:'35%',left:'4%',background:'#813922',padding:8}}>{notice||error}</div>}
  </main>;
}
