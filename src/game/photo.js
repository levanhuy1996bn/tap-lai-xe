import {datHour,setWorldHour} from '../dat-clock.js';

export function photoDefaults(car,weather){
  const length=car.careerCycle||car.onFoot?2:car.vehicle.body.rear-car.vehicle.body.front;
  return {orbit:145,height:Math.min(6,1+length*.23),distance:Math.max(5,length*1.65),
    roll:0,ratio:0,pan:0,lift:0,fov:44,focus:0,blur:3,hour:Math.floor(datHour(car)),weather};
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
  const target=p.group??car.onFoot??car;
  const yaw=target.yaw;
  const offset=car.careerCycle||car.onFoot?0:(car.vehicle.body.front+car.vehicle.body.rear)/2;
  const angle=yaw+p.orbit*Math.PI/180;
  const x=target.x+Math.sin(yaw)*offset+Math.cos(angle)*p.pan;
  const z=target.z+Math.cos(yaw)*offset-Math.sin(angle)*p.pan;
  const base=ground(target.x,target.z);
  const y=base+(car.vehicle.commercial&&!car.careerCycle&&!car.onFoot?1.52:.85)+p.lift;
  const cx=x+Math.sin(angle)*p.distance,cz=z+Math.cos(angle)*p.distance;
  const cy=Math.max(base+p.height,ground(cx,cz)+.18);
  return {eye:[cx,cy,cz],target:[x,y,z],focus:Math.max(.3,Math.hypot(p.distance,cy-y)+p.focus)};
}

export const compositions={
  portrait:['Chân dung xe',144,.22,1.55,42,0],
  low:['Sát mặt đường',219,.09,1.3,51,-4],
  profile:['Ngang thân xe',90,.29,2.1,34,0],
  aerial:['Từ trên cao',24,1.95,1.1,46,0],
  tail:['Bám đuôi',-32,.38,1.7,40,3]
};
export function composePhoto(car,p,id){
  const [,angle,h,d,fov,roll]=compositions[id];
  const length=car.careerCycle||car.onFoot?2:car.vehicle.body.rear-car.vehicle.body.front;
  return {...p,orbit:(angle+360)%360,height:Math.min(12,Math.max(.25,length*h)),
    distance:Math.min(32,Math.max(3,length*d)),pan:0,lift:0,focus:0,fov,roll};
}
export function photoCrop(w,h,ratio){
  const width=ratio?Math.max(1,Math.round(Math.min(w,h*ratio))):w;
  const height=ratio?Math.max(1,Math.round(Math.min(h,w/ratio))):h;
  return [Math.floor((w-width)/2),Math.floor((h-height)/2),width,height];
}
