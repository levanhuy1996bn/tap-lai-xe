// Transform world metres into Web Audio's listener frame (forward is -Z).
export function nearbySounds(car,limit=4,peers){
  const ear=car.onFoot??car;
  const yaw=car.soundYaw??ear.yaw??0;
  const c=Math.cos(yaw),s=Math.sin(yaw),sources=[];
  for(const lane of [car.datTraffic,car.blockCars,peers]){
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
      sources.push({bot,d,speed,heavy,bike,electric,x:dx*c-dz*s,z:dx*s+dz*c,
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
    pan.refDistance=9;
    pan.rolloffFactor=.8;
    oscillator.connect(gain).connect(pan).connect(output);
    oscillator.start();
    const air=ctx.createBufferSource(),hiss=ctx.createBiquadFilter(),rolling=ctx.createGain();
    air.buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const samples=air.buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    hiss.type='bandpass';rolling.gain.value=0;
    air.loop=true;air.connect(hiss).connect(rolling).connect(pan);air.start();
    return {oscillator,gain,pan,hiss,rolling};
  }
  const peers=new Map();
  return (car,net)=>{
    if(net&&car){
      const now=performance.now();
      for(const bot of peers.values())bot.visible=false;
      for(const m of net.team.members){
        const frame=net.peers.get(m.id);
        if(!frame||frame.foot||net.blocked.includes(m.id)||now-frame.at>2500||m.riding||m.id===net.riding)continue;
        if(!peers.has(m.id))peers.set(m.id,{vehicle:{motor:m.vehicle==='vf3'?'electric':'petrol'}});
        const {x,z,speed,yaw}=frame;
        Object.assign(peers.get(m.id),{x,z,yaw,speed,visible:true});
      }
      for(const [id,bot] of peers)if(!bot.visible)peers.delete(id);
    }
    const sources=car?nearbySounds(car,car.trafficQuality==='low'?2:4,net?peers.values():null):[];
    const now=ctx.currentTime;
    for(const voice of voices){
      if(voice.bot&&!sources.some(v=>v.bot===voice.bot)){
        voice.gain.gain.setTargetAtTime(0,now,.045);
        voice.rolling.gain.setTargetAtTime(0,now,.045);
        voice.bot=null;
      }
    }
    for(const src of sources){
      let voice=voices.find(v=>v.bot===src.bot)??voices.find(v=>!v.bot);
      if(!voice){voice=create();voices.push(voice)}
      if(voice.bot!==src.bot){
        voice.oscillator.type=src.electric?'sine':src.bike?'sawtooth':'triangle';
        voice.speed=src.speed;
      }
      const brake=voice.speed-src.speed>.27;
      voice.speed=src.speed;
      voice.hiss.frequency.setTargetAtTime(brake?2700:(src.heavy?540:920)+Math.min(950,src.speed*42),now,.08);
      voice.rolling.gain.setTargetAtTime(src.gain*(brake?2.4:Math.min(1.6,src.speed/9)),now,.09);
      voice.bot=src.bot;
      const {pan,gain,oscillator}=voice;
      pan.positionX.setTargetAtTime(src.x,now,.045);
      pan.positionZ.setTargetAtTime(src.z,now,.045);
      oscillator.frequency.setTargetAtTime(src.hz,now,.055);
      gain.gain.setTargetAtTime(src.gain*1.8,now,.055);
    }
  };
}
