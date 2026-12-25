import {updateCongregation,easeCongregation} from './congregation.js';
import {updateCourtyard} from './parish-events.js';
import {remember} from './parish-journal.js';
import {selection} from './season-readings.js';
import {updateRooms} from './parish-rooms.js';
import {parishLife} from './parish-life.js';
import {homilyStart} from './rites.js';
import {commute,startDrivers} from './parish-traffic.js';
import {easeAngle} from './church-view.js';
import {massAt,followMass,procession} from './mass.js';
import {parishStyle} from './parish-plan.js';
import {liturgy} from './liturgy.js';
import homilies from './homilies.json' with {type:'json'};

// Each clip includes a short rest before the next paragraph.
export const hymnLength=24;
const lengths=Object.fromEntries(Object.entries(homilies).map(([id,parts])=>
  [id,parts.reduce((sum,p)=>sum+p.length,hymnLength)]));
// Christmas has regional recordings. Elsewhere use two complete parts of
// the family reflection without references to Christmas or a named parish.
// Preserve two complete spoken phrases in the short Sunday services.
const shortHomily=parts=>parts[6].cues[1][1]+.2;
const finalRites=26.5;
function readingPlan(style,clock){
  const cues=selection(clock);
  const voice=cues?'thien-an':style;
  const parts=homilies[voice];
  const middle=1+Math.abs(Math.floor(clock.start/3600000))%5;
  const order=clock.compact?[6]:clock.kind==='passion'?[]:cues?[1,2]:[0,middle,7];
  const duration=clock.nightMass?lengths[style]+hymnLength:234;
  // Reserve the altar approach even with the longest recorded paragraph.
  if(homilyStart+order.reduce((sum,i)=>sum+parts[i].length,0)>duration-108)order[1]=6;
  let end=homilyStart;
  const tracks=order.map(i=>{
    const begin=end;
    end+=clock.compact?shortHomily(parts):parts[i].length;
    return {clip:i,begin,end,offset:parts.slice(0,i).reduce((a,b)=>a+b.length,hymnLength)};
  });
  return {end,tracks,cues,voice};
}
export function serviceAt(time,id='anh-sao'){
  id=parishStyle(id);
  const phase=time%lengths[id];
  let offset=phase-hymnLength;
  if(offset<0)return {phase,singing:true};
  const parts=homilies[id];
  let clip=0;
  while(clip<parts.length-1&&offset>=parts[clip].length)offset-=parts[clip++].length;
  const part=parts[clip];
  const cue=part.cues.find(([start,end])=>offset>=start-.08&&offset<end+.12);
  const speech=cue?soft((offset-cue[0]+.08)/.19)*soft((cue[1]+.12-offset)/.22):0;
  return {phase,singing:false,clip,offset,speech,line:cue?.[2],remaining:part.length-offset,
    next:clip+1<parts.length?clip+1:null};
}
const clamp=t=>Math.max(0,Math.min(1,t));
const soft=t=>clamp(t)**2*(3-2*clamp(t));
function beat(t,start,end,fade=.5){
  return soft((t-start)/fade)*soft((end-t)/fade);
}
export function preacherPose(time,id){
  const {phase,singing,speech=0,offset}=serviceAt(time,id);
  const verse=Math.floor(phase/8);
  const t=phase%8;
  const read=singing ? .15 : beat(t,0,2.42,.87);
  const hand=speech*beat(t,2.05,6.73,1.32);
  return {
    read,hand,side:verse%2===0?1:-1,
    gaze:(1-read)*(singing ? .42 : .46*Math.sin(.73*time)),
    nod:-.46*read+.047*Math.sin(2.7*time)+speech*.06*Math.cos(4.2*t),
    mouth:speech*Math.abs(Math.sin(time*12.2)*.7+.3*Math.cos(time*20.1)),
    page:singing?0:soft((offset-.18)/1.55)
  };
}
export function choirBreath(phase,i){
  const pulse=phase+i*.019;
  return phase>=23.48?0:beat(pulse%6,0,5.94,.26)*(.75+.22*Math.sin(pulse*8.38));
}

// Fill outer seats first, then the middle on Sundays. Reserve the aisle end.
function choosePew(site,actor,player){
  const sign=Math.sign(actor.x);
  const rows=site.pews.filter(p=>Math.sign(p.dx)===sign).reverse();
  if(actor.transport)rows.reverse();
  else if(site.sunday&&!site.arrived)rows.splice(-2);
  for(const outer of [true,false])for(const pew of rows){
    const seat=pew.dx+(outer?sign*(pew.length/2-.55):0);
    if(site.people.some(a=>a.pew===pew&&Math.abs(a.seat-seat)<.73))continue;
    if(player?.church===site.id&&Math.abs(player.z-site.z-pew.dz)<.1&&Math.abs(player.x-site.x-seat)<.73)continue;
    actor.pew=pew;
    actor.seat=seat;
    return true;
  }
  return false;

}

function start(site,player,vehicle,changeover=false){
  site.time=0;
  site.people=[];
  for(let i=0;i<(site.sunday?24:12);i++){
    const side=i%2?-1:1;
    const a={i,x:side*.83,z:i>=12?14+(i-12)*1.48:3.8+(i-4)*2.51,yaw:0,stride:0,sit:0,gait:0,stage:'enter'};
    if(changeover&&i<4)a.z=31+i*1.65;
    if((i<4&&!changeover||site.arrived)&&choosePew(site,a,player)){
      a.x=a.seat;a.z=a.pew.dz;a.stage='seated';a.sit=1;
    }
    if(i>=4&&vehicle&&!a.pew)a.x=aisleX(a,site,side,null,vehicle)??a.x;
    site.people.push(a);
  }
}

function move(a,x,z,dt){
  const dx=x-a.x,dz=z-a.z,len=Math.hypot(dx,dz);
  if(len<.001)return true;
  const step=Math.min(len,(a.transport?1.75:1.21+.08*(a.i%3))*dt);
  const angle=Math.atan2(-dx,-dz)-a.yaw;
  a.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*8);
  a.yaw=Math.atan2(Math.sin(a.yaw),Math.cos(a.yaw));
  a.x+=dx*step/len;a.z+=dz*step/len;
  a.stride+=step*5.4;
  a.gait=Math.min(1,a.gait+dt*6);
  return step>=len;
}

// Approach the doorway along the two edges of the aisle. Detour around a car
// left on the forecourt, easing back into the lane before the threshold.
function aisleX(a,site,side,foot,vehicle){
  let x=side*.83;
  if(vehicle&&a.z>0){
    const dx=vehicle.x-site.x,dz=vehicle.z-site.z;
    const reach=vehicle.width+.44;
    if(Math.abs(dx-x)<reach){
      const target=dx+(dx>x?-reach:reach);
      const mix=soft(1-(Math.abs(a.z-dz)-vehicle.length-.28)/2.4);
      if(mix>0&&(Math.abs(target)>4.12||(a.z<1.55&&Math.abs(target)>1.22)))return null;
      x+=(target-x)*mix;
    }
  }
  if(foot&&!foot.church){
    const delta=foot.x-site.x-x;
    if(Math.abs(delta)<.6){
      const offset=soft(1-Math.max(0,Math.abs(a.z+site.z-foot.z)-.55)/1.05);
      x+=(delta>0?-.64:.64)*offset;
      if(a.z<1.8)x=Math.max(-1.24,Math.min(1.24,x));
    }
  }
  return x;
}
function processVisitor(site,a,player,vehicle,dt){
  const side=a.i%2?-1:1;
  let lane=side*.83;
  if(a.stage==='enter'||a.stage==='exit'){
    const x=aisleX(a,site,side,player,vehicle);
    const sign=a.stage==='enter'?-1:1;
    const queued=(site.departing?.includes(a)?site.departing:site.people).some(other=>other!==a&&other.stage===a.stage&&
      Math.abs(other.x-a.x)<.56&&(other.z-a.z)*sign>0&&(other.z-a.z)*sign<.85);
    if(x===null||queued){a.gait=Math.max(0,a.gait-dt*6);return}
    lane=x;
    const remaining=sign*((sign>0?23:a.pew?a.pew.dz-.82:1.8)-a.z);
    if(Math.abs(x-a.x)>.045&&remaining>.4){
      move(a,x,a.z+sign*.38,dt);
      return;
    }
  }
  switch(a.stage){
    case 'enter':
      if(a.z<2.3&&a.z>0&&site.open<.8)return;
      if(!a.pew&&a.z<2&&!choosePew(site,a,player))return;
      if(move(a,lane,a.pew?a.pew.dz-.82:1.8,dt)&&a.pew)a.stage='row';
      break;
    case 'row':
      if(move(a,a.seat,a.pew.dz-.82,dt))a.stage='turn';
      break;
    case 'turn':
      a.yaw*=Math.max(0,1-6*dt);
      a.gait=Math.max(0,a.gait-dt*4);
      if(Math.abs(a.yaw)<.06)a.stage='seated';
      break;
    case 'seated':{
      const leave=(site.duration??lengths[site.style??site.id])+((a.i+4)%12)*2.6;
      if(!site.waiting&&site.time>leave+(a.visits??0)*lengths[site.style??site.id])a.stage='rise';
      const mass=site.mass;
      const stand=mass?Number(mass.pose!=='sit'):beat(site.phase,13+a.i*.13,22+a.i*.11,1.4);
      const pace=dt*(1.12+.062*(a.i*5%7));
      a.kneel=(a.kneel??0)+Math.max(-pace,Math.min(pace,Number(mass?.pose==='kneel')-(a.kneel??0)));
      if(mass&&a.i<2&&mass.left<=80&&mass.left>64){
        const t=80-mass.left-a.i*8;
        const step=procession(a.seat,a.pew.dz,t);
        if(step){
          a.x=step.x;a.z=step.z;a.yaw=easeAngle(a.yaw,step.yaw,13,dt);a.sit=0;
          a.bow=step.bow??0;
          a.gait=step.walking?1:0;a.stride=t*8;
          a.receive=step.receive??0;
          site.giving=a.receive*(1-(step.lift??0));
          return;
        }
      }
      a.receive=0;a.bow=0;
      a.x=a.seat;
      a.sit+=Math.sign(1-stand-a.sit)*Math.min(pace,Math.abs(1-stand-a.sit));
      a.z=a.pew.dz-.82*(1-soft(a.sit));
      a.yaw=easeAngle(a.yaw,0,12,dt);a.gait=0;
      break;
    }
    case 'rise':
      a.sit=Math.max(0,a.sit-dt*1.3);
      a.z=a.pew.dz-.82*(1-soft(a.sit));
      if(!a.sit)a.stage='aisle';
      break;
    case 'aisle':
      if(move(a,lane,a.z,dt)){a.stage='exit';a.pew=null}
      break;
    case 'exit':
      if(a.transport&&a.z>=2.5){a.stage='toLot';break}
      if(move(a,lane,23,dt)){a.stage=site.duration?'gone':'return';a.visits=(a.visits??0)+1}
      break;
    case 'return':
      if(move(a,side*3.35,23,dt))a.stage='yard';
      break;
    case 'yard':
      if(move(a,side*3.35,14,dt))a.stage='enter';
      break;
  }
}
export function stepParish(route,car,dt){
  const clock=car.liturgy=Number.isFinite(car.datStartedAt)&&Number.isFinite(car.datClock)?liturgy(car):null;
  const p=car.onFoot??car;
  const site=route.churches?.find(c=>Math.abs(c.x-p.x)<38&&Math.abs(c.z-p.z)<48);
  if(car.parish&&car.parish!==site){car.parish.atDoor=false;car.parish.welcome=false}
  car.parish=site??null;
  const local=site??(clock&&route.churches?.find(c=>Math.abs(c.x-p.x)<102&&Math.abs(c.z-p.z)<104));
  if(!local||!clock)car.roomActivity=car.roomVisit=car.rehearsal=null;
  if(!local)return updateCourtyard(car);
  updateVisitors(local,clock,car,p,dt);
  if(clock)updateRooms(route,local,car,dt);
  updateCourtyard(car);
}
function updateVisitors(site,clock,car,p,dt){
  const player=p.activity?.seat;
  let vehicle;
  if(!car.careerCycle&&car.vehicle?.body&&Math.abs(car.x-site.x)<9&&car.z>site.z-3){
    const {halfWidth,front,rear}=car.vehicle.body;
    const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw),half=(rear-front)/2,mid=(front+rear)/2;
    vehicle={x:car.x+sin*mid,z:car.z+cos*mid,width:Math.abs(sin)*half+Math.abs(cos)*halfWidth,
      length:Math.abs(cos)*half+Math.abs(sin)*halfWidth};
  }
  if(clock){
    // Start the next congregation on the first peal, while the old one leaves.
    // Christmas choir stays in place for the night Mass.
    if(clock.chime!=null&&clock.chime<12&&clock.bell==='peal'&&!clock.choirOnly){
      clock={...clock,...clock.next,elapsed:clock.chime-12};
    }
    site.sunday=clock.today.sun;
    site.celebration=clock.celebration;
    // Two in-game hours last 80 seconds. Keep speech at its recorded speed.
    const t=clock.elapsed;
    const end=clock.compact?homilyStart+shortHomily(homilies[selection(clock)?'thien-an':site.style??site.id]):0;
    const time=!clock.compact||t<0?t:t<8?t*3:t<end-16?t+16:
      end+(t-end+16)*(234-end)/finalRites;
    const duration=clock.choirOnly?hymnLength:clock.nightMass?Math.round((lengths[site.style??site.id]+hymnLength)*1000)/1000:234;
    site.welcome=time<4||time<duration&&(clock.nightMass||time>duration-6);
    site.duration=duration;
    site.waiting=clock.choirOnly;
    site.silent=t<0||time>=duration;
    site.displayDay=site.silent?clock.today:clock.celebration;
    site.arrived=time>24;
    site.arrivalTime=Math.min(0,t);
    const jump=Math.abs(time-(site.time??0))>3;
    if(!site.people||site.service!==clock.start||jump){
      const waiting=site.people&&clock.nightMass&&site.service===clock.start-7200000;
      if(!waiting){
        const previous=site.service!==clock.start&&clock.start-site.service===7200000&&time<2?[...(site.people??[]),...(site.departing??[])]:[];
        start(site,player,vehicle,previous.length>0);
        site.stale=site.silent&&!site.waiting&&time>duration+65;
        startDrivers(site,car,site.arrived,previous);
      }
      site.service=clock.start;
      site.readings=readingPlan(site.style??site.id,clock);
    }
    if(site.silent&&!site.waiting&&time>duration+65&&site.people.some(a=>!a.transport?.visible)){
      site.people=site.people.filter(a=>a.transport?.visible&&a.stage!=='gone');
    }
    site.time=time;
    parishLife(site,car,dt);
  }else{
    if(!site.people)start(site,player,vehicle);
    site.time+=dt;
  }
  const style=site.style??site.id;
  site.mass=clock&&site.time>=0&&!site.waiting?massAt(site.time,site.duration,clock.kind==='passion'?75:site.readings.end):null;
  if(site.mass){
    const mass=site.mass;
    if(mass.cue&&site.readings.cues)mass.cue=site.readings.cues[mass.reading];
    if(clock.kind==='passion'){
      // A simplified service of the Passion, never a Eucharistic consecration.
      mass.passion=true;
      mass.gesture=null;
      mass.audio=null;
      const r=mass.ritual;
      r.host=r.chalice=r.offer=r.blessing=0;
      r.response=false;
      if(!mass.cue){
        mass.title=site.time<24?'Thinh lặng':mass.left>140?'Lời nguyện trọng thể':
          mass.left>80?'Kính thờ Thánh Giá':mass.left>21?'Hiệp lễ':'Thinh lặng';
        mass.pose=mass.left>80?'kneel':'stand';
      }
    }
    const track=site.readings.tracks.find(c=>site.time>=c.begin&&site.time<c.end);
    if(clock.compact){
      const end=site.readings.end;
      if(clock.elapsed<8)mass.audio=clock.elapsed;
      else if(site.time>=site.readings.end)mass.audio=mass.left<=80?(80-mass.left)*finalRites/(234-end):null;
    }
    if(track)site.mass.audio=track.offset+(site.time-track.begin)+1e-7;
  }
  if(site.mass&&player?.church===site.id&&site.loggedService!==site.service){
    site.loggedService=site.service;
    remember(car,site,site.mass.passion?'passion':'mass');
  }
  site.phase=site.mass?.ritual.response?site.time-34:site.silent?0:site.mass?(site.mass.audio??hymnLength):site.time%lengths[style];
  followMass(site,car.onFoot,dt);
  for(const list of [site.departing,site.people]){
    if(!list)continue;
    for(const a of list){
      if(a.stage==='gone'||commute(site,a,car,dt,move))continue;
      processVisitor(site,a,player??car.onFoot,vehicle,dt);
    }
  }
  if(clock){updateCongregation(site,car,player,vehicle&&{...vehicle});easeCongregation(site,dt)}
  site.atDoor=[site.people,site.departing].some(group=>group?.some(a=>!a.hidden&&Math.abs(a.z)<4.7&&Math.abs(a.x)<1.6));
}
