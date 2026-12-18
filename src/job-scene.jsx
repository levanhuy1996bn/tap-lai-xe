import {Matrix4} from 'three';
import {Hose} from './emergency.jsx';
import {onPavement,pavementLift} from './game/road-joins.js';
import {deliveryPose} from './game/delivery-scene.js';
import {outfits} from './game/outfits.js';
import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {WalkerModel,DatHead} from './dat-people.jsx';
import {Box,Sign} from './yard.jsx';
import {trunkPose} from './game/trunk.js';
import {passengerFrame,passengerPath} from './game/boarding.js';
import {worldPoint} from './driving.js';

import {recipient,careerPosition,parkingHint,handoffPose} from './game/career.js';
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,t)=>a+(b-a)*t;
export function encounter(car,target,taxi){
  const {x,z}=recipient(target);
  if(taxi)return passengerPath(car,{x,z});
  if(car.vehicle.id==='tipper'){
    const end=worldPoint(car,0,-.66);
    return {x,z,end,duration:2200};
  }
  const sign=(x-car.x)*Math.cos(car.yaw)-(z-car.z)*Math.sin(car.yaw)<0?-1:1;
  const doorZ=car.vehicle.body.rear+1.14;
  const end=worldPoint(car,sign*.21,doorZ);
  const corner=worldPoint(car,sign*(car.vehicle.body.halfWidth+.47),doorZ);
  const length=Math.hypot(x-corner.x,z-corner.z)+Math.hypot(corner.x-end.x,corner.z-end.z);
  return {x,z,sign,corner,end,doorZ,length,duration:2650+length*410};
}

export function Parcel({kind}){
  if(kind==='mechanic'||kind==='fire')return <>
    <Box size={[.43,.25,.29]} color={kind==='fire'?'#c82926':'#edaa22'}/>
    <Box position={[0,.04,0]} size={[.44,.04,.30]} color="#252e3c"/>
    <Box position={[0,.15,0]} size={[.18,.06,.05]} color="#313941"/>
    <Box position={[0,0,.15]} size={[.09,.08,.015]} color="#e6ebe9"/>
  </>;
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

export function incidentView(target){
  const {angle,width,side}=target;
  const x=target.x+4*Math.cos(angle)-Math.sin(angle)*(width+1.25)*side;
  const z=target.z+4*Math.sin(angle)+Math.cos(angle)*(width+1.25)*side;
  return {x,z,eyeX:x-3*Math.cos(angle)+5*side*Math.sin(angle),
    eyeZ:z-3*Math.sin(angle)-5*side*Math.cos(angle)};
}

function Incident({mission,route,car}){
  const {target,exchange,kind}=mission;
  const flames=useRef(),spray=useRef(),wheel=useRef();
  const matrix=React.useMemo(()=>new Matrix4(),[]);
  useFrame(({clock})=>{
    const t=exchange?clamp((performance.now()-exchange.begin)/exchange.duration):0;
    if(flames.current)flames.current.scale.y=(1-clamp((t-.35)/.6))*(1+.14*Math.sin(clock.elapsedTime*14));
    if(spray.current){
      spray.current.visible=t>.06&&t<.96;
      if(spray.current.visible)for(let i=0;i<36;i++){
        const u=(t*6+i/36)%1;
        matrix.makeTranslation(-3*(1-u)+Math.sin(i*7)*u*.42,1.24+1.7*u-2.1*u*u+Math.sin(i)*.11,-side*1.3*(1-u));
        spray.current.setMatrixAt(i,matrix);
      }
      spray.current.instanceMatrix.needsUpdate=true;
    }
    if(wheel.current){
      wheel.current.position.y=.33;
      wheel.current.position.x=-1.18-.85*(1-clamp(t*2));
      wheel.current.position.z=-side*(.85+.47*(1-clamp((t-.5)*3)));
      wheel.current.scale.y=exchange?1:.73;
      if(!exchange)wheel.current.position.set(-1.18,.24,-side*.85);
      wheel.current.rotation.z=t*Math.PI*4;
    }
  });
  const {angle,side}=target;
  const {x,z}=incidentView(target);
  return <group position={[x,route.heightAt(x,z)+.03,z]} rotation-y={-angle}>
    {kind==='fire'?<>
      <Box position={[0,.36,0]} size={[1.6,.72,1.1]} color="#49362f"/>
      {exchange&&<Hose car={car} origin={{x,z}} angle={angle} side={side} route={route}/>}
      {exchange&&<instancedMesh ref={spray} args={[null,null,36]} frustumCulled={false}>
        <sphereGeometry args={[.076,6,5]}/><meshBasicMaterial color="#a7edff"/>
      </instancedMesh>}
      <group ref={flames} position-y={.68}>
        {[-1,0,1].map(i=><group key={i} position-x={i*.45}>
          <mesh position-y={.76}><coneGeometry args={[.48,1.9-i*i*.5,8]}/><meshBasicMaterial color="#f4511b"/></mesh>
          <mesh position={[0,.44,-side*.24]}><coneGeometry args={[.39,1.14,7]}/><meshBasicMaterial color="#ffcf44"/></mesh>
        </group>)}
      </group>
    </>:<>
      <StrandedCar repair={kind==='mechanic'} side={side}/>
      {kind==='mechanic'&&<group ref={wheel} position={[-1.18,.2,-side*.85]}>
        <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[.33,.33,.23,16]} /><meshStandardMaterial color="#202529" /></mesh>
        <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[.19,.19,.25,12]}/><meshStandardMaterial color="#5a636b"/></mesh>
        <Box position={[0,0,0]} size={[.32,.08,.28]} color="#adbcc5"/>
      </group>}
    </>}
  </group>;
}

function StrandedCar({repair,side:curb}){
  return <group>
    <Box position={[0,.58,0]} size={[3.8,.62,1.68]} color="#24899c"/>
    <Box position={[.32,1.14,0]} size={[2.31,.6,1.52]} color="#273b48"/>
    <Box position={[.32,1.47,0]} size={[2.34,.08,1.56]} color="#268da3"/>
    <Box position={[-1.15,1.34,0]} rotation={[0,0,-1.08]} size={[1.04,.06,1.62]} color="#24899c"/>
    <Box position={[-1.43,.92,0]} size={[.79,.08,1.28]} color="#25313a"/>
    {[-1,1].map(side=><group key={side}>
      <Box position={[-1.91,.72,.59*side]} size={[.04,.16,.42]} color="#ffbd44"/>
      <Box position={[.36,1.16,.77*side]} size={[.1,.6,.05]} color="#24899c"/>
      {[-1.18,1.18].map(dx=>repair&&dx<0&&side===-curb?null:<mesh key={dx} position={[dx,.33,.81*side]} rotation-x={Math.PI/2}>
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
  const bay=mission.boarding||mission.recipient&&!handoff;
  const {x,z}=handoff?mission.recipient:mission.target;
  const y=route.heightAt(x,z);
  const slopeX=(route.heightAt(x+3,z)-route.heightAt(x-3,z))/6;
  const slopeZ=(route.heightAt(x,z+3)-route.heightAt(x,z-3))/6;
  useFrame(({camera})=>{
    const pos=handoff?car.onFoot:careerPosition(car);
    const d=Math.hypot(pos.x-x,pos.z-z);
    group.current.visible=!mission.exchange&&d<160;
    if(!group.current.visible)return;
    const color=(bay?!parkingHint(pos,mission.target):d<=3)?'#35f09d':'#ffca32';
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
  if(mission.kind==='ambulance')return <JobBeacon mission={mission} car={car} route={route}/>;
  return <StandardJobScene mission={mission} car={car} route={route}/>;
}

function StandardJobScene({mission,car,route}){
  const opening=useRef(),actor=useRef(),door=useRef(),box=useRef(),seat=useRef();
  const pose=useRef({}),trunk=useRef(),lid=useRef();
  const {taxi,pickup,target,exchange}=mission;
  const color=mission.npc?.color??(mission.kind==='vip'?'#343051':mission.kind==='assist'?'#eb852e':taxi?'#f06c74':pickup?'#167e91':'#a573d2');
  useFrame(()=>{
    const t=exchange?clamp((performance.now()-exchange.begin)/exchange.duration):0;
    if(mission.bulk)return;
    const ground=route.heightAt(car.x,car.z);
    if(exchange?.incident){
      actor.current.visible=trunk.current.visible=box.current.visible=false;
      return;
    }
    if(taxi){
      const path=exchange??encounter(car,target,true);
      const {sign,doorZ,bus}=path;
      const frame=passengerFrame(car,path,t,pickup);
      const {x,z,yaw,open,bend,reach,step,moving,travel}=frame;
      actor.current.visible=!frame.seated&&!(mission.pickupAt>Date.now());
      actor.current.position.set(x,route.heightAt(x,z)+frame.lift,z);
      actor.current.rotation.y=yaw;
      Object.assign(pose.current,{moving,distance:travel,waving:pickup&&!exchange,
        boarding:{bend,reach,step,sign}});
      seat.current.visible=frame.seated&&!car.careerCycle;
      const p=worldPoint(car,sign*.4,doorZ);
      seat.current.position.set(p.x,ground+(bus?1.08:.53),p.z);
      seat.current.rotation.y=car.yaw;
      door.current.visible=opening.current.visible=open>0;
      if(open>0){
        const side=sign*(car.vehicle.body.halfWidth+.085);
        const hinge=worldPoint(car,side+(bus?.09:0),doorZ-.47+(bus?open*.98:0));
        const gap=worldPoint(car,side,doorZ);
        door.current.position.set(hinge.x,ground+(bus?.84:.69),hinge.z);
        door.current.rotation.y=car.yaw+(bus?0:sign*1.12*open);
        door.current.scale.y=bus?1.55:1;
        opening.current.position.set(gap.x,ground+(bus?1.28:.92),gap.z);
        opening.current.rotation.y=car.yaw;
        opening.current.scale.set(1,bus?1.86:1.08,open);
      }
    }else{
      const {x,z,corner,end,length}=exchange??encounter(car,target,false);
      const walk=clamp(t/.55),approach=clamp(walk/.8),finish=clamp((walk-.8)/.2);
      const ax=mix(mix(x,corner.x,approach),end.x,finish);
      const az=mix(mix(z,corner.z,approach),end.z,finish);
      const yaw=mission.recipient&&car.onFoot?Math.atan2(ax-car.onFoot.x,az-car.onFoot.z):
        walk<1&&exchange?Math.atan2(ax-(finish?end:corner).x,az-(finish?end:corner).z):
        Math.atan2(ax-car.x,az-car.z);
      const h=route.heightAt(ax,az);
      actor.current.visible=true;
      actor.current.position.set(ax,h+.04,az);
      actor.current.rotation.y=yaw;
      Object.assign(pose.current,{moving:walk>0&&walk<1,distance:length*walk,boarding:null,
        waving:false,carrying:pickup?t<.78:t>.83});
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
    {['assist','mechanic','fire'].includes(mission.kind)&&!pickup&&<Incident mission={mission} car={car} route={route}/>}
    {!mission.bulk&&<group ref={actor}><WalkerModel color={color} index={mission.npc?.id??(taxi?2:pickup?0:3)} state={()=>pose.current}/></group>}
    <JobBeacon mission={mission} car={car} route={route}/>
    {mission.bulk?null:taxi?<><group ref={opening} visible={false}>
      <Box position={[0,0,0]} size={[.022,1,.95]} color="#111922"/>
      <Box position={[0,-.48,0]} size={[.13,.035,.91]} color="#78828a"/>
    </group><group ref={door} visible={false}>
      <Box position={[0,0,.47]} size={[.065,.63,.94]} color={car.vehicle.paint}/>
      <Box position={[0,.51,.47]} size={[.038,.42,.92]} color="#385460"/>
      <Box position={[0,.2,.77]} size={[.09,.045,.16]} color="#eee"/>
    </group>
    <group ref={seat}>
      <Box position={[0,.31,0]} size={[.36,.52,.24]} color={color}/>
      <DatHead position={[0,.733,0]} index={mission.npc?.id??2}/>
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

export function DeliveryScene({mission,route,person,outfit}){
  const courier=useRef(),parcel=useRef(),sender=useRef({carrying:true}),receiver=useRef({});
  const e=mission.exchange;
  const kerb=route.kerbs.find(k=>Math.abs(k.x-e.x)<3&&Math.abs(k.z-e.z)<3&&onPavement(k,e));
  const lift=kerb?pavementLift(kerb,e):.035;
  const elapsed=useRef(0);
  useFrame((_,delta)=>{
    if(elapsed.current>=e.duration)return;
    elapsed.current+=Math.min(delta,.1)*1000;
    const t=elapsed.current/e.duration;
    if(t>=1)e.finish();
    const pose=deliveryPose(t,e.collect);
    courier.current.rotation.y=pose.turn;
    parcel.current.position.set(pose.x,pose.y,pose.z);
    parcel.current.rotation.y=pose.turn;
    Object.assign(sender.current,{reach:pose.reach,carrying:t<.72,bend:.09*(1-Math.min(1,t*7))*Number(!!e.collect)});
    Object.assign(receiver.current,{reach:pose.receive,carrying:t>.38,nod:pose.nod});
  });
  return <group position={[e.x,route.heightAt(e.x,e.z)+lift,e.z]} rotation-y={e.yaw}>
    <group ref={courier}><WalkerModel color={outfits[outfit][1]} index={outfit} look={person.look}
      visual={sender} state={()=>sender.current}/></group>
    <group position-z={-1.16} rotation-y={Math.PI}><WalkerModel color="#a573d2" index={3}
      visual={receiver} state={()=>receiver.current}/></group>
    <group ref={parcel}><Parcel kind={mission.kind}/></group>
  </group>;
}
