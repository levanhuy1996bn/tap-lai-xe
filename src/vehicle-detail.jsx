import {sprayPower} from './game/storm.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {staticModel} from './static-model.js';
import {emission} from './game/ride.js';

// Merge the seat, driver and wheel into one mesh, local to the driver's eyes.
function occupant(vehicle){
  const {box,bush,add,finish}=staticModel();
  const leather='#212a32',skin='#cb906b',cloth='#357c88';
  for(const x of [0,-2*vehicle.eye[0]]){
    box(leather,x,-.35,.19,.44,.61,.13,-.13);
    box(leather,x,-.06,.17,.24,.19,.1);
  }
  box(leather,-vehicle.eye[0],-.35,.82,1.14,.25,.22,-.18);
  box(leather,-vehicle.eye[0],-.37,-.55,1.23,.12,.23);
  bush(cloth,0,-.34,0,.235,.27);
  bush(skin,0,-.014,0,.106,.135);
  bush('#241e1c',0,.061,.018,.113,.085);
  bush(skin,0,-.024,-.098,.021,.026);
  for(const side of [-1,1]){
    bush('#281e1b',side*.04,0,-.098,.01,.008);
    bush(cloth,side*.18,-.25,-.08,.076,.096);
    add(new T.CylinderGeometry(.041,.055,.33,8),skin,side*.171,-.234,-.294,1,1,1,-1.38);
    bush(skin,side*.17,-.20,-.46,.05,.053);
  }
  add(new T.TorusGeometry(.173,.018,7,28),leather,0,-.24,-.47,1,1,1,-.32);
  box(leather,0,-.24,-.47,.34,.041,.03);
  box(leather,0,-.24,-.47,.119,.096,.05);
  return finish();
}

export function SeatedDriver({vehicle,session}){
  const model=useMemo(()=>occupant(vehicle),[vehicle]);
  const mesh=useRef();
  useEffect(()=>()=>model.dispose(),[model]);
  useFrame(()=>{mesh.current.visible=!session.current.onFoot});
  const [x,y,z]=vehicle.eye;
  const compact=vehicle.design==='bmw'||vehicle.design==='vf3';
  return <mesh geometry={model} ref={mesh} position={[x,y-(compact ? .115:.055),z+(compact ? .09:0)]}>
    <meshStandardMaterial vertexColors roughness={.84}/>
  </mesh>;
}

// World-space particles stay behind the car. All puffs share a single draw call.
const count=24;
export function TyreWake({session,vehicle,weather,ground}){
  const mesh=useRef();
  const pool=useMemo(()=>({
    puffs:Array.from({length:count},()=>({age:1})),next:0,time:0,
    matrix:new T.Matrix4(),color:new T.Color()
  }),[]);
  useFrame((_,delta)=>{
    const car=session.current,dt=Math.min(delta,.08);
    const type=emission(car,weather);
    const spray=type==='spray',depth=car.waterDepth??0;
    const power=spray?sprayPower(car.speed,depth):0;
    pool.time+=dt;
    if(type&&pool.time>=(type==='exhaust' ? .21:spray ? .086-.05*power:.055)){
      pool.time=0;
      const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
      const gas=type==='exhaust';
      for(const side of gas?[-1]:[-1,1]){
        const x=side*vehicle.tireOffset*(gas ? .64:1),z=gas?vehicle.body.rear+.08:
          spray&&pool.next%4<2?-vehicle.wheelbase:0;
        const spread=.32+power*1.45;
        const puff=pool.puffs[pool.next++%count];
        Object.assign(puff,{age:0,x:car.x+c*x+s*z,z:car.z-s*x+c*z,
          y:ground.current+(gas ? .29:.12+depth),gas,power,
          dx:gas?s*.85:side*c*spread,dz:gas?c*.85:-side*s*spread,
          color:gas?'#c9d5dc':type==='spray'?'#bfd5e0':'#b99a67'});
      }
    }
    let i=0;
    for(const puff of pool.puffs){
      if(puff.age>=1)continue;
      const t=puff.age+=dt*(puff.gas?1.25:puff.power?2.6:1.65);
      const r=(puff.gas ? .128:.34)*Math.sin(Math.PI*Math.min(t,1));
      pool.matrix.makeScale(r,r*.67,r).setPosition(puff.x+t*puff.dx,puff.y+(puff.power?2*t*(1-t)*puff.power:t*.46),puff.z+t*puff.dz);
      mesh.current.setMatrixAt(i,pool.matrix);
      mesh.current.setColorAt(i++,pool.color.set(puff.color));
    }
    mesh.current.count=i;
    mesh.current.visible=i>0;
    if(i)mesh.current.instanceMatrix.needsUpdate=mesh.current.instanceColor.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[null,null,count]} frustumCulled={false}>
    <icosahedronGeometry args={[1,1]}/>
    <meshBasicMaterial transparent opacity={.068} depthWrite={false}/>
  </instancedMesh>;
}

export function TailGlow({vehicle,signals,lit}){
  const rear=useRef();
  const map=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=64;
    const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32);
    fade.addColorStop(0,'white');
    fade.addColorStop(.35,'rgba(255,255,255,.32)');
    fade.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=fade;
    ctx.fillRect(0,0,64,64);
    return new T.CanvasTexture(canvas);
  },[]);
  useEffect(()=>()=>map.dispose(),[map]);
  useFrame(()=>{
    const state=signals.current;
    for(const [i,light] of rear.current.children.entries()){
      const flash=(i?state.right:state.left)?.visible;
      const brake=state.brake?.visible;
      light.visible=!!(flash||brake||lit);
      light.material.opacity=flash ? .42 : brake ? .38 : .12;
      light.material.color.set(flash?'#ff9c18':'#ff1424');
    }
  });
  const {halfWidth,rear:z}=vehicle.body;
  return <group ref={rear}>{[-1,1].map(side=>
    <sprite key={side} position={[side*halfWidth*.71,vehicle.id==='xforce' ? .92 : .77,z+.13]} scale={[.68,.38,1]}>
      <spriteMaterial map={map} blending={T.AdditiveBlending} depthWrite={false} transparent toneMapped={false}/>
    </sprite>)}</group>;
}
