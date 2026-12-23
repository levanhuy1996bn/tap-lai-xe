// Hide outdoor draws only when both the lens and walker are behind closed doors.
// Orbiting outside, opening a door or taking a photo restores the full scene.
export function enclosedNave(car,eye){
  const c=car.parish,p=car.onFoot;
  if(!c||!p||car.photo||c.open>0)return false;
  return Math.abs(p.x-c.x)<c.width&&p.z<c.z-2&&p.z>c.z-22&&
    Math.abs(eye.x-c.x)<c.width-.25&&eye.z<c.z-.35&&eye.z>c.z-21.8&&eye.y<c.y+6;
}

export function easeAngle(current,target,rate,dt){
  const d=target-current;
  return current+Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-rate*dt));
}

// Only the nave is occluded. Keep walkers approaching the threshold and
// vehicles in the courtyard, including during the transition into a service.
export function behindClosedDoors(site,car,eye){
  const p=car.onFoot??car;
  return !car.photo&&site.open===0&&p.z>site.z+2&&eye.z>site.z+2&&
    eye.y<site.y+6&&Math.abs(eye.x-site.x)<site.width;
}

// Project the rear garden's bounds onto a solid wall. When the doors open,
// use the uninterrupted rear wall at z=-22 (see church-model.js).
// The nearest corner is 34 m behind the threshold.
export function shrineOccluded(site,eye,photo){
  const x=Math.abs(eye.x-site.x),y=eye.y-site.y,z=eye.z-site.z;
  if(photo||z<2||y<0||x>=site.width-.5)return false;
  const style=site.style??site.id;
  const eaves=style==='anh-sao'?12:style==='thien-an'?6:7;
  const t=(z+(site.open>0?22:0))/(z+34);
  return x+Math.max(0,8-x)*t<site.width-.5&&y+Math.max(0,11-y)*t<eaves-.4;
}
