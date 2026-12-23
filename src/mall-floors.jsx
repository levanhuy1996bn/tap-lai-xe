import {Color,Matrix4} from 'three';
import React,{useEffect,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {WalkerModel} from './dat-people.jsx';
import {levels,shafts,slots,initialFloor,nearbyVehicle,canTravel,floorAction} from './game/mall-floors.js';
import './mall-floors.css';

const teal='#155761',wood='#b56838';
function Fit(){
  const camera=useThree(s=>s.camera);
  const size=useThree(s=>s.size);
  React.useLayoutEffect(()=>{
    camera.zoom=Math.min(size.width/17,size.height/10.8);
    camera.updateProjectionMatrix();
  },[camera,size]);
  return null;
}
function Steps({moving,down}){
  const steps=useRef();
  useFrame(({clock})=>{
    if(!moving)return;
    const phase=clock.elapsedTime*1.5%1;
    const t=down?1-phase:phase;
    steps.current.position.set(0,t*.18,-t*.34);
  });
  return <>
    <group ref={steps}>{Array.from({length:9},(_,i)=>
      <Box key={i} position={[0,.09+i*.18,-i*.34]} size={[2,.18,.35]} color={moving?'#465660':'#c0946a'}/>)}</group>
    {[-1,1].map(i=><Box key={i} position={[i*1.06,1.36,-1.45]} rotation={[.485,0,0]} size={[.11,.95,3.6]} color={moving?teal:'#885339'}/>)}
  </>;
}
function Garage({slot,vehicle}){
  return <>
    {slots.map((id,i)=><group key={id} position={[-6+i*2.65,0,3.25]}>
      <Box position={[-1.28,.02,0]} size={[.08,.04,3.45]} color="#fff1ad"/>
      <Sign position={[0,.57,1.65]} text={id} width={1.3} height={.58} color={slot===id?'#f6bd45':teal} ink="#fff" post={false}/>
      {slot===id&&(vehicle==='Xe đạp'?<group rotation-y={.34}>
        {[-.66,.66].map(x=><mesh key={x} position={[x,.38,0]}><torusGeometry args={[.35,.055,6,16]}/><meshStandardMaterial color="#183141"/></mesh>)}
        <Box position={[0,.64,0]} size={[1.36,.14,.13]} color="#eb8541"/>
        <Box position={[-.32,.79,0]} size={[.1,.66,.12]} color={teal}/>
        <Box position={[-.32,1.11,0]} size={[.44,.1,.24]} color="#182937"/>
        <Box position={[.66,1.19,0]} size={[.1,.08,.6]} color="#182937"/>
        <Box position={[.66,.78,0]} size={[.1,.81,.12]} color={teal}/>
      </group>:<>
        <Box position={[0,.56,0]} size={[1.85,.77,3.36]} color="#e08339"/>
        <Box position={[0,1.1,0]} size={[1.55,.65,1.97]} color="#325463"/>
      </>)}
    </group>)}
    <Box position={[3.6,.02,3.3]} size={[6,.04,3.5]} color="#d9ac54"/>
  </>;
}
// Three batched draws for the front of the customer queue, only on G.
function LobbyLine({first}){
  const heads=useRef(),shirts=useRef(),legs=useRef();
  React.useLayoutEffect(()=>{
    const colors=['#cf6534','#15677d','#774470','#af393b','#36705f'];
    for(let i=0;i<6;i++){
      const x=5.15-i*.88,z=1.82;
      const matrix=new Matrix4();
      heads.current.setMatrixAt(i,matrix.makeTranslation(x,1.44,z));
      shirts.current.setMatrixAt(i,matrix.makeTranslation(x,.98,z));
      shirts.current.setColorAt(i,new Color(colors[(first+i)%colors.length]));
      for(let j=0;j<2;j++)legs.current.setMatrixAt(i*2+j,matrix.makeTranslation(x+j*.21-.105,.35,z));
    }
    for(const mesh of [heads,shirts,legs])mesh.current.instanceMatrix.needsUpdate=true;
    shirts.current.instanceColor.needsUpdate=true;
  },[first]);
  return <>
    <instancedMesh ref={heads} args={[undefined,undefined,6]}><sphereGeometry args={[.195,8,6]}/><meshStandardMaterial color="#deab86"/></instancedMesh>
    <instancedMesh ref={shirts} args={[undefined,undefined,6]}><boxGeometry args={[.43,.62,.31]}/><meshStandardMaterial/></instancedMesh>
    <instancedMesh ref={legs} args={[undefined,undefined,12]}><boxGeometry args={[.16,.7,.22]}/><meshStandardMaterial color="#324455"/></instancedMesh>
  </>;
}
function Floor({s,trip,finish,vehicle,closed,first}){
  const avatar=useRef(),time=useRef(0);
  const [landing,setLanding]=useState(false);
  const down=trip&&trip.next.floor<s.floor;
  const floor=landing&&down?trip.next.floor:s.floor;
  const level=levels[floor];
  useFrame((_,dt)=>{
    const a=avatar.current;
    if(!trip){time.current=0;a.position.set(s.x,0,s.rest?1.85:0);a.rotation.y=0;return}
    const t=Math.min(1,time.current+=Math.min(.1,dt)/trip.duration);
    const u=Math.min(1,t*2),v=Math.max(0,t*2-1);
    const climb=trip.next.floor!==s.floor;
    const lift=trip.id==='lift';
    const up=trip.next.floor>s.floor;
    // On descent the lower floor replaces the upper one at the landing.
    if(down&&u===1&&!landing)setLanding(true);
    const progress=up?v:u===1?1-v:0;
    const dy=lift?2*progress:Math.max(0,progress*2-.5);
    const z=climb?-(lift?1:4)*progress:trip.next.rest?1.85*v:0;
    a.position.set(s.x+(trip.next.x-s.x)*u,climb?dy:0,z);
    a.rotation.y=u<1?Math.sign(trip.next.x-s.x)*Math.PI/2:climb&&up?Math.PI:0;
    if(t===1)finish();
  });
  return <>
    <hemisphereLight intensity={2} args={['#fffaf0','#b9c9d6']}/>
    <directionalLight position={[5,10,5]} intensity={2}/>
    <Box position={[0,-.14,0]} size={[16,.28,10.6]} color={floor?'#ecddc8':'#85979d'}/>
    <Box position={[0,1.6,-5.25]} size={[16,3.2,.16]} color={floor?'#d1e7de':'#314959'}/>
    <Box position={[0,.01,0]} size={[15,.02,1.6]} color="#92cabd"/>
    {shafts.map(({id,x,name})=>(id!=='escalator'||floor!==0)&&<group key={id} position={[x,0,-1.1]}>
      <Sign text={name} position={[0,3.15,-3.55]} width={4} height={.86} color={teal} ink="#fff" post={false}/>
      {id==='lift'?<>
        <Box position={[0,1.28,-2.42]} size={[3.2,2.56,2.7]} color={teal}/>
        {[-1,1].map(i=><Box key={i} position={[i*(trip?.id==='lift'?1.29:.6),1.14,-1]} size={[1.14,2.28,.12]} color="#acbfcb"/>)}
      </>:<Steps moving={id==='escalator'} down={down}/>}
    </group>)}
    {floor===0&&<>
      <Box position={[0,.03,-3.15]} size={[3.8,.06,4.1]} color="#424f57"/>
      {[-1,1].map(x=><Box key={x} position={[x*1.8,.08,-3.15]} size={[.1,.05,4.1]} color="#f5be53"/>)}
      <Sign text="LỐI XE VÀO" position={[0,2.55,-4.95]} width={4} height={.9} color="#954526" ink="#fff" post={false}/>
    </>}
    {floor===0?<Garage slot={s.slot} vehicle={vehicle}/>:<>
      {[-6,-4].map(x=><Box key={x} position={[x,.33,2.7]} size={[1.9,.66,1.2]} color={wood}/>)}
      <Box position={[5,.52,3.1]} size={[4.4,1.04,1.4]} color={teal}/>
      <Box position={[5,1.1,3.1]} size={[4.6,.13,1.6]} color="#edbd77"/>
    </>}
    {((floor===0&&s.parcel==='waiting')||(floor===2&&s.parcel==='done'))&&
      <Box position={[5,floor?1.59:.47,2.8]} size={[1,.85,.94]} color={wood}/>}
    <Sign text={level.right} position={[4.8,.75,4.55]} width={4.8} height={.82} color="#89412c" ink="#fff" post={false}/>
    {floor!==0&&<Sign text={level.left} position={[-5,.75,4.55]} width={4.5} height={.82} color={teal} ink="#fff" post={false}/>}
    {floor===1&&!closed&&<LobbyLine first={first}/>}
    <group ref={avatar}>
      <WalkerModel color="#be4732" index={3} state={()=>({moving:!!trip,distance:time.current*6})}/>
      {s.parcel==='carrying'&&<Box position={[0,1,.48]} size={[.72,.55,.5]} color={wood}/>}
    </group>
  </>;
}

export default function MallFloors({car,site,name,leave,services,shop,closed,first=0}){
  const dialog=useRef();
  const [s,set]=useState(initialFloor);
  const [trip,move]=useState(null);
  const [plan,preview]=useState(null);
  const vehicle=nearbyVehicle(car,site);
  const level=levels[s.floor],map=levels[plan??s.floor];
  useEffect(()=>{
    const d=dialog.current;
    d.showModal();
    return ()=>d.close();
  },[]);
  function go(id,to){
    if(trip)return;
    const next=floorAction(s,{id,to},vehicle);
    if(next===s)return;
    preview(null);
    move({id,next,duration:.6+Math.abs(next.x-s.x)*.08+(next.floor!==s.floor ? .85 : 0)});
  }
  function finish(){set(trip.next);move(null)}
  return <dialog ref={dialog} className="mall-floors" aria-label="Sơ đồ trung tâm" onCancel={e=>{e.preventDefault();leave()}}>
    <header><strong>{name} · {level.code}</strong><button onClick={leave}>Về sảnh G</button></header>
    <div className="floor-scene">
      <Canvas orthographic dpr={[1,1.4]} camera={{position:[0,13,16],zoom:24,near:.1,far:60}}
        onCreated={({camera})=>camera.lookAt(0,.7,0)} resize={{debounce:0}}>
        <Fit/>
        <Floor key={s.floor} {...{s,trip,finish,vehicle,closed,first}}/>
      </Canvas>
    </div>
    <div className="floor-controls">
      {closed&&<p>Đã đóng cửa · Về sảnh G hoặc xuống B1 nhận xe.</p>}
      <nav>{levels.map((l,i)=><button key={l.code} aria-pressed={map===l} onClick={()=>preview(i)}>
        {l.code} · {l.name}{i===s.floor?' ●':''}</button>)}</nav>
      <div className="floor-map" aria-label={'Sơ đồ '+map.code}>
        <span>Thang máy</span><span>{map===levels[0]?'Đường xe vào':'Thang cuốn'}</span><span>Cầu thang</span>
        <span>{map.left}</span><span>{map===level?'● Bạn ở đây':'Lối đi bộ'}</span><span>{map.right}</span>
      </div>
      <p role="status">{trip?'Đang di chuyển…':level.name+' · '+(s.parcel==='carrying'?'Đang mang hàng. Đi thang máy đến kho L1.':s.parcel==='done'?'Kho đã nhận hàng.':s.floor===0?'Nhận kiện ở cửa nhập hàng để giao lên L1.':'Đi B1 để gửi xe hoặc nhận hàng.')}</p>
      <fieldset disabled={!!trip}>
        {shafts.map(a=><div key={a.id} className="floor-row">
          {levels.map((l,i)=>canTravel(s,a.id,i)&&<button key={i} onClick={()=>go(a.id,i)}>{a.name} → {l.code}</button>)}
        </div>)}
        <div className="floor-row actions">
          {s.floor===0&&<>
            {s.slot?<button onClick={()=>go('collect')}>Nhận xe · {s.slot}</button>:vehicle?slots.map(id=><button key={id} onClick={()=>go('park',id)}>Gửi xe · {id}</button>):<small>Không có xe cá nhân đã đỗ trong phạm vi 22 m.</small>}
            {!closed&&s.parcel==='waiting'&&<button onClick={()=>go('load')}>Nhận kiện hàng</button>}
          </>}
          {s.floor===2&&shop&&s.parcel!=='carrying'&&<button onClick={shop}>Mua sắm và giải trí</button>}
          {s.floor===1&&!closed&&<button onClick={services}>Đến quầy dịch vụ</button>}
          {s.floor===2&&<>{s.parcel==='carrying'?<button onClick={()=>go('deliver')}>Giao tại kho L1</button>:
            <button onClick={()=>go('rest')}>{s.rest?'Rời ghế':'Nghỉ tại sân'}</button>}</>}
        </div>
      </fieldset>
      {vehicle&&<small>{s.slot?vehicle+' · Vé B1 – '+s.slot+'. ':''}Gửi miễn phí trong lượt tham quan. Xe tự trả về chỗ cũ khi rời sơ đồ.</small>}
    </div>
  </dialog>;
}
