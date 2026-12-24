const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function entryGeometry(v){
  const [x,y,z]=v.eye;
  const length=clamp(v.wheelbase*.42,.8,1.28);
  const floor=clamp(y-1.18,.23,1.42);
  return {seat:[x,y-.65,z],hinge:clamp(z-.64*length,v.body.front+.1,v.body.rear-length),
    length,floor,width:v.body.halfWidth,roof:y+.14,drop:clamp(1.74-y,.09,.38)};
}
export function driverPose(v,steer,braking){
  const rim=clamp(v.body.halfWidth*.188,.157,.216);
  const yaw=clamp(steer/(v.steerLimit||.63),-1,1)*1.14;
  const pedal=clamp(braking,0,1);
  const hand=side=>{
    const lift=side*rim*Math.sin(yaw);
    return [side*rim*Math.cos(yaw),-.24+lift*Math.cos(.28),-.47-lift*Math.sin(.28)];
  };
  return {rim,yaw,hands:[hand(-1),hand(1)],foot:[.11-.068*pedal,-.97-.047*pedal,-.57-.09*pedal]};
}
export function taxiMotion(state,taxi,dt){
  const {pose}=taxi;
  const elapsed=clamp(dt,.001,.12);
  const gain=1-Math.exp(-10*elapsed);
  const dx=pose.x-(state.x??pose.x),dz=pose.z-(state.z??pose.z);
  const delta=pose.yaw-(state.yaw??pose.yaw);
  const meters=Math.hypot(dx,dz);
  const speed=meters>3?0:clamp(meters/elapsed,0,18);
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  const accel=clamp((speed-(state.speed??speed))/elapsed,-7,4);
  const steer=speed>.3?clamp(-turn*2.65/Math.max(.1,meters),-.57,.57):0;
  state.steer=(state.steer??0)*(1-gain)+steer*gain;
  state.pitch=(state.pitch??0)*(1-gain)-accel*.006*gain;
  state.roll=(state.roll??0)*(1-gain)+clamp(turn*speed/elapsed*.007,-.065,.065)*gain;
  state.travel=(state.travel??0)+(meters>3?0:meters);
  state.brake=accel<-.45||speed<.05;
  Object.assign(state,{speed,x:pose.x,z:pose.z,yaw:pose.yaw});
  return state;
}
