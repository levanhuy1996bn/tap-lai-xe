const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const mix=(a,b,t)=>a+(b-a)*t;

// Compact envelopes leave a pause between gestures and never snap at a cycle boundary.
export function idleMotion(out,time,seed,active,bag,waiting,dt){
  const phase=seed*2.39996;
  const t=(time+phase)%(14+2*Math.sin(phase));
  const gain=1-Math.exp(-10*dt);
  const pulse=(at,d)=>active&&Math.abs(t-at)<d?.5+.5*Math.cos(Math.PI*(t-at)/d):0;
  out.watch=mix(out.watch??0,pulse(2.1,1.5),gain);
  out.strap=mix(out.strap??0,bag?pulse(7.4,1.15):0,gain);
  out.scan=mix(out.scan??0,waiting?pulse(10.7,1.7):0,gain);
  out.shift=mix(out.shift??0,active?.032*Math.sin(time*.95+phase):0,gain);
  out.breath=mix(out.breath??0,active?.008*Math.sin(time*(1.95+.2*Math.cos(phase))+phase):0,gain);
  return out;
}

export function strideState(){
  return {speed:0,run:0,turn:0,phase:0,feet:[{},{}]};
}

// Grounded soles stay in world coordinates. Only a swinging leg follows
// the new heading, except when a pivot exceeds the anatomical reach.
export function advanceStride(state,x,z,yaw,dt,width=1,depth=1){
  const dx=x-state.x,dz=z-state.z;
  const distance=Math.hypot(dx,dz);
  const reset=!Number.isFinite(distance)||distance>1||dt>.25;
  const turn=reset?0:wrap(yaw-state.yaw);
  const elapsed=clamp(dt,.001,.1),gain=1-Math.exp(-13*elapsed);
  const travel=reset?0:distance+.16*Math.abs(turn);
  state.speed=reset?0:mix(state.speed,Math.min(7,travel/elapsed),gain);
  state.run=reset?0:mix(state.run,clamp((state.speed-1.9)/2,0,1),gain);
  state.turn=reset?0:mix(state.turn,clamp(turn/elapsed,-4,4),gain);
  const half=.27+.16*state.run;
  state.phase=reset?0:(state.phase+travel*Math.PI/(2*half))%(Math.PI*2);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=0;i<2;i++){
    const f=state.feet[i],side=i?1:-1;
    const angle=state.phase+(i?0:Math.PI);
    const contact=Math.cos(angle)>=0;
    const offset=side*.105*width;
    let along=half*Math.sin(angle)*clamp(state.speed/.6,0,1);
    const targetX=x+c*offset+s*along,targetZ=z-s*offset+c*along;
    if(!reset&&!contact&&state.speed>.18){
      // Blend out the previous support point during toe-off, including sharp pivots.
      if(f.contact){f.fromX=f.x;f.fromZ=f.z}
      const t=clamp(((angle+Math.PI*2)%(Math.PI*2)-Math.PI/2)/.85,0,1);
      const smooth=t*t*(3-2*t);
      f.x=mix(f.fromX??targetX,targetX,smooth);
      f.z=mix(f.fromZ??targetZ,targetZ,smooth);
      f.yaw+=wrap(yaw-f.yaw)*smooth;
    }else if(reset||!contact||!f.contact){
      f.x=targetX;f.z=targetZ;
      f.yaw=yaw;f.fromX=targetX;f.fromZ=targetZ;
    }else if(state.speed<.18){
      f.x=mix(f.x,targetX,gain);f.z=mix(f.z,targetZ,gain);
      f.yaw+=wrap(yaw-f.yaw)*gain;
    }
    const lateral=clamp(((f.x-x)*c-(f.z-z)*s)*side,.045*width,.23*width)*side;
    along=clamp((f.x-x)*s+(f.z-z)*c,-.47,.47);
    f.x=x+c*lateral+s*along;f.z=z-s*lateral+c*along;
    f.side=lateral/width;f.forward=along/depth;
    f.rotation=clamp(wrap(f.yaw-yaw),-.55,.55);
    f.lift=Math.max(0,-Math.cos(angle))*(.135+.115*state.run)*clamp(state.speed/.6,0,1);
    f.contact=contact;
  }
  Object.assign(state,{x,z,yaw});
  return state;
}
