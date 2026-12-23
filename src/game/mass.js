import {congregationRite,ceremony,homilyStart,readings} from './rites.js';
import {easeAngle} from './church-view.js';
// Cues follow the service timeline supplied by the parish.
const smooth=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)};
export function massAt(t,duration,homilyEnd){
  if(t>=duration)return null;
  const left=duration-t;
  const reading=t>=24&&t<homilyStart?Math.floor((t-24)/7):null;
  const cue=readings[reading];
  const [title,pose]=t<24?['Nhập lễ','stand']:
    cue?[cue.title,reading===2?'stand':'sit']:
    t<homilyEnd?['Bài giảng','sit']:
    left>100?['Dâng lễ','sit']:
    left>86?[left<99&&left>87?'Truyền phép':'Kinh nguyện Thánh Thể','kneel']:
    left>80?['Kinh Lạy Cha','stand']:
    left>21?['Hiệp lễ','stand']:
    left>17?['Tạ ơn','kneel']:['Kết lễ','stand'];
  return {title,pose,reading,cue,gesture:congregationRite(t,left),ritual:ceremony(t,duration,homilyEnd),invite:left<=64&&left>=43,left,
    minister:smooth((86-left)/5)*smooth((left-16)/5),
    audio:cue?null:t<homilyEnd?t:left<=24?24-left:left<=80&&left>56?80-left:null};
}

export function canReceive(site,p){
  return site?.mass?.invite&&p?.activity?.seat?.church===site.id&&
    !p.activity.procession&&site.received!==site.service;
}
export function joinCommunion(site,p){
  if(!canReceive(site,p))return false;
  const {seat}=p.activity;
  p.activity.procession={start:site.time,service:site.service,home:{...seat}};
  return true;
}

// Travel across the row first, then down the unobstructed centre aisle.
// The player keeps their original standing point for leaving the pew.
export function procession(x,z,t){
  const row=z-.82,lane=Math.sign(x)*.63;
  const points=[[x,row],[lane,row],[lane,-15.79],[0,-16.15]];
  const lengths=points.slice(1).map(([u,v],i)=>Math.hypot(u-points[i][0],v-points[i][1]));
  const duration=lengths.reduce((a,b)=>a+b,0)/1.55;
  const pause=t-duration;
  if(pause>=0&&pause<2.8)return {
    x:0,z:-16.15,yaw:0,receive:smooth(pause/.85)*smooth((2.8-pause)/.65),
    bow:smooth(pause/.4)*smooth((1-pause)/.5),
    lift:smooth((pause-1.44)/.54)*smooth((2.6-pause)/.36)
  };
  const back=pause>=2.8;
  let distance=(back?duration+2.8-pause:t)*1.55;
  if(distance<0)return null;
  for(let i=0;i<lengths.length;i++){
    const len=lengths[i];
    if(distance<=len&&len>0){
      const [a,b]=points[i],[u,v]=points[i+1],f=distance/len;
      return {x:a+(u-a)*f,z:b+(v-b)*f,yaw:Math.atan2(a-u,b-v)+(back?Math.PI:0),walking:true};
    }
    distance-=len;
  }
  return null;
}

export function followMass(site,p,dt){
  site.giving=0;
  const a=p?.activity,seat=a?.seat;
  if(seat?.church!==site.id)return;
  const mass=site.mass,trip=a.procession;
  if(trip){
    const {home}=trip;
    const step=mass&&trip.service===site.service&&procession(home.x-site.x,home.z-site.z,site.time-trip.start);
    if(step){
      Object.assign(seat,{x:site.x+step.x,z:site.z+step.z,facing:easeAngle(seat.facing,step.yaw,14,dt)});
      site.giving=(step.receive??0)*(1-(step.lift??0));
      if(site.giving>.95)site.received=site.service;
      a.rite={sit:0,kneel:0,...step};
      return;
    }
    Object.assign(seat,home);
    delete a.procession;
  }
  if(!mass){delete a.rite;return}
  const rite=a.rite??{sit:1,kneel:0};
  const approach=(v,target)=>v+Math.sign(target-v)*Math.min(dt*1.35,Math.abs(target-v));
  const gesture=mass.gesture;
  a.rite={cross:gesture?.cross,turn:Math.sign(seat.x-site.x)*(gesture?.turn??0),bow:gesture?.bow??0,
    sit:approach(rite.sit,Number(mass.pose==='sit')),kneel:approach(rite.kneel,Number(mass.pose==='kneel'))};
}
