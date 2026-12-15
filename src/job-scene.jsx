import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {WalkerModel,DatHead} from './dat-people.jsx';
import {Box,Sign} from './yard.jsx';
import {trunkPose} from './game/trunk.js';
import {worldPoint} from './driving.js';

import {recipient,careerPosition,parkingHint,handoffPose} from './game/career.js';
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,t)=>a+(b-a)*t;
export function encounter(car,target,taxi){
  const {x,z}=recipient(target);
  if(car.vehicle.id==='tipper'){
    const end=worldPoint(car,0,-.66);
    return {x,z,end,duration:2200};
  }
  const sign=(x-car.x)*Math.cos(car.yaw)-(z-car.z)*Math.sin(car.yaw)<0?-1:1;
  const doorZ=taxi?-.58:car.vehicle.body.rear+1.14;
  const end=worldPoint(car,sign*(taxi?car.vehicle.body.halfWidth+.63:.21),doorZ);
  const corner=taxi?end:worldPoint(car,sign*(car.vehicle.body.halfWidth+.47),doorZ);
  const length=Math.hypot(x-corner.x,z-corner.z)+Math.hypot(corner.x-end.x,corner.z-end.z);
  return {x,z,sign,corner,end,doorZ,length,duration:(taxi?1800:2650)+length*410};
}

export function Parcel({kind}){
  if(kind==='tea')return <>
    <Box position={[0,-.08,0]} size={[.47,.09,.32]} color="#b78650"/>
    {[-1,1].map(i=>[-1,1].map(j=><group key={i+':'+j} position={[i*.103,0,j*.074]}>
      <mesh><cylinderGeometry args={[.066,.049,.19,12]}/><meshStandardMaterial color={i===j?'#c89562':'#e6bd88'}/></mesh>
      <mesh position-y={.102}><cylinderGeometry args={[.071,.071,.019,12]}/><meshStandardMaterial color="#fff5df"/></mesh>
      <Box position={[.02,.16,0]} size={[.012,.106,.012]} color="#287e67"/>
    </group>))}
  </>;
  if(kind==='waste')return <group>
    <mesh scale={[.21,.23,.18]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#335750" flatShading/></mesh>
    <Box position={[0,.22,0]} size={[.085,.08,.085]} color="#e8b538"/>
  </group>;
  if(kind==='farm')return <>
    <Box position={[0,-.03,0]} size={[.47,.21,.33]} color="#aa7742"/>
    {[-1,0,1].map(i=><mesh key={i} position={[i*.14,.09,0]}><sphereGeometry args={[.085,10,6]}/><meshStandardMaterial color={i?'#719843':'#ec9436'}/></mesh>)}
  </>;
  if(kind==='material')return <>
    {[-1,1].map(i=><Box key={i} position={[0,i*.064,0]} size={[.44,.115,.26]} color="#b36241"/>)}
    <Box position={[0,0,0]} size={[.046,.27,.27]} color="#efce99"/>
  </>;
  if(kind==='assist'||kind==='food')return <>
    <Box position={[0,0,0]} size={[.45,.29,.34]} color={kind==='assist'?'#284354':'#df4334'}/>
    <Box position={[0,.09,0]} size={[.46,.045,.35]} color="#ffce68"/>
    <Box position={[0,.17,0]} size={[.19,.05,.06]} color="#253537"/>
  </>;
  return <>
    <Box position={[0,0,0]} size={[.47,.31,.35]} color={kind==='express'?'#417ac4':'#cb8642'}/>
    <Box position={[0,0,0]} size={[.09,.314,.355]} color="#f2c483"/>
    <Box position={[.12,.159,0]} size={[.126,.009,.16]} color="#fffde8"/>
  </>;
}

function StrandedCar({target,route}){
  const {angle,width,side}=target;
  const x=target.x+4*Math.cos(angle)-Math.sin(angle)*(width+1.25)*side;
  const z=target.z+4*Math.sin(angle)+Math.cos(angle)*(width+1.25)*side;
  return <group position={[x,route.heightAt(x,z)+.03,z]} rotation-y={-angle}>
    <Box position={[0,.58,0]} size={[3.8,.62,1.68]} color="#24899c"/>
    <Box position={[.32,1.14,0]} size={[2.31,.6,1.52]} color="#273b48"/>
    <Box position={[.32,1.47,0]} size={[2.34,.08,1.56]} color="#268da3"/>
    <Box position={[-1.15,1.34,0]} rotation={[0,0,-1.08]} size={[1.04,.06,1.62]} color="#24899c"/>
    <Box position={[-1.43,.92,0]} size={[.79,.08,1.28]} color="#25313a"/>
    {[-1,1].map(side=><group key={side}>
      <Box position={[-1.91,.72,.59*side]} size={[.04,.16,.42]} color="#ffbd44"/>
      <Box position={[.36,1.16,.77*side]} size={[.1,.6,.05]} color="#24899c"/>
      {[-1.18,1.18].map(dx=><mesh key={dx} position={[dx,.33,.81*side]} rotation-x={Math.PI/2}>
        <cylinderGeometry args={[.33,.33,.2,16]}/><meshStandardMaterial color="#202529"/>
      </mesh>)}
    </group>)}
  </group>;
}

// The road circle is the 3 m precision bonus. The walking circle is the
// actual handoff radius. Both are centred on the coordinates used for scoring.
function JobBeacon({mission,car,route}){
  const group=useRef(),arrow=useRef(),ring=useRef(),fill=useRef();
  const handoff=!!(mission.recipient&&car.onFoot&&!car.onFoot.bike);
  const bay=mission.recipient&&!handoff;
  const {x,z}=handoff?mission.recipient:mission.target;
  const y=route.heightAt(x,z);
  const slopeX=(route.heightAt(x+3,z)-route.heightAt(x-3,z))/6;
  const slopeZ=(route.heightAt(x,z+3)-route.heightAt(x,z-3))/6;
  useFrame(({camera})=>{
    const pos=handoff?car.onFoot:careerPosition(car);
    const d=Math.hypot(pos.x-x,pos.z-z);
    group.current.visible=!mission.exchange&&d<160;
    if(!group.current.visible)return;
    const color=(bay?!parkingHint(car,mission.target):d<=3)?'#35f09d':'#ffca32';
    ring.current.color.set(color);
    fill.current.color.set(color);
    arrow.current.position.y=(handoff?2.5:3.25)+.13*Math.sin(performance.now()*.004);
    arrow.current.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
    arrow.current.scale.setScalar(Math.max(handoff ? .68 : 1,d/32));
  });
  return <group ref={group} position={[x,y+.12,z]}>
    <group rotation={[-Math.atan(slopeZ),0,Math.atan(slopeX)]}>
      {bay&&<group rotation-y={mission.target.yaw}>
        {[-1,1].map(side=><mesh key={side} position={[side*1.28,.02,0]}>
          <boxGeometry args={[.1,.03,6]}/><meshBasicMaterial color="#fff9cb"/>
        </mesh>)}
        <mesh position={[0,.03,0]}><boxGeometry args={[.24,.035,2.4]}/><meshBasicMaterial color="white"/></mesh>
        {[-1,1].map(side=><mesh key={side} rotation-y={side*.7} position={[side*.34,.03,-1]}>
          <boxGeometry args={[.24,.04,1.2]}/><meshBasicMaterial color="white"/>
        </mesh>)}
      </group>}
      <mesh rotation-x={-Math.PI/2}>
        <circleGeometry args={[2.83,64]}/>
        <meshBasicMaterial ref={fill} transparent opacity={.18} depthWrite={false} toneMapped={false}/>
      </mesh>
      <mesh rotation-x={-Math.PI/2}>
        <ringGeometry args={[2.83,3,64]}/>
        <meshBasicMaterial ref={ring} toneMapped={false}/>
      </mesh>
    </group>
    <group ref={arrow}>
      <mesh rotation-x={Math.PI}>
        <coneGeometry args={[.49,.65,12]}/><meshBasicMaterial color="#ffcb39" toneMapped={false}/>
      </mesh>
      <mesh position-y={.54}>
        <cylinderGeometry args={[.16,.16,.48,12]}/><meshBasicMaterial color="#ffcb39" toneMapped={false}/>
      </mesh>
      <Sign text={handoff?'NGƯỜI NHẬN':bay?'ĐỖ BÊN PHẢI':car.careerCycle?'DỪNG TẠI ĐÂY':'ĐỖ TẠI ĐÂY'} position={[0,1.19,0]}
        color="#113832" ink="#ffdf65" width={2.6} height={.68} fontSize={98} post={false}/>
    </group>
  </group>;
}

export function JobScene({mission,car,route}){
  const actor=useRef(),door=useRef(),box=useRef(),seat=useRef();
  const pose=useRef({}),trunk=useRef(),lid=useRef();
  const {taxi,pickup,target,exchange}=mission;
  const color=mission.kind==='vip'?'#343051':mission.kind==='assist'?'#eb852e':taxi?'#f06c74':pickup?'#167e91':'#a573d2';
  useFrame(()=>{
    const t=exchange?clamp((performance.now()-exchange.begin)/exchange.duration):0;
    if(mission.bulk)return;
    const {x,z,sign,corner,end,doorZ,length}=exchange??encounter(car,target,taxi);
    const smooth=v=>v*v*(3-2*v);
    const walk=taxi?smooth(clamp((pickup?t:1-t)/.68)):clamp(t/.55);
    const approach=clamp(walk/(taxi?1:.8));
    const finish=taxi?0:clamp((walk-.8)/.2);
    const ax=mix(mix(x,corner.x,approach),end.x,finish);
    const az=mix(mix(z,corner.z,approach),end.z,finish);
    const yaw=mission.recipient&&car.onFoot?Math.atan2(ax-car.onFoot.x,az-car.onFoot.z):
      taxi&&!pickup&&exchange?Math.atan2(x-end.x,z-end.z):
      walk<1 && exchange? Math.atan2(ax-(finish?end:corner).x,az-(finish?end:corner).z):
      Math.atan2(ax-car.x,az-car.z);
    const h=route.heightAt(ax,az),ground=route.heightAt(car.x,car.z);
    const sitting=taxi&&(pickup?t>.84:t<.16);
    actor.current.visible=!sitting;
    actor.current.position.set(ax,h+.04,az);
    actor.current.rotation.y=yaw+(taxi&&!pickup&&walk<1?Math.PI:0);
    const boarding=taxi?smooth(clamp((pickup?t-.68:.32-t)/.16)):0;
    if(boarding>0){
      const seatPoint=worldPoint(car,sign*.4,doorZ);
      actor.current.position.set(mix(ax,seatPoint.x,boarding),h-.22*boarding,mix(az,seatPoint.z,boarding));
    }
    Object.assign(pose.current,{moving:walk>0&&walk<1,distance:length*walk,
      waving:taxi&&pickup&&!exchange,carrying:!taxi&&(pickup?t<.78:t>.83)});
    if(car.careerCycle && taxi){
      seat.current.visible=door.current.visible=false;
      actor.current.visible=pickup;
      return;
    }
    if(taxi){
      seat.current.visible=sitting;
      const p=worldPoint(car,sign*.4,doorZ);
      seat.current.position.set(p.x,ground+.53,p.z);
      seat.current.rotation.y=car.yaw;
      door.current.visible=!!exchange;
      const hinge=worldPoint(car,sign*car.vehicle.body.halfWidth,doorZ-.58);
      door.current.position.set(hinge.x,ground+.69,hinge.z);
      const u=pickup?t:1-t;
      door.current.rotation.y=car.yaw+sign*1.05*Math.min(clamp((u-.53)/.15),clamp((1-u)/.15));
    }else{
      if(mission.recipient){
        trunk.current.visible=box.current.visible=false;
        pose.current.waving=!car.onFoot;
        if(car.onFoot?.givingAt!=null){
          const person=car.onFoot;
          const {advance,ratio,reach}=handoffPose(person,mission.recipient,performance.now());
          actor.current.position.set(mix(ax,person.x,ratio),mix(h,route.heightAt(person.x,person.z),ratio)+.04,mix(az,person.z,ratio));
          Object.assign(pose.current,{moving:advance>0&&reach===0,distance:advance,carrying:reach>0});
        }
        return;
      }
      const {open,inside,pivot,position,floor}=trunkPose(car,pickup,t);
      trunk.current.visible=open>0;
      trunk.current.position.set(pivot.x,ground+floor,pivot.z);
      trunk.current.rotation.y=car.yaw;
      lid.current.rotation.x=-open*1.96;
      // Keep the parcel behind the closed bodywork, including in cabin and mirror views.
      box.current.visible=inside<1;
      box.current.position.set(mix(ax-.36*Math.sin(yaw),position.x,inside),
        mix(h+1.12,ground+floor+.17,inside),mix(az-.36*Math.cos(yaw),position.z,inside));
      box.current.rotation.y=car.yaw;
    }
  });
  return <>
    {mission.kind==='assist'&&!pickup&&<StrandedCar target={target} route={route}/>}
    {!mission.bulk&&<group ref={actor}><WalkerModel color={color} index={taxi?2:pickup?0:3} state={()=>pose.current}/></group>}
    <JobBeacon mission={mission} car={car} route={route}/>
    {mission.bulk?null:taxi?<><group ref={door}>
      <Box position={[0,0,.47]} size={[.065,.63,.94]} color={car.vehicle.paint}/>
      <Box position={[0,.51,.47]} size={[.038,.42,.92]} color="#385460"/>
      <Box position={[0,.2,.77]} size={[.09,.045,.16]} color="#eee"/>
    </group>
    <group ref={seat}>
      <Box position={[0,.31,0]} size={[.36,.52,.24]} color={color}/>
      <DatHead position={[0,.733,0]} index={2}/>
      {[-1,1].map(side=><Box key={side} position={[side*.1,.05,-.18]} size={[.15,.14,.48]} color="#34333d"/>)}
    </group></>:<>
      <group ref={trunk} visible={false}>
        <Box position={[0,.344,0]} size={[1.18,.69,.044]} color="#111719"/>
        <Box position={[0,.032,.06]} size={[1.2,.065,.18]} color="#41464b"/>
        <group ref={lid} position={[0,.69,.034]}>
          <Box position={[0,-.33,0]} size={[1.19,.66,.054]} color={car.vehicle.paint}/>
          <Box position={[0,-.29,.031]} size={[1.04,.42,.02]} color="#263845"/>
          <Box position={[0,-.58,.037]} size={[.32,.04,.026]} color="#bbc7cd"/>
        </group>
      </group>
      <group ref={box}><Parcel kind={mission.kind}/></group>
    </>}
  </>;
}
