import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {shipGeometry,liftGeometry,deckPlaneGeometry} from './deck-lab-model.js';
import {islandGeometry} from './airfield-model.js';
import {flight,stepFlight,command,runwayX} from './game/carrier-flight.js';
import {Box} from './yard.jsx';

const cues={
  ready:'Giữ tim boong, đáp giữa hai vạch vàng rồi phanh.',
  approach:'Căn tim boong · Tốc độ hạ dưới 3,3 m/s',
  roll:'Đã chạm boong · Bật phanh ngay',
  parked:'Đã dừng · Kiểm tra hướng tàu rồi cất cánh',
  launch:'Đủ 22 m/s, nhấn Nâng mũi trước khi hết boong',
  home:'Bay về Hải Minh · Căn tim đường băng',
  runway:'Đã chạm đường băng · Bật phanh',
  done:'Hoàn thành · Đã dừng tại Hải Minh'
};
const directions={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
function World({f,keys,refresh}){
  const ship=useRef(),plane=useRef(),time=useRef(0);
  const [hull,lift,aircraft,airport]=useMemo(()=>[shipGeometry(),liftGeometry(),deckPlaneGeometry(),islandGeometry()],[]);
  useFrame(({camera},delta)=>{
    const before=f.phase;
    stepFlight(f,keys,Math.min(delta,.1));
    ship.current.matrix.copy(f.frame);
    ship.current.matrixWorldNeedsUpdate=true;
    plane.current.position.copy(f.pos);plane.current.quaternion.copy(f.attitude);
    camera.position.copy(f.eye);camera.lookAt(f.aim);
    time.current+=delta;
    if(before!==f.phase||time.current>.1){time.current=0;refresh()}
  });
  return <>
    <color attach="background" args={['#b5e0ed']}/><fog attach="fog" args={['#c5e6ee',390,1560]}/>
    <hemisphereLight args={['#fffaf0','#b4d5e4',1.8]}/><directionalLight position={[60,100,20]} intensity={2}/>
    <mesh rotation-x={-Math.PI/2}><planeGeometry args={[8000,8000]}/><meshStandardMaterial color="#127997"/></mesh>
    <mesh geometry={airport} position={[runwayX,.01,0]}><meshStandardMaterial vertexColors/></mesh>
    <group ref={ship} matrixAutoUpdate={false}>
      <mesh geometry={hull}><meshStandardMaterial vertexColors/></mesh>
      <mesh geometry={lift} position={[-32,0,14]}><meshStandardMaterial vertexColors/></mesh>
      {[-90,-20].map(x=><Box key={x} position={[x,.09,-1]} size={[1,.06,10]} color="#ffbe27"/>)}
      {[-1,1].map(i=><Box key={i} position={[-55,.09,-1+i*5]} size={[70,.06,.45]} color="#ffbe27"/>)}
    </group>
    <mesh ref={plane} geometry={aircraft}><meshStandardMaterial vertexColors/></mesh>
  </>;
}
export default function CarrierFlight({close}){
  const [f,reset]=useState(flight),keys=useMemo(()=>new Set(),[]);
  const [,render]=useState(0);
  const refresh=()=>render(i=>i+1);
  const ended=['done','failed'].includes(f.phase);
  const home=['home','runway','done'].includes(f.phase);
  const brake=()=>{if(['roll','runway'].includes(f.phase))f.brake=!f.brake};
  useEffect(()=>{
    function key(e){
      const dir=directions[e.code];
      if(!dir&&e.code!=='Space')return;
      e.preventDefault();
      if(e.type==='keyup')keys.delete(dir);
      else if(dir)keys.add(dir);
      else if(!e.repeat&&!f.paused){
        if(f.phase==='launch')command(f,'rotate');
        else if(f.phase==='parked')command(f,'launch');
        else brake();
      }
    }
    function blur(){keys.clear();if(f.phase!=='ready'&&!ended)f.paused=true;refresh()}
    window.addEventListener('orientationchange',blur);window.addEventListener('blur',blur);window.addEventListener('keydown',key);window.addEventListener('keyup',key);
    return ()=>{window.removeEventListener('orientationchange',blur);window.removeEventListener('blur',blur);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key)};
  },[f,ended]);
  return <main className="hm-city hm-port training71">
    <Canvas dpr={[1,1.4]} camera={{near:1,far:3200,fov:57}}><World {...{f,keys,refresh}}/></Canvas>
    <header><strong>Hải Âu 71 · Huấn luyện</strong><button onClick={close}>Về lịch tàu</button></header>
    <aside style={{position:'absolute',top:78,left:'3%',background:'#083e48ea',padding:'8px 12px',borderRadius:12,fontSize:13}}>
      {home?'Hải Minh':'So với boong'} · {f.speed.toFixed(1)} m/s · Cao {(home?Math.max(0,f.pos.y-.11):f.local.y).toFixed(1)} m
      <br/>Lệch {(home?f.pos.z:f.local.z+1).toFixed(1)} m · Trục đứng {(home?f.velocity.y:f.relative.y).toFixed(1)} m/s
      <br/>{home?'Đến tim sân bay '+Math.round(Math.abs(runwayX-f.pos.x))+' m':'Hướng tàu '+(f.ship.heading*180/Math.PI).toFixed(1)+'° · Còn '+Math.round(91-f.local.x)+' m đến mũi'}
    </aside>
    <section>
      <b role="status">{f.paused?'Tạm dừng':f.reason||cues[f.phase]}</b>
      {f.touch&&<p>Chạm boong tại {f.touch.x.toFixed(1)} m · Lệch {(f.touch.z+1).toFixed(1)} m · Hạ {Math.abs(f.touch.sink).toFixed(1)} m/s</p>}
      {!ended&&!f.paused&&<>
        {!home&&<nav>{['Tàu rẽ phải','Đi thẳng','Tàu rẽ trái'].map((name,i)=><button key={name} aria-pressed={f.turn===i-1} onClick={()=>{f.turn=i-1;refresh()}}>{name}</button>)}</nav>}
        {f.phase==='ready'&&<><p>Trợ lái giữ hướng và độ cao. Dùng WASD hoặc giữ nút để chỉnh. Phím cách để phanh, cất cánh hoặc nâng mũi.</p><button onClick={()=>command(f,'start')}>Bắt đầu tiếp cận</button></>}
        {['approach','home'].includes(f.phase)&&<nav>{Object.entries({left:'Trái',right:'Phải',up:'Lấy cao',down:'Hạ thấp'}).map(([dir,label])=>
          <button key={dir} style={{touchAction:'none'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(dir)}} onLostPointerCapture={()=>keys.delete(dir)}>{label}</button>)}</nav>}
        {['ready','approach','home'].includes(f.phase)&&<button onClick={()=>{f.assist=!f.assist;refresh()}}>Trợ lái {f.assist?'bật':'tắt'}</button>}
        {['roll','runway'].includes(f.phase)&&<button onClick={()=>{brake();refresh()}}>{f.brake?'Nhả phanh':'Bật phanh'}</button>}
        {f.phase==='parked'&&<button onClick={()=>command(f,'launch')}>Cất cánh</button>}
        {f.phase==='launch'&&<button disabled={f.speed<22} onClick={()=>command(f,'rotate')}>Nâng mũi</button>}
      </>}
      {!ended&&f.phase!=='ready'&&<button onClick={()=>{keys.clear();f.paused=!f.paused;refresh()}}>{f.paused?'Tiếp tục':'Tạm dừng'}</button>}
      <button onClick={()=>{keys.clear();reset(flight())}}>Thử lại</button>
    </section>
  </main>;
}
