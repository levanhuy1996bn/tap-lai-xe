import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {islandGeometry} from './airfield-model.js';
import {staticModel} from './static-model.js';
import {Box} from './yard.jsx';
import {trainer,circuit,flyStep,flightInput,instruction,target} from './game/flight-school.js';
import './flight-school.css';

function LightPlane({prop}){
  const white='#fff7df',red='#d24630',ink='#193646';
  return <>
    <mesh position={[-1,1.25,0]} rotation-z={-Math.PI/2}><cylinderGeometry args={[.59,.19,5.8,16]}/><meshStandardMaterial color={white}/></mesh>
    <Box position={[.4,1.8,0]} size={[1.8,1.1,1.24]} color="#24536a"/>
    <Box position={[.2,2.38,0]} size={[1.45,.14,10]} color={white}/>
    <Box position={[-3.45,1.38,0]} size={[.95,.11,3.35]} color={red}/>
    <Box position={[-3.5,1.87,0]} size={[.75,1.25,.14]} color={red} rotation={[0,0,.24]}/>
    {[-1,1].map(d=><group key={d}>
      <Box position={[.2,2.38,4.85*d]} size={[1.46,.16,.4]} color={red}/>
      <Box position={[.3,1.66,1.65*d]} size={[.08,.08,2.9]} rotation={[-d*.51,0,0]} color={white}/>
      <Box position={[-.28,.68,.74*d]} size={[.09,.94,.09]} color={ink}/>
      <mesh position={[-.28,.25,d*.74]} rotation-x={Math.PI/2}><cylinderGeometry args={[.25,.25,.16,16]}/><meshStandardMaterial color="#202632"/></mesh>
    </group>)}
    <Box position={[1.55,.53,0]} size={[.1,.82,.1]} color={ink}/>
    <mesh position={[1.55,.2,0]} rotation-x={Math.PI/2}><cylinderGeometry args={[.2,.2,.14,16]}/><meshStandardMaterial color="#202632"/></mesh>
    <group position={[2,1.25,0]} ref={prop}><Box position={[0,0,0]} size={[.07,2.3,.13]} color={ink}/></group>
  </>;
}
function Sky({b,keys,report}){
  const field=useMemo(islandGeometry,[]);
  const glints=useMemo(()=>{
    const {box,finish}=staticModel();
    for(let i=0;i<110;i++)box('#76c6cc',1260*Math.sin(i*64),-.94,970*Math.cos(i*37),18+i%24,.02,1.6);
    return finish();
  },[]);
  const plane=useRef(),prop=useRef(),ring=useRef(),last=useRef(-1);
  useFrame(({camera,clock},dt)=>{
    const pad=Array.from(navigator.getGamepads?.()??[]).find(Boolean);
    const input=flightInput(keys,pad);
    flyStep(b,input,Math.min(dt,.15));
    if(!b.paused&&!b.result)prop.current.rotation.x+=dt*(8+b.throttle*45);
    const x=b.dir*b.x,z=b.dir*b.z,y=b.y+.1,heading=b.yaw+(b.dir<0?Math.PI:0);
    plane.current.position.set(x,y,z);
    plane.current.rotation.set(-b.roll,heading,b.pitch,'YZX');
    const [tx,tz]=target(b);
    ring.current.visible=b.index<circuit.length;
    ring.current.position.set(tx*b.dir,b.index===18?28:65,tz*b.dir);
    ring.current.quaternion.copy(camera.quaternion);
    const r=camera.aspect<1?23:14,c=Math.cos(heading),s=Math.sin(heading);
    const side=b.rearView?-1:1;
    camera.position.set(x-side*r*c,y+5.6,z+side*r*s);
    camera.lookAt(x+side*9*c,y-1.2+b.pitch*6,z-side*9*s);
    if(clock.elapsedTime-last.current>.08){
      last.current=clock.elapsedTime;
      report({...b,pad:!!pad});
    }
  });
  return <>
    <color attach="background" args={['#acdff4']}/><fog attach="fog" args={['#bddfe7',700,1900]}/>
    <hemisphereLight args={['#fffadd','#b0c5ce',1.8]}/><directionalLight position={[50,80,25]} intensity={2}/>
    <mesh rotation-x={-Math.PI/2} position-y={-1}><planeGeometry args={[7000,7000]}/><meshStandardMaterial color="#16889e"/></mesh>
    <mesh geometry={field}><meshStandardMaterial vertexColors/></mesh>
    <mesh geometry={glints}><meshBasicMaterial vertexColors/></mesh>
    <mesh ref={ring}><torusGeometry args={[23,1.25,6,48]}/><meshBasicMaterial color="#ffbd38"/></mesh>
    <group ref={plane}><LightPlane prop={prop}/></group>
  </>;
}
const lessons={takeoff:'Cất cánh',landing:'Hạ cánh',circuit:'Bay một vòng'};
const controls=[['KeyW','Ga +'],['KeyS','Ga −'],['KeyA','Lái trái'],['KeyD','Lái phải'],['ArrowLeft','Nghiêng trái'],['ArrowRight','Nghiêng phải'],['ArrowDown','Nâng mũi'],['ArrowUp','Hạ mũi'],['Space','Phanh']];
function Radar({b}){
  return <svg className="flight-map" viewBox="-1100 -650 1840 880" aria-label="Sơ đồ vòng bay">
    <polyline points={circuit.map(([x,z])=>x+','+z).join(' ')} stroke="#85c7c9" strokeWidth="14" fill="none"/>
    <path d="M-240 0H240" stroke="#fff" strokeWidth="36"/>
    {circuit[b.index]&&<circle cx={circuit[b.index][0]} cy={circuit[b.index][1]} r="42" fill="#ffc455"/>}
    <path transform={`translate(${b.x} ${b.z}) rotate(${-b.yaw*180/Math.PI})`} d="M65 0L-50 47 -26 0 -50 -47Z" fill="#f47050"/>
  </svg>;
}
export default function FlightSchool({dir,close}){
  const [b,start]=useState(()=>trainer('takeoff',dir));
  const [hud,report]=useState(b),[menu,setup]=useState(true);
  const keys=useRef(new Set()).current;
  const [wind,choose]=useState(0),[assist,enable]=useState(true);
  function pause(){keys.clear();b.paused=!b.paused;report({...b})}
  useEffect(()=>{
    if(menu)return;
    const key=e=>{
      if(e.code==='KeyP'&&e.type==='keydown'&&!e.repeat){pause();return}
      if(!controls.some(([k])=>k===e.code))return;
      e.preventDefault();
      if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code);
    };
    const blur=()=>{keys.clear();b.paused=true;report({...b})};
    window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('orientationchange',blur);window.addEventListener('blur',blur);
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('orientationchange',blur);window.removeEventListener('blur',blur);keys.clear()};
  },[b,menu]);
  function run(lesson){
    const next=trainer(lesson,dir,wind,assist);
    start(next);report(next);setup(false);
  }
  const heading=(Math.round((dir===1?90:270)-hud.yaw*180/Math.PI)%360+360)%360;
  return <main className="hm-city hm-port school">
    {!menu&&<Canvas dpr={[1,1.35]} camera={{fov:59,far:3000,near:.35}}><Sky b={b} keys={keys} report={report}/></Canvas>}
    <header><strong>Trường bay · Hải Minh</strong><button onClick={close}>Về sân bay</button></header>
    {menu?<section>
      <b>Máy bay một động cơ · {dir===1?'Tây → Đông':'Đông → Tây'}</b>
      <p>Trợ lái tự chỉnh ga, độ nghiêng và góc mũi theo vòng dẫn. Bạn có thể can thiệp hoặc tắt trợ lái giữa bài.</p>
      <nav><button aria-pressed={assist} onClick={()=>enable(!assist)}>Trợ lái {assist?'bật':'tắt'}</button>
      {[0,3,-3].map(w=><button key={w} aria-pressed={w===wind} onClick={()=>choose(w)}>{w?'Gió ngang '+w+' m/s':'Lặng gió'}</button>)}</nav>
      <p>W/S tăng và giảm ga · A/D lái hướng · ← → nghiêng · ↓ nâng mũi · ↑ hạ mũi · Space phanh · P tạm dừng.</p>
      <p>Tay cầm · RT/LT chỉnh ga, cần trái nghiêng và đổi góc mũi, cần phải lái hướng, A phanh. Trên màn hình, giữ nút để điều khiển.</p>
      <p>Trong bài tập, nâng mũi khi đạt 76 km/h, qua các vòng vàng rồi hạ nhẹ trên tim đường băng. Đổi hướng tại màn sân bay.</p>
      {Object.entries(lessons).map(([k,v])=><button key={k} onClick={()=>run(k)}>{v}</button>)}
    </section>:<>
      <aside><b>{Math.round(hud.speed*3.6)} km/h　{hud.y.toFixed(1)} m　{heading}°</b>
        <div>Ga {Math.round(100*hud.throttle)}% · Nghiêng {Math.round(hud.roll*57.3)}° · Mũi {Math.round(hud.pitch*57.3)}°</div>
        <div>Gió {hud.windNow.toFixed(1)} m/s · Lên/xuống {hud.vertical.toFixed(1)} m/s</div>
        <div>Lực nâng {Math.round(hud.lift*720)} N · Cản {Math.round(hud.drag*720)} N</div>
        <Radar b={hud}/>
      </aside>
      <section><b role="status">{instruction(hud)}</b>
        {hud.result?<button onClick={()=>run(b.lesson)}>Thử lại</button>:<>
          <button onClick={pause}>{hud.paused?'Tiếp tục':'Tạm dừng'}</button>
          <button onClick={()=>{b.assist=!b.assist;enable(b.assist);report({...b})}}>Trợ lái {hud.assist?'bật':'tắt'}</button>
        </>}
        <button aria-pressed={!!b.rearView} onClick={()=>{b.rearView=!b.rearView;report({...b})}}>{b.rearView?'Căn lại góc':'Nhìn sau'}</button>
        <button onClick={()=>setup(true)}>Chọn bài</button>
        {!hud.result&&!hud.paused&&<nav>{controls.map(([k,v])=><button key={k} onContextMenu={e=>e.preventDefault()}
          onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(k)}}
          onLostPointerCapture={()=>keys.delete(k)}>{v}</button>)}</nav>}
      </section>
    </>}
  </main>;
}
