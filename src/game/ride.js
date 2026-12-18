import {specialistFor} from './special-career.js';
// Approximate operating weights for gameplay. Vehicle acceleration already
// includes motor output, so only apply a small residual inertia correction.
const kilograms={vf3:900,vf5:1250,electric:1250,manual:1170,xforce:1500,
  'bmw-330i':1620,'mercedes-glc':1910,'truck-c1':3900,'isuzu-nqr':4900,
  'volvo-fh-container':15500,coach:11500,minibus:3200,tipper:8600,'dat-bus':9500};
export function operatingMass(v){
  const spec=specialistFor(v.id);
  if(spec)return spec.mass;
  if(v.kind==='bicycle')return 95;
  if(v.kind==='motorcycle')return 210;
  if(v.serviceBus)return 9500;
  return kilograms[v.id]??(v.commercial||v.licence==='C1'||v.wheelbase>3.4?4500:1500);
}
export const inertiaFactor=v=>Math.max(.91,Math.min(1.05,(1500/operatingMass(v))**.075));

// Steering response at cruising speed, body compliance and spring frequency.
// Low-speed steering lock is still defined by the vehicle geometry.
const profiles={
  sedan:{steering:1,sway:.86,rate:16},
  suv:{steering:.95,sway:1.08,rate:13},
  electric:{steering:.98,sway:.78,rate:15},
  truck:{steering:.88,sway:1,rate:10},
  bus:{steering:.82,sway:1.12,rate:8.8}
};
export function rideProfile(v){
  if(v.serviceBus||v.id==='coach'||v.id==='minibus')return profiles.bus;
  if(v.commercial||v.licence==='C1')return profiles.truck;
  if(v.motor==='electric')return profiles.electric;
  return v.id==='xforce'||v.id==='mercedes-glc'?profiles.suv:profiles.sedan;
}

// Local X follows the street, Z crosses it. The scene and tyre samples use
// the same centre and radii, even when the vehicle approaches in reverse.
export function roadFeature(event){
  if(!event.stop)return null;
  const {x,z,angle}=event.stop;
  const c=Math.cos(angle),s=Math.sin(angle);
  if(event.kind==='school')return {x,z,c,s,angle,length:.85,width:3.4,height:.075};
  if(event.kind==='works')return {x:x-6*c-1.6*s,z:z-6*s+1.6*c,c,s,angle,length:.68,width:.49,height:-.065};
  return null;
}
export function roadOffset(feature,x,z){
  const dx=x-feature.x,dz=z-feature.z;
  const u=(dx*feature.c+dz*feature.s)/feature.length;
  const v=(dz*feature.c-dx*feature.s)/feature.width;
  const r=feature.height>0?Math.max(u*u,Math.abs(v)**12):u*u+v*v;
  return feature.height*Math.max(0,1-r)**2;
}
export function nearbyFeature(car){
  if(!car.streetEvents?.length)return null;
  const reach=car.vehicle.wheelbase+5;
  for(const e of car.streetEvents){
    const f=e.feature;
    if(f&&Math.abs(f.x-car.x)<reach&&Math.abs(f.z-car.z)<reach)return f;
  }
  return null;
}

// Project the bicycle-model steering angle onto the two front contact patches.
export function axleAngle(steer,wheelbase,x){
  const tangent=Math.tan(steer);
  return Math.atan2(wheelbase*tangent,wheelbase-x*tangent);
}

// The axle centre is the travel reference. Inside wheels cover less ground.
// A mechanical parking brake locks the rear axle independently of ABS.
export function rollingDistance(delta,curvature,tire,brakingSlip,locked){
  if(locked&&!tire.front)return 0;
  const path=Math.hypot(1-curvature*tire.x,curvature*tire.z);
  return delta*path*(1-brakingSlip);
}

export function emission(car,weather){
  if(car.onFoot||car.careerCycle||car.done)return null;
  const speed=Math.abs(car.speed);
  if(car.waterDepth>0&&speed>1)return 'spray';
  if(speed>4&&(weather==='rain'||car.roadWet>.45||weather==='snow'))return 'spray';
  if(speed>3&&['grass','trail'].includes(car.roadSurface))return 'dust';
  if(car.engineOn&&car.vehicle.motor!=='electric'&&speed<2)return 'exhaust';
  return null;
}

// Filter the chase rig, not the vehicle pose. Keep lag bounded on hairpins
// and reset after teleports, mount changes or long gaps between frames.
export function chasePose(state,car,ground,dt){
  const reset=state.car!==car||dt>.2||Math.hypot(car.x-state.x,car.z-state.z)>6;
  const turn=reset?0:Math.atan2(Math.sin(state.yaw-car.yaw),Math.cos(state.yaw-car.yaw));
  const speed=Math.min(1,Math.abs(car.speed)/12);
  state.yaw=car.yaw+Math.max(-.12,Math.min(.12,turn*Math.exp(-dt*(24-14*speed))));
  const smooth=(prev,value)=>reset?value:value+Math.max(-.18,Math.min(.18,(prev-value)*Math.exp(-dt*12)));
  state.ground=smooth(state.ground,ground);
  state.x=car.x;state.z=car.z;state.car=car;
  return state;
}
