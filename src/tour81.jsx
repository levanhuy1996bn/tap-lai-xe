import {SavedWalker,WalkerModel} from './dat-people.jsx';
import React,{useState,useEffect,useRef,useLayoutEffect,useMemo} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {aircraft} from './airport.jsx';
import {Hull} from './harbor-helm.jsx';
import {CoastExcursion} from './hai-minh.jsx';
import {DAT_CARS,DAT_BICYCLES,DAT_MOTORCYCLES} from './dat-vehicle-types.js';
import {Exterior} from './vehicle-model.jsx';
import {RoadTrafficBody,TwoWheelerBody} from './dat-vehicles.jsx';
import {regions,seconds,km,modes,drives,fee,score} from './game/tour.js';
import {travelAlbum} from './game/travel-album.js';
import './tour.css';

const span=240;
const fleet=[...DAT_CARS,...DAT_BICYCLES,...DAT_MOTORCYCLES];
// The atlas rents a pearl white vehicle. Keep the profile's paint untouched.
const rental={...fleet.find(v=>v.id==='xforce'),paint:'#ecf0ef',roof:'#dce2e5'};
const bend=(i,z)=>[3,6,2,1][i]*(1-Math.cos(z*Math.PI/60));
function Jet(){
 const geometry=useMemo(aircraft,[]);
 return <mesh rotation-y={Math.PI/2} scale={.55} geometry={geometry}><meshStandardMaterial vertexColors/></mesh>
}
function Landscape({i,mode}){
 const ref=useRef(),night=i===1,city=i>=2,sea=mode===3,train=mode===1;
 const blocks=useMemo(()=>{
  const parts=[];
  const box=(x,y,z,w,h,d,c,r=0)=>parts.push([x,y,z,w,h,d,c,r]);
  box(0,-.5,-140,300,.6,510,night?'#225070':'#40a9b7');
  for(let z=40;z>=-360;z-=2)box(-27,-.25,z,45,.45,2.5,city?'#9db781':'#83b766');
  if(!sea){
   for(let z=40;z>=-360;z-=2){
   box(0,-.11,z,11,.2,2.3,mode===5?'#c89d72':train?'#948878':'#4f5964');
   for(const x of [-4.9,4.9])box(x,.01,z,.14,.02,2.3,'#fff1c2');
   if(train)for(const x of [-.85,.85])box(x,.08,z,.1,.14,2.3,'#dededc');
   }
  }
  if(sea)for(let z=40;z>=-360;z-=2)box(-5.4,-.15,z,2.1,.3,2.4,'#c69a6b');
  for(let j=-4;j<=56;j++){
   const z=-j*6;
   if(!sea&&mode!==5)box(0,.01,z,train?2.6:.16,.018,train?.4:3,train?'#544541':'#ffcf63');
   const high=city&&(i===3||j<19);
   const h=high?10+Math.abs(Math.sin(j))*21:4+j%3*.55;
   if(j%3!==1){
    box(-11,h/2,z,7,h,5.85,high?'#558291':['#efb879','#ffdc95','#f8e7ce'][Math.abs(j)%3]);
    if(!high)for(const sign of [-1,1])box(-11+sign*2,h+.45,z,4.7,.28,6.2,'#ae4638',-sign*.34);
    for(let k=1;k<h;k+=3)for(let s of [-1,1])box(-7.45,k+.3,z+s*1.35,.2,1.55,1.6,night||high&&k%2?'#ffce72':'#25555c');
   }
   if(i===2&&j>=19){
    box(14,.02,z,13,.52,8,'#74a54c');
    box(7.7,.03,z,.55,.65,8,'#a77c49');
   }
   if(i===2&&j>=19)for(const u of [-1,1]){
    box(u*1.7+10,2,z-1,.4,4,.4,'#905231');
    box(u*1.7+10,4,z-1,3,2.8,3,'#427f31',.2);
    for(let f=0;f<4;f++)box(u*1.7+8.45,3+f*.46,z-1+Math.sin(f),.34,.35,.35,'#ffa01a');
   }
   if(i===2&&j<19){
    box(-7,6,z,4,.6,7,'#d2cebb');
    if(j%3===0)box(-6,3,z,.55,6,.7,'#d2cebb');
    if(j>5&&j<10){
     box(-7,7.65,z,2.9,2.8,5.96,'#e6f3ed');
     box(-7,8,z,3,1.2,5.85,'#27868a');
    }
   }
   if(!city)for(let a=0;a<5;a++)box(33+Math.sin(j)*11,2+a*4,z,15-a*2+Math.cos(j)*3,6,8,['#41796d','#548e79','#6a9982'][a%3]);
   box(-6,1.7,z,.35,3.6,.35,'#754432');
   box(-6,4,z,2.2,2.2,2.2,night?'#21444b':'#45855c',.35);
   if(night&&j>18){
    box(5.6,4,z,.14,8,.14,'#352333');
    box(0,8,z,12,.04,.04,'#282037');
    for(let x=-5;x<=5;x+=2)box(x,7.6,z,.55,.75,.55,x%3?'#ff5636':'#ffcf58',.15);
   }
   if(j%3===0){
    const x=i===2&&j>=19?6.25:sea?10:8;
    box(x,0,z,2,.65,7,'#874226');
    box(x,1,z,1.5,1.4,2,'#ffdc85');
    box(x,1.8,z,2,.18,3,'#196a76');
    if(i===2)for(let u=0;u<3;u++)box(x,.5,z-1.6-u*.65,1,.55,.58,['#87bf44','#ffac38','#cf6954'][u]);
   }
   for(let u=0;u<4;u++)box(7+Math.abs(Math.sin(j*3+u))*17,-.18,z+u,1.4,.045,.18,'#a6e3ea');
  }
  return parts;
 },[i,sea,train]);
 useLayoutEffect(()=>{
  const o=new THREE.Object3D();
  blocks.forEach(([x,y,z,w,h,d,c,r],n)=>{
   o.position.set(x+(d>400?0:bend(i,z)),y,z);o.scale.set(w,h,d);
   o.rotation.set(0,d>400?0:Math.atan((bend(i,z+1)-bend(i,z-1))/2),r,'YXZ');o.updateMatrix();
   ref.current.setMatrixAt(n,o.matrix);ref.current.setColorAt(n,new THREE.Color(c));
  });
  ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true;
 },[blocks]);
 return <instancedMesh ref={ref} args={[null,null,blocks.length]} frustumCulled={false}><boxGeometry/><meshStandardMaterial/></instancedMesh>
}
export function Transport({t,mode,travel}){
 const signals=useRef({}),wheels=useRef([]),front=useRef([]),body=useRef(),rider=useRef();
 useFrame(()=>{
   if(travel)for(const wheel of wheels.current)if(wheel)wheel.rotation.x=-travel.s/.35;
 });
 if(drives(t)){
  const v=travel&&t.car==='xforce'?rental:fleet.find(v=>v.id===(t.m===4?'xforce':t.car))||DAT_CARS.find(v=>v.id==='dat-van');
  if(v.existing)return <Exterior plate={travel?'VNL':undefined} vehicle={v} frontWheels={front} spinningWheels={wheels} signals={signals} decal=""/>;
  if(v.kind==='car')return <RoadTrafficBody vehicle={v} wheelRefs={wheels} signals={signals}/>;
  return <TwoWheelerBody bot={{vehicle:v,travel:0}} bodyRef={body} riderRef={rider} wheelRefs={wheels}/>;
 }
 if(mode===2)return <Jet/>;
 if(mode===3&&t.local)return <group position-y={-1.45} rotation-y={Math.PI}>
  <Hull boat={{kind:'small',spec:{length:6,beam:2.3}}} wheel={front}/>
  <group position={[0,.9,.8]} rotation-y={Math.PI}><SavedWalker state={()=>null}/></group>
 </group>;
 if(mode===3)return <group position-y={-1.45} rotation-y={Math.PI}><Hull boat={{kind:'passenger',spec:{length:12,beam:3.5}}} wheel={front}/></group>;
 return <group>
  <mesh><boxGeometry args={[2.6,1.9,8]}/><meshStandardMaterial color="#f7f0d8"/></mesh>
  <mesh position={[0,.45,0]}><boxGeometry args={[2.68,.65,8.06]}/><meshStandardMaterial color="#165770"/></mesh>
  <mesh position={[0,-.7,0]}><boxGeometry args={[3,.5,8.12]}/><meshStandardMaterial color="#e65834"/></mesh>
  {[-1,1].map(side=><group key={side}>
    <mesh position={[side*.86,-.35,4.1]}><boxGeometry args={[.45,.25,.1]}/><meshBasicMaterial color="#ff4523"/></mesh>
    <mesh position={[side*.69,1,0]}><boxGeometry args={[.4,.2,5]}/><meshStandardMaterial color="#648497"/></mesh>
    {[-3,-1,1,3].map(z=><mesh key={z} position={[side*1.34,.45,z]}><boxGeometry args={[.1,.69,.16]}/><meshStandardMaterial color="#fff5d6"/></mesh>)}
   </group>)}
   <mesh position={[0,0,4.07]}><boxGeometry args={[.92,1.85,.16]}/><meshStandardMaterial color="#325268"/></mesh>
   <mesh position={[0,.4,4.18]}><boxGeometry args={[.66,.65,.09]}/><meshStandardMaterial color="#a1e5ec"/></mesh>
 </group>
}
function Motion({t,keys,report}){
 const obj=useRef(),s=useRef({p:t.step/2,v:0,x:0,last:0});
 const mode=t.m===4&&t.i===3?1:t.m,manual=drives(t),duration=seconds[t.m][t.i];
 useFrame(({camera,clock},dt)=>{
  const a=s.current,k=keys.current;
  dt=Math.min(.08,dt);
  const max=Math.min(1,(t.step+1)/2);
  if(manual){
   a.v=THREE.MathUtils.damp(a.v,k.KeyW?1.4:0,k.KeyS?12:3,dt);
   a.p=Math.min(max,a.p+a.v*dt/duration);
   a.x=THREE.MathUtils.clamp(a.x+((+!!k.KeyD)-(+!!k.KeyA))*dt*a.v*3,-3.1,3.1);
  }else a.p=Math.max(a.p,Math.min(max,1-(t.due-Date.now())/(duration*1000)));
  const z=-span*a.p,y=mode===2?1+23*Math.sin(a.p*Math.PI):manual?0:1.15;
  obj.current.position.set(a.x+bend(t.i,z),y,z);
  obj.current.rotation.y=Math.atan((bend(t.i,z+1)-bend(t.i,z-1))/2);
  if(mode===3)obj.current.rotation.z=.048*Math.sin(clock.elapsedTime*2);
  camera.position.set(a.x*.8+bend(t.i,z+9),y+4.6,z+(manual?9:13));camera.lookAt(a.x*.8+bend(t.i,z-6),y+.8,z-6);
  if(clock.elapsedTime-a.last>.1){report(a.p);a.last=clock.elapsedTime}
 });
 return <group ref={obj}><Transport t={t} mode={mode}/></group>
}
export default function Tour81({profile,act,busy,error,owner}){
 const life=profile.driver_life,t=life.tour;
 return <Stage key={t.i} {...{t,life,act,busy,error,owner}}/>
}
// Excursions use the same route geometry. The stored long-distance leg stays at its terminus.
const outings=[
 ['Dạo phố cổ','Bến thuyền ven núi'],
 ['Ga ven biển','Đi bộ phố đèn lồng'],
 ['Metro đến bến xe','Chợ nổi và miệt vườn']
];
const localModes=[[5,3],[1,5],[1,3]];
function LocalVisit({i,index,keys,report}){
 const mode=localModes[i][index],foot=mode===5,body=useRef(),walk=useRef({distance:0,moving:false});
 const progress=useRef(0);
 useFrame(({camera},dt)=>{
  const w=walk.current,k=keys.current;
  const dir=k.KeyS?-1:k.KeyW?1:foot?0:1;
  const prev=progress.current;
  progress.current=THREE.MathUtils.clamp(prev+dir*Math.min(.08,dt)/(foot?16:12),0,1);
  w.moving=progress.current!==prev;
  w.distance+=Math.abs(progress.current-prev)*90;
  const z=-index*120-progress.current*95-12,x=bend(i,z);
  const y=foot?0:mode===3?1.15:1.2;
  body.current.position.set(x,y,z);
  body.current.rotation.y=Math.atan((bend(i,z+1)-bend(i,z-1))/2)+(foot&&dir<0?Math.PI:0);
  camera.position.set(bend(i,z+6),foot?2.5:mode===3?4:5,z+(foot?4.6:mode===3?9:13));
  camera.lookAt(x,foot?1.2:1,z-5);
  if(Math.round(prev*100)!==Math.round(progress.current*100))report(Math.round(progress.current*100));
 });
 return <>
  <Landscape i={i} mode={mode}/>
  <group ref={body}>{foot?<SavedWalker state={()=>walk.current}/>:<Transport t={{m:mode,local:true}} mode={mode}/>}</group>
  {[20,38,65,77,99].map((v,j)=>{
   const z=-index*120-v;
   return <group key={v} position={[bend(i,z)+(foot?(j%2?2:-2):-5.3),0,z]}>
    <WalkerModel color={['#d6793e','#2e776c','#fcbb4d'][j%3]} index={j} state={()=>null}/>
   </group>
  })}
 </>;
}

function Stage({t,life,act,busy,error,owner}){
 const {i,step}=t,keys=useRef({}),world=useRef();
 const [local,visit]=useState(null),[percent,at]=useState(0);
 const [p,report]=useState(step/2),[now,tick]=useState(Date.now),[note,msg]=useState('');
 const [area,city,first,province,last,food,gift,story]=regions[i];
 const entry=life.passport?.[i],end=step===2,missed=now>t.due+120000;
 const target=(step+1)/2,duration=seconds[t.m][i],remain=Math.ceil((t.due-now)/1000-duration*(1-target));
 const send=k=>act('vntrip',k);
 const night=i===1,sky=night?'#453967':'#b7deee';
 useEffect(()=>{
  const key=e=>{keys.current[e.code]=e.type==='keydown'},stop=()=>{keys.current={}};
  const timer=setInterval(()=>tick(Date.now()),200);
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',stop);
  return ()=>{clearInterval(timer);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',stop)};
 },[]);
 function snap(){
  world.current.querySelector('canvas').toBlob(async image=>{
   try{
    if(!image)throw Error();
    await travelAlbum(owner,'add',{image,date:Date.now(),city:(local??step)?province:city,place:local===null?(step?last:first):outings[i][local],region:i});
    msg('Đã lưu ảnh');
   }catch{msg('Không lưu được ảnh. Kiểm tra dung lượng album.')}
  },'image/jpeg',.87);
 }
 const [coast,excursion]=useState(false);
 if(coast)return <CoastExcursion back={()=>excursion(false)} missing={t.guide&&!t.found} busy={busy} found={()=>send('find')}/>;
 if(local!==null){
  const foot=localModes[i][local]===5;
  return <main ref={world} className="vnWorld">
   <Canvas gl={{preserveDrawingBuffer:true}} dpr={[1,1.5]}>
    <color attach="background" args={[sky]}/><fog attach="fog" args={[sky,15,95]}/>
    <hemisphereLight intensity={1.8}/><directionalLight position={[6,10,4]} intensity={2}/>
    <LocalVisit i={i} index={local} keys={keys} report={at}/>
   </Canvas>
   <section className="vnPanel">
    <h2>{outings[i][local]}</h2>
    <p>{percent===100?'Đã đến cuối tuyến':foot?'Giữ W đi tới · S quay lại':'Đang tham quan'} · {percent}%</p>
    <button onClick={snap}>Chụp ảnh</button>
    <button onClick={()=>{keys.current={};visit(null)}}>Trở về bến</button>
    <p>{note}</p>
   </section>
   {foot&&<div className="vnPad">{['S','W'].map(k=><button key={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current['Key'+k]=true}} onLostPointerCapture={()=>keys.current['Key'+k]=false}>{k==='W'?'Đi tới':'Quay lại'}</button>)}</div>}
  </main>
 }
 const day=[1,2,t.n+1,t.n+1][i],hours=[8,17,6,10],arrival=[16,21,10,[19,16,12,21,17][t.m]][i];
 return <main className="vnWorld" ref={world} data-region={i}>
  <Canvas gl={{preserveDrawingBuffer:true}} dpr={[1,1.5]}>
   <color attach="background" args={[sky]}/><fog attach="fog" args={[sky,15,night?76:120]}/>
   <hemisphereLight intensity={night?1.15:2} groundColor="#99765a"/><directionalLight intensity={night?1:2.5} position={[6,10,4]}/>
   <Landscape i={i} mode={t.m===4&&i===3?1:t.m}/><Motion {...{t,keys,report}}/>
  </Canvas>
  <section className="vnPanel">
   <small>XUYÊN VIỆT　/　0{i+1}　·　Ngày {day}　·　{hours[i]+Math.floor(p*(arrival-hours[i]))}h</small>
   <h2>{area} · {step?province:city}</h2>
   <p>{step?last:first} · {i===3?"Bắc hành":"Nam hành"}</p>
   {t.m===4&&i===3?'Đã trả xe · Đường sắt':modes[t.m]} · {Math.round(p*km[i])} / {km[i]} km · {t.b?'1 vali':'Xách tay'}
   <progress value={p} max="1"/>
   {!end?<><p>{drives(t)?'W ga · A/D lái · S phanh':'Đang đi theo tuyến'} {remain>0?'· '+remain+'s':''}</p>
    <button className="primary" disabled={busy||p<target||remain>0} onClick={()=>send(step?'visit':'rest')}>{step?'Đến bến':'Trạm nghỉ · Lưu chặng'}</button></>:i===3?
    <><p>Đã nhận hành lý · {score(t)}/100 · {t.late?'Khách góp ý về giờ đón':'Đúng hẹn'}</p>
    <button className="primary" disabled={busy} onClick={()=>send('home')}>Về nhà{t.guide?' · Nhận '+score(t)*90+' đ':''}</button></>:
    <>
     <p>✓ Dấu {area} · {i===0?'Nghỉ 1 đêm':i===1?'Nghỉ '+(t.n-1)+' đêm':'Trở về Bắc Thành'}</p>
     {outings[i].map((name,j)=><button key={name} onClick={()=>{at(0);msg('');visit(j)}}>{name}</button>)}
     {i===1&&<button onClick={()=>excursion(true)}>Dạo phố Hải Minh</button>}
     {t.guide&&<p>{t.talk?story:<button disabled={busy} onClick={()=>i===1&&!t.found?excursion(true):send(t.counted?'talk':'count')}>{i===1&&!t.found?'3/4 · Tìm khách lạc tại phố biển':t.counted?'Thuyết minh':i?'Điểm danh 4 khách':'Đón đoàn · Điểm danh 4 khách'}</button>}</p>}
     <button disabled={busy||entry.food} onClick={()=>send('food')}>{food} · 120</button>
     <button disabled={busy||entry.gift} onClick={()=>send('gift')}>{gift} · 200</button>
     <button className="primary" disabled={busy||(!missed&&!!t.guide&&!t.talk)} onClick={()=>send(missed?'change':'next')}>{missed?'Lỡ chuyến · Đổi lịch còn lại '+fee(t)+' đ':'Tiếp tục → '+regions[i+1][0]}</button>
    </>}
   <button onClick={snap}>Chụp ảnh</button>
   <button disabled={busy} onClick={()=>{if(confirm('Dừng chuyến và mất phí đã trả?'))send('abort')}}>Dừng chuyến</button>
   {(note||error)&&<p>{error||note}</p>}
  </section>
  {drives(t)&&!end&&<div className="vnPad">{['A','W','S','D'].map((k,j)=><button key={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current['Key'+k]=true}} onLostPointerCapture={()=>keys.current['Key'+k]=false}>{['←','Ga','Phanh','→'][j]}</button>)}</div>}
 </main>
}
