import React,{useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import {crops,farmStops} from './game/agriculture.js';

const dark='#283234',cream='#fff1d4',orange='#f89322',green='#268359';
const clamp=x=>Math.min(1,Math.max(0,x));
const progress=car=>car?.workingAt==null?0:clamp((performance.now()-car.workingAt)/3200);

function landscape(kind){
  const {box,bush,disk,finish}=staticModel();
  if(kind==='market'){
    box('#b89a77',-14,.06,0,17,.12,30);
    for(const z of [-9,0,9]){
      for(const x of [-8,-13])for(const d of [-3,3])box('#704726',x,1.6,z+d,.15,3.2,.15);
      for(let i=-4;i<=4;i++)box(i%2?cream:z===0?green:'#c74931',-10.5,3.2,z+i*.84,6.6,.2,.85,0,-.11);
      box('#89522b',-9,.55,z,1.6,1,6);
      for(let i=-3;i<=3;i++)bush([orange,'#93ae33','#c83f23'][(i+3)%3],-9,1.14,z+i*.81,.46,.42);
    }
    return finish();
  }
  box('#987746',-23,.06,0,34,.12,46);
  for(let i=0;i<5;i++){
    const x=-14-i*5.5;
    box('#728742',x,.16,0,5,.14,44);
    if(kind==='rice'){
      for(let j=0;j<6;j++)box(j%2?'#d9ac37':'#e7c655',x-2+j*.8,.55,0,.65,.79,43);
    }else for(let z=-18;z<=18;z+=6){
      box('#794b28',x,1,z,.38,2,.38);
      bush(i%2?'#448244':'#548938',x,2.55,z,2.2,1.94);
      for(let k=0;k<6;k++)bush(orange,x+1.86*Math.cos(k),2.4+.55*Math.sin(k*3),z+1.86*Math.sin(k),.21);
    }
  }
  box('#af4934',-22,2.8,29,11,5.6,8);
  for(const s of [-1,1])box('#4a565c',-22+s*2.9,6.5,29,6.6,.32,9,0,-s*.34);
  box(cream,-16.4,2,29,.15,4,4);
  disk('#d6d5c6',-31,4,28,2.65,8);
  disk(green,-31,8,28,2.8,.6);
  return finish();
}

function Lot({stop,kind}){
  const geometry=useMemo(()=>landscape(kind),[kind]);
  return <group>
    <mesh geometry={geometry} receiveShadow castShadow><meshStandardMaterial vertexColors/></mesh>
    <Sign text={stop.label} position={[-6,2.85,-5]} rotation={Math.PI/2} width={5} height={1.1} ink={cream} color="#215441"/>
  </group>;
}

function Harvest({rice,car,complete,active}){
  const rig=useRef(),reel=useRef(),row=useRef(),fruit=useRef(),wheels=useRef([]);
  useFrame(()=>{
    const t=complete?1:active?progress(car):0;
    rig.current.position.z=-13+13*t;
    for(const wheel of wheels.current)if(wheel)wheel.rotation.x=13*t/wheel.userData.radius;
    if(reel.current)reel.current.rotation.x=t*32;
    if(row.current)row.current.scale.z=1-t;
    if(fruit.current)fruit.current.scale.y=t;
  });
  const paint=rice?'#cf5031':green;
  return <group position-x={-8.5}>
    {rice&&<group ref={row} position-z={2}><Box position={[0,.52,-6.5]} size={[3.3,.9,13]} color="#e6bd49"/></group>}
    <group ref={rig}>
      <Box position={[0,1.05,0]} size={[2,.85,3.5]} color={paint}/>
      <Box position={[0,2.1,0]} size={[1.65,1.5,1.7]} color="#274e60"/>
      <Box position={[0,2.92,0]} size={[1.99,.17,2]} color={cream}/>
      {[-1,1].flatMap((s,i)=>[-1,1].map((d,j)=>{
        const r=j?.5:.81;
        return <group key={i*2+j} position={[1.1*s,r,d*1.12]} userData={{radius:r}} ref={el=>{wheels.current[i*2+j]=el}}>
          <mesh rotation-z={Math.PI/2}><cylinderGeometry args={[r,r,.48,16]}/><meshStandardMaterial color={dark}/></mesh>
          <Box position={[s*.25,0,0]} size={[.08,r,.19]} color={cream}/>
        </group>;
      }))}
      {rice?<><Box position={[0,.6,2]} size={[3.8,.26,1.25]} color={paint}/>
        <group ref={reel} position={[0,1,2.42]}>{[0,1,2].map(n=>
          <Box key={n} position={[0,0,0]} rotation={[n*Math.PI/3,0,0]} size={[3.85,.83,.085]} color={dark}/>)}</group>
        <Box position={[1.85,2.35,-.75]} rotation={[0,0,.17]} size={[4,.26,.27]} color={cream}/>
      </>:<>
        <Box position={[0,.85,-2]} size={[.21,.22,2]} color={dark}/>
        <Box position={[0,1,-3.35]} size={[2.12,.9,2.8]} color="#b8823c"/>
        {[-1,1].map(s=><mesh key={s} position={[s,.52,-3.35]} rotation-z={Math.PI/2}><cylinderGeometry args={[.5,.5,.33,12]}/><meshStandardMaterial color={dark}/></mesh>)}
        <group ref={fruit} position={[0,1.44,-3.35]}>
          {[-.8,0,.8].map(z=><Box key={z} position={[0,.18,z]} size={[1.9,.36,.74]} color={orange}/>)}
        </group>
      </>}
    </group>
  </group>;
}

function Goods({rice}){
  return [-1,0,1].map(i=><group key={i} position={[i*.6,0,0]}>
    <Box position={[0,.33,0]} size={[.56,.66,.82]} color={rice?'#dabc83':'#995830'}/>
    <Box position={[0,.65,0]} size={[.5,.16,.72]} color={rice?cream:orange}/>
  </group>);
}
export function ProduceBed({kind,session,completed}){
  const load=useRef();
  useFrame(()=>{
    const t=progress(session.current);
    load.current.scale.y=completed===1?1-t:completed===0?t:0;
  });
  return <>
    <Box position={[0,1.08,-.5]} size={[2.04,.22,4]} color={dark}/>
    {[-1,1].map(s=><Box key={s} position={[s,1.38,-.5]} size={[.09,.5,4]} color={green}/>)}
    <group ref={load} position-y={1.2}>{[-2,-1,0,1].map(z=><group key={z} position-z={z}><Goods rice={kind==='rice'}/></group>)}</group>
  </>;
}
function NearbyLot({stop,crop,session,complete,active}){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const visible=Math.hypot(p.x-stop.x,p.z-stop.z)<(near?310:280);
    if(visible!==near)setNear(visible);
  });
  return near?<group position={[stop.x,0,stop.z]}>
    <Lot stop={stop} kind={crop}/>
    {crop!=='market'&&<Harvest rice={crop==='rice'} car={session.current} active={active} complete={complete}/>}
  </group>:null;
}

export function Farms({mission,session}){
  const {kind,site,target}=mission;
  const active=mission.phone.profile.active;
  const parcel=useRef();
  useFrame(()=>{
    if(!parcel.current)return;
    const t=progress(session.current);
    parcel.current.visible=t>0&&t<1;
    parcel.current.position.x=-7+5.4*(site===farmStops[2].stop?1-t:t);
    parcel.current.position.y=1+Math.sin(t*Math.PI);
  });
  return <>
    {farmStops.map(({stop},i)=>{
      const crop=['rice','citrus','market'][i];
      return <NearbyLot key={crop} stop={stop} crop={crop} session={session}
        active={site===stop} complete={kind===crop&&active?.completed>0}/>;
    })}
    {crops[kind]&&target&&<group position={[target.x,.12,target.z]}>
      <mesh rotation-x={-Math.PI/2}><ringGeometry args={[2.7,3,48]}/><meshBasicMaterial color="#ffcc45"/></mesh>
      {site&&<group ref={parcel}><Goods rice={kind==='rice'}/></group>}
    </group>}
  </>;
}
