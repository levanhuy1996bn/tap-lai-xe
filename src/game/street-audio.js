import {cabinMix} from './car-music.js';
import {guests,lakeSites} from './lake-life.js';
import {cityOpen} from './city-lots.js';

export const stations={off:'Tắt radio',jazz:'Tài Xế · Jazz',acoustic:'Tài Xế · Acoustic',lofi:'Tài Xế · Lofi',chill:'Tài Xế · Chill',dance:'Tài Xế · EDM',piano:'Tài Xế · Không lời'};
const scores={
  jazz:[94,[46,43,48,41],[14,15,19,22,21,17,12,10]],
  acoustic:[82,[48,43,45,41],[0,7,12,16,19,16,12,7]],
  lofi:[78,[48,45,41,43],[12,19,14,16,21,16,14,7]],
  chill:[96,[45,41,48,43],[7,12,19,15,10,14,7,12]],
  dance:[124,[38,46,41,48],[12,12,19,24,22,19,12,7]],
  piano:[68,[43,40,36,38],[7,16,19,24,19,16,14,12]]
};
const calls=['Mời cô chú ghé xem nào!','Bánh mì nóng giòn đây!','Hôm nay có trái cây tươi đấy!'];
const chat=['Chiều nay mình đi đâu nhỉ?', 'Đợi mình một chút nhé!', 'Hẹn gặp lại ngày mai nhé!', 'Cho mình một ly cà phê sữa.'];

export function venueMusic(type,hour){
  if(type==='plaza')return 'carol';
  if(type==='bar'&&guests(type,hour))return hour>=20||hour<2?'dance':'jazz';
  if(type==='karaoke'&&guests(type,hour))return 'chill';
  if(type==='cafe'&&cityOpen(type,hour))return hour<11?'acoustic':hour<17?'lofi':'jazz';
  if((type==='walk'||type==='night')&&hour>=20&&hour<23)return 'dance';
}
export function soundPlace(route,ear,hour,christmas=true){
  let best=null,range=38;
  if(christmas&&route.district&&(hour>=17.5||hour<5.5)){
    const site={x:-415,z:250},distance=Math.hypot(ear.x-site.x,ear.z-site.z);
    if(distance<49)return {site,type:'plaza',level:1-distance/49};
  }
  if(route.district)for(const site of lakeSites){
    if(site.type==='promenade')continue;
    const d=Math.hypot(site.x-ear.x,site.z-ear.z);
    if(d>=range)continue;
    const crowd=guests(site.type,hour);
    if(!crowd&&site.type!=='garden')continue;
    range=d;
    best={site,type:site.type==='garden'?'park':site.type,level:(1-d/38)**1.3*(.55+.075*crowd)};
  }
  for(const sites of [route.parks,route.cityLots]){
    for(const site of sites??[]){
      const type=site.feature?'park':site.type;
      if(!['park','cafe','market','night','walk','mall','karaoke','bar'].includes(type))continue;
      const d=Math.hypot(site.x-ear.x,site.z-ear.z);
      if(d>=range||!cityOpen(type,hour)||(type==='walk'&&(hour<15||hour>=23)))continue;
      range=d;
      best={site,type,level:(1-d/38)**1.3};
    }
  }
  return best;
}

// Stream the long plaza track locally to avoid retaining a full decoded song on mobile.
export function streetAudio(ctx,master,ambient){
  const radio=ctx.createGain(),local=ctx.createStereoPanner(),shop=ctx.createGain();
  const filter=ctx.createBiquadFilter();
  filter.type='lowpass';
  radio.connect(filter).connect(master);
  shop.connect(local);
  local.connect(ambient);
  let bell=0,clack=0,whistle=0;
  let heardHorn;
  let siren=0, regional=0, nextAmbulance=0;
  let beat=0,next=0,channel,lastPlace,nextPlace=0,nextCall=0,nextFx=0,line=0,phrase,nextFoot=0;
  const speech=globalThis.speechSynthesis;
  let carol, retryAt=0;
  function plazaMusic(active){
    if(!active){carol?.pause();return}
    if(ctx.currentTime<retryAt||carol&&!carol.paused)return;
    if(!carol){
      carol=new Audio(import.meta.env.BASE_URL+'audio/jingle-bells.mp3');
      carol.loop=true;
      ctx.createMediaElementSource(carol).connect(shop);
    }
    carol.play().catch(()=>{retryAt=ctx.currentTime+3});
  }
  function quiet(){
    plazaMusic(false);
    if(phrase&&speech&&!speech.pending)speech.cancel();
    phrase=null;
    radio.gain.setTargetAtTime(0,ctx.currentTime,.025);
    shop.gain.setTargetAtTime(0,ctx.currentTime,.025);
    local.pan.value=0;
  }
  function tone(out,t,hz,end,len,level,type='sine'){
    const osc=ctx.createOscillator(),g=ctx.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+len);
    g.gain.setValueAtTime(.0001,t);
    g.gain.linearRampToValueAtTime(level,t+Math.min(.022,len/4));
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    osc.connect(g).connect(out);
    osc.start(t);osc.stop(t+len+.01);
  }
  function music(out,id,now){
    const [bpm,roots,notes]=scores[id],period=30/bpm;
    if(channel!==id||next<now-.2){channel=id;next=now;beat=0}
    if(next>now+.09)return;
    const t=Math.max(now,next),root=roots[(beat>>3)%4];
    const key=n=>440*2**((root+n-69)/12);
    const note=key(notes[beat%8]);
    tone(out,t,note,note,period*2,.072,id==='dance'?'triangle':'sine');
    if(beat%4===0){
      for(const n of [0,7,14])tone(out,t,key(n),key(n),period*5,.042);
    }
    if(id!=='piano'&&beat%2===0)tone(out,t,130,44,.18,id==='dance'?.15:.075);
    if(id==='dance'&&beat%2)tone(out,t,key(-12),key(-12),period,.16,'triangle');
    beat++;next=t+period*(id==='jazz'?(beat%2?1.32:.68):1);
  }
  let waterNoise,nextSurf=0;
  function splash(now,duration,level){
    if(!waterNoise){
      waterNoise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.7),ctx.sampleRate);
      const samples=waterNoise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=waterNoise;
    band.type='bandpass';
    band.frequency.setValueAtTime(1650,now);
    band.frequency.exponentialRampToValueAtTime(380,now+duration);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level,now+duration*.17);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    source.connect(band).connect(gain).connect(ambient);
    source.start(now,Math.random()*.15,duration);
  }
  function update(scene,car){
    if(!scene)return quiet();
    const {settings:s,route,hour,cabin}=scene,now=ctx.currentTime,ear=car.onFoot??car;
    if(now>=nextPlace||route!==lastPlace?.route||lastPlace?.christmas!==s.christmas){
      lastPlace={route,christmas:s.christmas,place:soundPlace(route,ear,hour,s.christmas)};
      nextPlace=now+.32;
    }
    const place=lastPlace.place;
    const alert=car.roadAlert?.until>car.datClock||car.police?.active||scene.warning;
    const station=scores[s.radioStation]&&s.radioVolume?s.radioStation:null;
    const mix=cabinMix(car,alert||s.musicState?.current.duck,performance.now());
    filter.frequency.setTargetAtTime(mix.frequency,now,.045);
    radio.gain.setTargetAtTime(station?s.radioVolume/100*mix.gain:0,now,.1);
    const venue=!scene.musicOnly&&!s.musicState?.current.playing&&!station&&s.ambientVolume>0&&venueMusic(place?.type,hour);
    shop.gain.setTargetAtTime(venue?place.level*(alert?.18:.95):0,now,.1);
    plazaMusic(venue==='carol');
    if(station||venue&&venue!=='carol')music(station?radio:shop,station||venue,now);
    if(scene.musicOnly)return;
    const horn=car.trafficHorn;
    if(horn&&horn!==heardHorn){
      heardHorn=horn;
      const level=(1-Math.hypot(horn.x-ear.x,horn.z-ear.z)/36)*s.trafficVolume/100;
      if(level>0&&car.datClock-horn.at<.4){
        tone(master,now,396,390,.21,.12*level,'triangle');
        tone(master,now,505,498,.19,.085*level,'triangle');
      }
    }
    if(now>=nextAmbulance&&s.trafficVolume>0){
      nextAmbulance=now+.24;
      let distance=85;
      for(const lane of [car.blockCars,car.datTraffic]){
        if(!lane)continue;
        for(const bot of lane){
          if(bot.visible&&bot.vehicle?.emergency&&!bot.crash&&!bot.recoil)
            distance=Math.min(distance,Math.hypot(bot.x-ear.x,bot.z-ear.z));
        }
      }
      if(distance<85){
        const gain=(1-distance/85)*.13*s.trafficVolume/100;
        const pulse=distance<26 ? .23 : .38;
        tone(master,now,660,1040,pulse,gain);
        tone(master,now+pulse,1040,660,pulse,gain);
        nextAmbulance=now+pulse*2+.06;
      }
    }
    if(car.police?.active&&now>=siren&&s.trafficVolume>0){
      siren=now+6;
      for(let i=0;i<2;i++)tone(master,now+i*.26,760,1190,.24,.07*s.trafficVolume/100);
    }
    if(!s.ambientVolume||!s.roadVolume)return;
    if(car.rail?.warning){
      const {distance,phase,passing}=car.rail;
      const level=Math.max(0,1-distance/80);
      if(level&&now>=bell){
        tone(ambient,now,945,930,.41,.16*level);
        tone(ambient,now,1890,1860,.22,.05*level);
        bell=now+.48;
      }
      if(level&&phase>6&&phase<9&&now>=whistle){
        for(const hz of [311,370,466])tone(ambient,now,hz,hz*.97,1.65,.09*level,'triangle');
        whistle=now+4;
      }
      if(level&&passing&&now>=clack){
        tone(ambient,now,105,38,.31,.35*level,'triangle');
        tone(ambient,now+.12,190,70,.11,.1*level,'triangle');
        clack=now+.34;
      }
    }
    if(ear.water||ear.slide?.seated){
      if(now>=nextSurf){
        const impact=car.datClock-ear.splash<.24;
        const moving=ear.moving||ear.slide;
        splash(now,impact?.67:moving?.42:1.52,impact?.28:moving?.11:.061);
        nextSurf=now+(moving?.4:1.1);
      }
    }else if(car.onFoot?.moving&&!car.onFoot.bike&&now>=nextFoot){
      tone(ambient,now,155,55,.092,.09,'triangle');
      nextFoot=now+(ear.running?.27:.43);
    }
    if(now>=regional&&!alert){
      regional=now+6+Math.random()*6;
      if(scene.biome==='industry'&&hour>=7&&hour<18){
        for(let i=0;i<9;i++)tone(ambient,now+i*.12,154,55,.1,.062,'triangle');
      }else if(scene.biome==='plains'){
        if(hour>=5&&hour<8){
          [510,680,540,820].forEach((hz,i)=>tone(ambient,now+i*.16,hz,hz*(i===3?.72:1.22),i===3?.68:.17,.045,'triangle'));
        }else for(let i=0;i<2;i++)tone(ambient,now+i*.31,375,115,.2,.05,'sawtooth');
      }
    }
    if(!place){
      if(now>=nextFx&&(hour<5||hour>=19)&&scene.biome!=='city'){
        for(let i=0;i<3;i++)tone(ambient,now+i*.095,3680,3900,.06,.013);
        nextFx=now+2+Math.random()*3;
      }
      return;
    }
    const {type,site,level}=place,yaw=car.soundYaw??ear.yaw;
    local.pan.setTargetAtTime(Math.max(-1,Math.min(1,((site.x-ear.x)*Math.cos(yaw)-(site.z-ear.z)*Math.sin(yaw))/20)),now,.12);
    if(now>=nextFx){
      nextFx=now+.7+Math.random()*1.8;
      if(type==='park'){
        if(site.lake)tone(local,now,430,170,.35,.063*level,'triangle');
        if(site.court&&hour<22)for(let i=0;i<3;i++)tone(local,now+i*.38,160,65,.14,.18*level);
        else if(hour>5&&hour<19)tone(local,now,1640,2980,.19,.08*level);
      }else{
        if(!alert&&(type==='night'||type==='walk'||type==='cafe'&&hour>=11&&hour<13)){
          tone(local,now,2140,2130,.31,.052*level);
          tone(local,now+.08,2870,2850,.26,.037*level);
        }
        // Distant crowd murmur, distinct from intelligible nearby calls.
        for(let i=0;i<6;i++){
          const hz=105+Math.random()*105;
          tone(local,now+i*.125,hz,hz*(.85+Math.random()*.4),.21,.038*level,'triangle');
        }
      }
    }
    if(car.parish||!s.streetVoices||!speech||speech.speaking||speech.pending||level<.32||now<nextCall||alert||type==='park')return;
    nextCall=now+15+Math.random()*11;
    const voice=speech.getVoices().find(v=>v.localService&&/^vi[-_]/i.test(v.lang));
    if(!voice)return;
    const lines=type==='market'||type==='night'?calls:chat;
    phrase=new SpeechSynthesisUtterance(lines[line++%lines.length]);
    phrase.voice=voice;phrase.lang='vi-VN';
    phrase.volume=level*s.ambientVolume*s.roadVolume/10000*(cabin?.25:.68);
    phrase.onend=()=>{phrase=null};
    speech.speak(phrase);
  }
  return {update,quiet};
}
