import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {SPECIAL_VEHICLES} from './vehicles.js';
import {SpecialBody} from './special-vehicle.jsx';
import {workFraction} from './game/site-operations.js';

// The site machines share the showroom's articulated implements. The rear
// axle follows a measured straight pass, with positive travel along local Z.
export default function SiteMachine({model,car,action,start,length,height=0}){
  const vehicle=SPECIAL_VEHICLES.find(v=>v.special===model);
  const rig=useRef(),wheels=useRef([]),steer=useRef([]),signals=useRef({});
  const state=useRef({travel:0,datClock:0,toolActive:false});
  useFrame(()=>{
    const t=workFraction(car,action);
    const distance=length*t;
    const bot=state.current;
    bot.travel=distance;
    // The tractor's toggle raises the tines for transit.
    bot.toolActive=model==='tractor'?t===0||t===1:t>0&&t<1;
    bot.datClock=t*5;
    rig.current.position.z=start+distance;
    for(let i=0;i<wheels.current.length;i++){
      const wheel=wheels.current[i];
      if(wheel)wheel.rotation.x=-distance/(vehicle.wheelRadius*(model==='tractor'&&vehicle.tires[i].front ? .72 : 1));
    }
  });
  return <group ref={rig} rotation-y={Math.PI} position-y={height}>
    <SpecialBody vehicle={vehicle} frontWheels={steer} spinningWheels={wheels} signals={signals} session={state}/>
  </group>;
}
