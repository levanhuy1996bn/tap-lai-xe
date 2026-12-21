import {passengerMotion} from './game/street-life.js';
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { Box } from './yard.jsx';
import { WalkerModel } from './dat-people.jsx';
import { datHour } from './dat-clock.js';

export function WaitingArea({ place, session }) {
  const people = useRef(), arriving=useRef(), arrivalPose=useRef({});
  const bus = place.kind === 'station';
  const returnAt = useRef(0);
  const step = useRef({moving:false,distance:0});
  useFrame(()=>{
    const car = session.current;
    if (!people.current) return;
    if (Math.hypot(car.x-place.x,car.z-place.z)>140) {
      people.current.visible=arriving.current.visible=false;
      return;
    }
    const local=bus&&car.lastStop===place.id&&car.boardUntil>car.datClock;
    const boarding = local?car:car.datTraffic.find(bot=>bot.visible && bot.lastStop===place.id && bot.boardUntil>car.datClock);
    if (boarding) returnAt.current = boarding.boardUntil + 32;
    const elapsed = boarding ? car.datClock - boarding.boardUntil + (bus ? 5 : 3) : 0;
    const active=local||datHour(car)>=5 && datHour(car)<22;
    const duration=bus?5:3;
    const out=passengerMotion(elapsed,duration,true);
    const enter=passengerMotion(elapsed,duration,false);
    const lateral=boarding?Math.abs((boarding.x-place.x)*Math.sin(place.angle)-(boarding.z-place.z)*Math.cos(place.angle)):0;
    const distance=boarding?Math.max(.85,lateral-boarding.vehicle.body.halfWidth-.45):0;
    arriving.current.visible=active && !!boarding && (!local||car.boardingOut) && out.visible;
    arriving.current.position.set(1.12+.9*(1-out.progress),.05,.32+distance*out.progress);
    Object.assign(arrivalPose.current,{moving:out.moving,distance:distance*(1-out.progress)});
    step.current.moving=enter.moving;
    step.current.distance=distance*enter.progress;
    people.current.position.z=step.current.distance;
    people.current.visible=active && (!local||!car.boardingOut) && (boarding?enter.visible:car.datClock>=returnAt.current);
  });
  return <>
    {bus && <>
      <Box position={[0,2.36,0]} size={[3.6,.15,1.65]} color="#27749e"/>
      <Box position={[0,.48,-.46]} size={[2.85,.14,.46]} color="#cc8549"/>
      {[-1,1].map(side=><Box key={side} position={[side*1.45,1.16,-.46]} size={[.09,2.32,.09]} color="#334b63"/>)}
    </>}
    <group ref={arriving} visible={false}><WalkerModel festive color="#386594" index={3} state={()=>arrivalPose.current}/></group>
    <group ref={people}>
      <group position={[-.76,.06,.37]} rotation-y={Math.PI}><WalkerModel festive color="#c14e45" index={2} state={()=>step.current}/></group>
      {bus && <group position={[.85,.06,.39]} rotation-y={Math.PI}><WalkerModel festive color="#efaa42" index={1} state={()=>step.current}/></group>}
    </group>
  </>;
}

export function OutdoorLife({route, session}) {
  const wings = useRef(), leaves = useRef();
  const dummy = useMemo(()=>new Object3D(),[]);
  const trees = useMemo(()=>route.objects.filter(o=>o.kind==='tree' && !o.cactus),[route]);
  const reduced = useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
  useFrame(()=>{
    if (reduced || !wings.current) return;
    const car = session.current, t=car.datClock, hour=datHour(car);
    const day = hour>=5.5 && hour<18.7;
    wings.current.visible = day && !['rain','snow'].includes(car.drivingWeather);
    if (wings.current.visible) {
      const ground = route.heightAt(car.x,car.z);
      for (let i=0;i<8;i++) {
        const a=t*.16+i*.043, x=car.x+Math.cos(a)*34, z=car.z+Math.sin(a)*42;
        const flap=.28+.68*Math.sin(t*6.5+i);
        for (let side=0;side<2;side++) {
          const sign=side?1:-1;
          dummy.position.set(x+sign*.3*Math.cos(a)*Math.cos(flap),ground+13+(i%3)*1.2+.3*Math.sin(flap),
            z+sign*.3*Math.sin(a)*Math.cos(flap));
          dummy.rotation.set(0,-a,sign*flap,'YXZ');
          dummy.updateMatrix();
          wings.current.setMatrixAt(i*2+side,dummy.matrix);
        }
      }
      wings.current.instanceMatrix.needsUpdate=true;
    }
    let count=0;
    if (day && car.drivingWeather!=='snow' && car.trafficQuality!=='low') {
      for (const tree of trees) {
        if (Math.abs(tree.x-car.x)>38 || Math.abs(tree.z-car.z)>38) continue;
        const ground = route.heightAt(tree.x,tree.z);
        for(let i=0;i<3;i++) {
          const phase=(t*.24+i*.33+Math.abs(tree.x*.2))%1;
          dummy.position.set(tree.x+phase*2+Math.sin(phase*7+i),ground+(1-phase)*3.3,tree.z+Math.cos(t+i));
          dummy.rotation.set(t*2+i,phase*5,t+i);
          dummy.updateMatrix();
          leaves.current.setMatrixAt(count++,dummy.matrix);
        }
        if(count>=60) break;
      }
    }
    leaves.current.count=count;
    leaves.current.instanceMatrix.needsUpdate=true;
  });
  if (reduced) return null;
  return <>
    <instancedMesh ref={wings} args={[null,null,16]} frustumCulled={false}>
      <boxGeometry args={[.62,.045,.14]}/><meshBasicMaterial color="#354450"/>
    </instancedMesh>
    <instancedMesh ref={leaves} args={[null,null,60]} frustumCulled={false}>
      <octahedronGeometry args={[.095]}/><meshStandardMaterial color="#e8ac42" flatShading/>
    </instancedMesh>
  </>;
}
