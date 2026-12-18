import {Matrix4} from 'three';
import SiteMachine from './site-machine.jsx';
import {staticModel} from './static-model.js';
import {workPose,workProgress,workFraction,pouringProgress} from './game/site-operations.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {construction,stages} from './game/construction.js';

const gold='#f5ac24',steel='#34454b',rock='#99663d',cement='#bdb9aa';

const clamp=x=>Math.max(0,Math.min(1,x));

export function ConstructionBody({kind,session,completed}){
  const tool=useRef(),load=useRef(),gate=useRef(),flow=useRef();
  const mixer=kind==='mixer';
  const matrix=useMemo(()=>new Matrix4(),[]);
  useFrame((_,dt)=>{
    const car=session?.current;
    const t=completed===1?pouringProgress(car):car?.operation?workFraction(car,'load'):workProgress(car);
    const dumping=completed===1;
    const tilt=dumping?Math.sin(Math.PI*t):0;
    if(mixer)tool.current.rotation.z+=dt*(dumping?1.7:.6);
    else{
      tool.current.rotation.x=.88*tilt;
      gate.current.rotation.x=-1.65*tilt;
      load.current.scale.y=dumping?1-clamp((t-.24)*2):completed===0?clamp((t-.34)*2):0;
    }
    flow.current.visible=dumping&&t>.24&&t<.74;
    if(flow.current.visible){
      for(let i=0;i<18;i++){
        const u=(t*6+i*.173)%1;
        matrix.makeTranslation(Math.sin(i)*(mixer?.06:.62),(mixer?1.45:1.12)*(1-u*u),(mixer?2.38:1.6)+u*.76);
        flow.current.setMatrixAt(i,matrix);
      }
      flow.current.instanceMatrix.needsUpdate=true;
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
    <instancedMesh ref={flow} args={[null,null,18]} visible={false} frustumCulled={false}>
      <icosahedronGeometry args={[mixer?.14:.22]}/><meshStandardMaterial color={mixer?cement:rock}/>
    </instancedMesh>
  </>;
}

function Excavator({step,car}){
  const turret=useRef(),boom=useRef(),bucket=useRef(),soil=useRef();
  useFrame((_,dt)=>{
    const t=workFraction(car,'load'),k=1-Math.exp(-6*dt);
    const scoop=step?1:workFraction(car,'scoop');
    const swing=step===2?1:workFraction(car,'swing');
    turret.current.rotation.y+=((swing*Math.PI/2)-turret.current.rotation.y)*k;
    boom.current.rotation.z+=((.03+.65*scoop)-boom.current.rotation.z)*k;
    bucket.current.rotation.z+=((-.7+.98*scoop-1.8*clamp(t*2))-bucket.current.rotation.z)*k;
    soil.current.visible=scoop>.15&&t<.45;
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

function buildYard(stage,working){
  const {box,disk,finish}=staticModel();
  box('#b69568',-6,.015,0,29,.16,14);
  box('#98704c',0,.14,0,13,.16,9);
  for(const direction of [-1,1]){
    if(!working)box(steel,-14+direction*1.22,.19,0,.1,.18,7.4);
    for(let i=-4;i<=4;i++){
      box(i%2?gold:steel,i*1.45,.55,direction*4.72,1.46,.22,.16);
      box(steel,i*1.45,.41,direction*4.72,.09,.7,.09);
    }
  }
  if(!working)box(stage?cement:'#926f4d',-14,.14,0,2.35,.11,7.2);
  if(stage<4){
    // Lattice crane and stacked pipes share the site's one colour buffer.
    for(const a of [-.6,.6])for(const b of [-.6,.6])box(gold,6+a,6.2,4+b,.13,12.4,.13);
    for(let i=0;i<10;i++)for(const s of [-1,1]){
      box(gold,6,i*1.2+.65,4+s*.6,1.68,.1,.09,0,i%2?.78:-.78);
      box(gold,6+s*.6,i*1.2+.65,4,.09,.1,1.68,i%2?.78:-.78);
    }
    box('#244052',6,11.65,3.1,1.8,1.52,1.31);
    for(const y of [12.5,13.36])box(gold,1,y,4,18,.14,.85);
    for(let i=-7;i<=9;i++)box(gold,i,12.94,4,1.34,.1,.17,0,i%2?.71:-.71);
    box(steel,9,12,4,2,1.4,1.28);
    box(steel,-3,10,4,.05,5,.05);
    box('#d44f28',-3,7.4,4,.45,.51,.44);
    for(let i=0;i<3;i++)disk('#637479',-7.9,.45+i*.52,3,.27,4,Math.PI/2);
  }
  if(stage>=1){
    box(cement,0,.38,0,11,.42,7);
    for(const x of [-5,0,5])for(const z of [-3,3]){
      if(stage===1)for(const a of [-.14,.14])box('#945536',x+a,1,z,.06,1,.06);
      else box(cement,x,2.8,z,.5,4.6,.5);
    }
  }
  if(stage>=3){
    box('#176b72',0,5,0,11.6,.48,7.6);
    for(let k=-5;k<=5;k++)box('#308891',k,5.28,0,.1,.12,7.6);
    for(const z of [-3,3])box(steel,0,4.64,z,10.8,.3,.36);
  }
  if(stage===4){
    box('#efce99',0,2.6,0,10,4.3,6);
    for(const a of [-2.5,2.5]){
      box('#294654',a,2.3,-3.1,3.9,3.7,.18);
      for(let i=0;i<8;i++)box('#4c7784',a,.7+i*.41,-3.22,3.8,.33,.04);
      box('#ffdf87',a,4.43,-3.18,1.2,.16,.2);
    }
    box('#a74e33',0,4.36,-3.52,10.54,.16,1.28);
  }
  return finish();
}

export function BuildingSite({route,stage,preview,working}){
  const pose=workPose(construction.tipper.sites[1],false);
  const x=pose.x+11,z=pose.z;
  const geometry=useMemo(()=>buildYard(stage,working),[stage,working]);
  return <group position={[x,route.heightAt(x,z),z]}>
    <mesh geometry={geometry} receiveShadow><meshLambertMaterial vertexColors/></mesh>
    <Sign position={[0,2,-4.8]} rotation={Math.PI} width={6} height={1.1} text={(preview?'Dự kiến · ':'')+stages[stage]}/>
  </group>;
}

function FinishPad({car,mixer,step}){
  const bed=useRef(),rough=useRef(),finish=useRef(),blade=useRef(),stream=useRef();
  const layer=useMemo(()=>{
    const {box,bush,finish}=staticModel();
    if(mixer){
      for(let i=-6;i<=6;i++)box(i%2?'#b7bbb4':'#a6aca8',i*.154,.14,3.6,.16,.14+.055*Math.sin(i*3),7.2);
    }else{
      for(let i=0;i<60;i++){
        const x=((i*37)%59)/34-.86,z=(i+.5)*.12;
        bush(i%3?'#ac7340':'#805336',x,.23,z,.14+.09*Math.sin(i)**2,.15);
      }
    }
    return finish();
  },[mixer]);
  useFrame(()=>{
    const poured=step?1:clamp((workProgress(car)-.2)/.57);
    const done=step?workProgress(car):0;
    bed.current.visible=poured>0;
    bed.current.scale.y=poured;
    rough.current.scale.z=1-done;
    rough.current.position.z=7.2*done;
    rough.current.visible=done<1;
    finish.current.scale.z=done;
    finish.current.visible=done>0;
    if(blade.current)blade.current.position.z=done*7.2;
    if(stream.current)stream.current.visible=poured>0&&poured<1;
  });
  return <group position={[-2.95,0,-3.6]}>
    {[-1,1].map(d=><Box key={d} position={[d*1.21,.13,3.6]} size={[.1,.26,7.4]} color="#af763f"/>)}
    <group ref={bed}>
      <Box position={[0,.08,3.6]} size={[2.3,.16,7.2]} color={mixer?'#a4a4a1':'#ae7c50'}/>
      <mesh geometry={layer} ref={rough}><meshLambertMaterial vertexColors/></mesh>
      <group ref={finish}><Box position={[0,.18,3.6]} size={[2.3,.06,7.2]} color={mixer?'#d1d3cf':'#846141'}/></group>
    </group>
    {mixer&&car.vehicle.special&&<mesh ref={stream} position={[.19,.72,3.6]} rotation-z={-.46}>
      <cylinderGeometry args={[.115,.19,1.33,9]}/><meshStandardMaterial color="#a1a6a7"/>
    </mesh>}
    {step===1&&(mixer?<group ref={blade}>
      <Box position={[0,.3,0]} size={[2.3,.14,.24]} color={gold}/>
      <Box position={[0,.73,-.44]} rotation={[.78,0,0]} size={[.09,1.34,.09]} color={steel}/>
    </group>:<SiteMachine model="roller" car={car} action="roll" start={-2.62} length={7.2} height={.2}/>)}
  </group>;
}

function PartnerTruck({car,completed}){
  const session=useRef(car);
  const chassis=useMemo(()=>{
    const {box,disk,finish}=staticModel();
    box(steel,0,.79,-1.35,2,.42,6);
    box('#d85e24',0,1.81,-3.59,2.2,2.11,2.12);
    box('#25424c',0,2.18,-3.68,2.24,1.02,2.04);
    box(gold,0,2.87,-3.59,2.24,.15,2.16);
    for(const x of [-.95,.95])for(const z of [-3.62,-.96,.28]){
      disk('#23282a',x,.5,z,.5,.38,0,Math.PI/2);
      disk('#8c979a',x*1.2,.5,z,.25,.06,0,Math.PI/2);
    }
    return finish();
  },[]);
  return <group rotation-y={-Math.PI/2}>
    <mesh geometry={chassis}><meshLambertMaterial vertexColors/></mesh>
    <ConstructionBody kind="tipper" session={session} completed={completed}/>
  </group>;
}

export function ConstructionStop({mission,route,car}){
  const {target,site,operation}=mission;
  const step=operation?.index??0;
  const working=operation&&mission.ready(car)&&(car.workingAt!=null||step>0);
  const pose=site&&workPose(site,mission.phone.profile.active.completed===0);
  const partner=mission.kind==='tipper'&&['roller','digger'].includes(car.vehicle.special);
  if(!target)return null;
  return <>
  <group position={[target.x,route.heightAt(target.x,target.z)+.1,target.z]} rotation-y={-target.angle}>
    <mesh rotation-x={-Math.PI/2}><ringGeometry args={[2.75,3,48]}/><meshBasicMaterial color="#ffd253"/></mesh>
    <Sign position={[-3,2.6,4]} rotation={-Math.PI/2} width={4.5} height={1} text={mission.label}/>

  </group>
  {working&&<group position={[pose.x,route.heightAt(pose.x,pose.z)+.055,pose.z]} rotation-y={pose.yaw+Math.PI/2}>
    {mission.phone.profile.active.completed===0&&<Box position={[0,.025,0]} size={[15,.06,14]} color="#b79568"/>}
    {site===construction.mixer.sites[0]&&<group position-z={5}>
      <mesh position-y={3}><cylinderGeometry args={[1.5,.8,6,16]}/><meshStandardMaterial color="#157888"/></mesh>
      {car.operation?.type==='fill'&&<mesh position={[0,3.2,-5]}><cylinderGeometry args={[.14,.19,1.2,10]}/><meshLambertMaterial color={cement}/></mesh>}
      <Box position={[0,4.4,-2.5]} size={[.42,.4,5]} color={steel}/>
      <Box position={[0,3.98,-5]} size={[.42,1,.42]} color={gold}/>
    </group>}
    {partner&&<PartnerTruck car={car} completed={mission.phone.profile.active.completed}/>}
    {site===construction.tipper.sites[0]&&<Excavator step={step} car={car}/>}
    {site===construction[mission.kind].sites[1]&&<FinishPad mixer={mission.kind==='mixer'} car={car} step={step}/>}
  </group>}
  </>;
}
