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
    const a=pose.current?1-Math.exp(-dt*14):1;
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
    <Exterior plate={member.plate||'VDO'} vehicle={model} signals={signals} frontWheels={front} spinningWheels={wheels} decal={null}/>
  </group></>;
}
