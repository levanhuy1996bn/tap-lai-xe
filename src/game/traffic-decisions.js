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
