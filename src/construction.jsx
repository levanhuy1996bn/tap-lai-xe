import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {construction,stages} from './game/construction.js';

const gold='#f5ac24',steel='#34454b',rock='#99663d',cement='#bdb9aa';
const progress=car=>car?.workingAt==null?0:Math.min(1,(performance.now()-car.workingAt)/3200);
const clamp=x=>Math.max(0,Math.min(1,x));

export function ConstructionBody({kind,session,completed}){
  const tool=useRef(),load=useRef(),gate=useRef(),flow=useRef();
  const mixer=kind==='mixer';
  useFrame((_,dt)=>{
    const t=progress(session?.current);
    const dumping=completed===1;
    const tilt=dumping?Math.sin(Math.PI*t):0;
    if(mixer)tool.current.rotation.z+=dt*(dumping?1.7:.6);
    else{
      tool.current.rotation.x=.88*tilt;
      gate.current.rotation.x=-1.65*tilt;
      load.current.scale.y=dumping?1-clamp((t-.24)*2):completed===0?clamp((t-.34)*2):0;
    }
    flow.current.visible=dumping&&t>.24&&t<.74;
    for(const [i,p] of flow.current.children.entries()){
      const u=(t*6+i*.173)%1;
      p.position.y=(mixer?1.45:1.12)*(1-u*u);
      p.position.z=(mixer?2.38:1.6)+u*.76;
    }
  });
  return <>
    <Box position={[0,1,-.5]} size={[2,.2,4]} color={steel}/>
    {mixer?<group position={[0,2.12,-.54]} rotation-x={-.18}>
      <group ref={tool}>
        {[[.57,1,1,-1.18],[1,1,1.18,-.09],[1,.42,1.14,1.07]].map(([r,b,h,z])=>
          <mesh key={z} position-z={z} rotation-x={-Math.PI/2} castShadow><cylinderGeometry args={[r,b,h,24]}/><meshStandardMaterial color={z<0?'#147583':'#eeeada'}/></mesh>)}
        {[0,1,2,3].map(i=><group key={i} rotation-z={i*Math.PI/2}>
          <Box position={[0,1,-.09]} size={[.17,.045,1.17]} color={i%2?gold:'#147583'}/>
        </group>)}
      </group>
      <Box position={[0,-.72,2.22]} rotation={[.48,0,0]} size={[.55,.13,1.64]} color={steel}/>
    </group>:<group ref={tool} position={[0,1.14,1.5]}>
      <Box position={[0,0,-2]} size={[2.05,.16,4]} color={gold}/>
      <Box position={[0,.66,-3.92]} size={[2.04,1.32,.16]} color={gold}/>
      {[-1,1].map(s=><group key={s} position-x={s*.99}>
        <Box position={[0,.55,-2]} size={[.1,1.1,4]} color={gold}/>
        {[-3.6,-2.8,-2,-1.2,-.4].map(z=><Box key={z} position={[s*.07,.55,z]} size={[.08,1.05,.12]} color="#d47a14"/>)}
      </group>)}
      <group ref={load}><Box position={[0,.57,-2]} size={[1.86,1.1,3.72]} color={rock}/>
        {[-3,-2,-1].map(z=><mesh key={z} position={[0,1,z]} scale={[.94,.42,.89]}><dodecahedronGeometry/><meshStandardMaterial color={rock}/></mesh>)}
      </group>
      <group ref={gate} position-y={1.1}><Box position={[0,-.55,0]} size={[2,1.1,.1]} color={gold}/></group>
    </group>}
    <group ref={flow}>{Array.from({length:18},(_,i)=><mesh key={i} position-x={Math.sin(i)*(mixer?.06:.62)}>
      <icosahedronGeometry args={[mixer?.14:.22]}/><meshStandardMaterial color={mixer?cement:rock}/>
    </mesh>)}</group>
  </>;
}

function Excavator({step,car}){
  const turret=useRef(),boom=useRef(),bucket=useRef(),soil=useRef();
  useFrame((_,dt)=>{
    const t=progress(car),k=1-Math.exp(-6*dt);
    turret.current.rotation.y+=((step===2?Math.PI/2:0)-turret.current.rotation.y)*k;
    boom.current.rotation.z+=((step?.68:.03)-boom.current.rotation.z)*k;
    bucket.current.rotation.z+=((step?.28-1.8*clamp(t*2):-.7)-bucket.current.rotation.z)*k;
    soil.current.visible=step>0&&t<.45;
    soil.current.position.y=-.18-1.4*clamp((t-.25)*5);
  });
  return <group position={[0,0,5]}>
    <mesh position={[5,.2,0]} scale={[2,1.3,1.8]}><dodecahedronGeometry/><meshStandardMaterial color={rock}/></mesh>
    {[-1,1].map(s=><Box key={s} position={[0,.37,s*.86]} size={[3.5,.74,.58]} color="#232729"/>)}
    <group ref={turret} position-y={.8}>
      <Box position={[-.42,.53,0]} size={[2.65,1.02,2.1]} color={gold}/>
      <Box position={[.2,1.64,.62]} size={[1.38,1.28,.95]} color="#214958"/>
      <Box position={[.2,2.32,.62]} size={[1.46,.14,1.02]} color={gold}/>
      <group ref={boom} position={[.68,1,0]}>
        <Box position={[1.56,0,0]} size={[3.32,.44,.48]} color={gold}/>
        <Box position={[1.5,-.31,0]} size={[2.35,.13,.19]} color={steel}/>
        <group position={[3.16,0,0]} rotation-z={-1.1}>
          <Box position={[1,0,0]} size={[2.2,.34,.39]} color={gold}/>
          <group ref={bucket} position={[2,0,0]}>
            <Box position={[.33,-.42,0]} size={[1,.19,1.1]} color={steel}/>
            <Box position={[0,-.15,0]} size={[.22,.65,1.1]} color={steel}/>
            <mesh ref={soil} position-x={.46}><dodecahedronGeometry args={[.43]}/><meshStandardMaterial color={rock}/></mesh>
          </group>
        </group>
      </group>
    </group>
  </group>;
}

export function BuildingSite({route,stage,preview}){
  const {x,z}=construction.tipper.sites[1];
  return <group position={[x,route.heightAt(x,z+10),z+10]}>
    <Box position={[0,.08,0]} size={[13,.19,9]} color={rock}/>
    {stage>=1&&<Box position={[0,.3,0]} size={[11,.4,7]} color={cement}/>}
    {stage>=2&&[-5,0,5].flatMap(a=>[-3,3].map(b=><Box key={a+':'+b} position={[a,2.7,b]} size={[.48,4.5,.48]} color={cement}/>))}
    {stage>=3&&<Box position={[0,5,0]} size={[11.6,.48,7.6]} color="#157888"/>}
    {stage>=4&&<>
      <Box position={[0,2.6,0]} size={[10,4.3,6]} color="#efce99"/>
      {[-2.5,2.5].map(a=><Box key={a} position={[a,2.3,-3.1]} size={[3.9,3.7,.18]} color="#315268"/>)}
    </>}
    <Sign position={[0,2,-4.3]} rotation={Math.PI} width={6} height={1.1} text={(preview?'Dự kiến · ':'')+stages[stage]}/>
  </group>;
}

export function ConstructionStop({mission,route,car}){
  const {target,site}=mission;
  if(!target)return null;
  return <group position={[target.x,route.heightAt(target.x,target.z)+.1,target.z]} rotation-y={-target.angle}>
    <mesh rotation-x={-Math.PI/2}><ringGeometry args={[2.75,3,48]}/><meshBasicMaterial color="#ffd253"/></mesh>
    <Sign position={[-3,2.6,4]} rotation={-Math.PI/2} width={4.5} height={1} text={mission.label}/>
    {site===construction.tipper.sites[0]&&<Excavator step={mission.digStep} car={car}/>}
    {site===construction.mixer.sites[0]&&<group position-z={5}>
      <mesh position-y={3}><cylinderGeometry args={[1.5,.8,6,16]}/><meshStandardMaterial color="#157888"/></mesh>
      <Box position={[0,4.4,-2.5]} size={[.42,.4,5]} color={steel}/>
      <Box position={[0,3.98,-5]} size={[.42,1,.42]} color={gold}/>
    </group>}
  </group>;
}
