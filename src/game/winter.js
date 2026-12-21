import {avenueRides,avenuePose} from './lotus-rides.js';
import {stepYacht} from './islands.js';
import {stops,skyPose,dispatch,loopSeconds,cabinPose,passengerPose} from './sky-loop.js';
import {VIETNAM_OFFSET} from '../dat-clock.js';

export const snowPark={x:-582,z:320};
export const snowStop={x:-537,z:320};
export const prizes=[[-3,-7],[5,-4],[4,4],[-5,5],[0,0]];
export const pines=[[-9,-9,5],[9,-8,4],[-9,8,6],[8,9,5],[0,10,7]];
export function winterWeather(timestamp,enabled){
  const date=new Date(timestamp+VIETNAM_OFFSET);
  const m=date.getUTCMonth();
  return enabled&&(m===11||m===0&&date.getUTCDate()<=6)?'snow':'clear';
}
export function collectSnowStars(player,mask){
  if(!player||player.bike||player.ride)return mask;
  for(const [i,[x,z]] of prizes.entries()){
    if(Math.hypot(player.x-snowPark.x-x,player.z-snowPark.z-z)<1.3)mask|=1<<i;
  }
  return mask;
}

// Positions are local to the snow field. The first five seconds are for boarding.
export const exitSeconds=4;
export const rides=[
  {id:'train',name:'Tàu vòng quanh công viên',x:28,z:0,period:51},
  {id:'coaster',name:'Tàu lượn Bắc Cực',x:9,z:-11,period:19},
  {id:'tower',name:'Tháp rơi tự do',x:12,z:26,period:17},
  {id:'swing',name:'Đu quay dây văng',x:-3,z:24,period:24},
  {id:'ski',name:'Trượt tuyết',x:-17,z:45,period:25},
  {id:'wheel',name:'Vòng quay Ánh Dương',x:6,z:48,period:38},
  {id:'ship',name:'Thuyền hải tặc',x:9,z:-29,period:26},
  {id:'planes',name:'Phi đội tầng mây',x:18,z:15,period:25},
  {id:'cups',name:'Tách trà xoay',x:-3,z:-18,period:20},
  {id:'balloon',name:'Khinh khí cầu',x:15,z:-48,period:31},
  {id:'cable',name:'Cáp treo Vịnh Ngọc',x:28,z:-18,period:dispatch},
  ...avenueRides(snowPark)
].map(r=>r.id==='cable'?r:{...r,period:r.period+exitSeconds});
const avenue=new Map(rides.filter(r=>r.zone).map(r=>[r.id,r]));
const tau=Math.PI*2;
export function ridePose(id,t){
  if(avenue.has(id))return avenuePose(avenue.get(id),t);
  const a=t*tau;
  const spin=a-Math.sin(a);
  if(id==='cable'){
    const p=skyPose(t);
    return {...p,x:p.x-snowPark.x,z:p.z-snowPark.z};
  }
  if(id==='wheel')return {x:6+7*Math.sin(spin),y:7.9-7*Math.cos(spin),z:51,yaw:0};
  if(id==='ship'){
    const angle=1.03*Math.sin(4*a)*Math.sin(a/2);
    return {x:9,y:8-7.2*Math.cos(angle),z:-32+7.2*Math.sin(angle),yaw:0,angle};
  }
  if(id==='planes')return {x:21-3.5*Math.cos(3*spin),z:18+3.5*Math.sin(3*spin),y:.85+Math.sin(a/2)**2*(3+1.7*Math.sin(5*a)),yaw:Math.PI+3*spin};
  if(id==='cups')return {x:-3+3*Math.sin(3*spin),z:-21+3*Math.cos(3*spin),y:.6,yaw:3*spin};
  if(id==='balloon')return {x:15,z:-51,y:.85+26*Math.sin(a/2)**2,yaw:spin};
  if(id==='train'){
    // Round the corners outside the ski hill. Use the track tangent for carriage yaw.
    const c=Math.cos(a),s=Math.sin(a);
    return {x:31*c,z:56*s*(1+.34*c*c),y:3.55,yaw:Math.atan2(31*s,-56*c*(.32+1.02*c*c))};
  }
  if(id==='coaster')return {x:9+14*Math.sin(a),z:-30+16*Math.cos(a),
    y:1.1+(1-Math.cos(a))*(5+4*Math.sin(2*a)),yaw:Math.atan2(-14*Math.cos(a),16*Math.sin(a))};
  if(id==='swing'){
    const spin=3*(a-Math.sin(a)),lift=Math.sin(a/2)**2,r=3+2.3*lift;
    return {x:-3+r*Math.sin(spin),z:30-r*Math.cos(spin),y:.6+3*lift,yaw:-Math.PI/2-spin};
  }
  if(id==='tower'){
    const lift=t<.55?t/.55:t<.69?1:Math.max(0,1-((t-.69)/.25)**2);
    return {x:12,z:29,y:.7+25*lift,yaw:0};
  }
  const lift=t<.5,u=lift?2*t:2-2*t;
  return {x:-17,z:42-84*u,y:.2+16*u+(lift?1.8*Math.sin(Math.PI*u):0),yaw:Math.PI*ease((t-.46)/.08)};
}
export function rideTime(ride,clock){
  const duration=ride.period-5-(ride.id==='cable'?0:exitSeconds);
  return Math.max(0,Math.min(1,(clock%ride.period-5)/duration));
}
export function nearbyRide(p){
  if(!p||p.ride||p.bike||p.carrying||p.activity||Math.abs(p.x-snowPark.x)>54)return;
  return rides.find(r=>Math.hypot(p.x-snowPark.x-r.x,p.z-snowPark.z-r.z)<3.2);
}
export function toggleRide(car){
  const p=car.onFoot;
  if(p?.ride){
    if(p.ride.id==='yacht')return true;
    if(p.ride.id==='cable')delete car.voyage;
    const {origin}=p.ride;
    Object.assign(p,origin);
    p.moving=false;
    delete p.ride;
    car.notice='';
    return true;
  }
  const ride=nearbyRide(p);
  if(!ride||p.admission?.stage!=='enter'||p.admission.id!==ride.id)return false;
  delete p.admission;
  const {x,z,yaw,facing,footprint}=p;
  const phase=car.datClock%ride.period;
  p.ride={id:ride.id,origin:{x,z,yaw,facing,footprint},
    start:car.datClock-(phase<=.15?phase:phase-ride.period)};
  p.moving=p.running=false;
  return true;
}
export function stepRide(car,input,dt){
  const p=car.onFoot,state=p.ride,r=rides.find(r=>r.id===state.id);
  if(state.id==='yacht')return stepYacht(car,dt);
  const age=car.datClock-state.start;
  const elapsed=age-(state.board??0);
  if(elapsed<0){car.notice='Chờ chuyến tiếp theo · '+Math.ceil(-elapsed)+' giây';return}
  if(age>=(r.id==='cable'?loopSeconds:r.period))return toggleRide(car);
  if(r.id==='cable'){
    const stop=state.stop;
    if(stop&&age>=stop.age){
      car.voyage=state.origin;
      delete p.ride;
      Object.assign(p,{x:stop.x-5,z:stop.z,yaw:Math.PI/2,facing:Math.PI/2,moving:false});
      car.notice=stop.name+' · Bến tàu phía tây · Bãi tắm phía đông';
      return;
    }
    const cabin=cabinPose(age),seat=passengerPose(cabin,elapsed<5?elapsed:loopSeconds-(stop?.age??loopSeconds)+age,0);
    state.progress=cabin.progress;
    state.inside=seat.phase==='ride';
    state.height=seat.y;
    p.x=seat.x;p.z=seat.z;p.yaw=p.facing=seat.yaw;
    p.moving=!!seat.walking;
    if(p.moving)p.stride=(p.stride??0)+dt*9;
    const next=stop??stops.find(s=>s.name&&s.age>age+4.1&&s.age>(state.board??0));
    state.next=next?.name;
    if(next){
      car.notice=(stop?'Sắp xuống ':'Enter để xuống ')+next.name+' · '+Math.ceil(next.age-age)+' giây';
      return;
    }
    const t=state.progress;
    car.notice=elapsed<5?'Mời lên cabin':age>=loopSeconds-5?'Đã về ga · Mời xuống cabin':
      'Cáp treo · '+(t<.16?'Hồ Sen và phố thị':t<.35?'Bến phà và cao tốc':t<.8?'Vịnh Ngọc':'Trở về công viên')+' · '+Math.ceil(loopSeconds-age)+' giây';
    return;
  }
  const t=rideTime(r,elapsed),pose=ridePose(r.id,t);
  const remaining=r.period-elapsed;
  state.releaseAt=r.period-exitSeconds;
  const ski=r.id==='ski';
  if(ski&&t>=.5){
    const turn=Number(!!input.left)-Number(!!input.right);
    state.lane=Math.min(5,Math.max(-5,(state.lane??0)+turn*dt*6));
    pose.x+=state.lane*ease((1-t)/.09);
  }
  state.progress=t;
  state.height=pose.y;
  state.inside=elapsed>=2.48&&remaining>2.65;
  state.lock=ease((elapsed-2.5)/.75)*ease((remaining-2.7)/.8);
  state.checked=elapsed>=4.05&&remaining>3.5;
  state.phase=elapsed<2.48?'board':elapsed<4.05?'check':elapsed<5?'ready':
    remaining>exitSeconds?'ride':remaining>2.65?'release':'exit';
  state.pitch=0;
  if(['coaster','lava','dolphin'].includes(r.id)){
    const next=ridePose(r.id,t+.002);
    state.pitch=Math.atan2(next.y-pose.y,Math.hypot(next.x-pose.x,next.z-pose.z))*.55;
  }else if(r.id==='ship')state.pitch=-pose.angle*.55;
  // Look down towards the buckle, easing back up before dispatch.
  const glance=Math.max(1-ease((elapsed-3.45)/1.3),ease((4.3-remaining)/.95));
  state.pitch-=glance*(ski?.52:.31);
  if(!state.inside){
    const entering=state.phase==='board';
    const f=Math.max(0,Math.min(1,entering?elapsed/2.48:remaining/2.65));
    const dx=pose.x-r.x,dz=pose.z-r.z;
    pose.x=r.x+dx*f;
    pose.z=r.z+dz*f;
    // The train platform has stairs. Other rides have a short step into the seat.
    const lift=r.id==='train'?f:ease((f-.39)/.56);
    state.height=.15+(pose.y-.15)*lift;
    const facing=Math.atan2(-dx,-dz)+(entering?0:Math.PI);
    const turn=pose.yaw-facing;
    pose.yaw=facing+Math.atan2(Math.sin(turn),Math.cos(turn))*ease((f-.72)/.28);
    p.stride=(p.stride??0)+dt*8;
  }
  p.moving=!state.inside;
  p.x=snowPark.x+pose.x;p.z=snowPark.z+pose.z;
  p.yaw=p.facing=pose.yaw;
  const gear=ski?'khóa giày và ván':'dây an toàn';
  car.notice=state.phase==='board'?'Mời lên · '+r.name:
    state.phase==='check'?'Nhân viên kiểm tra '+gear:
    state.phase==='ready'?'Đã kiểm tra · Sắp khởi hành':
    state.phase==='release'?'Đã dừng · Mở '+gear:
    state.phase==='exit'?'Mời xuống · '+r.name:
    ski&&t>=.5?'Trượt tuyết · A / D để đổi hướng':r.name;
}
function ease(t){
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u);
}

// Carriages are spaced by distance, not angle, around the oval.
export function carriage(t,offset){
  let u=t;
  for(let i=0;i<Math.abs(offset);i++){
    const a=ridePose('train',u),b=ridePose('train',u+.001);
    u+=Math.sign(offset)*.00415/Math.hypot(b.x-a.x,b.z-a.z);
  }
  return ridePose('train',u);
}
