// Distances are measured along the direction of travel. Reserve enough room
// for a faster vehicle to close the gap during the lateral manoeuvre.
export function mergeClear(distance, speed, otherSpeed, wet) {
  const closing = distance > 0 ? speed - otherSpeed : otherSpeed - speed;
  return Math.abs(distance) > 10 + (wet ? 1.1 : .7) * (distance > 0 ? speed : otherSpeed)
    + Math.max(0, closing) * 3;
}

export function followingSpeed(room, leaderSpeed, visibility) {
  const decel = 3.65 * visibility;
  const reaction = 1.05 + (1 - visibility);
  // Compare stopping distances, including reaction time and the leader's motion.
  return Math.max(0, Math.sqrt((decel*reaction)**2 + Math.max(0,leaderSpeed)**2
    + 2*decel*Math.max(0,room)) - decel*reaction);
}

export function exitBlocked(bot, junction, queueAt) {
  const direction = bot.direction;
  const exit = direction > 0 ? junction.reverseStopAt ?? junction.at+7.7
    : junction.stopAt ?? junction.crossingAt-2.2;
  const size = bot.vehicle.body.rear - bot.vehicle.body.front;
  return (queueAt-exit)*direction < size+2;
}

// Test the swept path rather than just two sampled positions. A pedestrian
// can cross a narrow vehicle's lane entirely between those samples.
export function crossesLane({pose,ahead},target,halfWidth){
  const dx=(ahead?.x??pose.x)-pose.x,dz=(ahead?.z??pose.z)-pose.z;
  const x=target.x-pose.x,z=target.z-pose.z;
  const t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz||1)));
  return (x-t*dx)**2+(z-t*dz)**2<(halfWidth+.94)**2;
}

export function passingDistance(bot,leader,wet){
  const gap=(leader.at-bot.at)*bot.direction;
  const gain=bot.cruising-leader.speed;
  if(gain<=0)return Infinity;
  const seconds=(gap+bot.vehicle.body.rear-leader.vehicle.body.front+7)/gain+2;
  const minimum=leader.vehicle.kind==='car'?135:90;
  return Math.max(minimum,seconds*bot.cruising)*(wet?1.25:1);
}

// Avoid stop/go oscillation when the lead driver inches forward.
export function queueSpeed(bot,target,gap,clock){
  if(bot.speed<.15&&gap<.08)bot.waitingForSpace=true;
  if(bot.waitingForSpace){
    if(gap<.85)return 0;
    bot.waitingForSpace=false;
    bot.restartAt=clock+(bot.vehicle.kind==='motorcycle' ? .10 : .18);
  }
  return clock<(bot.restartAt??0)?0:target;
}

// Project the vehicle onto the pedestrian's route before the first step.
// Include reversing vehicles and a longer stopping margin on wet roads.
export function approachingCrosswalk(vehicle,start,end,wet){
  const speed=vehicle.speed;
  if(!Number.isFinite(speed)||Math.abs(speed)<.5||!Number.isFinite(vehicle.yaw))return false;
  const dx=end.x-start.x,dz=end.z-start.z;
  const length=Math.hypot(dx,dz);
  if(!length)return false;
  const x=vehicle.x-start.x,z=vehicle.z-start.z;
  const vx=-Math.sin(vehicle.yaw)*speed,vz=-Math.cos(vehicle.yaw)*speed;
  const closing=vx*dz-vz*dx;
  if(Math.abs(closing)<length*.5)return false;
  const t=(z*dx-x*dz)/closing;
  const body=vehicle.vehicle?.body;
  const nose=speed>0?-(body?.front??-2):body?.rear??1;
  if(t<0||t>(wet?2.25:1.65)+nose/Math.abs(speed))return false;
  const along=((x+vx*t)*dx+(z+vz*t)*dz)/length;
  const margin=(body?.halfWidth??1)+.5;
  return along>=-margin&&along<=length+margin;
}

// Only signal while a manoeuvre is still feasible. A new hazard resets the wait.
export function signalReady(bot,direction,clock){
  if(!direction){bot.intent=null;return false}
  if(bot.intent!==direction){
    bot.intent=direction;
    bot.signalSince=clock;
  }
  return clock-bot.signalSince>=.65;
}

// Spread a slow queue across the lane without crossing its outer edge.
export function motorcycleOffset(bot,room,wet){
  if(wet||bot.speed>=6||!Number.isFinite(bot.densityRank))return 0;
  return Math.min(room,.38)*(.35+.65*bot.densityRank)*Math.min(1,(6-bot.speed)/3);
}

// Resolve nearly simultaneous arrivals consistently on both side streets.
// The closer vehicle keeps priority once committed to the junction.
export function blockPriority(bot,other,forward,approaching){
  if(approaching<=0)return false;
  if(Math.abs(forward-approaching)>1.5)return forward<approaching;
  const since=bot.queuedAt??Infinity,otherSince=other.queuedAt??Infinity;
  return since===otherSince?bot.id<other.id:since<otherSince;
}

// Reserve the inner lane until the ambulance has cleared the rear bumper.
export function priorityNearby(bot,responders){
  return !bot.vehicle.emergency && responders.some(o=>{
    if(o.direction!==bot.direction||!o.active||o.crash||o.suspended)return false;
    const behind=(bot.at-o.at)*bot.direction;
    return behind>=-9&&behind<Math.max(38,4*o.speed);
  });
}

export function crossingSpeed(distance,visibility,rush){
  if(distance<0||distance>45)return Infinity;
  return Math.sqrt(((rush?5:6.5)*visibility)**2+4*visibility*Math.max(0,distance-6));
}
