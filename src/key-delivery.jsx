import React,{useRef,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {MathUtils,Vector3} from 'three';
import {dealerPoint} from './game/dealer.js';
import {rectangleFootprint} from './driving.js';

const ease=(t,a,b)=>MathUtils.smoothstep(t,a,b);
export function exchangeAt(site,p){
  const target=dealerPoint(site,-2.1,-1.52);
  return {
    seller:site.staff,
    buyer:{hand:0,reach:0,socket:{current:null}},
    from:{x:p.x,z:p.z,facing:p.facing},target,time:0
  };
}

// Both hand sockets belong to actors already on the street canvas.
export default function KeyDelivery({delivery,person,site,finish}){
  const {seller,buyer,from,target:spot}=delivery;
  const key=useRef(),target=useMemo(()=>new Vector3(),[]);
  useFrame((_,dt)=>{
    if(delivery.done)return;
    const t=delivery.time+=Math.min(dt,.07);
    const u=ease(t,0,.65);
    const angle=Math.PI/2-site.angle-from.facing;
    const facing=from.facing+Math.atan2(Math.sin(angle),Math.cos(angle))*u;
    const back=person.yaw-facing;
    person.facing=facing+Math.atan2(Math.sin(back),Math.cos(back))*ease(t,3.42,4);
    person.x=MathUtils.lerp(from.x,spot.x,u);
    person.z=MathUtils.lerp(from.z,spot.z,u);
    person.moving=u<1;
    person.stride=u*Math.PI*2;
    person.footprint=rectangleFootprint(person.x,person.z,0,.56,.56);
    seller.reach=ease(t,.65,1.63)-ease(t,2.63,3.36);
    buyer.reach=ease(t,1,1.86)-ease(t,2.57,3.45);
    if(t>=4.05){
      delivery.done=true;
      delete person.stride;
      person.facing=person.yaw;
      finish();
    }
  },-1);
  useFrame(()=>{
    const t=delivery.time-.6;
    key.current.visible=t>0&&t<2.77&&!!seller.socket.current&&!!buyer.socket.current;
    if(!key.current.visible)return;
    seller.socket.current.getWorldPosition(key.current.position);
    buyer.socket.current.getWorldPosition(target);
    // Compensate for different avatar heights and the raised showroom floor.
    if(delivery.time>1.68&&delivery.time<2.56){
      const error=key.current.position.y-target.y;
      buyer.lift=MathUtils.clamp((buyer.lift??0)+error*.85,-.32,.32);
      seller.lift=-buyer.lift;
    }else if(delivery.time<1.68)seller.lift=buyer.lift=0;
    key.current.position.lerp(target,ease(t,1.29,1.57));
    key.current.rotation.z=.22*Math.sin(t*8)*Math.exp(-t*.5);
  });
  return <group ref={key} scale={.64} visible={false}>
    <mesh position={[0,-.029,.025]}><torusGeometry args={[.045,.007,8,32]}/><meshStandardMaterial color="#ffcf5b" metalness={.45}/></mesh>
    <mesh position={[0,-.125,.025]}><boxGeometry args={[.084,.12,.04]}/><meshStandardMaterial color="#172631"/></mesh>
    <mesh position={[0,-.12,.048]}><boxGeometry args={[.058,.071,.008]}/><meshStandardMaterial color="#f9be54"/></mesh>
    <mesh position={[0,-.22,.025]}><boxGeometry args={[.023,.085,.013]}/><meshStandardMaterial color="#e4e8ed"/></mesh>
    {[.21,.235,.251].map(y=><mesh position={[.013,-y,.025]} key={y}><boxGeometry args={[.02,.009,.012]}/><meshStandardMaterial color="#e4e8ed"/></mesh>)}
  </group>;
}
