import {courtyardVoice} from './parish-life.js';
import {serviceAt,hymnLength} from './parish.js';

// Predelay and RT60 in seconds. Separate stereo reflections from the dry
// lectern signal so consonants stay intelligible even in the largest nave.
const rooms={'anh-sao':[.038,2.75],'an-binh':[.026,2.05],'thien-an':[.019,1.65]};
export function chapelImpulse(ctx,id){
  const [delay,tail]=rooms[id],rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(2,Math.ceil((delay+tail)*rate),rate);
  let seed=197;
  for(let channel=0;channel<2;channel++){
    const data=buffer.getChannelData(channel);
    let low=0;
    const start=Math.round(delay*rate);
    const decay=Math.exp(-6.908/(tail*rate));
    let gain=1;
    for(let i=start;i<data.length;i++){
      seed=Math.imul(1664525,seed)+1013904223|0;
      low+=.34*(seed/2147483648-low);
      data[i]=low*gain*Math.min(1,(i-start)/(.055*rate));
      gain*=decay;
    }
    for(const [i,level] of [7,-4,3].entries()){
      const seconds=delay*(1+i*.72)+.003*((channel+i)%2);
      data[Math.round(seconds*rate)]+=level;
    }
  }
  return buffer;
}

export function nextRecording(site,room,service){
  if(!site.mass)return service.singing?room+'-0':service.next===null?'song':room+'-'+service.next;
  if(service.singing)return site.time<hymnLength?room+'-0':null;
  const upcoming=site.readings.tracks.find(track=>track.begin>site.time);
  return upcoming?room+'-'+upcoming.clip:null;
}

export function parishAudio(ctx,bus){
  const courtyard=courtyardVoice(ctx,bus);
  const volume=ctx.createGain(),pan=ctx.createStereoPanner(),filter=ctx.createBiquadFilter();
  volume.gain.value=0;
  filter.type='lowpass';
  filter.Q.value=-3;
  pan.connect(filter);
  filter.connect(volume).connect(bus);
  const wet=ctx.createGain();
  wet.connect(filter);
  const clips=new Map();
  let source,envelope,started,current,room,reverb,speaker,paused=false,lastMouth=-1;
  function load(key){
    let clip=clips.get(key);
    if(clip&&(!clip.retry||ctx.currentTime<clip.retry))return clip.buffer;
    clip={};
    clips.set(key,clip);
    const file=key.startsWith('reading-')?key+'.wav':key==='song'?'parish.wav':key==='jingle'?'jingle.wav':'homilies/'+key+'.mp3';
    fetch(import.meta.env.BASE_URL+'audio/'+file)
      .then(res=>{if(!res.ok)throw Error(file);return res.arrayBuffer()})
      .then(bytes=>ctx.decodeAudioData(bytes))
      .then(buffer=>{clip.buffer=buffer}).catch(()=>{clip.retry=ctx.currentTime+15});
  }
  function stop(){
    if(speaker){delete speaker.mouth;speaker=null}
    if(source){
      const now=ctx.currentTime;
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setTargetAtTime(0,now,.007);
      source.stop(now+.045);
      source=null;
    }
  }
  // Retain at most the current room and two paragraphs during a short menu pause.
  function quiet(release=false){
    if(!room||paused&&!release)return;
    stop();
    volume.gain.setTargetAtTime(0,ctx.currentTime,.025);
    paused=true;
    if(!release)return;
    reverb?.disconnect();
    reverb=null;
    room=null;
    clips.clear();
  }
  function update(scene,car){
    courtyard.update(scene,car);
    const site=car.parish,seat=car.onFoot?.activity?.seat;
    const p=seat?.church?seat:car.onFoot??car,s=scene.settings;
    if(!site||site.silent)return quiet(true);
    const cue=site.mass?.cue;
    if(!cue&&site.mass?.audio===null){
      quiet();
      const left=site.mass.left;
      if(room&&(left<=86&&left>80||left<=30&&left>24))load('song');
      return;
    }
    if(scene.musicOnly||!s.roadVolume||!s.ambientVolume||s.musicState?.current.playing)return quiet();
    const dx=site.x-p.x,dz=site.z-p.z;
    const inside=Math.abs(dx)<site.width&&dz>0&&dz<22;
    const outside=Math.max(0,1-Math.hypot(dx,dz)/27)*(.09+.36*site.open);
    if(!inside&&outside<.001)return quiet(true);
    if(room!==(site.style??site.id)){
      quiet(true);
      room=site.style??site.id;
    }
    paused=false;
    const voiceId=site.mass?site.readings?.voice??room:room;
    const service=cue?{singing:false,offset:site.time-cue.start,remaining:cue.start+7-site.time}
      :serviceAt(site.mass?.audio??site.time,voiceId);
    const {phase,singing,clip,offset,remaining}=service;
    const yaw=car.soundYaw??p.yaw??0;
    const x=dx+(singing?-3:2.78),z=dz-18.13;
    const distance=Math.hypot(x,z);
    const now=ctx.currentTime;
    pan.pan.setTargetAtTime(.77*(x*Math.cos(yaw)-z*Math.sin(yaw))/Math.max(2,distance),now,.1);
    volume.gain.setTargetAtTime(inside?1.08/(1+distance*.025):outside,now,.12);
    filter.frequency.setTargetAtTime(inside?14500:1200+site.open*3500,now,.1);
    wet.gain.setTargetAtTime(inside ? .28+.019*distance : .32,now,.12);
    const hymn=site.waiting&&s.christmas!==false?'jingle':'song';
    const readingKey=i=>site.readings?.cues?.[i]?.file??'reading-'+i;
    const key=cue?readingKey(site.mass.reading):singing?hymn:voiceId+'-'+clip;
    const ahead=cue?(site.mass.reading===2?nextRecording(site,voiceId,service):readingKey(site.mass.reading+1)):
      site.mass&&site.time<24?readingKey(0):nextRecording(site,voiceId,service);
    for(const k of clips.keys())if(k!==key&&k!==ahead)clips.delete(k);
    if(ahead&&!site.waiting&&(singing?hymnLength-phase:remaining)<6&&(ahead==='song'||s.sermonVoice!==false))load(ahead);
    if(!singing&&s.sermonVoice===false){stop();wet.gain.setTargetAtTime(0,now,.02);return}
    if(!singing&&!reverb){
      reverb=ctx.createConvolver();
      reverb.buffer=chapelImpulse(ctx,room);
      reverb.connect(wet);
    }
    const position=singing?phase:offset;
    if(source&&(key!==current||Math.abs(now-started-position)>.45))stop();
    const buffer=load(key);
    if(!source&&buffer&&position<buffer.duration){
      source=ctx.createBufferSource();
      source.buffer=buffer;
      const voice=source,gain=envelope=ctx.createGain();
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(1,now+.025);
      source.connect(gain);
      gain.connect(pan);
      if(!singing)gain.connect(reverb);
      voice.onended=()=>{voice.disconnect();gain.disconnect()};
      source.start(0,position);
      started=now-position;
      current=key;
    }
    // Follow the energy of the spoken syllable, including breaths within a cue.
    if(source&&!singing&&now-lastMouth>=1/40){
      const dt=now-lastMouth;
      lastMouth=now;
      speaker=site;
      const data=buffer.getChannelData(0);
      const index=Math.floor((now-started)*buffer.sampleRate);
      const end=Math.min(data.length,index+Math.floor(buffer.sampleRate*.065));
      let energy=0;
      for(let i=index;i<end;i+=4)energy+=data[i]**2;
      const level=Math.min(1,Math.sqrt(energy*4/Math.max(1,end-index))*8);
      const old=site.mouth??0;
      site.mouth=old+(level-old)*(1-Math.exp(-dt*(level>old?38:16)));
    }
  }
  return {quiet(release){courtyard.stop();quiet(release)},update};
}
