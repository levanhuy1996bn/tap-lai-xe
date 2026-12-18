import React,{useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import SiteMachine from './site-machine.jsx';
import {workFraction,workProgress as progress} from './game/site-operations.js';
import {crops,farmStops} from './game/agriculture.js';

const dark='#283234',cream='#fff1d4',orange='#f89322',green='#268359';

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
      for(let k=0;k<45;k++){
        const z=(k%15)*2.9-20,x0=x-1.5+Math.floor(k/15)*1.45;
        box('#f6db72',x0,1,z,.21,.3,.15,0,.42);
      }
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
    <Sign text={stop.label} position={[-6,2.85,kind==='rice'?10:-5]} rotation={Math.PI/2} width={5} height={1.1} ink={cream} color="#215441"/>
  </group>;
}

function Paddy({car,complete,active,step}){
  const standing=useRef(),furrows=useRef(),stubble=useRef();
  const soil=useMemo(()=>{
    const {box,finish}=staticModel();
    for(let i=-5;i<=5;i++){
      box(i%2?'#683e23':'#90502b',i*.288,.245,8,.286,i%2?.19:.13,16);
    }
    return finish();
  },[]);
  const stalks=useMemo(()=>{
    const {box,finish}=staticModel();
    for(let i=-5;i<=5;i++){
      box(i%2?'#d6a031':'#edc343',i*.288,.55,-8,.263,.83,16);
      for(let j=0;j<20;j++)box('#ffe397',i*.288,.99,-.4-j*.8,.11,.22,.13,0,-.34);
    }
    return finish();
  },[]);
  const plough=active&&step===1;
  useFrame(()=>{
    const cut=complete||plough?1:active?workFraction(car,'harvest'):0;
    const tilled=complete?1:plough?workFraction(car,'plough'):0;
    standing.current.scale.z=1-cut;
    standing.current.visible=cut<1;
    furrows.current.scale.z=tilled;
    furrows.current.visible=tilled>0;
    stubble.current.scale.z=Math.max(0,cut-tilled);
    stubble.current.position.z=-11+tilled*16;
    stubble.current.visible=cut>tilled;
  });
  return <group position-x={-8.55}>
    <mesh ref={standing} position-z={5} geometry={stalks}><meshLambertMaterial vertexColors/></mesh>
    <mesh ref={furrows} position-z={-11} geometry={soil}><meshLambertMaterial vertexColors/></mesh>
    <group ref={stubble}><Box position={[0,.2,8]} size={[3.1,.16,16]} color="#bd913d"/></group>
    {active&&!complete&&(plough?
      <SiteMachine model="tractor" car={car} action="plough" start={-10.1} length={16} height={.18}/>:
      <SiteMachine model="harvest" car={car} action="harvest" start={-15} length={16} height={.16}/>)}
  </group>;
}

function OrchardTractor({car,complete,active}){
  const rig=useRef(),fruit=useRef(),wheels=useRef([]);
  useFrame(()=>{
    const t=complete?1:active?progress(car):0;
    rig.current.position.z=-13+13*t;
    for(const wheel of wheels.current)if(wheel)wheel.rotation.x=13*t/wheel.userData.radius;

    if(fruit.current)fruit.current.scale.y=t;
  });
  const paint=green;
  return <group position-x={-8.5}>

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
        <Box position={[0,.85,-2]} size={[.21,.22,2]} color={dark}/>
        <Box position={[0,1,-3.35]} size={[2.12,.9,2.8]} color="#b8823c"/>
        {[-1,1].map(s=><mesh key={s} position={[s,.52,-3.35]} rotation-z={Math.PI/2}><cylinderGeometry args={[.5,.5,.33,12]}/><meshStandardMaterial color={dark}/></mesh>)}
        <group ref={fruit} position={[0,1.44,-3.35]}>
          {[-.8,0,.8].map(z=><Box key={z} position={[0,.18,z]} size={[1.9,.36,.74]} color={orange}/>)}
        </group>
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
    const t=session.current.operation?.type==='harvest'?0:progress(session.current);
    load.current.scale.y=completed===1?1-t:completed===0?t:0;
  });
  return <>
    <Box position={[0,1.08,-.5]} size={[2.04,.22,4]} color={dark}/>
    {[-1,1].map(s=><Box key={s} position={[s,1.38,-.5]} size={[.09,.5,4]} color={green}/>)}
    <group ref={load} position-y={1.2}>{[-2,-1,0,1].map(z=><group key={z} position-z={z}><Goods rice={kind==='rice'}/></group>)}</group>
  </>;
}
function NearbyLot({stop,crop,session,complete,active,step,route}){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const visible=Math.hypot(p.x-stop.x,p.z-stop.z)<(near?310:280);
    if(visible!==near)setNear(visible);
  });
  return near?<group position={[stop.x,route.heightAt(stop.x,stop.z),stop.z]}>
    <Lot stop={stop} kind={crop}/>
    {crop==='rice'&&<Paddy car={session.current} active={active} complete={complete} step={step}/>}
    {crop==='citrus'&&<OrchardTractor car={session.current} active={active} complete={complete}/>}
  </group>:null;
}

export function Farms({mission,session,route}){
  const {kind,site,target}=mission;
  const active=mission.phone.profile.active;
  const parcel=useRef();
  useFrame(()=>{
    if(!parcel.current)return;
    const op=session.current.operation?.type;
    const t=op==='plough'?Math.max(0,progress(session.current)*3-2):progress(session.current);
    parcel.current.visible=t>0&&t<1&&op!=='harvest';
    parcel.current.position.x=-7+5.4*(site===farmStops[2].stop?1-t:t);
    parcel.current.position.y=1+Math.sin(t*Math.PI);
  });
  return <>
    {farmStops.map(({stop},i)=>{
      const crop=['rice','citrus','market'][i];
      return <NearbyLot key={crop} stop={stop} crop={crop} session={session}
        step={mission.operation?.index} route={route} active={site===stop} complete={kind===crop&&active?.completed>0}/>;
    })}
    {crops[kind]&&target&&<group position={[target.x,route.heightAt(target.x,target.z)+.12,target.z]}>
      <mesh rotation-x={-Math.PI/2}><ringGeometry args={[2.7,3,48]}/><meshBasicMaterial color="#ffcc45"/></mesh>
      {site&&<group ref={parcel}><Goods rice={kind==='rice'}/></group>}
    </group>}
  </>;
}
