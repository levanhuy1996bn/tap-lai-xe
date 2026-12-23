import {floodDepth} from './game/storm.js';
import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {WalkerModel} from './dat-people.jsx';
import {RoadTrafficBody} from './dat-vehicles.jsx';
import {DAT_CARS} from './dat-vehicle-types.js';

function Light({position,color,r=.13}){
  return <mesh position={position}><sphereGeometry args={[r,10,8]}/><meshBasicMaterial color={color}/></mesh>;
}
function Crowd({school}){
  const crowd=useRef(),pose=useRef({});
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    crowd.current.position.x=.6*Math.sin(t);
    crowd.current.rotation.y=Math.cos(t)>0?Math.PI/2:-Math.PI/2;
    pose.current={moving:true,distance:t*.65};
  });
  return <group ref={crowd}>{[-2,-1,0,1,2].map((x,i)=><group key={x} position={[i%2*.26,0,x]} scale={school ? .82 : 1}>
    <WalkerModel index={i} state={()=>pose.current} color={school?'#fdf7e1':['#df603d','#287863','#ffbf51','#5185ae','#ab5292'][i]}/>
    {school&&<Box position={[0,1.08,-.21]} size={[.34,.42,.16]} color={i%2?'#3763a4':'#cf493c'}/>}
  </group>)}</group>;
}
function StreetLife({kind,colors}){
  const school=kind==='school';
  return <>
    <group position-z={-.75}><Crowd school={school}/></group>
    {school?<>{[-3,3].map(x=><Box key={x} position={[x,1.6,.75]} size={[.4,3.2,.4]} color="#f4d59c"/>)}
      <Sign text="TRƯỜNG HỌC" position={[0,2.9,.7]} post={false} rotation={Math.PI} width={6.3} color="#bf332c" ink="white"/></>:
    [-2.25,0,2.25].map((x,i)=><group key={x} position={[x,0,.45]}>
      <Box position={[0,.45,0]} size={[2,.9,1]} color={['#994b32','#347863','#d78c37'][i]}/>
      {[-.92,.92].map(dx=><Box key={dx} position={[dx,1.55,.35]} size={[.07,1.6,.07]} color="#6e4836"/>)}
      {Array.from({length:7},(_,j)=><group key={j} position-x={(j-3)*.3}>
        <Box position={[0,2.25,0]} size={[.3,.17,1.5]} color={j%2?'#fff4cd':kind==='market'?'#dd5037':'#632f59'}/>
        {kind==='market'?<Box position={[0,1,0]} size={[.28,.2,.78]} color={['#93bd41','#ffcd32','#d64729'][j%3]}/>:
        <Light position={[0,2-.18*(j%2),-.67]} color={j%2?'#ffba29':'#ff503b'}/>}
      </group>)}
    </group>)}
    {['night','festival'].includes(kind)&&Array.from({length:13},(_,i)=><Light key={i} r={kind==='festival' ? .22 : .12}
      position={[(i-6)*.52,3.45+.34*Math.cos(i),-.3]} color={(colors??['#ffc653','#ff657d','#92d9f8'])[i%3]}/>)}
  </>;
}
export function Cow({i}){
  const head=useRef();
  useFrame(({clock})=>{head.current.rotation.z=.2*Math.sin(clock.elapsedTime*2+i)});
  const color=i===1?'#643e2c':'#b97442';
  return <group position={[(i-1)*1.48,0,.3-i*.28]} rotation-y={-1.32}>
    <Box position={[0,.93,0]} size={[1.5,.75,.72]} color={color}/>
    {[-.56,.56].map(x=>[-.25,.25].map(z=><Box key={x+':'+z} position={[x,.36,z]} size={[.15,.72,.14]} color={color}/>))}
    <group ref={head} position={[.88,1.2,0]}>
      <Box position={[0,0,0]} size={[.48,.55,.5]} color={color}/>
      <Box position={[.23,-.17,0]} size={[.25,.22,.4]} color="#e9bc95"/>
      {[-1,1].map(d=><group key={d}><Box position={[.14,.06,d*.25]} size={[.07,.08,.03]} color="#231b15"/>
        <Box position={[-.1,.31,d*.27]} rotation={[d*.65,0,0]} size={[.09,.32,.09]} color="#eee3c7"/></group>)}
    </group>
  </group>;
}
function Incident({kind,span,session}){
  const rocks=useRef(),age=useRef(0);
  useFrame((_,dt)=>{
    if(!rocks.current||age.current>=4)return;
    age.current+=Math.min(.1,dt);
    rocks.current.children.forEach((rock,i)=>{
      const t=Math.min(1,Math.max(0,(age.current-i*.082)/1.9));
      const h=(1-t)**2;
      rock.position.y=.45+4*h+.48*Math.abs(Math.sin(t*Math.PI*3))*(1-t);
      rock.position.z=span*((Math.floor(i/3)-3)/7*t+(span<3?1.6:-.48)*h);
      rock.rotation.x=i*.31+5*h;
    });
  });
  const water=useRef();
  const wheels=useRef([]),beacon=useRef();
  useFrame(({clock})=>{
    if(beacon.current)beacon.current.visible=clock.elapsedTime%1<.55;
    if(water.current)water.current.position.y=floodDepth(session.current.rainLevel??0)-.04;
  });
  if(kind==='slide')return <group>
    <Box position={[0,.13,0]} size={[4.9,.29,span]} color="#785640"/>
    <group ref={rocks}>{Array.from({length:21},(_,i)=><mesh key={i}
      position={[(i%3-1)*1.45,.45,span*(Math.floor(i/3)-3)/7]}
      rotation={[i*.31,i*1.37,.2]} scale={[.94,i%3===1?1.55:.73,.86]}>
      <dodecahedronGeometry args={[.93,0]}/><meshStandardMaterial flatShading color={['#805d44','#77665a','#a48061'][i%3]}/>
    </mesh>)}</group>
  </group>;
  if(kind==='flood')return <group ref={water}><mesh rotation-x={-Math.PI/2}><planeGeometry args={[17,7.2]}/>
    <meshStandardMaterial color="#559abc" roughness={.1} transparent opacity={.77}/></mesh>
    {Array.from({length:13},(_,i)=><Box key={i} position={[i-6,.014,Math.sin(i*4)*2.7]} size={[1.5,.01,.05]} color="#afdbeb"/>)}</group>;
  if(kind==='herd')return [0,1,2].map(i=><Cow key={i} i={i}/>);
  if(kind==='tree')return <><mesh position-y={.35} rotation-x={Math.PI/2}><cylinderGeometry args={[.19,.36,span,10]}/><meshStandardMaterial color="#70452d"/></mesh>
    {[-.55,0,.55].map(x=><mesh key={x} position={[x,.65,span*.34]}><icosahedronGeometry args={[.85,1]}/><meshStandardMaterial color="#50773c" flatShading/></mesh>)}</>;
  if(kind==='broken')return <group rotation-y={-Math.PI/2} position-x={-1.1}>
    <RoadTrafficBody vehicle={DAT_CARS.find(v=>v.id==='dat-van')} wheelRefs={wheels}/>
    <group ref={beacon}>{[-.7,.7].map(x=><Light key={x} position={[x,.85,1.13]} color="#ff9d22"/>)}</group></group>;
  return <><Box position={[0,.12,0]} size={[6,.24,2.6]} color="#785a40"/>
    {[-3,3].map(x=><group key={x} position-x={x}>
      {[-1,1].map(z=><Box key={z} position={[0,.58,z]} size={[.17,1.16,.17]} color="#38403f"/>)}
      {Array.from({length:8},(_,i)=><Box key={i} position={[0,.88,(i-3.5)*.4]} size={[.25,.49,.4]} color={i%2?'#ef5322':'#fff7dc'}/>)}
    </group>)}
    <group ref={beacon}>{[-3,3].map(x=><Light key={x} position={[x,1.27,0]} color="#ffb111"/>)}</group></>;
}
export default function StreetEvents({events,route,session}){
  return events.map(e=><EventSite key={e.kind} e={e} route={route} session={session}/>);
}
function EventSite({e,route,session}){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const focus=session.current.onFoot??session.current;
    const distance=Math.hypot(e.x-focus.x,e.z-focus.z);
    if(!near&&distance<210)setNear(true);
    if(near&&distance>230)setNear(false);
  });
  if(!near)return null;
  const f=e.feature;
  return <>
    {f&&<group position={[f.x,route.heightAt(f.x,f.z)+.025,f.z]} rotation-y={-f.angle}>
      {f.height>0 ? <group>
        <Box position={[0,.015,0]} size={[f.length*2,.045,f.width*2]} color="#333837"/>
        {[-2.8,-1.4,0,1.4,2.8].map(z=><Box key={z} position={[0,.044,z]} size={[1.26,.02,.66]} color="#ffd452"/>)}
      </group> : <mesh rotation-x={-Math.PI/2} scale={[f.length,f.width,1]}>
        <circleGeometry args={[1,12]}/><meshStandardMaterial color="#25292b"/>
      </mesh>}
    </group>}
    <group position={[e.x,route.heightAt(e.x,e.z)+.04,e.z]} rotation-y={-e.angle}>
    {e.hazard?<Incident kind={e.kind} span={e.span} session={session}/>:<StreetLife kind={e.kind} colors={e.colors}/>}
    {[-1,1].map(d=><Sign key={d} text={e.name.toUpperCase()} width={e.closed?5:3.3} position={[d*(e.hazard?12:4),1.8,e.hazard?2.65:.1]}
      rotation={d*Math.PI/2} color={e.hazard?'#ffca57':'#186348'} ink={e.hazard?'#3f2118':'white'}/>)}
  </group></>;
}
