import {airAt,swell} from './game/landscape.js';
import {LivingWater} from './living-water.jsx';
import CaptainDesk from './captain.jsx';
import {captainBoat,reportKey,voyages} from './game/captain.js';
import {practiceBoat,vessels} from './game/harbor-helm.js';
import {HelmScene,HelmPanel} from './harbor-helm.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {harborOverview,harborZones,shipPose,walkHarbor,channelClearance,ship} from './game/harbor.js';
import {harborGeometry,freighterGeometry} from './harbor-model.js';
import {SavedWalker} from './dat-people.jsx';
import {Sign} from './yard.jsx';

function Basin({input,report,shirt}){
  const markers=useRef([]);
  const hull=useRef(),walker=useRef(),last=useRef('');
  const [basin,vessel]=useMemo(()=>[harborGeometry(),freighterGeometry()],[]);
  useFrame(({camera,clock,scene,size},dt)=>{
    const {person,keys,view}=input;
    const time=input.boat?.time??clock.elapsedTime;
    const w=airAt(time);
    for(const marker of markers.current)if(marker){
      const {x,z}=marker.position;
      marker.position.y=-.64+swell(x,z,time,w);
      marker.rotation.z=Math.atan2(swell(x+.5,z,time,w)-swell(x-.5,z,time,w),1);
    }
    if(input.boat){
      scene.fog.near=190;scene.fog.far=520;
      hull.current.position.set(100,0,20);
      hull.current.rotation.y=0;
      return;
    }
    const dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    if(dir)input.to=null;
    walkHarbor(person,dir?dir*(view==='sea'?-10:10):input.to?input.to.x-person.x:0,dt);
    walker.current.position.x=person.x;
    walker.current.rotation.y=person.yaw;
    const current=harborZones.find(q=>Math.abs(q.x-person.x)<3);
    const meters=Math.ceil(Math.abs(person.x-(input.to?.x??person.x)));
    if(!meters)input.to=null;
    const sailing=view==='ship';
    if(sailing&&!input.paused)input.t=Math.min(1,input.t+Math.min(dt,.1)/30);
    const p=shipPose(input.t);
    hull.current.position.set(p.x,swell(p.x,p.z,time,w),p.z);
    hull.current.rotation.y=-p.angle;
    const phase=input.t===1?'Đã áp mạn':input.t<1/3?'Qua cửa cảng':input.t<2/3?'Quay trong vũng':'Tiến sát cầu bờ';
    const key=[current?.code,meters,phase,Math.floor(input.t*100),view].join('/');
    if(key!==last.current){
      last.current=key;
      report({current,meters,phase,progress:input.t,issue:channelClearance(p)});
    }
    const wide=camera.aspect<1?1.55:1;
    scene.fog.near=view==='map'?650:190;
    scene.fog.far=view==='map'?900:520;
    if(sailing){
      camera.position.set(100+43*wide,65*wide,p.z+58*wide);
      camera.lookAt(100,0,p.z);
    }else if(view==='map'){
      harborOverview(camera,size.height);
    }else{
      const d=view==='sea'?-1:1;
      // Stay on the water side of the sign at z = -4.8.
      camera.position.set(person.x,view==='sea'?3.1:3.3,view==='sea'?-4:2.8);
      camera.lookAt(person.x,1.35,-2*d);
    }
  });
  return <>
    <color attach="background" args={['#b2e1f1']}/>
    <fog attach="fog" args={['#cbe9ef',190,520]}/>
    <hemisphereLight args={['#fffce6','#99bfd8',1.8]}/>
    <directionalLight position={[72,90,44]} intensity={2.1}/>
    <LivingWater at={[120,-.64,140]} size={[1200,1000]} boat={input.boat}/>
    <mesh position={[125,-.26,-131]}>
      <boxGeometry args={[360,.28,182]}/><meshStandardMaterial color="#87b087"/>
    </mesh>
    {[73,127].flatMap((x,i)=>[145,175,205].map((z,j)=>
      <group key={x+'-'+z} ref={node=>{markers.current[i*3+j]=node}} position={[x,-.64,z]}>
        <mesh position-y={.51}><cylinderGeometry args={[1.14,1.2,1.1,12]}/><meshStandardMaterial color={i?'#238461':'#db4d30'}/></mesh>
        <mesh position-y={1.74}><cylinderGeometry args={[.22,.22,2,12]}/><meshStandardMaterial color="#fff5da"/></mesh>
        <mesh position-y={2.94}><cylinderGeometry args={[.61,.61,.65,12]}/><meshStandardMaterial color={i?'#238461':'#db4d30'}/></mesh>
      </group>))}
    <mesh geometry={basin}><meshStandardMaterial vertexColors/></mesh>
    <mesh ref={hull} geometry={vessel}><meshStandardMaterial vertexColors/></mesh>
    {harborZones.map(q=><Sign key={q.code} text={q.code+' • '+q.name.toUpperCase()} position={[q.x,3.9,-4.8]}
      width={10} height={1.5} color="#093e4c" ink="#ffda80" post={false}/>)}
    {input.boat&&<HelmScene key={input.boat.kind} boat={input.boat}/>}
    <group ref={walker} visible={!input.boat} position-y={.05}><SavedWalker color={shirt} state={()=>input.person}/></group>
  </>;
}

export default function Harbor({close,shirt,profile,car,act,busy,error,book,freightDesk,deckLab,carrierTour,carrierDesk}){
  const input=useRef({keys:new Set(),person:{x:0,z:0,distance:0,yaw:0,moving:false},view:'sea',t:1}).current;
  const [view,setView]=useState('sea'),[paused,pause]=useState(false);
  const [status,report]=useState({current:harborZones[0],progress:1});
  const life=profile?.driver_life,s=life?.captain;
  const [desk,openDesk]=useState(!!s);
  const [boat,setBoat]=useState(()=>s?.stage==='sailing'?captainBoat(s):null);
  input.boat=boat;
  const [notice,notify]=useState('');
  const [,redraw]=useState(0);
  async function send(key){
    if(busy)return;
    if(boat)car.captainBoat=boat;
    let next;
    try{next=await act('captain',key)}
    finally{delete car.captainBoat}
    if(!next){notify('Chưa ghi nhận. Kiểm tra kết nối rồi thử lại.');return}
    notify('');
    const trip=next.driver_life.captain;
    if(trip?.stage==='sailing'){
      if(!boat)setBoat(captainBoat(trip));
      else{
        boat.goal=voyages[trip.kind].points[trip.index];
        boat.atMark=false;
        redraw(n=>n+1);
      }
    }else setBoat(null);
  }
  function pilot(kind){
    input.to=null;input.keys.clear();input.t=1;
    input.boat=kind?practiceBoat(kind):null;
    setBoat(input.boat);
    change('sea');
  }
  function change(mode){
    input.view=mode;
    input.keys.clear();
    if(mode==='ship'){input.t=0;input.paused=false;pause(false);input.to=null}
    setView(mode);
  }
  useEffect(()=>{
    const down=e=>{
      if(input.boat||desk)return;
      if(e.code==='Escape')close();
      if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)&&input.view!=='ship'){
        e.preventDefault();input.keys.add(e.code);
      }
    };
    const up=e=>input.keys.delete(e.code),blur=()=>input.keys.clear();
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
    return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)};
  },[input,close,desk]);
  return <main className="hm-city hm-port">
    <Canvas dpr={[1,1.4]} camera={{fov:59,far:1100}}><Basin {...{input,report,shirt}}/></Canvas>
    {desk&&!boat?<CaptainDesk life={life} send={send} leave={()=>openDesk(false)} busy={busy} error={notice||error}/>:
      desk&&boat&&s?<HelmPanel boat={boat} trip={s} busy={busy} error={notice||error} leave={()=>send('abort')} save={()=>send(reportKey(boat))}/>:
      boat?<HelmPanel boat={boat} leave={()=>pilot(null)} reset={()=>pilot(boat.kind)}/>:<>
    <header><strong>Cảng Hải Minh</strong> {life&&<button onClick={()=>{change('sea');input.to=null;openDesk(true)}}>Thuyền trưởng</button>}<button onClick={close}>Ra phố</button></header>
    <section>
      {view==='ship'?<>
        <b role="status">{status.issue??status.phase}</b> · Tàu {ship.length} × {ship.beam} m
        <progress max={1} value={status.progress}/>
        <p>Mớn nước {ship.draft} m · Độ sâu mô phỏng {ship.depth} m · Vũng quay Ø {2*ship.turnRadius} m</p>
        {status.progress<1?<button onClick={()=>{input.paused=!paused;pause(!paused)}}>{paused?'Tiếp tục':'Tạm dừng'}</button>:
          <button onClick={()=>change('ship')}>Thử lại</button>}
        <button onClick={()=>change('sea')}>Về cầu cảng</button>
      </>:<>
        <b>{input.to?'Đến '+input.to.name+' · '+status.meters+' m':status.current?.name??'Đường ven cảng'}</b>
        <p>{!input.to&&status.current?status.current.detail:'A/D hoặc ← → để đi bộ dọc cầu cảng.'}</p>
        {freightDesk&&status.current===harborZones[2]&&!input.to&&<button disabled={busy} onClick={freightDesk}>Ca vận tải biển</button>}
        {carrierDesk&&!s&&status.current===harborZones[0]&&!input.to&&<button disabled={busy} onClick={carrierDesk}>Lịch và ca Hải Âu 71</button>}
        {carrierTour&&!life?.carrierSlot&&!s&&status.current===harborZones[0]&&!input.to&&<button disabled={busy} onClick={carrierTour}>Tàu trung chuyển Hải Âu 71</button>}
        {book&&status.current===harborZones[0]&&!input.to&&<button disabled={busy} onClick={book}>Vé tàu Vịnh Ngọc</button>}
        {status.current===harborZones[0]&&life?.bayReturns>0&&<small>Đã hoàn thành {life.bayReturns} chuyến khứ hồi</small>}
        <nav>{harborZones.map(q=><button key={q.code} aria-pressed={q===status.current} onClick={()=>{
          input.to=q;change(q.x===150||q.x===0?'land':'sea');
        }}>{q.name}</button>)}</nav>
        <button onClick={()=>change(view==='map'?'sea':'map')}>{view==='map'?'Đi bộ':'Toàn cảng'}</button>
        <button onClick={()=>change(view==='land'?'sea':'land')}>{view==='land'?'Nhìn ra biển':'Nhìn vào bờ'}</button>
        {deckLab&&<button onClick={deckLab}>Thử boong tàu sân bay</button>}
        <button onClick={()=>change('ship')}>Thử luồng tàu lớn</button>
        <nav>{Object.entries(vessels).filter(([id])=>id==='motor'||id==='passenger').map(([kind,spec])=><button key={kind} onClick={()=>pilot(kind)}>Tập lái · {spec.name}</button>)}</nav>
      </>}
    </section></>}
  </main>;
}
