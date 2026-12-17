import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';

const progress=car=>car?.workingAt==null?0:Math.min(1,(performance.now()-car.workingAt)/3200);
const steel='#34464a';
export function WorkBody({kind,session}){
  const tool=useRef(),spray=useRef(),lamp=useRef();
  const wash=kind==='sweep',lift=kind==='lighting';
  const paint=wash?'#1885a5':lift?'#efa729':'#328261';
  useFrame(()=>{
    const t=progress(session?.current),rise=Math.sin(t*Math.PI);
    lamp.current.color.set(t&&Math.floor(t*22)%2?'#fff8a7':'#fa930f');
    if(wash){
      for(const brush of tool.current.children)brush.rotation.y=t*42;
      spray.current.visible=t>0&&t<1;
      spray.current.scale.z=.8+Math.sin(t*52)*.25;
    }else if(lift)tool.current.rotation.x=-rise*1.15;
    else tool.current.rotation.x=rise*1.85;
  });
  return <>
    <Box position={[0,1.08,-.5]} size={[2.04,.24,4]} color={steel}/>
    <mesh position={[0,2.74,-3.5]}><boxGeometry args={[1.35,.18,.24]}/><meshBasicMaterial ref={lamp}/></mesh>
    <Box position={[0,lift?1.46:1.91,-.7]} size={[2,lift?.56:1.48,3.52]} color={paint}/>
    {[-1,1].map(s=><Sign key={s} text={wash?'VỆ SINH ĐƯỜNG':lift?'CHIẾU SÁNG':'MÔI TRƯỜNG'}
      position={[1.02*s,lift?1.46:1.95,-.7]} rotation={s*Math.PI/2} width={2.6} height={.48} post={false}/>)}
    {wash?<><group ref={tool}>{[-1,1].map(s=><group key={s} position={[s*1.06,.22,-1.65]}>
      <mesh><cylinderGeometry args={[.34,.56,.26,18]}/><meshStandardMaterial color={steel}/></mesh>
      <Box position={[0,.14,0]} size={[.8,.05,.12]} color="#ffd24b"/>
    </group>)}</group>
    <group ref={spray} position={[0,.68,1.6]}>{Array.from({length:15},(_,i)=>
      <Box key={i} position={[(i-7)*.2,-.26,.65]} rotation={[.39,(i-7)*.05,0]} size={[.055,.05,1.4]} color="#9fedff"/>)}</group></>:
    lift?<group ref={tool} position={[0,1.88,-2.18]}>
      <Box position={[0,0,1.48]} size={[.37,.29,3]} color="#ffba38"/>
      <Box position={[0,.25,3]} size={[1.3,.84,.94]} color="#f9edc8"/>
    </group>:<>
      <Box position={[0,1.96,1.08]} size={[1.84,1.16,.19]} color={steel}/>
      <group ref={tool} position={[0,2.35,1.3]}>
        <Box position={[0,-.61,0]} size={[1.58,1.2,.28]} color={paint}/>
        <Box position={[0,-1.16,.14]} size={[1.68,.15,.38]} color="#ffb835"/>
      </group></>}
  </>;
}

export function WorkZone({mission,route,car}){
  const props=useRef(),light=useRef();
  const {target,kind,site}=mission;
  useFrame(()=>{
    const t=progress(car);
    if(props.current)props.current.scale.setScalar(1-t);
    if(light.current)light.current.color.set(t>.5?'#ffefaa':'#37424d');
  });
  if(!target)return null;
  return <group position={[target.x,route.heightAt(target.x,target.z)+.1,target.z]} rotation-y={-target.angle}>
    <mesh rotation-x={-Math.PI/2}><ringGeometry args={[2.65,3,42]}/><meshBasicMaterial color="#ffd253"/></mesh>
    <group position={[0,0,5]}>
      <Sign position={[0,2.55,0]} rotation={-Math.PI/2} width={3.7} height={.85} text={mission.label}/>
      {site&&(kind==='lighting'?<>
        <Box position={[0,2.5,0]} size={[.15,5,.15]} color={steel}/>
        <Box position={[0,5,-1]} size={[.15,.15,2]} color={steel}/>
        <mesh position={[0,4.88,-2]}><boxGeometry args={[.45,.18,1]}/><meshBasicMaterial ref={light}/></mesh>
      </>:<group ref={props}>{kind==='refuse'?[-1,1].map(x=><group key={x} position={[x,0,0]}>
        <Box position={[0,.52,0]} size={[.84,1,.78]} color="#29714a"/>
        <Box position={[0,1.05,0]} size={[.91,.12,.84]} color="#e9b544"/>
      </group>):Array.from({length:12},(_,i)=><Box key={i} position={[i*.6-3,.03,-2-i%3]}
        size={[.55,.06,.53]} color={i%2?'#926744':'#bc955c'}/>)}</group>)}
    </group>
  </group>;
}
