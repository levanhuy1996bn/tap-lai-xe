import {rideParked} from './game/park-hours.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {parkPlaces} from './game/park-guide.js';
import {useFrame} from '@react-three/fiber';
import {ConeGeometry,TorusGeometry,TubeGeometry,CatmullRomCurve3,Vector3} from 'three';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import {Sign} from './yard.jsx';
import WinterCrowd from './winter-crowd.jsx';
import {avenueX} from './game/lotus-park.js';
import {stations} from './game/winter-guests.js';
import {rideTime,ridePose,snowPark} from './game/winter.js';

const gold='#ffbf39',navy='#153654',white='#fff5db',red='#d73638',tau=2*Math.PI;
function platform(r){
  const {id,zone:{color,accent}}=r;
  const {add,box,bush,disk,finish}=staticModel();
  const cone=(c,x,y,z,w,h)=>add(new ConeGeometry(1,1,12),c,x,y,z,w,h,w);
  disk(color,0,.12,6,6.8,.18);
  disk(id==='dolphin'?'#32b6d8':accent,0,.22,6,6.45,.05);
  box(color,-5,3.22,-5,5.36,1,.72);
  disk(gold,0,.12,0,1.55,.055);
  disk(navy,0,.16,0,1.34,.04);
  for(let i=0;i<28;i++){
    const a=tau*i/28;
    bush(i%2?white:gold,6.58*Math.cos(a),.24,6+6.58*Math.sin(a),.13);
  }
  if(id==='lava'||id==='dolphin'){
    const points=[];
    for(let j=0;j<120;j++){
      const p=ridePose(id,j/120);
      if(j&&p.yaw<=-Math.PI*2.5)break;
      points.push(new Vector3(p.x-r.x,p.y-.48,p.z-r.z));
    }
    add(new TubeGeometry(new CatmullRomCurve3(points,true),120,.14,6,true),navy,0,0,0,1,1,1);
    for(let i=0;i<points.length;i+=7){
      const {x,y,z}=points[i];
      disk(color,x,y/2,z,.104,y);
    }
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      cone(id==='lava'?red:white,1.2*Math.sin(a),1.34,6+1.2*Math.cos(a),.74,2.6);
    }
  }else if(id==='pumpkin'){
    add(new TorusGeometry(5.8,.2,6,48),gold,0,6.66,7.3,1,1,1);
    for(const s of [-1,1])box(color,s*1.65,3.3,7.3,.45,7.4,.5,0,s*.46);
    bush(accent,0,6.66,7.3,1);
  }else if(id==='temple'||id==='rocket'){
    const h=id==='temple'?21:24;
    for(const s of [-1,1]){
      box(navy,s*1.75,h/2,7.8,.38,h,.55);
      for(let j=0;j<h;j+=2)box(accent,s*.86,j+1,7.8,.24,2.72,.35,0,s*.71);
    }
    if(id==='temple'){
      for(let j=0;j<4;j++)box(j%2?gold:color,0,h+j*.61,7.8,5-j,.64,4.5-j);
    }else cone(red,0,h+2,7.8,2.4,4);
  }else if(id==='thunder'){
    for(const s of [-1,1]){
      for(const d of [-1,1])box(navy,s*2.26,3.87,6+d*2,.4,8.72,.47,-d*.48);
      bush(gold,s*2.26,7.66,6,.66);
    }
    box(red,0,7.66,6,5,.6,.65);
  }else{
    const h={unicorn:5.1,eagle:12,octopus:5.8,orbit:15}[id];
    disk(color,0,h/2,6,.58,h);
    for(let i=0;i<h;i+=1.5)disk(gold,0,i+.5,6,.63,.2);
    if(id==='unicorn'){
      cone(accent,0,6.4,6,5.8,3);
      for(let i=0;i<20;i++)bush(i%2?white:color,5.35*Math.sin(i*tau/20),4.94,6+5.35*Math.cos(i*tau/20),.86,.52);
      cone(gold,0,8,6,.6,1.95);
    }else if(id==='octopus'){
      bush('#ea6384',0,h,6,1.6,1.9);
      for(const s of [-1,1]){
        bush(white,.61*s,h,4.62,.45);bush(navy,.61*s,h,4.25,.23);
      }
    }else if(id==='orbit'){
      bush(gold,0,h,6,1.44);
      add(new TorusGeometry(2.1,.13,6,32),accent,0,h,6,1,1,1,1.19,.5);
    }else cone(gold,0,h+1,6,1.55,2.9);
  }
  return finish();
}
function carriage(api,r,t){
  const {origin,box,ball,rod}=api,{id,zone:{color,accent}}=r;
  const p=ridePose(id,t),x=p.x-r.x,z=p.z-r.z,y=p.y;
  if(id==='pumpkin'){
    for(let i=1;i<8;i++){
      const a=i*tau/8,dx=x*Math.cos(a)-(y-6.66)*Math.sin(a);
      const h=6.66+x*Math.sin(a)+(y-6.66)*Math.cos(a);
      rod(color,0,6.66,7.3,dx,h,7.3,.094);
      rod(gold,dx,h,7.3,dx,h,6,.062);
      ball(i%2?'#ed7a1c':'#ffb32d',dx,h,6,1.05,.83,.86);
      ball('#50904c',dx,h+.82,6,.28,.19,.29);
    }
    rod(color,0,6.66,7.3,x,y,7.3,.12);
    rod(navy,x,y,7.3,x,y,z,.13);

  }else if(id==='thunder'){
    for(const s of [-1,1])rod(gold,s*1.3,7.66,6,s*1.3,y,z,.18);
  }else if(id==='temple'||id==='rocket'){
    box(navy,0,y-.32,6.92,2.5,.27,2.35);
    if(id==='rocket'&&y>3){
      for(const s of [-1,1])ball(gold,.56*s,y-1,6,.24,.65+.24*Math.sin(112*t),.24);
    }
  }else if(!['dolphin','lava'].includes(id)){
    rod(gold,0,y-.28,6,x,y-.28,z,.17);
    rod(color,0,y-.28,6,-x,y-.28,12-z,.17);
    ball(accent,-x,y,12-z,1.11,.59,.78);
    for(const s of [-1,1]){
      rod(color,0,y-.28,6,s*(z-6),y-.28,6-s*x,.14);
      ball(accent,s*(z-6),y,6-s*x,1,.52,1);
    }
  }
  origin(x,y,z,p.yaw);
  box(color,0,-.23,0,2.25,.38,1.58);
  for(const s of [-1,0,1]){
    box(navy,s*.6,.24,0,.56,.21,.78);
    box(navy,s*.6,.68,.36,.56,.96,.19);
    box(accent,s*.6,1.08,.35,.54,.15,.2);
    if(s)rod(gold,s*.91,.55,.27,s*.91,.55,-.54,.052);
  }
  box(gold,0,.25,-.73,2.18,.48,.13);
  if(id==='unicorn'){
    for(const s of [-1,1]){
      ball(white,s*.97,.63,-.64,.22,.52,.24);
      ball(white,s*.97,1,-.82,.24,.24,.43);
      rod(gold,s*.97,1.16,-.88,s*.97,1.61,-1,.075);
      ball(navy,s*1.18,1.04,-.9,.05);
    }
  }else if(id==='eagle'||id==='rocket'){
    for(const s of [-1,1])for(let i=0;i<4;i++)
      box(i%2?accent:white,s*(1.2+i*.23),.06+i*.11,.1+i*.12,.27,.14,1.25-i*.15);
  }else if(id==='pumpkin'||id==='dolphin'){
    for(let j=-3;j<=3;j++)ball(id==='pumpkin'?'#ee8020':'#62ddee',j*.31,.08,-.68,.31,.45,.54);
  }else if(id==='orbit'||id==='octopus'){
    for(let j=0;j<12;j++)ball(j%2?accent:gold,1.19*Math.cos(j*tau/12),.12,.93*Math.sin(j*tau/12),.23);
  }else{
    for(const s of [-1,1])ball(white,.74*s,.26,-.84,.14);
    box(red,0,.2,-.85,1,.33,.12);
  }
}
function Machine({r,session}){
  const base=useMemo(()=>platform(r),[r]);
  const car=useMemo(()=>batch(true,[36,28,20],true),[]);
  useEffect(()=>()=>{base.dispose();car.dispose()},[base,car]);
  useFrame(()=>{
    const c=session.current,p=c.onFoot??c;
    if(Math.hypot(p.x-avenueX,p.z-r.zone.z)>(p.ride?.id==='cable'?250:155))return;
    car.update(api=>carriage(api,r,rideParked(r.id,c)?0:rideTime(r,c.datClock)));
  });
  return <group position={[r.x,0,r.z]}>
    <mesh geometry={base} receiveShadow><meshStandardMaterial vertexColors emissive="#211523"/></mesh>
    {car.meshes.map(m=><primitive key={m.uuid} object={m}/>)}
    <Sign text={parkPlaces.find(p=>p.id===r.id).number+'  •  '+r.name} position={[-5,3.32,-5.4]} rotation={Math.PI} width={5.3} height={.86} post={false} color={r.zone.color} ink={white}/>
    <Sign text={parkPlaces.find(p=>p.id===r.id).number+'  •  '+r.name} position={[-5,3.32,-4.6]} width={5.3} height={.86} post={false} color={r.zone.color} ink={white}/>
  </group>;
}
export default function Machines({zone,session,reducedMotion}){
  const pair=useMemo(()=>stations.filter(r=>r.zone===zone),[zone]);
  const ref=useRef();
  useFrame(()=>{
    const c=session.current,p=c.onFoot??c;
    ref.current.visible=Math.hypot(p.x-avenueX,p.z-zone.z)<(p.ride?.id==='cable'?250:155);
  });
  return <group ref={ref} position={[snowPark.x,0,snowPark.z]}>
    {pair.map(r=><Machine key={r.id} r={r} session={session}/>)}
    <WinterCrowd session={session} reducedMotion={reducedMotion} stations={pair} zone={zone}/>
  </group>;
}
