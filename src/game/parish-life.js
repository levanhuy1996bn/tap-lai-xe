import {datHour} from '../dat-clock.js';

// Fictional residents. The last column shifts the daily rounds in game minutes.
export const residents={
  'anh-sao':['Giuse Minh','Maria An','Hạnh','#253552','#994838',0],
  'an-binh':['Phêrô Tâm','Têrêsa Mai','Hùng','#504036','#27685c',12],
  'thien-an':['Gioan Sơn','Anna Thảo','Trâm','#344456','#a96134',24],
  'duc-ba':['Phaolô Long','Maria Hiền','Dũng','#283039','#724c78',8],
  'thanh-giuse':['Giuse Khang','Clara Hương','Lan','#694d3b','#2c5980',18],
  fatima:['Antôn Phúc','Lucia Huệ','Quang','#3d5266','#745130',30],
  'la-vang':['Gioan Ân','Maria Trúc','Nga','#282b41','#7f3949',6],
  'man-coi':['Phanxicô Hòa','Rosa Như','Hải','#514438','#327774',15],
  'thanh-phero':['Phêrô Lâm','Anna Vân','Thu','#373b50','#9a642b',21],
  'kito-vua':['Đa Minh Bình','Têrêsa Ngọc','Đức','#292830','#445986',27],
  'nam-dinh':['Gioan Khôi','Anna Hương','Hà','#303842','#577260',9]
};
export const greetings=[
  'Chúc con về bình an. Nhớ giữ ấm khi đi đường nhé.',
  'Cảm ơn con đã đến dự lễ. Chúc gia đình con bình an.',
  'Chào con. Hôm nay đường về có đông xe không?',
  'Chúc con một ngày an lành. Hẹn gặp lại con nhé.',
  'Chào con. Lúc nào rảnh, con ghé nhà thờ nhé.',
  'Chào bạn. Mời bạn vào trong, đi nhẹ thôi nhé.',
  'Bạn cứ từ từ nhé. Lối vào ở ngay phía trước.',
  'Chào bạn. Nếu cần tìm chỗ ngồi, cứ hỏi sơ nhé.',
  'Bạn đến rồi à? Mời bạn vào bên trong nhé.',
  'Chào bạn. Chúc bạn một ngày thật bình an.',
  'Chào bạn. Hôm nay sân nhà thờ mát quá nhỉ?',
  'Chào anh chị. Bãi đỗ xe ở hai bên sân nhé.',
  'Bạn mới đến à? Mời bạn vào nhà thờ nhé.',
  'Chào bạn. Mình vừa quét xong khoảng sân này.',
  'Chào bạn. Hôm nay bạn đi một mình à?'
];

const ids=Object.keys(residents);
export function community(site){
  const i=ids.indexOf(site.id);
  const [father,sister,helper,habit,coat,delay]=residents[site.id];
  return {i,habit,coat,delay,actors:[
    {name:'Cha '+father,role:'priest',clip:i%5,side:1},
    {name:'Sơ '+sister,role:'sister',clip:5+(i*3)%5,side:-1},
    {name:helper,role:'helper',clip:10+(i%2?1+2*(i%3===0):i%3*2),side:1}
  ]};
}

// The game clock runs at 90x. Shifts use local hours, movements real seconds.
export function duty(role,h,after,delay){
  const local=h-delay/60;
  if(role==='priest'){
    if(after<0)return null;
    if(after<18+delay*.22)return 'welcome';
    if(local>=4&&local<5)return 'prayer';
    return null;
  }
  if(role==='sister'){
    if(local>=5&&local<8||local>=16&&local<19)return 'welcome';
    if(local>=8&&local<11||local>=14&&local<16)return 'flowers';
    if(local>=19&&local<21)return 'prayer';
  }else{
    if(local>=5&&local<7||local>=14&&local<17)return 'sweep';
    if(local>=7&&local<10||local>=17&&local<21)return 'welcome';
  }
  return null;
}

export function parishLife(site,car,dt){
  const life=site.life??=community(site);
  const now=car.datClock,h=datHour(car),p=car.onFoot;
  const reset=life.service!==site.service||Math.abs(now-life.last)>2;
  life.service=site.service;
  life.last=now;
  if(reset){life.speech=null;life.next=now}
  let nearest=2.85,who;
  for(const a of life.actors){
    const after=site.time-site.duration;
    const job=site.waiting&&a.role==='priest'?null:duty(a.role,h,after,life.delay);
    const priest=a.role==='priest',helper=a.role==='helper';
    if(reset||!a.job){
      a.x=priest&&after<3?0:a.side*(job==='flowers'?4.94:3.85);
      a.z=priest&&after<3?1.8:helper?8:3.8;
      a.stride=0;a.yaw=Math.PI;a.gait=0;a.greeted=false;a.wait=0;
    }
    a.job=job;
    if(!job)continue;
    const distance=p&&!p.activity&&p.z>site.z?Math.hypot(p.x-site.x-a.x,p.z-site.z-a.z):Infinity;
    if(distance>6)a.greeted=false;
    if(distance>=2.85)a.wait=0;
    if(distance<nearest&&!a.greeted&&job!=='prayer'&&(!priest||after>3)){
      nearest=distance;who=a;
    }
    const talking=distance<3.2&&job!=='prayer'&&(!priest||a.x>2.7);
    const cycle=(now+life.delay+(helper?6:0))%(helper?19:24);
    const x=a.side*(job==='flowers'?4.94:job==='prayer'?3.2:3.85);
    const z=priest?3.15:helper?(cycle<9?7:10):job==='flowers'?(cycle<12?4:8):3.6;
    const dx=x-a.x,dz=z-a.z,len=Math.hypot(dx,dz);
    const step=talking?0:Math.min(len,dt*(helper?1.05:1.23));
    if(step>0){
      a.x+=dx*step/len;a.z+=dz*step/len;a.stride+=step*5.8;
    }
    const target=talking?Math.atan2(site.x+a.x-p.x,site.z+a.z-p.z):
      len>.04?Math.atan2(-dx,-dz):job==='prayer'?0:job==='flowers'?Math.PI/2:a.side*2.17;
    const delta=target-a.yaw;
    a.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*5));
    a.gait=Math.max(0,Math.min(1,a.gait+dt*(step>0?5:-4)));
    a.attentive=talking;
  }
  const speech=life.speech;
  if(speech&&(!speech.actor.job||now>=speech.until||!p||p.activity||
      Math.hypot(site.x+speech.actor.x-p.x,site.z+speech.actor.z-p.z)>6))life.speech=null;
  if(who&&!life.speech&&now>=life.next){
    who.wait+=dt;
    if(who.wait<.38)return;
    who.wait=0;who.greeted=true;
    life.speech={actor:who,line:greetings[who.clip],start:now,until:now+4.6};
    life.next=now+8;
  }
}

// Greetings stay in the courtyard even when the altar microphone is muted
// between readings. Only the closest speaker can address the listener.
export function courtyardVoice(ctx,bus){
  const pan=ctx.createStereoPanner(),gain=ctx.createGain(),cache=new Map();
  pan.connect(gain).connect(bus);
  let active,source,started;
  function stop(){
    if(source){source.stop();source.disconnect();source=null}
    if(active)active.mouth=0;
    active=null;
  }
  function update(scene,car){
    const site=car.parish,speech=site?.life?.speech,p=car.onFoot,s=scene.settings;
    if(!speech||!p||scene.musicOnly||s.sermonVoice===false||!s.ambientVolume||!s.roadVolume||s.musicState?.current.playing)return stop();
    if(active!==speech){
      stop();
      active=speech;
      const clip=speech.actor.clip;
      if(!cache.has(clip)){
        if(cache.size>=4)cache.delete(cache.keys().next().value);
        cache.set(clip,fetch(import.meta.env.BASE_URL+'audio/parish-life/'+clip+'.mp3')
          .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
          .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{cache.delete(clip);return null}));
      }
      cache.get(clip).then(buffer=>{
        if(active!==speech||!buffer||site.life.speech!==speech)return;
        started=ctx.currentTime;
        source=ctx.createBufferSource();
        source.buffer=buffer;
        source.playbackRate.value=.98+.01*(site.life.i%5);
        speech.until=car.datClock+buffer.duration/source.playbackRate.value+.2;
        source.connect(pan);
        source.start();
      });
    }
    const x=site.x+speech.actor.x-p.x,z=site.z+speech.actor.z-p.z;
    const dist=Math.hypot(x,z),yaw=car.soundYaw??p.yaw??0,now=ctx.currentTime;
    pan.pan.setTargetAtTime((x*Math.cos(yaw)-z*Math.sin(yaw))/Math.max(1,dist),now,.08);
    gain.gain.setTargetAtTime(Math.max(0,1-dist/6)*1.15,now,.08);
    if(source){
      const data=source.buffer.getChannelData(0);
      const offset=Math.floor((now-started)*source.playbackRate.value*source.buffer.sampleRate);
      let peak=0;
      for(let i=offset;i<Math.min(offset+768,data.length);i+=8)peak=Math.max(peak,Math.abs(data[i]));
      speech.mouth=.45*(speech.mouth??0)+.55*Math.min(1,peak*3.2);
    }
  }
  return {update,stop};
}
