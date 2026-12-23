import React,{useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Sign} from './yard.jsx';
import {aircraft} from './airport.jsx';
import {islandGeometry} from './airfield-model.js';
import {airportViews,haiMinh,trialPose} from './game/airfields.js';

function Field({view,trial,done}){
  const field=useMemo(islandGeometry,[]),jet=useMemo(aircraft,[]);
  const plane=useRef(),time=useRef(0);
  useFrame(({camera},dt)=>{
    const [,from,to]=airportViews[view];
    const portrait=camera.aspect<1;
    if(!trial){
      time.current=0;
      const scale=view===0?Math.max(1,1.32/camera.aspect):portrait?1.35:1;
      camera.position.set(...from.map((a,i)=>to[i]+(a-to[i])*scale));
      camera.lookAt(...to);
      return;
    }
    const t=Math.min(1,time.current+=dt/16);
    const distance=trial.landing?720*(1-t)**1.6:720*t**1.6;
    const {x,y,z,heading}=trialPose(haiMinh,distance,trial.dir,trial.landing);
    plane.current.position.set(x,y+.11,z);
    plane.current.rotation.set(0,heading,y>0?(trial.landing?-.08:.08):0);
    const range=portrait?52:34;
    camera.position.set(x-trial.dir*range,y+14,z+range*.67);
    camera.lookAt(x+trial.dir*8,y+2,z);
    if(t===1)done();
  });
  return <>
    <color attach="background" args={['#b4e1f1']}/>
    <fog attach="fog" args={['#c1e2ed',640,1750]}/>
    <hemisphereLight args={['#fffce3','#a5b8bd',1.7]}/>
    <directionalLight position={[85,110,32]} intensity={2}/>
    <mesh rotation-x={-Math.PI/2} position-y={-1}><planeGeometry args={[5000,5000]}/><meshStandardMaterial color="#128899"/></mesh>
    <mesh geometry={field}><meshStandardMaterial vertexColors/></mesh>
    {[-112,-50,12].map(x=><mesh key={x} position={[x,.08,83]} rotation-y={-Math.PI/2} geometry={jet}><meshStandardMaterial vertexColors/></mesh>)}
    <mesh visible={!!trial} ref={plane} geometry={jet}><meshStandardMaterial vertexColors/></mesh>
    <Sign position={[-63,10,146.5]} width={68} height={5} text="SÂN BAY HẢI MINH" post={false} color="#104756" ink="#fff"/>
    <Sign position={[108,9.5,146.5]} width={43} height={3.5} text="KHO HÀNG HM" post={false} color="#104756" ink="#fff"/>
  </>;
}
const AirOps=React.lazy(()=>import('./air-ops.jsx'));
const Pilot=React.lazy(()=>import('./pilot.jsx'));
const School=React.lazy(()=>import('./flight-school.jsx'));
const Terminal=React.lazy(()=>import('./terminal.jsx'));
export default function CoastAirport({close,...props}){
  const [view,select]=useState(0),[trial,fly]=useState(null),[complete,finish]=useState(false);
  const [dir,turn]=useState(1);
  const [inside,enter]=useState(false);
  const [school,train]=useState(false);
  const [ops,work]=useState(!!props.profile?.driver_life?.airOps);
  const [pilot,duty]=useState(!!props.profile?.driver_life?.pilot&&!props.profile?.driver_life?.airOps);
  if(ops)return <React.Suspense fallback={<main className="hm-city">Đang mở ca…</main>}>
    <AirOps {...props} close={()=>work(false)}/>
  </React.Suspense>;
  if(pilot)return <React.Suspense fallback={<main className="hm-city">Đang mở ca bay…</main>}>
    <Pilot {...props} close={()=>duty(false)}/>
  </React.Suspense>;
  if(school)return <React.Suspense fallback={<main className="hm-city">Đang mở trường bay…</main>}>
    <School dir={dir} close={()=>train(false)}/>
  </React.Suspense>;
  if(inside)return <React.Suspense fallback={<main className="hm-city">Đang mở nhà ga…</main>}>
    <Terminal coast close={()=>enter(false)}/>
  </React.Suspense>;
  const direction=dir===1?'Tây → Đông':'Đông → Tây';
  return <main className="hm-city hm-port air-tour">
    <Canvas dpr={[1,1.4]} camera={{fov:55,far:3500,near:.5}}>
      <Field view={view} trial={trial} done={()=>{fly(null);finish(true)}}/>
    </Canvas>
    <header><strong>Sân bay Hải Minh</strong><button onClick={close}>Ra phố</button></header>
    <section>
      {trial?<><b>{trial.landing?'Hạ cánh':'Cất cánh'} · {direction}</b>
        <button onClick={()=>fly(null)}>Dừng thử</button></>:<>
        <b>{complete?'Đã hoàn thành bay thử':airportViews[view][0]} · 480 × 36 m</b>
        <button onClick={()=>work(true)}>Việc làm hàng không</button>
        <button onClick={()=>duty(true)}>Phi công chở khách</button>
        <button onClick={()=>train(true)}>Trường bay</button>
        <button onClick={()=>enter(true)}>Vào nhà ga</button>
        <nav>{airportViews.map(([name],i)=><button key={name} aria-pressed={view===i} onClick={()=>{select(i);finish(false)}}>{name}</button>)}</nav>
        <button onClick={()=>turn(-dir)}>Đổi hướng · {direction}</button>
        {[false,true].map(landing=><button key={String(landing)} onClick={()=>{finish(false);fly({dir,landing})}}>{landing?'Thử hạ cánh':'Thử cất cánh'}</button>)}
      </>}
    </section>
  </main>;
}
