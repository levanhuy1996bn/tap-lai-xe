import {pianoNote} from './parish-activities.js';

function direction(x,z,yaw){
  return .85*(x*Math.cos(yaw)-z*Math.sin(yaw))/Math.max(1.5,Math.hypot(x,z));
}

// In the courtyard the open doorway, rather than the lectern, is the main emitter.
export function naveMix(site,p,yaw,singing){
  const dx=site.x-p.x,dz=site.z-p.z;
  const inside=Math.abs(dx)<site.width&&dz>0&&dz<22;
  const openness=site.open??0;
  const door=dz<=0?openness*Math.max(0,1-Math.abs(dx)/12):0;
  const x=dx+(singing?-3.39:2.78),z=dz-18.13;
  const d=Math.hypot(x,z);
  const front=(x*Math.sin(yaw)+z*Math.cos(yaw))/Math.max(1,d);
  return {
    pan:inside?direction(x,z,yaw):direction(dx,dz,yaw),
    gain:inside?1.08/(1+d*.025):Math.max(0,1-Math.hypot(dx,dz)/27)*(.09+.36*door),
    cutoff:inside?14500-5500*Math.max(0,front):950+4200*door,
    wet:inside?.28+.019*d:.32
  };
}

export function pianoMix(car){
  const a=car.rehearsal,p=car.onFoot??car;
  if(!a)return;
  const x=a.x-p.x,z=a.z-p.z;
  const floor=a.level!==a.room.level;
  const d=Math.hypot(x,z,floor?4:0);
  if(d>=18)return;
  return {pan:direction(x,z,car.soundYaw??p.yaw??0),
    gain:(1-d/18)**2*(floor?.09:a.inside?1:.35),
    cutoff:floor?640:a.inside?6500:1650};
}

export function rehearsalAudio(ctx,bus){
  const pan=ctx.createStereoPanner(),tone=ctx.createBiquadFilter(),volume=ctx.createGain();
  pan.connect(tone).connect(volume).connect(bus);
  volume.gain.value=0;
  let lastBeat,playing=false;
  const voices=new Set();
  function play(index,now){
    const key=ctx.createOscillator(),gain=ctx.createGain();
    key.type='triangle';
    key.frequency.value=[261.63,329.63,392][index];
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.115,now+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.88);
    key.connect(gain).connect(pan);
    voices.add(key);
    key.onended=()=>{voices.delete(key);key.disconnect();gain.disconnect()};
    key.start(now);
    key.stop(now+.9);
  }
  function quiet(){
    if(!playing)return;
    playing=false;
    volume.gain.setTargetAtTime(0,ctx.currentTime,.018);
    for(const key of voices)key.stop(ctx.currentTime+.09);
    lastBeat=undefined;
  }
  function update(scene,car){
    const s=scene.settings,mix=pianoMix(car);
    if(!mix||scene.musicOnly||!s.roadVolume||!s.ambientVolume||s.musicState?.current.playing)return quiet();
    const now=ctx.currentTime;
    playing=true;
    pan.pan.setTargetAtTime(mix.pan,now,.05);
    tone.frequency.setTargetAtTime(mix.cutoff,now,.08);
    volume.gain.setTargetAtTime(mix.gain,now,.06);
    const v=car.roomVisit;
    const beat=v?.room===car.rehearsal.room&&v.phase!=='ready'?v.note:Math.floor(car.datClock/.55);
    const index=pianoNote(car);
    if(index!=null&&beat!==lastBeat)play(index,now);
    lastBeat=beat;
  }
  return {update,quiet};
}
