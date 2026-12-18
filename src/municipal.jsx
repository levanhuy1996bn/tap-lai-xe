import {Matrix4,Vector3} from 'three';
import {workProgress as progress} from './game/site-operations.js';
import {equipmentPosition,ease} from './game/rescue.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';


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
      spray.current.visible=t>0&&t<1&&session.current.operation?.type==='wash';
      spray.current.scale.z=.8+Math.sin(t*52)*.25;
    }else if(lift)tool.current.rotation.x=-rise*1.15;
    else tool.current.rotation.x=-(equipmentPosition(session.current)??rise)*1.85;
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
  if(mission.operation?.group&&mission.ready(car)&&(car.workingAt!=null||mission.operation.index>0)){
    return <group position={[car.x,route.heightAt(car.x,car.z)+.025,car.z]} rotation-y={car.yaw}>
      {kind==='refuse'?<Compactor car={car}/>:<StreetWash car={car}/>}
    </group>;
  }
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

function Compactor({car}){
  const bin=useRef(),lid=useRef(),waste=useRef(),press=useRef();
  const rear=car.vehicle.body.rear;
  useFrame(()=>{
    const t=progress(car),lift=equipmentPosition(car)??0;
    const compact=car.operation?.type==='compact';
    const crush=compact?ease(t/.45):0;
    bin.current.rotation.x=-lift*2.27;
    lid.current.rotation.x=1.56*ease((lift-.58)/.39);
    waste.current.scale.y=1-crush;
    waste.current.visible=crush<1;
    const a=lift*2.27,dump=ease((lift-.72)/.28);
    const h=1.74-.53*Math.cos(a)+.66*Math.sin(a);
    const depth=.12+.53*Math.sin(a)+.66*Math.cos(a);
    waste.current.position.set(0,h+(1.6-h)*dump,rear+depth+(.13-depth)*dump);
    press.current.position.y=2.36-.82*Math.sin(crush*Math.PI);
    press.current.visible=compact&&t<.55;
  });
  return <>
    <group ref={bin} position={[0,1.74,rear+.12]}>
      <Box position={[0,-1,.66]} size={[1.32,1.12,.86]} color="#357458"/>
      <Box position={[0,-.81,1.11]} size={[1.28,.17,.06]} color="#eac657"/>
      <group ref={lid} position={[0,-.44,1.1]}>
        <Box position={[0,0,-.44]} size={[1.4,.12,.93]} color="#f8b236"/>
      </group>
      {[-.49,.49].map(x=><mesh key={x} position={[x,-1.59,.82]} rotation-z={Math.PI/2}>
        <cylinderGeometry args={[.135,.135,.12,10]}/><meshStandardMaterial color="#192e30"/>
      </mesh>)}
    </group>
    <group ref={waste}>{[-1,0,1].map(i=><mesh key={i} position={[i*.37,.24,.28]}>
      <dodecahedronGeometry args={[.3]}/><meshLambertMaterial color={i?'#404851':'#817159'}/>
    </mesh>)}</group>
    <group ref={press} position-z={rear+.37}><Box position={[0,0,0]} size={[1.51,.18,.75]} color="#e9a329"/></group>
  </>;
}

function StreetWash({car}){
  const litter=useRef(),wet=useRef(),water=useRef();
  const matrix=useMemo(()=>new Matrix4(),[]),scale=useMemo(()=>new Vector3(),[]);
  const rear=car.vehicle.body.rear;
  useFrame(()=>{
    const t=progress(car),wash=car.operation?.type==='wash';
    litter.current.visible=!wash;
    water.current.visible=wash&&t<1;
    wet.current.visible=wash;
    wet.current.scale.z=ease(t);
    for(let i=0;i<36;i++){
      if(wash){
        const u=(i*.273+t*6)%1;
        matrix.makeTranslation((i%9-4)*(.24+u*.32),.68*(1-u*u),rear+.12+u*2.1);
        water.current.setMatrixAt(i,matrix);
      }else{
        const u=ease(t*1.7-i%6*.136),side=i%2?1:-1;
        matrix.makeRotationY(i+u*6);
        matrix.scale(scale.setScalar(1-u));
        matrix.setPosition(side*(1.48+.72*Math.abs(Math.sin(i))-.84*u),.055+.18*Math.sin(u*Math.PI),(-3+i/8)*(1-u)-1.67*u);
        litter.current.setMatrixAt(i,matrix);
      }
    }
    (wash?water:litter).current.instanceMatrix.needsUpdate=true;
  });
  return <>
    <instancedMesh ref={litter} args={[null,null,36]} frustumCulled={false}>
      <boxGeometry args={[.27,.058,.15]}/><meshLambertMaterial color="#dba953"/>
    </instancedMesh>
    <instancedMesh ref={water} args={[null,null,36]} frustumCulled={false}>
      <sphereGeometry args={[.058,5,4]}/><meshBasicMaterial color="#a6e8fb"/>
    </instancedMesh>
    <group ref={wet} position-z={rear}>
      <mesh position={[0,.028,1.19]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[4.6,2.5]}/><meshStandardMaterial color="#355969" roughness={.18} transparent opacity={.67} depthWrite={false}/>
      </mesh>
    </group>
  </>;
}
