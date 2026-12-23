import {rideParked} from './game/park-hours.js';
import {festivalCar,festivalGround,WheelBoxes} from './festival-rides.jsx';
import React,{useMemo,useRef,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import {BoxGeometry,Vector3,Quaternion,ConeGeometry} from 'three';
import {Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import {carriage,ridePose,rideTime,rides,snowPark} from './game/winter.js';

const steel='#20405e',red='#c91b42',gold='#ffb640',ice='#d2edf9',mint='#086863';
const up=new Vector3(0,1,0);
function infrastructure(){
  const model=staticModel(),{box,disk,bush,add,finish}=model,lamps=staticModel();
  festivalGround(model,lamps);
  function beam(a,b,w,color){
    const delta=new Vector3().subVectors(b,a),mid=new Vector3().addVectors(a,b).multiplyScalar(.5);
    const shape=new BoxGeometry(w,delta.length()+.03,w);
    shape.applyQuaternion(new Quaternion().setFromUnitVectors(up,delta.normalize()));
    add(shape,color,mid.x,mid.y,mid.z,1,1,1);
  }
  box('#dae9ff',0,.004,0,74,.11,126);
  for(const r of rides.slice(0,2)){
    const train=r.id==='train',n=train?144:112;
    const rail=(p,s)=>new Vector3(p.x+.7*s*Math.cos(p.yaw),p.y-.53,p.z-.7*s*Math.sin(p.yaw));
    for(let i=0;i<n;i++){
      const p=ridePose(r.id,i/n),q=ridePose(r.id,(i+1)/n);
      for(const s of [-1,1])beam(rail(p,s),rail(q,s),.15,train?steel:red);
      beam(rail(p,-1.35),rail(p,1.35),.14,train?'#795046':gold);
      if(i%4===0){
        disk(steel,p.x,(p.y-.53)/2,p.z,.16,p.y-.53);
        disk(ice,p.x,.22,p.z,.42,.44);
        const v=rail(p,1.32);
        lamps.bush(i%8?gold:'#74fffd',v.x,v.y+.13,v.z,.16);
      }
    }
  }
  disk(steel,-3,5,30,.54,10);
  disk(red,-3,9.5,30,3.8,.68);
  add(new ConeGeometry(1,1,18),gold,-3,11,30,4,2.5,4);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    lamps.bush(i%2?'#fff799':'#ffc255',-3+3.83*Math.cos(a),9.5,30+3.83*Math.sin(a),.15);
  }
  // Continuous slope, with a tow up to the starting gate.
  const pitch=Math.atan2(16,84);
  box(ice,-17,8.08,0,13,.2,Math.hypot(84,16),pitch);
  for(let j=0;j<6;j++){
    const z=-31+j*12,y=8.18-z*16/84,x=-17+(j%2?2.6:-2.6);
    for(const s of [-1,1]){
      disk(steel,x+1.8*s,y+.84,z,.043,1.8);
      box(j%2?red:mint,x+2.1*s,y+1.46,z,.58,.4,.045);
    }
  }
  for(let i=0;i<21;i++){
    const z=-40+4*i,h=8.18-z*16/84;
    box('#bed6ec',-17,(h-.5)/2,z,12.9,h-.5,4);
    // Timber retaining wall with a row of lit windows below the piste.
    if(h>2){
      box('#814936',-10.49,h*.5,z,.19,h-.2,3.94);
      box(steel,-10.33,h*.5,z-1.95,.18,h,.19);
      box(ice,-10.29,h-.16,z,.32,.25,4.02,pitch);
      for(let row=1.6;row<h-1;row+=3){
        lamps.box('#ffd799',-10.35,row,z,.15,1.44,2.34);
        box(steel,-10.23,row,z,.1,1.52,.12);
        box(steel,-10.23,row,z,.1,.1,2.38);
        box(ice,-10.21,row-.78,z,.31,.15,2.65);
      }
    }
    for(const s of [-1,1]){
      const x=-17+s*6.3;
      disk(i%2?red:steel,x,h+.58,z,.075,1.35);
      lamps.bush(i%2?gold:'#7afaff',x,h+1.3,z,.15);
    }
  }
  for(const s of [-1,1]){
    box(red,-17+6.3*s,8.88,0,.09,.14,85,pitch);
    box(steel,12+s,14,32,.42,28,.45);
    box(red,12+s,14,31,.19,28,.2);
    box(mint,35,3,s*5,.65,6,.65);
  }
  for(let i=0;i<14;i++){
    box(gold,12,1+i*2,32,.18,2.83,.2,0,i%2?Math.PI/4:-Math.PI/4);
    lamps.box(i%2?gold:'#84faff',12,i*2+1,31.7,2.35,.12,.15);
  }
  disk(red,12,28,32,2.4,1.2);
  add(new ConeGeometry(1,1,12),ice,12,30,32,2.8,3,2.8);
  box(mint,35,6,0,.7,2,11);
  for(let i=-11;i<=11;i++)lamps.bush(i%2?gold:'#fffbe4',35.42,4.6+.011*i*i,i*.45,.12);
  for(let i=0;i<64;i++){
    const x=i<32?-35:35,z=-60+(i%32)*3.86,h=3+3*Math.sin(i*7)**2;
    if(x>0&&z> -22&&z<13)continue;
    disk('#725243',x,.58,z,.16,1.16);
    for(let k=0;k<3;k++){
      const r=h*(.29-.06*k);
      add(new ConeGeometry(1,1,7),mint,x,h*(.36+.21*k),z,r,h*.52,r);
      add(new ConeGeometry(1,1,7),ice,x,h*(.41+.21*k),z,r*.91,h*.48,r*.91);
    }
    lamps.bush(gold,x,h*1.06,z,.13);
  }
  for(let j=0;j<4;j++){
    const x=-9+10*j;
    for(const s of [-1,1]){
      const z=s*60.5;
      box(j%2?'#953942':'#2e5969',x,1.58,z,8,3.15,5);
      box(steel,x,3.23,z,8.8,.4,5.8);
      box(ice,x,3.52,z,9,.28,6);
      box('#73412f',x,1.28,z-s*2.52,1.55,2.56,.1);
      for(const side of [-1,1]){
        lamps.box('#ffe3a3',x+side*2.33,1.64,z-s*2.55,1.62,1.48,.04);
        box(steel,x+side*2.33,1.64,z-s*2.59,.08,1.48,.06);
      }
    }
  }
  for(let j=0;j<3;j++){
    const x=-5+j*14;
    for(const s of [-1,1])disk(steel,x,3.3,s*10,.076,6.6);
    for(let k=-16;k<=16;k++){
      const y=5.3+1.3*(k/16)**2;
      lamps.bush(k%3?'#ffdd75':'#ff6751',x,y,k*.625,.119);
      box(steel,x,y+.1,k*.625,.035,.035,.65);
    }
  }
  for(const r of rides){
    if(r.zone)continue;
    disk(steel,r.x,.075,r.z,2,.06);
    lamps.disk(gold,r.x,.112,r.z,1.74,.018);
    disk(mint,r.x,.135,r.z,1.6,.02);
  }
  // Boarding ramp and covered platform beyond the train tracks.
  box(steel,31.34,.48,-18,.48,.96,3.4);
  box(ice,29.6,.50,-18,3.17,.13,3.4,0,.27);
  for(const s of [-1,1]){
    box(mint,34.7,2.51,-18+s*2.5,.19,5,.19);
    lamps.box(gold,34.7,4.42,-18+s*2.5,.28,.12,.28);
  }
  box(mint,33,5.2,-18,4.25,.32,6);
  box(ice,33,5.42,-18,4.35,.15,6.09);
  return [finish(),lamps.finish()];
}
function vehicle(id,offset){
  const engine=offset>0;
  const model=staticModel(),{box,disk,finish}=model;
  if(['wheel','ship','cups','planes','balloon'].includes(id)){
    festivalCar(model,id);
    return finish();
  }
  if(id==='swing'){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=3*Math.sin(a),z=-3*Math.cos(a);
      box(i%2?red:mint,x,.24,z,1.22,.43,1.2);
      disk(gold,x+.51,4.45,z,.035,8.9);
    }
  }else if(id==='ski'){
    for(const s of [-1,1])box(red,s*.16,-.035,0,.14,.09,2);
  }else{
    const train=id==='train',tower=id==='tower',w=tower?5:1.92,d=train?3.6:1.72;
    box(steel,0,-.31,0,w,.28,d);
    box(engine?mint:red,0,-.11,0,w,.21,d);
    box(red,0,.44,d*.45,w,1,.17);
    box(mint,0,.24,0,w*.72,.47,.46);
    box(mint,0,.75,.26,w*.72,.7,.1);
    box(gold,0,.72,-.43,w,.1,.12);
    for(const s of [-1,1]){
      box(gold,s*w*.48,.3,0,.11,.63,d);
      if(train){
        for(const z of [-1.4,1.4]){
          box(red,s*.85,1.19,z,.1,2.38,.1);
          disk(steel,s*.83,-.32,z,.23,.22,0,Math.PI/2);
        }
      }
    }
    if(train){
      if(offset){
        box(red,0,2.42,0,2.3,.2,3.9);
        box(ice,0,2.55,0,2.2,.1,3.8);
      }
      if(engine){
        disk(steel,0,.75,-1.1,.55,1.45,Math.PI/2);
        disk(gold,0,.75,-1.85,.34,.13,Math.PI/2);
        disk(steel,0,1.48,-1.36,.22,1);
      }
    }
  }
  return finish();
}
function Cabin({ride,offset=0,session}){
  const ref=useRef(),model=useMemo(()=>vehicle(ride.id,offset),[ride,offset]);
  useEffect(()=>()=>model.dispose(),[model]);
  useFrame(()=>{
    const car=session.current,t=rideParked(ride.id,car)?0:rideTime(ride,car.datClock);
    const p=offset?carriage(t,offset):ridePose(ride.id,t);
    if(ride.id==='wheel'){
      ref.current.position.set(6,7.9,51);
      const a=t*2*Math.PI;
      ref.current.rotation.z=a-Math.sin(a);
      return;
    }
    if(ride.id==='ship')ref.current.rotation.x=-p.angle;
    if(ride.id==='ski'&&car.onFoot?.ride?.id==='ski'&&car.onFoot.ride.inside)p.x=car.onFoot.x-snowPark.x;
    if(ride.id==='swing'){
      const size=Math.hypot(p.x+3,p.z-30)/3;
      ref.current.position.set(-3,p.y,30);
      ref.current.rotation.y=p.yaw+Math.PI/2;
      ref.current.scale.set(size,1,size);
      return;
    }
    ref.current.position.set(p.x,p.y,p.z);
    ref.current.rotation.y=p.yaw;
  });
  return <mesh ref={ref} geometry={model}><meshStandardMaterial vertexColors emissive="#21151c"/></mesh>;
}
export default function WinterRides({session}){
  const [base,lights]=useMemo(infrastructure,[]);
  useEffect(()=>()=>{base.dispose();lights.dispose()},[base,lights]);
  return <>
    <mesh geometry={base} receiveShadow><meshStandardMaterial vertexColors emissive="#1b2738"/></mesh>
    <mesh geometry={lights}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
    <Sign text="HỒ SEN  ❄  SNOW PARK" position={[35.38,6,0]} rotation={Math.PI/2} width={10.7} height={1.7} color={mint} ink="white" post={false}/>
    <Sign text="CÁP TREO  •  50.000 ₫  →" position={[36.06,4.18,-5]} rotation={Math.PI/2} width={4.3} height={.77} color={steel} ink="white" post={false}/>
    <Sign text="GA VỊNH NGỌC" position={[35.16,4.84,-18]} rotation={Math.PI/2} width={5.3} height={.91} color={mint} ink="white" post={false}/>
    {rides.filter(r=>!r.zone).map(r=><React.Fragment key={r.id}>
      {r.id!=='cable'&&<Cabin ride={r} session={session}/>}
      {r.id==='wheel'&&<WheelBoxes ride={r} session={session}/>}
      {r.id!=='cable'&&<>
      <Sign text={r.name} position={[r.x,2.48,r.z+2]} rotation={Math.PI} width={5.6} height={.85} color={steel} ink="white"/>
      <Sign text={r.name} position={[r.x,2.48,r.z+2.06]} width={5.6} height={.85} color={steel} ink="white" post={false}/>
      </>}
    </React.Fragment>)}
    {[1,-1,-2].map(o=><Cabin key={o} ride={rides[0]} offset={o} session={session}/>)}
  </>;
}
