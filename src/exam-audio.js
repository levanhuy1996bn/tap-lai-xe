import {dolphinShow,performance as dolphinAct,wildlife} from './game/wildlife.js';
import {boom} from './game/festival.js';
import {gardenAudio} from './game/garden-audio.js';
import {churchBells} from './game/bells.js';
import {parishAudio} from './game/parish-audio.js';
import {streetAudio} from './game/street-audio.js';
import {trafficMixer} from './game/spatial.js';
import {stormAt,windAt,rainStrength} from './game/storm.js';
import {cabinEvents,roadSound} from './game/engine-sound.js';

// Frequency sweep, duration and peak gain. All cues use the driving mix.
const sounds={
  lights:[1150,380,.055,.025],wipe:[440,165,.14,.031],
  start:[48,128,.32,.046],off:[114,38,.20,.03],ready:[530,790,.21,.023],
  reverse:[940,710,.17,.035],gear:[290,95,.065,.041],
  park:[440,125,.12,.04],release:[190,76,.09,.036],
  buckle:[1650,550,.052,.033],unbuckle:[800,280,.069,.028]
};

export function createExamAudio(folder = 'sa-hinh') {
  let master, cabinFilter, lastVolume, lastCabin;
  function mix(volume,cabin){
    if(!master||(lastVolume===volume&&lastCabin===cabin))return;
    lastVolume=volume;
    lastCabin=cabin;
    const t=context.currentTime;
    if(volume<=0)master.gain.cancelScheduledValues(t).setValueAtTime(0,t);
    else master.gain.setTargetAtTime(Math.min(1,volume/100)*(cabin ? .82 : 1),t,.04);
    cabinFilter.frequency.setTargetAtTime(cabin?1850:16500,t,.07);
  }
  let context;
  let current;
  let sequence = Promise.resolve();
  let generation = 0;
  let motor;
  const buffers = new Map();
  const Audio = window.AudioContext || window.webkitAudioContext;

  function stop() {
    generation++;
    current?.stop();
    current = null;
    sequence = Promise.resolve();
  }

  function enable() {
    if (!Audio) return;
    if(!context){
      context=new Audio();
      master=context.createGain();
      cabinFilter=context.createBiquadFilter();
      cabinFilter.frequency.value=16500;
      cabinFilter.connect(master).connect(context.destination);
    }
    if (context.state === 'suspended') void context.resume().catch(() => {});
  }

  function buffer(name) {
    if (!buffers.has(name)) {
      const url = import.meta.env.BASE_URL + 'audio/' + folder + '/' + name + '.wav';
      buffers.set(name, fetch(url).then(response => {
        if (!response.ok) throw new Error('Không tải được âm báo');
        return response.arrayBuffer();
      }).then(data => context.decodeAudioData(data)).catch(() => {
        buffers.delete(name);
        return null;
      }));
    }
    return buffers.get(name);
  }

  function play(events) {
    if (!context || !events.length) return;
    const failure = events.findIndex(event => event.kind === 'failed');
    if (failure >= 0) {
      stop();
      events = events.slice(Math.max(0, failure - 1), failure + 1);
    } else {
      const urgent = events.findLastIndex(event => event.kind === 'hazard' || event.kind === 'hazard-clear');
      if (urgent >= 0) {
        stop();
        events = events.slice(urgent);
      }
    }

    const version = generation;
    for (const { audio } of events) {
      if (audio === 'silent') continue;
      const pending = buffer(audio);
      sequence = sequence.then(async () => {
        const clip = await pending;
        if (!clip || version !== generation || context.state !== 'running') return;
        await new Promise(resolve => {
          const source = context.createBufferSource();
          current = source;
          source.buffer = clip;
          source.connect(context.destination);
          source.onended = () => {
            if (current === source) current = null;
            source.disconnect();
            resolve();
          };
          source.start();
        });
      }).catch(() => {});
    }
  }

  let sports,requested,closed=false;
  function engine(frame,saver=false) {
    if(context?.state!=='running')return;
    const now=context.currentTime;
    const profile=saver?undefined:frame?.profile;
    if(profile!=null&&context.audioWorklet&&window.AudioWorkletNode&&context.sampleRate>=32000){
      if(requested!==profile){
        sports?.close();
        sports=null;
        requested=profile;
        const fail=()=>{if(requested===profile){sports?.close();sports=null}};
        import('./strada/audio.js').then(async({startMotor})=>{
          if(closed||requested!==profile)return;
          const active=await startMotor(context,ownBus??cabinFilter,profile,fail);
          if(closed||requested!==profile)active?.close();
          else sports=active;
        }).catch(fail);
      }
      if(sports){
        // Retire the temporary oscillator pair after the worklet fades in.
        if(motor){
          motor.gain.gain.setTargetAtTime(0,now,.025);
          motor.oscillator.stop(now+.15);
          motor.overtone.stop(now+.15);
          motor=null;
        }
        sports.update(frame,lastCabin);
        frame=null;
      }
    }else sports?.update(null);
    if(!frame){
      if(motor?.running){
        motor.gain.gain.setTargetAtTime(0,now,.035);
        motor.running=false;
      }
      return;
    }
    const {voice,hz,level,cutoff,blend}=frame;
    if(!motor){
      const oscillator=context.createOscillator(), overtone=context.createOscillator();
      const gain=context.createGain(), accent=context.createGain(), filter=context.createBiquadFilter();
      gain.gain.value=0;
      oscillator.connect(filter).connect(gain).connect(ownBus??cabinFilter);
      overtone.connect(accent).connect(filter);
      oscillator.start();
      overtone.start();
      motor={oscillator,overtone,accent,gain,filter,waves:new Map()};
    }
    if(motor.voice!==voice){
      const coefficients=Float32Array.of(0,...voice.harmonics);
      if(!motor.waves.has(voice))motor.waves.set(voice,
        context.createPeriodicWave(new Float32Array(coefficients.length),coefficients));
      motor.oscillator.setPeriodicWave(motor.waves.get(voice));
      motor.voice=voice;
    }
    motor.running=true;
    motor.oscillator.frequency.setTargetAtTime(hz,now,voice.response);
    motor.overtone.frequency.setTargetAtTime(frame.accentHz??hz*voice.accent,now,voice.response*.8);
    motor.accent.gain.setTargetAtTime(blend,now,.06);
    motor.filter.frequency.setTargetAtTime(cutoff,now,.08);
    motor.gain.gain.setTargetAtTime(level,now,.06);
  }

  const events=cabinEvents();
  const cues=new Set();
  let peers;
  let mixTraffic,street,parish,bells,garden,trafficBus,ambientBus,ownBus,echo;
  function streetMix(scene,car){
    if(!scene){street?.quiet();garden?.quiet();parish?.quiet();bells?.quiet();return}
    if(context?.state!=='running')return;
    if(!street){
      trafficBus=context.createGain();ambientBus=context.createGain();ownBus=context.createGain();
      for(const bus of [trafficBus,ambientBus,ownBus])bus.connect(cabinFilter);
      if(context.createDelay){
        const delay=context.createDelay(.4),feedback=context.createGain();
        echo=context.createGain();
        echo.gain.value=0;
        delay.delayTime.value=.118;
        feedback.gain.value=.32;
        for(const bus of [ownBus,trafficBus])bus.connect(delay);
        delay.connect(feedback).connect(delay);
        delay.connect(echo).connect(cabinFilter);
      }
      street=streetAudio(context,master,ambientBus);
    }
    echo?.gain.setTargetAtTime((car.roads?.shade??0)*.38,context.currentTime,.09);
    const s=scene.settings,attenuation=scene.cabin?.52:1;
    setLevel(trafficBus.gain,attenuation*s.trafficVolume/100,context.currentTime,.06);
    setLevel(ambientBus.gain,attenuation*s.ambientVolume/100,context.currentTime,.06);
    setLevel(ownBus.gain,s.engineSound?s.engineVolume/100:0,context.currentTime,.04);
    peers=scene.net;
    if((car.parish||car.rehearsal)&&!parish)parish=parishAudio(context,ambientBus);
    parish?.update(scene,car);
    if(!garden&&car.parish?.garden)garden=gardenAudio(context,ambientBus);
    garden?.update(scene,car);
    if(car.liturgy&&!bells)bells=churchBells(context,ambientBus);
    bells?.update(scene,car);
    street.update(scene,car);
  }
  function controls(car,belt,equipment){
    if(!car||car.onFoot){
      events(null);
      for(const cue of cues)cue.stop();
      cues.clear();
      return;
    }
    if(context?.state!=='running')return;
    for(const event of events(car,belt,equipment)){
      const [from,to,duration,volume]=sounds[event];
      const now=context.currentTime;
      const cue=context.createOscillator(),gain=context.createGain();
      cue.type='triangle';
      cue.frequency.setValueAtTime(from,now).exponentialRampToValueAtTime(to,now+duration);
      gain.gain.setValueAtTime(0,now).linearRampToValueAtTime(volume,now+.008)
        .exponentialRampToValueAtTime(.0001,now+duration);
      const pan=context.createStereoPanner();
      pan.pan.value=({lights:-.55,wipe:.44,gear:.34,reverse:.34,buckle:-.45,unbuckle:-.45,park:.25,release:.25})[event]??0;
      cue.connect(gain).connect(pan).connect(ownBus??cabinFilter);
      cues.add(cue);
      cue.onended=()=>{cues.delete(cue);cue.disconnect();gain.disconnect();pan.disconnect()};
      cue.start(now);
      cue.stop(now+duration);
    }
  }
  function driving(car,belt,rain=false,hit=0,equipment){
    controls(car,belt,equipment);
    if(context?.state==='running'&&car&&car.trafficQuality!=='off'&&!mixTraffic)
      mixTraffic=trafficMixer(context,trafficBus??cabinFilter);
    mixTraffic?.(car?.trafficQuality==='off'?null:car,peers);
    if(!car)return road(0,0);
    const {rolling,wind,tone}=roadSound(car,rain);
    road(car.onFoot?0:car.slip??0,hit,rolling,tone,wind);
  }

  let effects;
  function road(slip, hit, rolling = 0, toneHz = 800, windLevel = 0) {
    if (context?.state !== 'running') return;
    if (!effects && !(slip || hit || rolling)) return;
    if (!effects) {
      const bus = () => {
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(ownBus??cabinFilter);
        return gain;
      };
      const tyres = bus(), crash = bus();
      const source = context.createBufferSource();
      source.buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = source.buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      source.loop = true;
      for (const [output, hz] of [[tyres, 1450], [crash, 160]]) {
        const filter = context.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = hz;
        source.connect(filter).connect(output);
      }
      const clatter=bus(),high=context.createBiquadFilter();
      high.type='bandpass';
      high.frequency.value=1900;
      source.connect(high).connect(clatter);
      const roadNoise = bus(), tone = context.createBiquadFilter();
      tone.type = 'bandpass';
      source.connect(tone).connect(roadNoise);
      const wind=bus(),air=context.createBiquadFilter();
      air.type='lowpass';
      air.frequency.value=1150;
      source.connect(air).connect(wind);
      source.start();
      effects = { tyres, crash, clatter, roadNoise, tone,wind };
    }
    const now = context.currentTime;
    effects.wind.gain.setTargetAtTime(windLevel,now,.16);
    effects.roadNoise.gain.setTargetAtTime(rolling, now, .09);
    effects.tone.frequency.setTargetAtTime(toneHz, now, .12);
    effects.tyres.gain.setTargetAtTime(slip * .18, now, .05);
    if(hit)effects.clatter.gain.cancelScheduledValues(now).setValueAtTime(hit*hit*.32,now).setTargetAtTime(0,now,.18);
    if (hit) effects.crash.gain.setValueAtTime(.8 * hit, now).setTargetAtTime(0, now, .085);
  }

  let environment;
  // Constant mix levels need one automation event per change, not one per tick.
  const levels=new WeakMap();
  function setLevel(param,value,now,tau){
    if(levels.get(param)===value)return;
    levels.set(param,value);
    param.setTargetAtTime(value,now,tau);
  }
  function ambient(scene) {
    if (context?.state !== 'running') return;
    const now = context.currentTime;
    if (!scene) {
      if(environment)setLevel(environment.rumble.gain,0,now,.035);
      if(environment){
        if(environment.applause)setLevel(environment.applause.gain,0,now,.04);
        setLevel(environment.gain.gain,0,now,.04);
        setLevel(environment.drops.gain,0,now,.03);
      }
      return;
    }
    if (!environment) {
      const gain = context.createGain(), filter = context.createBiquadFilter();
      const wind = context.createBufferSource();
      wind.buffer = context.createBuffer(1,context.sampleRate*2,context.sampleRate);
      const samples = wind.buffer.getChannelData(0);
      for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      wind.loop = true;
      gain.gain.value=0;
      const pan=context.createStereoPanner();
      wind.connect(filter).connect(gain).connect(pan).connect(ambientBus??cabinFilter);
      wind.start();
      // A sparse layer of individual drops over the continuous rain bed.
      const drops=context.createGain(),roof=context.createBiquadFilter();
      const patter=context.createBufferSource();
      patter.buffer=context.createBuffer(1,context.sampleRate*3,context.sampleRate);
      const rainData=patter.buffer.getChannelData(0);
      for(let i=0;i<210;i++){
        const start=Math.floor(Math.random()*rainData.length);
        const duration=Math.min(rainData.length-start,Math.ceil(.018*context.sampleRate));
        const strength=.25+.65*Math.random();
        for(let k=0;k<duration;k++)rainData[start+k]+=strength*(Math.random()*2-1)*Math.exp(-5*k/duration);
      }
      drops.gain.value=0;
      roof.type='bandpass';
      roof.frequency.value=1200;
      patter.loop=true;
      patter.connect(roof).connect(drops).connect(ambientBus??cabinFilter);
      const glass=context.createBiquadFilter();
      glass.type='bandpass';glass.frequency.value=3100;
      patter.connect(glass).connect(drops);
      patter.start();
      const low=context.createBiquadFilter(),rumble=context.createGain();
      low.frequency.value=145;
      rumble.gain.value=0;
      wind.connect(low).connect(rumble).connect(ambientBus??cabinFilter);
      environment = { gain, filter, drops, rumble, pan, next:now+1 };
    }
    const { biome, weather, hour, time } = scene;
    const { gain, filter } = environment;
    environment.pan.pan.setTargetAtTime(.36*Math.cos(scene.yaw??0)+.12*Math.sin(time*.42),now,.23);
    const city = biome==='city' || biome==='industry';
    const sea = biome==='coast', rain = weather==='rain';
    const shell=scene.route?.district&&scene.settings?.ambientVolume!==0?boom(hour,scene.listener):0;
    const listener=scene.listener;
    const distance=scene.route?.district&&listener?Math.hypot(listener.x-wildlife.x,listener.z-805):Infinity;
    const applause=distance<32&&scene.settings?.ambientVolume!==0?dolphinAct(dolphinShow(hour)).clap:0;
    if(applause&&!environment.applause){
      // Reuse one crowd recording synthesized from staggered, short palm impacts.
      const sound=context.createBufferSource(),level=context.createGain(),band=context.createBiquadFilter();
      sound.buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
      const data=sound.buffer.getChannelData(0);
      for(let i=0;i<16;i++){
        const pace=.23+Math.random()*.14;
        for(let t=Math.random()*pace;t<2;t+=pace){
          const start=Math.floor(t*context.sampleRate);
          for(let j=0;j<context.sampleRate*.065&&start+j<data.length;j++){
            data[start+j]+=.47*(Math.random()*2-1)*Math.exp(-74*j/context.sampleRate);
          }
        }
      }
      band.type='bandpass';
      band.frequency.value=1550;
      band.Q.value=.65;
      level.gain.value=0;
      sound.loop=true;
      sound.connect(band).connect(level).connect(ambientBus??cabinFilter);
      sound.start();
      environment.applause=level;
    }
    if(environment.applause)setLevel(environment.applause.gain,applause*.57*Math.max(0,1-distance/32),now,.09);
    // Reuse the filtered noise source, keeping headroom when thunder overlaps.
    const front=scene.climate;
    const thunder=rain&&front?.storm!==false?.78*stormAt(time).thunder:0;
    const wet=listener?.water&&scene.settings?.ambientVolume!==0;
    const under=wet?listener.dive?.depth??0:0;
    const splash=wet?Math.max(0,1-(time-(listener.splash??-10))/.68):0;
    setLevel(environment.rumble.gain,Math.max(.34*under,thunder+shell*(1-thunder)),now,.035);
    setLevel(environment.drops.gain,Math.max(.64*splash,rain ? (front?.auto?front.strength:rainStrength(time))*(scene.cabin ? .21 : .11) : 0),now,splash?.03:.12);
    const level = rain ? .026+.007*windAt(time).speed : sea ? .061 + .036*Math.sin(time*.88) : city ? .055 : .024;
    setLevel(filter.frequency,under>.5?190:rain ? 3800 : sea ? 1150 : city ? 235 : 550,now,.3);
    setLevel(gain.gain,level+.022*(front?.gust??0),now,.45);
    if (now>=environment.next && !rain && !city && biome!=='desert' && hour>=6 && hour<18) {
      environment.next=now+4+Math.random()*7;
      for (const delay of [0,.19]) {
        const chirp=context.createOscillator(), volume=context.createGain(), t=now+delay;
        chirp.frequency.setValueAtTime(1600+delay*1000,t).exponentialRampToValueAtTime(2600,t+.1);
        volume.gain.setValueAtTime(0,t).linearRampToValueAtTime(.19,t+.03).linearRampToValueAtTime(0,t+.14);
        chirp.connect(volume).connect(gain);
        chirp.start(t);
        chirp.stop(t+.15);
      }
    }
  }

  return {
    streetMix,ambient,
    driving,
    mix,
    road,
    enable,
    preload(names) {
      if (context) names.forEach(name => { void buffer(name); });
    },
    play,
    engine,
    stop,
    close() {
      closed=true;
      sports?.close();
      street?.quiet();
      parish?.quiet(true);bells?.quiet();garden?.dispose();
      controls(null);
      stop();
      motor?.oscillator.stop();
      motor?.overtone.stop();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    },
  };
}
