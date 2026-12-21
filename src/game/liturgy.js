import {calendar,DAY} from './liturgical-calendar.js';
import {datTimestamp,SIMULATION_RATE,VIETNAM_OFFSET} from '../dat-clock.js';

const hour=3600000,second=SIMULATION_RATE*1000;
const ordinary=[18],eve=[19,21];
const format=h=>String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');
function schedule(day){
  const today=calendar(day),date=new Date(day);
  const christmas=date.getUTCMonth()===11&&date.getUTCDate()===24;
  const hours=christmas?eve:today.kind==='supper'?[18]:today.kind==='passion'?[15]:
    today.kind==='vigil'?[20]:today.sun?[16,18,20]:ordinary;
  return hours.map(h=>{
    const nightMass=christmas&&h===21,choirOnly=christmas&&h===19;
    const sundayVigil=date.getUTCDay()===6&&h===18&&today.kind==='mass'&&
      (today.title.startsWith('Thứ Bảy')||today.title==='Tuần Bát nhật Phục sinh');
    const celebration=nightMass||today.kind==='vigil'||sundayVigil?calendar(day+DAY):today;
    const title=nightMass?'Đêm Giáng sinh':choirOnly?'Ca đoàn Giáng sinh':
      today.kind==='vigil'?'Canh thức Vượt Qua':sundayVigil?'Lễ vọng · '+celebration.title:celebration.title;
    return {day,compact:today.sun&&!christmas&&h<20,start:day+h*hour,nightMass,choirOnly,celebration,title,label:format(h),kind:today.kind};
  });
}
let cached;
// Include adjacent dates so evening vigils keep their identity after midnight.
export function liturgy(car){
  const now=datTimestamp(car)+VIETNAM_OFFSET;
  const day=Math.floor(now/DAY)*DAY;
  if(cached?.day!==day){
    const date=new Date(day),today=calendar(day),events=schedule(day);
    const stamp=date.getUTCDate()+'/'+(date.getUTCMonth()+1)+'/'+date.getUTCFullYear();
    cached={day,today,events,stamp,all:[...schedule(day-DAY),...events,...schedule(day+DAY)],
      vigil:date.getUTCMonth()===11&&date.getUTCDate()===24,
      christmas:date.getUTCMonth()===11&&date.getUTCDate()===25};
  }
  const {today,events,all,vigil,christmas}=cached;
  const service=all.findLast(e=>e.start<=now),next=all.find(e=>e.start>now);
  const elapsed=(now-service.start)/second,until=(next.start-now)/second,h=(now-day)/hour;
  const midnight=christmas&&h*hour<28*second;
  const muted=next.kind==='passion'||next.kind==='vigil';
  const chime=midnight?h*hour/second:until<=12&&!muted?12-until:
    elapsed<5.4&&!['passion','vigil'].includes(service.kind)?elapsed+12:null;
  return {...service,elapsed,today,events,next,stamp:cached.stamp,
    festive:(vigil&&h>=18)||(christmas&&h<4),
    preload:until<18&&!muted?'peal':vigil&&h>=23.85?'midnight':null,
    chime,bell:midnight?'midnight':'peal'};
}

export const bellRange=650;
export function bellMix(car,site){
  const p=car.onFoot??car,yaw=car.soundYaw??p.yaw??0;
  const dx=site.x-p.x,dz=site.z-p.z,d=Math.hypot(dx,dz);
  const distance=Math.min(1,d/bellRange);
  const inside=dz>0&&dz<22&&Math.abs(dx)<site.width;
  return {level:(inside ? .36 : .86)*(1-distance)**1.35/(1+d/195),
    pan:.86*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(18,d),
    cutoff:inside?2700:7500-6200*Math.sqrt(distance)};
}
