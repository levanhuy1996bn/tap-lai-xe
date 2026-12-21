import {datHour} from '../dat-clock.js';
import {windAt} from './storm.js';

export function gardenMix(route,car){
  const p=car.onFoot?.activity?.seat??car.onFoot??car;
  const site=route?.churches?.find(c=>c.garden&&Math.abs(p.x-c.x)<57&&Math.abs(p.z-c.z)<65);
  if(!site)return;
  const x=p.x-site.x,z=p.z-site.z;
  if(z<0&&z>-23&&Math.abs(x)<site.width)return;
  const yaw=car.soundYaw??car.onFoot?.yaw??car.yaw??0;
  const hour=datHour(car);
  const mix={water:0,pan:0,leaves:0,birds:0};
  for(const pool of site.garden.pools){
    const dx=pool.x-x,dz=pool.z-z,d=Math.hypot(dx,dz);
    const level=Math.max(0,1-Math.max(0,d-pool.r)/24)**2;
    mix.pan+=level*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(d,1);
    mix.water+=level;
  }
  mix.pan/=Math.max(.001,mix.water);
  let nearest=400;
  for(const tree of site.garden.trees)nearest=Math.min(nearest,(tree.x-x)**2+(tree.z-z)**2);
  mix.leaves=(1-Math.sqrt(nearest)/20)*windAt(car.datClock).speed/4.4;
  if(hour>=5.5&&hour<18.5)mix.birds=mix.water;
  return mix;
}

// Synthesize a looping bed of filtered spray and irregular rustling. Route
// through the existing ambient bus for volume, mute and cabin attenuation.
export function gardenAudio(ctx,bus){
  const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const pan=ctx.createStereoPanner(),coos=ctx.createGain();
  pan.connect(bus);
  coos.connect(pan);
  coos.gain.value=0;
  function layer(hz,q,output){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain();
    src.buffer=noise;src.loop=true;
    filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
    volume.gain.value=0;
    src.connect(filter).connect(volume).connect(output);
    src.start(0,Math.random()*3);
    return {src,volume:volume.gain};
  }
  const spray=layer(3400,.76,pan),brook=layer(630,1.15,pan),leaves=layer(1850,.95,bus);
  let next=0,last=-1,playing=false;
  function quiet(){
    if(!playing)return;
    for(const gain of [spray.volume,brook.volume,leaves.volume,coos.gain])gain.setTargetAtTime(0,ctx.currentTime,.08);
    playing=false;
  }
  function update(scene,car){
    const now=ctx.currentTime;
    if(!scene.settings.ambientVolume||scene.musicOnly)return quiet();
    if(now-last<.065)return;
    last=now;
    const mix=gardenMix(scene.route,car);
    if(!mix)return quiet();
    playing=true;
    pan.pan.setTargetAtTime(mix.pan,now,.09);
    spray.volume.setTargetAtTime(mix.water*(.056+.005*Math.sin(now*4.2)),now,.16);
    brook.volume.setTargetAtTime(mix.water*.091,now,.14);
    leaves.volume.setTargetAtTime(mix.leaves*(.024+.005*Math.sin(now*2.2)),now,.24);
    coos.gain.setTargetAtTime(mix.birds,now,.09);
    if(mix.birds>.18&&now>=next){
      next=now+6+8*Math.random();
      const pitch=415+Math.random()*76;
      for(const [delay,len,rate] of [[0,.22,.96],[.28,.49,1.07],[.87,.29,.91]]){
        const voice=ctx.createOscillator(),env=ctx.createGain(),start=now+delay;
        voice.frequency.setValueAtTime(pitch*rate,start);
        voice.frequency.linearRampToValueAtTime(pitch*rate*1.057,start+len*.37);
        voice.frequency.linearRampToValueAtTime(pitch*rate*.87,start+len);
        env.gain.setValueAtTime(0,start);
        env.gain.linearRampToValueAtTime(.036,start+.065);
        env.gain.exponentialRampToValueAtTime(.0001,start+len);
        voice.connect(env).connect(coos);
        voice.onended=()=>{voice.disconnect();env.disconnect()};
        voice.start(start);voice.stop(start+len);
      }
    }
  }
  return {update,quiet,dispose(){
    quiet();
    for(const l of [spray,brook,leaves]){l.src.stop();l.src.disconnect()}
    coos.disconnect();pan.disconnect();
  }};
}
