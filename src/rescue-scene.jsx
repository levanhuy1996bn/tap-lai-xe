import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Matrix4} from 'three';
import {Box} from './yard.jsx';
import {WalkerModel} from './dat-people.jsx';
import {staticModel} from './static-model.js';
import {workProgress} from './game/site-operations.js';
import {ease,equipmentPosition,recoveryPose} from './game/rescue.js';

const steel='#394750',gold='#ffb329',white='#fff2cf';

export function strandedCar({box,disk}){
  box('#168499',0,.59,0,1.63,.61,3.7);
  box('#203945',0,1.1,.21,1.48,.56,2.11);
  box('#198a99',0,1.4,.21,1.49,.1,2.11);
  box(steel,0,.49,-1.86,.92,.23,.05);
  for(const side of [-1,1]){
    box('#147c8a',side*.74,1.1,.14,.07,.58,.12);
    box(white,side*.57,.69,-1.86,.37,.16,.07);
    box('#f54b33',side*.59,.7,1.86,.36,.19,.06);
    for(const z of [-1.2,1.2]){
      disk('#161e24',side*.76,.32,z,.32,.23,0,Math.PI/2);
      disk('#bcc8ca',side*.88,.32,z,.184,.04,0,Math.PI/2);
    }
  }
}

function Recovery({car}){
  const rig=useRef(),cable=useRef(),ramp=useRef(),locks=useRef();
  const deck=car.vehicle.special==='flatbed',rear=car.vehicle.body.rear;
  const model=useMemo(()=>{
    const builder=staticModel();
    strandedCar(builder);
    return builder.finish();
  },[]);
  useFrame(()=>{
    if(!car.operation)return;
    const now=performance.now(),t=workProgress(car,now);
    const f=recoveryPose(car,now),tool=equipmentPosition(car,now);
    rig.current.position.set(0,f.y,f.z);
    rig.current.rotation.x=f.angle;
    const pivot=car.vehicle.body.front+2.73;
    const a=.53*tool,reach=rear-.18-pivot;
    const start=deck?-3+1.26*tool:pivot+reach*Math.cos(a)-1.07*Math.sin(a);
    const y=deck?1.23:2.21-1.07*Math.cos(a)-reach*Math.sin(a);
    const dz=f.z-1.85-start,dy=f.y+.5+1.85*Math.sin(f.angle)-y;
    cable.current.position.set(0,y,start);
    cable.current.rotation.x=-Math.atan2(dy,dz);
    cable.current.scale.z=Math.hypot(dy,dz)*(car.operation.type==='hook'?f.hook:1);
    if(deck){
      ramp.current.visible=tool>.01;
      ramp.current.position.z=rear+1.26*tool;
      ramp.current.scale.z=tool;
      locks.current.visible=car.operation.type==='haul'||car.operation.type==='secure'&&t>.72;
    }
  });
  return <>
    <group ref={rig}>
      <mesh geometry={model}><meshLambertMaterial vertexColors/></mesh>
      {deck&&<group ref={locks}>{[-1,1].map(s=><Box key={s} position={[s*.75,.09,1.53]} size={[.32,.18,.19]} color={gold}/>)}</group>}
    </group>
    <group ref={cable}>
      <Box position={[0,0,.5]} size={[.073,.073,1]} color={gold}/>
      <Box position={[0,0,1]} size={[.16,.13,.04]} color="#ea542a"/>
    </group>
    {deck&&<group ref={ramp}>{[-1,1].map(s=><Box key={s} position={[s*.75,.34,1.22]} size={[.49,.08,2.6]} rotation={[.25,0,0]} color={steel}/>)}</group>}
  </>;
}

function Ladder({car}){
  const wall=useMemo(()=>{
    const {box,finish}=staticModel();
    box('#c79e75',0,4.2,-9.6,8,8.4,2.5);
    for(const y of [1.6,4.5,7.4])for(const x of [-2.55,0,2.55]){
      box('#223f4b',x,y,-8.31,1.64,1.99,.13);
      box('#eee1b5',x,y-1,-8.14,1.85,.13,.37);
    }
    box(steel,0,8.61,-9.6,8.5,.43,2.9);
    box('#cfcebd',0,6.38,-7.92,3.21,.19,1.2);
    return finish();
  },[]);
  const lift=useRef(),person=useRef(),rope=useRef(),boom=useRef(),flames=useRef(),water=useRef();
  const matrix=useMemo(()=>new Matrix4(),[]),walk=useRef({}),crew=useRef({carrying:true});
  useFrame(({clock})=>{
    if(!car.operation)return;
    const now=performance.now(),t=workProgress(car,now),op=car.operation.type;
    const raised=equipmentPosition(car,now),a=.74*raised;
    const y=3.06+6.4*Math.sin(a),z=1.1-6.4*Math.cos(a);
    const rescue=op==='rescue'?t:0;
    const lowered=ease((rescue-.15)/.54);
    const height=.11+6.36*raised*(1-lowered);
    const forward=-6.7;
    lift.current.position.set(0,height,forward);
    rope.current.position.set(0,height,forward);
    rope.current.scale.y=Math.max(.01,y-height);
    boom.current.position.set(0,y,z);
    boom.current.scale.z=z-forward;
    const board=ease(rescue/.15),leave=ease((rescue-.69)/.3);
    person.current.position.set(2.48*leave,board<1?6.48:height+.06,-7.85+1.15*board);
    person.current.rotation.y=leave>0?-Math.PI/2:Math.PI;
    walk.current.distance=board*1.15+leave*2.48;
    walk.current.moving=board>0&&board<1||leave>0&&leave<1;
    flames.current.visible=op==='extinguish'&&t<.94;
    flames.current.scale.y=(1-ease((t-.25)/.69))*(1+.09*Math.sin(clock.elapsedTime*18));
    water.current.visible=op==='extinguish'&&t<.94;
    if(water.current.visible){
      for(let i=0;i<44;i++){
        const u=(t*4+i/44)%1;
        matrix.makeTranslation(1.36+u*.85+Math.sin(i*5)*u*.24,1.32+8*u-5*u*u,-1-7*u);
        water.current.setMatrixAt(i,matrix);
      }
      water.current.instanceMatrix.needsUpdate=true;
    }
  });
  return <>
    <mesh geometry={wall}><meshLambertMaterial vertexColors/></mesh>
    <group ref={flames} position={[2.38,3.46,-8.08]}>
      {[-1,0,1].map(i=><mesh key={i} position={[i*.5,.8,.14]}><coneGeometry args={[.57,2.42-.44*Math.abs(i),7]}/><meshBasicMaterial color={i?'#ff5629':'#ffbd3f'}/></mesh>)}
    </group>
    <instancedMesh ref={water} args={[null,null,44]} frustumCulled={false}>
      <sphereGeometry args={[.108,6,5]}/><meshBasicMaterial color="#96e5ff"/>
    </instancedMesh>
    <group position={[1.37,0,-.68]}>
      <WalkerModel index={3} color={gold} state={()=>crew.current}/>
      <Box position={[0,1.17,-.34]} size={[.14,.14,.65]} rotation={[.68,-.11,0]} color={steel}/>
    </group>
    <group ref={boom}><Box position={[0,0,-.5]} size={[.2,.17,1]} color={gold}/></group>
    <group ref={rope}>{[-1,1].map(s=><Box key={s} position={[s*.54,.5,0]} size={[.042,1,.04]} color={steel}/>)}</group>
    <group ref={lift}>
      <Box position={[0,0,0]} size={[1.45,.14,1.12]} color={gold}/>
      <Box position={[0,.55,.53]} size={[1.43,1,.08]} color="#c83e26"/>
      <Box position={[0,.58,.58]} size={[1.42,.17,.03]} color={white}/>
    </group>
    <group ref={person}><WalkerModel index={2} color="#56c9ca" state={()=>walk.current}/></group>
  </>;
}

export default function RescueScene({car,route,mission}){
  const root=useRef();
  useFrame(()=>{
    if(!mission.haul)return;
    root.current.position.set(car.x,route.heightAt(car.x,car.z)+.035,car.z);
    root.current.rotation.y=car.yaw;
  });
  const group=mission.operation?.group??car.operation?.group;
  return <group ref={root} position={[car.x,route.heightAt(car.x,car.z)+.035,car.z]} rotation-y={car.yaw}>
    {group==='ladder'?<Ladder car={car}/>:<Recovery car={car}/>}
  </group>;
}
