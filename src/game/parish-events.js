import {datTimestamp,VIETNAM_OFFSET} from '../dat-clock.js';
import {personal} from './cloud.js';
import {journal,remember} from './parish-journal.js';

const rounds=[
  {id:'gifts',role:'helper',from:420,to:480,title:'Gói quà sẻ chia',action:'Gói quà',points:[[4.7,4],[4.7,10]]},
  {id:'flowers',role:'sister',from:480,to:600,title:'Chăm hoa nhà thờ',action:'Tưới hoa',points:[[-5.35,4],[-5.35,8]]},
  {id:'sweep',role:'helper',from:840,to:990,title:'Cùng dọn sân',action:'Gom lá',points:[[3,5],[-3,10],[3,12]]}
];
const time=n=>Math.floor(n/60)+'h'+String(n%60).padStart(2,'0');
export function courtyardSchedule(clock,life){
  const day=new Date(clock.today.day);
  const christmas=day.getUTCMonth()===11&&[24,25].includes(day.getUTCDate());
  return rounds.map(r=>{
    const from=r.from+life.delay,to=r.to+life.delay;
    const title=r.id!=='gifts'?r.title:christmas?'Quà Giáng sinh':clock.today.sun?'Quà Chúa nhật':r.title;
    return {...r,title,from,to,hours:time(from)+'–'+time(to),key:clock.stamp+'/'+r.id,
      host:life.actors.find(a=>a.role===r.role)};
  });
}
function minutes(car){
  return (datTimestamp(car)+VIETNAM_OFFSET-car.liturgy.today.day)/60000;
}
function distance(site,p,x,z){return Math.hypot(p.x-site.x-x,p.z-site.z-z)}
function eligible(p){return p&&!p.bike&&!p.activity&&!p.ride&&!p.carrying&&!p.order}
export function updateCourtyard(car){
  const site=car.parish,p=car.onFoot,clock=car.liturgy;
  let visit=car.courtyard;
  if(!site||!clock||!eligible(p)||p.z<site.z||p.z>site.z+24||Math.abs(p.x-site.x)>16){
    if(visit)visit.site.life.outreach=null;
    car.courtyard=null;
    return;
  }
  if(visit?.site!==site||visit.day!==clock.stamp||visit.person!==p||visit.owner!==personal(site.id)){
    if(visit)visit.site.life.outreach=null;
    const schedule=courtyardSchedule(clock,site.life);
    const rows=journal(site.id);
    for(const event of schedule)event.done=rows.some(r=>r.kind==='event'&&r.event===event.key);
    visit=car.courtyard={site,day:clock.stamp,person:p,owner:personal(site.id),schedule};
  }
  const now=minutes(car);
  const current=visit.schedule.find(e=>now>=e.from&&now<e.to);
  if(current!==visit.event){
    if(visit.joined)car.notice='Đã hết giờ sinh hoạt sân nhà thờ.';
    Object.assign(visit,{event:current,index:0,joined:false,reply:null});
  }
  site.life.outreach=current??null;
  if(current)current.progress=visit.joined?visit.index:null;
  let nearest=3,actor;
  for(const a of site.life.actors){
    if(!a.job||a.job==='prayer'||!a.attentive)continue;
    const d=distance(site,p,a.x,a.z);
    if(d<nearest){nearest=d;actor=a}
  }
  if(actor!==visit.actor||car.datClock>=visit.until)visit.reply=null;
  visit.actor=actor;
  visit.target=visit.joined?current.points[visit.index]:null;
}
export function courtyardAction(car,v,action){
  if(!v||car.courtyard!==v||v.person!==car.onFoot||car.parish!==v.site||!eligible(car.onFoot))return false;
  const {site,actor,event,person:p}=v;
  if(v.owner!==personal(site.id)||v.day!==car.liturgy.stamp)return false;
  const now=minutes(car);
  if(action==='cancel'&&v.joined){
    Object.assign(v,{index:0,joined:false,target:null,reply:null});
    return true;
  }
  const current=event&&now>=event.from&&now<event.to&&!event.done;
  if(action==='work'){
    if(!current||!v.joined||!v.target||distance(site,p,...v.target)>1.85)return false;
    p.facing=Math.atan2(p.x-site.x-v.target[0],p.z-site.z-v.target[1]);
    v.target=event.points[++v.index];
    return true;
  }
  if(!actor?.attentive||!actor.job||actor.job==='prayer'||distance(site,p,actor.x,actor.z)>=3)return false;
  let line;
  if(action==='wave'){
    p.waveUntil=performance.now()+1700;
    actor.waveAt=car.datClock;
    line=actor.role==='priest'?'Chúc con bình an!':'Rất vui được gặp bạn!';
  }else if(action==='time'){
    const next=car.liturgy.next;
    line=(next.day>car.liturgy.today.day?'Ngày mai ':'Hôm nay ')+next.label+' · '+next.title;
  }else if(action==='directions'){
    line=actor.role==='priest'?'Hang đá Đức Mẹ ở giữa sân sau nhà thờ.':
      actor.role==='sister'?'Các lớp giáo lý và phòng ca đoàn ở tầng trên nhà mục vụ, phía tây nhà thờ.':
      'Bãi đỗ xe ở hai bên sân. Xin chừa lối chính cho người đi bộ.';
  }else if(current&&event.host===actor&&action==='join'&&!v.joined){
    v.joined=true;v.index=0;v.target=event.points[0];
    line='Mời bạn đến điểm có dấu vàng.';
  }else if(current&&event.host===actor&&action==='finish'&&v.joined&&v.index===event.points.length){
    event.done=true;v.joined=false;
    remember(car,site,'event',event);
    line='Cảm ơn bạn đã cùng góp sức!';
    actor.waveAt=car.datClock;
  }else return false;
  // A reply replaces the automatic greeting, including its voice and subtitle.
  site.life.speech=null;
  actor.greeted=true;
  site.life.next=Math.max(site.life.next??0,car.datClock+4);
  p.facing=Math.atan2(p.x-site.x-actor.x,p.z-site.z-actor.z);
  v.reply=line;v.until=car.datClock+4;
  return true;
}
