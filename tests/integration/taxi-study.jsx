import {limb} from '../../src/game/model-parts.js';
import {Box3} from 'three';
import React,{useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {createRoot} from 'react-dom/client';
import {PickupVehicle} from '../../src/taxi-pickup.jsx';
import {WalkerModel} from '../../src/dat-people.jsx';
import {LakeDistrict} from '../../src/lake-district.jsx';
import Neighbors from '../../src/neighbors.jsx';
import {portraits} from '../../src/game/avatar-expression.js';

const route={heightAt:()=>0};
const taxi={seat:'taxi',plate:'43A-502.18',pose:{x:-387,z:247,yaw:Math.PI/2}};
const rider={moving:false,distance:0};
const session={current:{x:-387,z:247,datClock:0,taxiPickup:taxi,roadWet:0,datStartedAt:Date.UTC(2026,8,14,6),
 neighbors:Array.from({length:22},(_,i)=>({
   job:{role:['waiting','chat','shopper','commuter'][i%4]},style:i*11+13,ground:.14,
   pose:{x:-390+i*1.45,z:243.4+i%2,angle:Math.PI*.5},distance:0
 }))}};
const smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
function Study(){
  const stats=useRef({samples:0,maxLimb:0,minLimb:Infinity,roof:0,hip:Infinity});
  useFrame(()=>{
    const person=avatar.current;
    if(!person.visible||!rider.ride||Math.abs(person.position.y)>.001)return;
    person.updateWorldMatrix(true,true);
    const m=stats.current;
    m.samples++;
    const hip=person.children[0].children[0].children[0];
    m.hip=Math.min(m.hip,new Box3().setFromObject(hip).min.y);
    m.roof=Math.max(m.roof,new Box3().setFromObject(person).max.y);
    person.traverse(node=>{
      if(node.geometry===limb){
        m.maxLimb=Math.max(m.maxLimb,node.scale.y);
        m.minLimb=Math.min(m.minLimb,node.scale.y);
      }
    });
    window.seatCheck=m;
  });
  const avatar=useRef(),visual=useRef({}),at=useRef(null);
  useFrame(({camera,gl,clock})=>{
    if(window.play&&at.current==null)at.current=clock.elapsedTime;
    const t=at.current==null?0:Math.min(18,clock.elapsedTime-at.current);
    const u=smooth((t-5)/7),x=-387+20*u;
    const enter=smooth((t-3.5)/1.3),leave=smooth((t-12.7)/1.45);
    const seated=enter===1&&leave===0;
    const door=smooth((t-3)/.55)-smooth((t-4.65)/.49)+smooth((t-12)/.62)-smooth((t-14.12)/.67);
    session.current.datClock=t;
    taxi.door=door;taxi.pose.x=x;taxi.pose.z=247+Math.sin(u*Math.PI)*.84;
    taxi.status=t<5?'arrived':t<12?'moving':'stopped';
    const inside=t>7.2&&t<10.5;
    session.current.onFoot=inside?{ride:{id:'taxi'}}:null;
    const person=avatar.current;
    const walk=smooth(t/3),exit=smooth((t-14)/4);
    const seat=enter-leave;
    person.position.set(x-.56-1.65*(1-walk)+exit*.56,.046+.12*seat+.1*smooth(exit*5-2),taxi.pose.z+2.62-walk*.87-seat*1.31+exit*11.45);
    person.rotation.y=t<2.6?-Math.PI/2:t<13?0:Math.PI;
    person.visible=!inside;
    rider.ride=seat>.64?{height:0,id:'taxi',seat:'taxi'}:null;
    if(seated){
      person.rotation.y=-Math.PI/2;
      person.position.y=0;
    }
    if(exit>.35)session.current.onFoot=person.position;
    visual.current.bend=.35*seat;
    visual.current.nod=-.23*seat;
    rider.moving=walk>0&&walk<1||exit>0&&exit<1;
    rider.waving=t<1.15;rider.distance=walk*1.65+exit*11.45;
    if(inside){
      camera.position.set(x-.56,1.35,taxi.pose.z+.44);camera.lookAt(x+2,1.18,taxi.pose.z-.43);
    }else if(t>5.5&&t<7.2){
      camera.position.set(x-4.7,1.7,taxi.pose.z+2.74);
      camera.lookAt(x-.7,1,taxi.pose.z);
    }else if(t<2){
      camera.position.set(person.position.x+1.55,1.66,person.position.z+.57);
      camera.lookAt(person.position.x,1.57,person.position.z);
    }else{
      camera.position.set(x+4.9,2.42,254.2-6*exit);
      camera.lookAt(x,.99,taxi.pose.z+1+exit*11);
    }
    camera.fov=inside?85:54;camera.updateProjectionMatrix();
    window.cabView={time:t,draws:gl.info.render.calls,triangles:gl.info.render.triangles};
  },-1);
  return <>
    <color attach="background" args={['#c6dfec']}/>
    <hemisphereLight intensity={1.78} groundColor="#9c978a"/>
    <directionalLight position={[3,5,3]} intensity={2.35}/>
    <mesh rotation-x={-Math.PI/2} position={[-375,.012,249]}><planeGeometry args={[120,30]}/><meshStandardMaterial color="#505559"/></mesh>
    {Array.from({length:12},(_,i)=><mesh key={i} position={[-395+4*i,.018,250]} rotation-x={-Math.PI/2}>
      <planeGeometry args={[2.3,.14]}/><meshStandardMaterial color="#efe4bd"/>
    </mesh>)}
    <LakeDistrict session={session}/>
    <Neighbors session={session}/>
    <PickupVehicle session={session} route={route}/>
    <group ref={avatar}><WalkerModel state={()=>rider} look={portraits[2]} color="#287c75" index={2} visual={visual}/></group>
  </>;
}
createRoot(document.getElementById('root')).render(<Canvas camera={{near:.03,far:600,fov:54}}><Study/></Canvas>);
