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
