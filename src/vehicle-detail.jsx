import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import seatUrl from './seat131.glb?url';
import {DriverControls} from './cabin-motion.jsx';
import {sprayPower} from './game/storm.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {staticModel} from './static-model.js';
import {emission} from './game/ride.js';

// One shared mesh in metres. Preserve the eye anchor as the vehicle changes.
let seatAsset;
function FrontSeats({vehicle}){
  const [seat,setSeat]=React.useState(null);
  useEffect(()=>{
    let live=true;
    seatAsset??=new GLTFLoader().loadAsync(seatUrl).then(({scene})=>{
      const mesh=scene.getObjectByName('Seat');
      mesh.geometry.computeBoundingBox();
      const width=mesh.geometry.boundingBox.getSize(new T.Vector3()).x;
      if(!(width>0))throw Error('Invalid seat width');
      return {mesh,width};
    }).catch(()=>{seatAsset=null;return null});
    seatAsset.then(value=>{if(live)setSeat(value)});
    return ()=>{live=false};
  },[]);
  const x=Math.abs(vehicle.eye[0]);
  const width=Math.min(.5,1.68*x,1.8*(vehicle.body.halfWidth-x));
  return [-1,1].map(side=>seat?
    <mesh key={side} position-x={side*x} scale-x={width/seat.width} geometry={seat.mesh.geometry} material={seat.mesh.material} dispose={null}/>:
    <mesh key={side} position={[side*x,-.35,.19]}><boxGeometry args={[width,.61,.12]}/><meshStandardMaterial color="#212a32"/></mesh>);
}

// Merge the fixed portions of the driver into one mesh, local to the driver's eyes.
function occupant(vehicle){
  const {box,bush,add,finish}=staticModel();
  const leather='#212a32',skin='#cb906b',cloth='#357c88';
  box(leather,-vehicle.eye[0],-.35,.82,1.14,.25,.22,-.18);
  box(leather,-vehicle.eye[0],-.37,-.55,1.23,.12,.23);
  bush(cloth,0,-.34,0,.235,.27);
  bush(skin,0,-.014,0,.106,.135);
  bush('#241e1c',0,.061,.018,.113,.085);
  bush(skin,0,-.024,-.098,.021,.026);
  for(const side of [-1,1]){
    bush('#281e1b',side*.04,0,-.098,.01,.008);
    bush(cloth,side*.18,-.25,-.08,.076,.096);
    bush(leather,side*.107,-.60,-.17,.098,.11);
    box(leather,side*.107,-.615,-.226,.153,.132,.32);
    add(new T.CylinderGeometry(.066,.058,.37,9),leather,side*.107,-.798,-.476,1,1,1,-.47);
  }
  return finish();
}

export function SeatedDriver({vehicle,session,signals}){
  const model=useMemo(()=>occupant(vehicle),[vehicle]);
  const mesh=useRef();
  useEffect(()=>()=>model.dispose(),[model]);
  useFrame(()=>{mesh.current.visible=!session.current.onFoot});
  const [x,y,z]=vehicle.eye;
  const compact=vehicle.design==='bmw'||vehicle.design==='vf3';
  return <group position={[0,y-(compact ? .115:.055),z+(compact ? .09:0)]}>
    <FrontSeats vehicle={vehicle}/>
    <group ref={mesh} position-x={x}>
    <mesh geometry={model}><meshStandardMaterial vertexColors roughness={.84}/></mesh>
    <DriverControls session={session} vehicle={vehicle} signals={signals}/>
    </group>
  </group>;
}

// World-space particles stay behind the car. All puffs share a single draw call.
const count=24;
function softParticle(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float radius2=dot(vUv-.5,vUv-.5);
    diffuseColor.a*=1.-smoothstep(.005,.25,radius2);
    #include <opaque_fragment>
  `);
}
const particleDefines={USE_UV:1};
export function TyreWake({session,vehicle,weather,ground}){
  const mesh=useRef();
  const pool=useMemo(()=>({
    puffs:Array.from({length:count},()=>({age:1})),next:0,time:0,
    scale:new T.Vector3(),matrix:new T.Matrix4(),color:new T.Color()
  }),[]);
  useFrame((_,delta)=>{
    const car=session.current,dt=Math.min(delta,.08);
    if(car.datClock!=null&&pool.clock===car.datClock)return;
    pool.clock=car.datClock;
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
        const dust=type==='dust';
        const lift=dust?Math.min(1,Math.abs(car.speed)/12)*(.65+.35*Math.random()):0;
        const spread=.32+power*1.45+lift*.48;
        const puff=pool.puffs[pool.next++%count];
        Object.assign(puff,{age:0,x:car.x+c*x+s*z,z:car.z-s*x+c*z,
          y:ground.current+(gas ? .29:.12+depth),gas,power,lift,
          dx:gas?s*.85:side*c*spread+lift*(.42-s*.48),dz:gas?c*.85:-side*s*spread-lift*c*.48,
          color:gas?'#c9d5dc':type==='spray'?'#bfd5e0':'#d1ab7d'});
      }
    }
    let i=0;
    for(const puff of pool.puffs){
      if(puff.age>=1)continue;
      const t=puff.age+=dt*(puff.gas?1.25:puff.power?2.6:1.35);
      const r=(puff.gas ? .19:.47+puff.lift*t*1.32)*Math.sin(Math.PI*Math.min(t,1));
      pool.matrix.makeRotationFromQuaternion(_.camera.quaternion).scale(pool.scale.set(2*r,1.6*r,1)).setPosition(puff.x+t*puff.dx,puff.y+(puff.power?2*t*(1-t)*puff.power:t*(.46+puff.lift*(1-.48*t))),puff.z+t*puff.dz);
      mesh.current.setMatrixAt(i,pool.matrix);
      mesh.current.setColorAt(i++,pool.color.set(puff.color));
    }
    mesh.current.count=i;
    mesh.current.visible=i>0;
    if(i)mesh.current.instanceMatrix.needsUpdate=mesh.current.instanceColor.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[null,null,count]} frustumCulled={false}>
    <planeGeometry/>
    <meshBasicMaterial defines={particleDefines} onBeforeCompile={softParticle} transparent opacity={.26} depthWrite={false}/>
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
