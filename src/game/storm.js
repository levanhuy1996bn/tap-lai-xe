// Seconds of active driving keep the sky, rain and sound on the same timeline.
export function stormAt(seconds){
  const cycle=Math.floor(seconds/31);
  const age=seconds-cycle*31-8-(cycle*13%11);
  const delay=1.6+(cycle*7%9)*.22;
  const flash=age<0?0:Math.min(1,age/.09)*Math.exp(-Math.max(0,age-.09)*4.7);
  const rumble=age-delay;
  const thunder=rumble<0?0:Math.min(1,rumble/.23)*Math.exp(-rumble*1.55);
  return {flash,thunder};
}

// A common rain envelope for the sky, road, streaks and sound.
export function rainStrength(t){
  return .68+.22*Math.sin(t*.19)+.1*Math.sin(t*.53);
}

export function windAt(t){
  // Integrated drift and its derivative keep streaks aligned as gusts vary.
  return {drift:2.8*t-2*Math.cos(.6*t)-.25*Math.cos(1.6*t),
    speed:2.8+1.2*Math.sin(.6*t)+.4*Math.sin(1.6*t)};
}

export function wipeAngle(phase){
  return -84+54*(1-Math.cos(2*Math.PI*Math.min(1,phase/.92)));
}

// Blade length and pivot must match the windshield SVG.
export function wipePass(x,y){
  for(const pivot of [340,785]){
    const dx=x-pivot,dy=480-y;
    const r=Math.hypot(dx,dy),angle=Math.atan2(dx,dy)*180/Math.PI;
    if(r>=98&&r<=371&&angle>=-84&&angle<=24)
      return .46*Math.acos(1-(angle+84)/54)/Math.PI;
  }
  return null;
}

export function beadOpacity(phase,pass){
  const elapsed=Math.min((phase-pass+1)%1,(phase-(.92-pass)+1)%1);
  return Math.min(.66,Math.max(0,elapsed-.045)*1.65);
}

// Simulation values in metres, not manufacturer wading limits.
export function rainLevel(level, raining, dt){
  return Math.max(0,Math.min(1,level+(raining?raining*dt/22:-dt/45)));
}
export function floodDepth(level){
  return .06+.26*level;
}
export function waterDrag(depth,vehicle,bike=false){
  const clearance=bike ? .10 : vehicle.commercial||vehicle.licence==='C1' ? .26 :
    ['xforce','mercedes-glc','vf3'].includes(vehicle.id) ? .21 : .14;
  return depth*(bike?2.3:1.5)+Math.max(0,depth-clearance)*4;
}
// World-space gusts projected onto the vehicle's right axis, in m/s.
export function crosswind(car){
  const rider=car.onFoot, speed=Math.abs(rider?rider.bike?.speed??0:car.speed);
  const load=Math.max(0,((car.rainLevel??0)-.45)/.55);
  if(!load||speed<1||rider?.bike?.side)return 0;
  const t=car.datClock,heading=(rider??car).yaw;
  const exposure=rider ? .36 :
    car.vehicle.commercial||car.vehicle.licence==='C1' ? .29 : .09;
  return exposure*load*Math.min(1,(speed-1)/(rider?5:14))*
    (windAt(t).speed-2.8)/1.6*Math.cos(heading+.65*Math.sin(.27*t));
}
export function drift(p,speed,dt){
  if(!speed)return;
  p.x+=Math.cos(p.yaw)*speed*dt;
  p.z-=Math.sin(p.yaw)*speed*dt;
}
export function sprayPower(speed,depth){
  return Math.min(1.5,Math.abs(speed)/19+depth*1.9);
}
