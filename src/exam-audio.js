export function createExamAudio(folder = 'sa-hinh', vehicle={}) {
  const heavy=vehicle.commercial||vehicle.licence==='C1'||vehicle.serviceBus;
  const sport=vehicle.id==='bmw-330i';
  let master, cabinFilter;
  function mix(volume,cabin){
    if(!master)return;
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

  function engine(active, rpm, electric, load = 0) {
    if (!context || context.state !== 'running' || (!active && !motor)) return;
    if (!motor) {
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0;
      oscillator.connect(filter).connect(gain).connect(cabinFilter);
      oscillator.start();
      const overtone=context.createOscillator(), blend=context.createGain();
      blend.gain.value=.15;
      overtone.connect(blend).connect(filter);
      overtone.start();
      motor = { oscillator, filter, gain, overtone, blend };
    }
    const { oscillator, filter, gain } = motor;
    const base=Math.max(25,rpm/(electric?9:heavy?24:sport?16:19));
    oscillator.type=electric?'sine':heavy?'sawtooth':'triangle';
    oscillator.frequency.setTargetAtTime(base,context.currentTime,.10);
    motor.overtone.frequency.setTargetAtTime(base*(electric?2.03:heavy?1.5:2),context.currentTime,.08);
    motor.blend.gain.setTargetAtTime(electric ? .09 : (sport ? .28 : .16)+load*.20,context.currentTime,.09);
    filter.frequency.setTargetAtTime(electric ? 520 : 210 + load * 190, context.currentTime, 0.12);
    gain.gain.setTargetAtTime(active ? electric ? .026 * Math.min(1,rpm / 500) : .045 + load * .018 : 0, context.currentTime, 0.10);
  }

  let effects;
  function road(slip, hit, rolling = 0, toneHz = 800) {
    if (context?.state !== 'running') return;
    if (!effects && !(slip || hit || rolling)) return;
    if (!effects) {
      const bus = () => {
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(cabinFilter);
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
      source.start();
      effects = { tyres, crash, clatter, roadNoise, tone };
    }
    const now = context.currentTime;
    effects.roadNoise.gain.setTargetAtTime(rolling, now, .09);
    effects.tone.frequency.setTargetAtTime(toneHz, now, .12);
    effects.tyres.gain.setTargetAtTime(slip * .18, now, .05);
    if(hit)effects.clatter.gain.cancelScheduledValues(now).setValueAtTime(hit*hit*.32,now).setTargetAtTime(0,now,.18);
    if (hit) effects.crash.gain.setValueAtTime(.8 * hit, now).setTargetAtTime(0, now, .085);
  }

  let environment;
  function ambient(scene) {
    if (context?.state !== 'running') return;
    const now = context.currentTime;
    if (!scene) {
      environment?.gain.gain.setTargetAtTime(0,now,.04);
      environment?.drops.gain.setTargetAtTime(0,now,.03);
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
      wind.connect(filter).connect(gain).connect(cabinFilter);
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
      patter.connect(roof).connect(drops).connect(cabinFilter);
      patter.start();
      environment = { gain, filter, drops, next:now+1 };
    }
    const { biome, weather, hour, time } = scene;
    const { gain, filter } = environment;
    const city = biome==='city' || biome==='industry';
    const sea = biome==='coast', rain = weather==='rain';
    environment.drops.gain.setTargetAtTime(rain ? (scene.cabin ? .14 : .075) : 0,now,.12);
    const level = rain ? .046+.009*Math.sin(time*2.4) : sea ? .047 + .022*Math.sin(time*1.1) : city ? .055 : .024;
    filter.frequency.setTargetAtTime(rain ? 3800 : sea ? 1150 : city ? 235 : 550,now,.3);
    gain.gain.setTargetAtTime(level,now,.18);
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
    ambient,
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
      stop();
      motor?.oscillator.stop();
      motor?.overtone.stop();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    },
  };
}
