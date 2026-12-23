import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,RotateCcw,RotateCw} from 'lucide-react';
import {Sign} from './yard.jsx';
import {Exterior} from './vehicle-model.jsx';
import {TwoWheelerBody} from './dat-vehicles.jsx';
import {WalkerModel} from './dat-people.jsx';
import {personal} from './game/cloud.js';
import {outfits} from './game/outfits.js';
import {readLook} from './game/appearance.js';
import {market} from './game/career.js';
import {tuned,equipment} from './game/garage.js';
import {assigned} from './game/business.js';
import {capacity} from './game/homes.js';
import {stallBox,stallX,stallZ,entry,stepGarage,resetWalker} from './game/walk-garage.js';

function Box({at,size,color,light=false}){
  return <mesh position={at}><boxGeometry args={size}/>{light?<meshBasicMaterial color={color}/>:<meshStandardMaterial color={color}/>}</mesh>;
}
export function Parked({vehicle,plate,motion}){
  const front=useRef([]),wheels=useRef([]),signals=useRef({}),body=useRef(),rider=useRef();
  useFrame(()=>{
    if(!motion)return;
    const m=motion.current;
    for(const node of front.current)if(node)node.rotation.y=m.steer??0;
    for(const node of wheels.current)if(node)node.rotation.x=-(m.travel??0)/vehicle.wheelRadius;
    for(const key of ['brake','left','right'])if(signals.current[key])signals.current[key].visible=!!m[key];
  });
  if(vehicle.kind==='motorcycle'||vehicle.kind==='bicycle')return <group position-z={vehicle.wheelbase/2}>
    <TwoWheelerBody parked bot={{vehicle,travel:0}} wheelRefs={wheels} bodyRef={body} riderRef={rider}/>
  </group>;
  return <group rotation-y={Math.PI} position-z={(vehicle.body.front+vehicle.body.rear)/2}>
    <Exterior motion={motion} glazed={!!motion} vehicle={vehicle} plate={plate} decal="" frontWheels={front} spinningWheels={wheels} signals={signals}/>
  </group>;
}
function Hall({wing,bays,p,keys,walker,open,select}){
  const actor=useRef(),door=useRef(),height=useRef(0),last=useRef(-1);
  const [look]=useState(readLook);
  const [shirt]=useState(()=>{
    try{const id=Number(localStorage.getItem(personal('vdo:outfit')));return outfits[id]?id:0}
    catch{return 0}
  });
  const boxes=useMemo(()=>bays.map((v,i)=>v&&stallBox(v,i)),[bays]);
  useFrame(({camera},delta)=>{
    const dt=Math.min(.05,delta),a=walker.current;
    height.current=Math.min(1,height.current+(open?dt:0));
    door.current.position.y=2.35+height.current*4.75;
    const index=stepGarage(a,keys.current,dt,height.current,boxes);
    if(index!==last.current){select(index);last.current=index}
    actor.current.position.set(a.x,0,a.z);actor.current.rotation.y=a.yaw;
    const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw);
    let range=3.1;
    for(let d=.25;d<=3.1;d+=.15){
      const x=a.x+sin*d,z=a.z+cos*d;
      if(Math.abs(x)>7.6||z< -11.7||Math.abs(z-entry)<.3&&Math.abs(x)>2.7||
        boxes.some(b=>b&&Math.abs(x-b.x)<b.w+.15&&Math.abs(z-b.z)<b.h+.15)){
        range=Math.max(.1,d-.2);break;
      }
    }
    actor.current.visible=range>1.1;
    camera.position.set(a.x+sin*range,1.69+.25*range,a.z+cos*range);
    camera.lookAt(a.x-sin*2.7,1.06,a.z-cos*2.7);
  });
  return <>
    <color attach="background" args={['#b8d7dc']}/>
    <hemisphereLight intensity={2.1} color="#fffaf0" groundColor="#a9c2be"/>
    <directionalLight intensity={2.4} position={[3,10,7]}/>
    <Box at={[0,-.1,-1]} size={[18,.2,23]} color="#657572"/>
    <Box at={[0,2.6,-12.2]} size={[16,5.2,.2]} color="#174b48"/>
    <Box at={[0,1.3,-12.07]} size={[16,.22,.06]} color="#ffbd4c"/>
    <Box at={[0,5.4,-4]} size={[16,.2,16]} color="#364a50"/>
    {[-1,1].map(s=><group key={s}>
      <Box at={[s*8,2.6,-4]} size={[.2,5.2,16]} color="#b5c5bf"/>
      {[-9,-5,-1,2].map(z=><group key={z}>
        <Box at={[s*7.87,3.63,z]} size={[.1,1.56,2.25]} color="#446967"/>
        <Box at={[s*7.8,3.63,z]} size={[.05,1.35,2.05]} color="#cfe6e4" light/>
        <Box at={[s*7.74,3.63,z]} size={[.06,1.4,.08]} color="#234640"/>
      </group>)}
      <Box at={[s*7.85,1,-4]} size={[.16,2,16]} color="#225953"/>
      <Box at={[s*5.55,2.6,entry]} size={[5,5.2,.23]} color="#264d48"/>
      <Box at={[s*3.03,2.34,entry+.16]} size={[.17,4.7,.25]} color="#ffbd42"/>
    </group>)}
    <group ref={door} position={[0,2.35,entry]}>
      <Box at={[0,0,0]} size={[6,4.7,.14]} color="#50676b"/>
      {Array.from({length:12},(_,i)=><Box key={i} at={[0,i*.38-2.1,.1]} size={[6,.04,.08]} color="#243d43"/>)}
      <Box at={[0,-2.23,.12]} size={[6,.2,.04]} color="#ffbd42"/>
    </group>
    {bays.map((v,i)=><group key={i} position={[stallX(i),0,stallZ]}>
      <Sign position={[0,3.55,-7.43]} text={p.displayOnly&&v?v.label:'0'+(wing*3+i+1)} post={false} width={p.displayOnly?4.3:2.12} height={p.displayOnly ? .78 : 1.35} color="#123430" ink="#ffda80"/>
      {[-1,1].map(s=><group key={s}>
        <Box at={[s*1.92,2.6,-7.42]} size={[.12,5.2,.19]} color="#72958f"/>
        <Box at={[s*1.27,3.55,-7.4]} size={[.04,1.21,.12]} color="#f7d777" light/>
        <Box at={[s*1.5,.095,-6.35]} size={[.8,.17,.23]} color="#f6b641"/>
      </group>)}
      <Box at={[0,.008,0]} size={[4.55,.016,11.5]} color="#435354"/>
      {[-1,1].map(s=><Box key={s} at={[s*2.27,.025,0]} size={[.075,.024,11.5]} color="#f7e6a4"/>)}
      <Box at={[0,.026,5.76]} size={[4.6,.025,.13]} color="#ffca5c"/>
      {[-4,0,4].map(z=><Box key={z} at={[0,5.21,z]} size={[3.4,.08,.26]} color="#fff9db" light/>)}
      {v&&<group position-y={.035}><Parked key={v.id} vehicle={v} plate={p.plates?.[v.id]?.[0]??'VNL'}/></group>}
    </group>)}
    <group ref={actor}><WalkerModel state={()=>walker.current} index={shirt} color={outfits[shirt][1]} look={look}/></group>
  </>;
}
const directions=[['q','Xoay trái',RotateCcw],['w','Tiến',ArrowUp],['e','Xoay phải',RotateCw],
  ['a','Sang trái',ArrowLeft],['s','Lùi',ArrowDown],['d','Sang phải',ArrowRight]];
const codes={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
export default function WalkGarage({p,home,busy,send,drive,back,close,error,catalog,inspect}){
  const [open,setOpen]=useState(!!catalog),[wing,setWing]=useState(0),[near,select]=useState(-1);
  const walker=useRef(resetWalker()),keys=useRef(new Set()),drag=useRef(null);
  const bays=useMemo(()=>Array.from({length:3},(_,i)=>{
    if(catalog){
      const offset=wing*3;
      return catalog.length-offset===1 ? (i===1?catalog[offset]:null) : catalog[offset+i]??null;
    }
    const model=market(p).fleet.find(v=>p.owned.includes(v.id)&&p.estate?.yard?.[v.id]===home+':'+(wing*3+i+1));
    return model&&!assigned(p,model.id)?tuned(model,p):null;
  }),[p,home,wing,catalog]);
  const chosen=bays[near],kit=chosen&&equipment(p,chosen.id);
  const ready=kit&&kit.energy>0&&kit.damage<100;
  const launch=async()=>{
    if(!ready||busy)return;
    if(catalog)return inspect(chosen);
    keys.current.clear();
    const next=await send('driveout',chosen.id);
    if(next)drive(next);
  };
  useEffect(()=>{
    const press=e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('select,input,textarea'))return;
      if(e.key==='Escape'&&!busy){close();return}
      const key=codes[e.key]??e.key.toLowerCase();
      if(e.type==='keydown'&&e.key==='Enter'&&!e.repeat&&!e.target.closest?.('button')){
        if(!open)setOpen(true);else launch();
      }
      if(!directions.some(([id])=>id===key))return;
      e.preventDefault();
      if(e.type==='keydown')keys.current.add(key);else keys.current.delete(key);
    };
    const clear=()=>keys.current.clear();
    window.addEventListener('keydown',press);window.addEventListener('keyup',press);window.addEventListener('blur',clear);
    return ()=>{window.removeEventListener('keydown',press);window.removeEventListener('keyup',press);window.removeEventListener('blur',clear)};
  });
  return <section className="walk-hall">
    <div className="hall-head">
      {Array.from({length:catalog?Math.ceil(catalog.length/3):capacity(p,home)/3},(_,i)=><button key={i} aria-pressed={wing===i} onClick={()=>{
        if(i===wing)return;
        setWing(i);select(-1);keys.current.clear();walker.current=resetWalker();setOpen(!!catalog);
      }}>{catalog?'Phòng '+(i+1):'Ô '+(i*3+1)+'–'+(i*3+3)}</button>)}
      {!catalog&&<button disabled={busy} onClick={back}>Xếp xe</button>}
      <button disabled={busy} onClick={close}>{catalog?'Về danh sách':'Ra ngoài'}</button>
    </div>
    <div className="hall-scene" onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(drag.current!=null){walker.current.yaw-=(e.clientX-drag.current)*.007;drag.current=e.clientX}}}
      onLostPointerCapture={()=>{drag.current=null}}>
      <Canvas key={wing} dpr={[1,1.5]} camera={{fov:62,near:.04,far:60}}>
        <Hall {...{wing,bays,p,keys,walker,open,select}}/>
      </Canvas>
    </div>
    <div className="hall-tools">
      <div className="hall-pad">{directions.map(([key,label,Icon])=><button key={key} aria-label={label}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(key)}}
        onLostPointerCapture={()=>keys.current.delete(key)}><Icon size={18}/></button>)}</div>
      <div>{catalog?<>{chosen?<><strong>{chosen.label}</strong>
          <button className="hall-drive" onClick={launch}>Xem chi tiết</button>
          <a className="button exam-primary" href={'/lai-tu-do/'+chosen.id}>Lái thử</a></>:<strong>Đi đến gần xe để lái thử</strong>}</>:!open?<button className="hall-drive" onClick={()=>setOpen(true)}>Mở cửa gara</button>:
        chosen?<><strong>{chosen.label}</strong><button className="hall-drive" disabled={!ready||busy} onClick={launch}>
          {!ready?'Cần bảo dưỡng':'Lái xe này'}</button></>:<strong>{bays.some(Boolean)?near<0?'Đi đến gần xe':'Ô trống · '+(wing*3+near+1):'Chưa có xe sẵn sàng. Chọn Xếp xe.'}</strong>}</div>
    </div>
    {error&&<p role="alert">{error}</p>}
    <small>WASD hoặc phím mũi tên để đi, Q/E hoặc kéo để xoay. {catalog?'Enter để xem mẫu xe bên cạnh.':'Xe đang chạy ca sẽ vắng mặt.'}</small>
  </section>;
}
