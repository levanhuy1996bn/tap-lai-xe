import {CylinderGeometry} from 'three';
import {locationOnPath} from './exam-layout.js';
import {datPoint} from './dat-geometry.js';
import {strandedCar} from './rescue-scene.jsx';
import {staticModel} from './static-model.js';
import {WalkerModel} from './dat-people.jsx';
import {outfits} from './game/on-foot.js';
import React,{useRef,useState,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {Exterior} from './vehicle-model.jsx';
import {poseInterval,peerSignalLit} from './game/realtime-convoy.js';
import {models,guildModel} from './game/convoy.js';

function Companion({route,net,member}){
  const group=useRef(),pose=useRef(),last=useRef('');
  const [style,setStyle]=useState(null);
  useFrame((_,dt)=>{
    const frame=net.peers.get(member.id),p=frame?.foot;
    const node=group.current;
    if(!p||net.blocked.includes(member.id)||performance.now()-frame.at>4500){
      node.visible=false;pose.current=null;return;
    }
    const k=JSON.stringify([p.outfit,p.look]);
    if(k!==last.current){last.current=k;setStyle({shirt:p.outfit,look:p.look})}
    const ride=net.run.car.onFoot?.ride;
    if(ride?.park?.to===member.id&&ride.friend){
      const s=ride.friend;
      node.position.set(s.x,s.y,s.z);
      node.rotation.y=s.yaw;
      pose.current={...p,moving:!!s.walking,stride:ride.age*9,ride};
      node.visible=true;
      return;
    }
    if(frame.park?.start&&frame.park.start<=Date.now()){
      node.visible=false;pose.current=null;return;
    }
    const a=pose.current?.ride?1:pose.current?1-Math.exp(-dt*14):1;
    const v=node.position;
    v.x+=(p.x-v.x)*a;v.z+=(p.z-v.z)*a;
    v.y=route.heightAt(v.x,v.z)+.026;
    const delta=p.facing-node.rotation.y;
    node.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*a;
    pose.current={...p,stride:(pose.current?.stride??p.stride)*(1-a)+p.stride*a};
    node.visible=true;
  });
  return <group ref={group} visible={false}>
    {style&&<WalkerModel look={style.look} index={style.shirt} color={outfits[style.shirt][1]} state={()=>pose.current}/>}
  </group>
}

export function ConvoyCar({route,net,member}){
  const equipment=useRef({travel:0,toolActive:false});
  const body=useRef(),front=useRef([]),wheels=useRef([]),signals=useRef({});
  const model=useMemo(()=>{
    const v=models.find(v=>v.id===member.vehicle);
    return member.guildCar?guildModel(v):v;
  },[member.vehicle,member.guildCar]);
  useFrame((_,dt)=>{
    const s=net.peers.get(member.id);
    body.current.visible=!!s&&!net.blocked.includes(member.id);
    if(!body.current.visible)return;
    const now=performance.now();
    if(model.special){
      equipment.current.toolActive=!!s.tool&&now-s.at<4500;
      equipment.current.travel+=s.speed*dt;
      equipment.current.datClock=s.clock;
    }
    const t=Math.min(1,(now-s.at)/poseInterval);
    const x=s.prev.x+(s.x-s.prev.x)*t,z=s.prev.z+(s.z-s.prev.z)*t;
    // Ghost cars can overlap when a passenger returns to their own vehicle.
    const car=net.run.car,dx=x-car.x,dz=z-car.z;
    const c=Math.cos(car.yaw),sn=Math.sin(car.yaw);
    if(Math.abs(dx*c-dz*sn)<1.9&&Math.abs(dx*sn+dz*c)<4.6){
      body.current.visible=false;
      return;
    }
    const a=s.yaw-s.prev.yaw;
    const yaw=s.prev.yaw+Math.atan2(Math.sin(a),Math.cos(a))*t;
    const h=route.heightAt(x,z),w=model.wheelbase;
    body.current.position.set(x,h,z);
    body.current.rotation.set(Math.atan2(route.heightAt(x-Math.sin(yaw)*w,z-Math.cos(yaw)*w)-h,w),yaw,0,'YXZ');
    for(const wheel of front.current)if(wheel)wheel.rotation.y=-s.steer;
    for(const wheel of wheels.current)if(wheel)wheel.rotation.x-=s.speed*dt/model.wheelRadius;
    for(const side of ['left','right'])if(signals.current[side])signals.current[side].visible=peerSignalLit(s,side,now);
    if(signals.current.brake)signals.current.brake.visible=s.brake;
  });
  return <><Companion route={route} net={net} member={member}/><group ref={body} visible={false}>
    <Exterior session={model.special?equipment:undefined} plate={member.plate||'VNL'} vehicle={model} signals={signals} frontWheels={front} spinningWheels={wheels} decal={null}/>
  </group></>;
}

// One shared landmark per contract. Only replace its geometry on a confirmed step.
export function CompanySite({route,goal,trip}){
  const {contract,step}=trip;
  const {x,z}=goal;
  const point=useMemo(()=>{
    const {at}=locationOnPath(route.main,{x,z});
    return datPoint(route.main,at,4.8);
  },[route,x,z]);
  const geometry=useMemo(()=>{
    const model=staticModel(),{box,add,bush}=model;
    for(const z of [-3.6,-1.8,0,1.8,3.6]){
      box('#283236',-1.32,.045,z,.43,.09,.43);
      add(new CylinderGeometry(.04,.18,.61,8),'#ff6023',-1.32,.39,z,1,1,1);
      add(new CylinderGeometry(.092,.117,.105,8),'#fff3d4',-1.32,.46,z,1,1,1);
    }
    if(contract==='rescue'&&step<2){
      strandedCar(model);
      if(step===0)box('#167b85',0,.95,-1.44,1.57,.09,1.13,-.55);
      else box('#fcaf21',0,.19,-2.37,.09,.08,1.12);
    }else if(contract==='site'){
      box(step===2?'#454951':'#966f4c',0,.052,0,2.1,.1,6);
      if(step===0)for(let i=-1;i<=1;i++)bush('#ae7549',0,.13,i*1.39,.98,i===0?1.14:.68);
      if(step===1)for(let i=-4;i<=4;i++)box('#c69c67',0,.13,i*.63,1.94,.06,.37);
    }else if(contract==='haul'){
      for(const z of [-1,1]){
        box('#785437',0,.12,z,1.6,.24,1.5);
        box('#c88c48',0,.82,z,1.43,1.16,1.31);
        for(const side of [-1,1])box('#274b51',side*.43,.82,z,.074,1.19,1.34);
      }
    }
    return model.finish();
  },[contract,step]);
  React.useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} position={[point.x,route.heightAt(point.x,point.z)+.035,point.z]}
    rotation-y={-point.angle-Math.PI/2}><meshLambertMaterial vertexColors/></mesh>;
}
