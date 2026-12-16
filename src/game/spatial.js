// Transform world metres into Web Audio's listener frame (forward is -Z).
export function nearbySounds(car,limit=4){
  const ear=car.onFoot??car;
  const yaw=car.soundYaw??ear.yaw??0;
  const c=Math.cos(yaw),s=Math.sin(yaw),sources=[];
  for(const lane of [car.datTraffic,car.blockCars]){
    if(!lane)continue;
    for(const bot of lane){
      if(!bot.visible||bot.active===false||bot.crash||!bot.vehicle)continue;
      const dx=bot.x-ear.x,dz=bot.z-ear.z,d=Math.hypot(dx,dz);
      if(!(d<52))continue;
      const vehicle=bot.vehicle,speed=Math.abs(bot.speed??0);
      const bike=vehicle.kind==='motorcycle',electric=vehicle.motor==='electric';
      if(vehicle.kind==='bicycle'||(electric&&speed<.2))continue;
      const heavy=vehicle.commercial||vehicle.wheelbase>3.4;
      const heading=bot.yaw??0;
      const along=(dx*Math.sin(heading)+dz*Math.cos(heading))*speed;
      const listener=car.onFoot?0:(car.speed??0)*(dx*Math.sin(car.yaw)+dz*Math.cos(car.yaw));
      const closing=Math.max(-45,Math.min(45,(along-listener)/Math.max(1,d)));
      const pitch=(electric?270+speed*12:bike?91+speed*6:heavy?42+speed*2:58+speed*3);
      const level=(heavy?.064:bike?.035:electric?.016:.042)*(.38+.62*Math.min(1,speed/10));
      sources.push({bot,d,x:dx*c-dz*s,z:dx*s+dz*c,
        hz:pitch*343/(343-closing),gain:level*(1-d/52)**2});
    }
  }
  return sources.sort((a,b)=>a.d-b.d).slice(0,limit);
}

// Keep the same emitter when two vehicles swap distance order.
export function trafficMixer(ctx,output){
  const voices=[];
  function create(){
    const oscillator=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createPanner();
    oscillator.type='triangle';
    gain.gain.value=0;
    pan.panningModel='equalpower';
    pan.refDistance=4;
    pan.rolloffFactor=.8;
    oscillator.connect(gain).connect(pan).connect(output);
    oscillator.start();
    return {oscillator,gain,pan};
  }
  return car=>{
    const sources=car?nearbySounds(car,car.trafficQuality==='low'?2:4):[];
    const now=ctx.currentTime;
    for(const voice of voices){
      if(voice.bot&&!sources.some(v=>v.bot===voice.bot)){
        voice.gain.gain.setTargetAtTime(0,now,.045);
        voice.bot=null;
      }
    }
    for(const src of sources){
      let voice=voices.find(v=>v.bot===src.bot)??voices.find(v=>!v.bot);
      if(!voice){voice=create();voices.push(voice)}
      voice.bot=src.bot;
      const {pan,gain,oscillator}=voice;
      pan.positionX.setTargetAtTime(src.x,now,.045);
      pan.positionZ.setTargetAtTime(src.z,now,.045);
      oscillator.frequency.setTargetAtTime(src.hz,now,.055);
      gain.gain.setTargetAtTime(src.gain,now,.055);
    }
  };
}
