import {datHour,setWorldHour} from '../dat-clock.js';

export function photoDefaults(car,weather){
  const length=car.careerCycle?2:car.vehicle.body.rear-car.vehicle.body.front;
  return {orbit:145,height:Math.min(6,1+length*.23),distance:Math.max(5,length*1.65),
    pan:0,lift:0,fov:44,focus:0,blur:3,hour:Math.floor(datHour(car)),weather};
}

// Keep preview-only changes on a separate snapshot of the driving session.
export function photoSession(car,photo){
  const visual={...car};
  setWorldHour(visual,photo.hour);
  visual.drivingWeather=photo.weather;
  visual.roadWet=photo.weather==='rain'?1:0;
  visual.photo=true;
  return {current:visual};
}

export function photoPose(car,p,ground){
  const target=car.careerCycle&&car.onFoot?car.onFoot:car;
  const yaw=target.yaw;
  const offset=car.careerCycle?0:(car.vehicle.body.front+car.vehicle.body.rear)/2;
  const angle=yaw+p.orbit*Math.PI/180;
  const x=target.x+Math.sin(yaw)*offset+Math.cos(angle)*p.pan;
  const z=target.z+Math.cos(yaw)*offset-Math.sin(angle)*p.pan;
  const base=ground(target.x,target.z);
  const y=base+(car.vehicle.commercial&&!car.careerCycle?1.52:.85)+p.lift;
  const cx=x+Math.sin(angle)*p.distance,cz=z+Math.cos(angle)*p.distance;
  const cy=Math.max(base+p.height,ground(cx,cz)+.18);
  return {eye:[cx,cy,cz],target:[x,y,z],focus:Math.max(.3,Math.hypot(p.distance,cy-y)+p.focus)};
}
