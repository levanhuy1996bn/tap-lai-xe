import {loopSeconds,cabinPose,passengerPose} from './sky-loop.js';
import {crossing,yachtPose} from './islands.js';

export const excursions={cable:'Cáp treo',yacht:'Du thuyền'};
const atStation=p=>p&&Math.hypot(p.x+554,p.z-302)<9;
export function validOffer(q){
  return !!q&&typeof q.to==='string'&&q.to.length<=128&&
    (q.kind==='cable'||q.kind==='yacht')&&Number.isSafeInteger(q.sent)&&
    (q.start===0||(Number.isSafeInteger(q.start)&&q.start>=q.sent&&q.start<=q.sent+35000));
}
function peer(car,id){
  const net=car.convoy,f=net?.peers.get(id);
  if(net?.connected&&!net.team.trip&&!net.blocked.includes(id)&&!f?.fallback&&
    atStation(f?.foot)&&performance.now()-f.at<4500&&
    net.team.members.some(m=>m.id===id&&!m.away&&!m.riding))return f;
}
export function pairOptions(car,id,now=Date.now()){
  const p=car.onFoot,f=peer(car,id);
  if(!f||!atStation(p)||p.ride||p.bike||p.activity||p.carrying||p.admission)return;
  const q=f.park;
  if(!q)return {invite:true};
  if(validOffer(q)&&q.to===car.convoy.room.sessionId&&!q.start&&Math.abs(now-q.sent)<30000)return {accept:q.kind};
}
export function pairUp(car,id,kind,now=Date.now()){
  const options=pairOptions(car,id,now);
  if(!options||!Object.hasOwn(excursions,kind)||(!options.invite&&options.accept!==kind))return false;
  const p=car.onFoot,{x,z,yaw,facing}=p;
  const guest=!!options.accept;
  const park={to:id,kind,sent:guest?peer(car,id).park.sent:now,start:guest?now+4000:0};
  if(!validOffer(park))return false;
  p.ride={id:kind,index:0,park,guest,inside:false,origin:{x,z,yaw,facing}};
  p.moving=p.running=false;
  return true;
}
export function leavePair(car){
  const p=car.onFoot;
  if(!p?.ride?.park)return;
  Object.assign(p,p.ride.origin,{moving:false});
  delete p.ride;
  car.notice='Đã về ga Hồ Sen';
}
function place(kind,t,side){
  if(kind==='cable'){
    return passengerPose(cabinPose(t),t,side,true);
  }
  const b=yachtPose(0,t),u=Math.min(1,t/4,(crossing-t)/4);
  return {x:b.x+4*(1-u)+side*1.15*u*Math.cos(b.yaw),z:b.z-side*1.15*u*Math.sin(b.yaw)+side*(1-u),
    y:.15+(b.y-.15)*u,yaw:u===1?b.yaw:t<6?Math.PI/2:-Math.PI/2,walking:u<1,phase:u===1?'ride':'walk'};
}
export function stepPair(car,now=Date.now()){
  const p=car.onFoot,r=p.ride,f=peer(car,r.park.to),other=f?.park;
  let q=r.park;
  if(!f||(!q.start&&now-q.sent>30000))return leavePair(car);
  const matches=validOffer(other)&&other.to===car.convoy.room.sessionId&&other.sent===q.sent&&other.kind===q.kind;
  if(!q.start&&matches&&other.start)q=r.park={...q,start:other.start};
  if(!q.start){car.notice='Chờ bạn nhận lời · '+Math.ceil((30000-now+q.sent)/1000)+' giây';return}
  if(!matches||(other.start!==q.start&&(!r.guest||now>=q.start)))return leavePair(car);
  const t=(now-q.start)/1000,duration=q.kind==='cable'?loopSeconds:crossing;
  if(t<0){car.notice='Khởi hành sau '+Math.ceil(-t)+' giây';return}
  if(t>=duration)return leavePair(car);
  const side=r.guest?1:-1,seat=place(q.kind,t,side);
  r.age=t;r.height=seat.y;r.inside=seat.phase==='ride';r.progress=t/duration;
  r.friend=place(q.kind,t,-side);
  p.x=seat.x;p.z=seat.z;p.facing=p.yaw=seat.yaw;p.moving=!!seat.walking;
  p.stride=t*9;
  car.notice=excursions[q.kind]+' · '+Math.ceil(duration-t)+' giây';
}
