import {parkHours} from './park-hours.js';
import {ports,boardYacht} from './islands.js';
import {dispatch,stops} from './sky-loop.js';
import {slideGuest} from './aqua.js';
import {inArcade} from './lotus-park.js';
import {counters,entrance,stationPoint,guest} from './winter-guests.js';
import {snowPark,nearbyRide,toggleRide} from './winter.js';

export const fare=10000,passFare=300000;
export const cableFare=50000;
const amount=r=>r.harbor?30000:r.id==='cable'?cableFare:fare;
const dock=p=>p&&!p.ride&&!p.water&&!p.admission&&stops.find(s=>s.name&&Math.hypot(p.x-s.x+5,p.z-s.z)<3.6);
const price=r=>r.harbor?'30.000 ₫':r===entrance?'300.000 ₫':r.id==='cable'?'50.000 ₫':'10.000 ₫';
const covered=r=>!r.harbor&&r!==entrance&&r.id!=='cable';
export function checkParkVisit(car){
  if(car.voyage||!car.parkPass||car.onFoot?.ride)return;
  const p=car.onFoot??car;
  if(!(p.x>=-531&&p.x<=-511&&Math.abs(p.z-628)<=4)&&!inArcade(p.x,p.z)&&(Math.abs(p.x-snowPark.x)>40||Math.abs(p.z-snowPark.z)>65)){
    delete car.parkPass;
    car.notice='Đã rời công viên · Vé trọn gói hết hiệu lực';
  }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function worldStation(r,x,z){
  const a=stationPoint(r,x,z);
  return {x:snowPark.x+a.x,z:snowPark.z+a.z,yaw:a.yaw};
}
export function ticketStation(p){
  if(!p||p.slide||p.water||p.bike||p.activity||p.carrying||p.ride)return;
  if(p.x< -850)return ports.find(r=>p.admission?p.admission.id===r.id:
    distance(p,worldStation(r,-5,-8.5))<4.2||distance(p,worldStation(r,0,0))<3);
  if(Math.abs(p.x-snowPark.x)>54)return;
  const id=p.admission?.id??nearbyRide(p)?.id;
  if(id)return counters.find(r=>r.id===id);
  const gate=counters.find(r=>r.wildlife?p.z<657&&distance(p,worldStation(r,0,-3))<2.4:r.lane&&distance(p,worldStation(r,0,0))<2.4);
  if(gate)return gate;
  let nearest,range=4.2;
  for(const r of counters){
    const d=distance(p,worldStation(r,-5,-8.5));
    if(d<range){nearest=r;range=d}
  }
  return nearest;
}
export function ticketLabel(p,pass,car){
  if(p?.slide)return 'Rời đường trượt';
  if(p?.ride?.id==='yacht')return;
  if(p?.ride?.id==='cable')return p.ride.stop?'Hủy xuống ga':p.ride.next?'Xuống '+p.ride.next:undefined;
  if(dock(p))return 'Lên cáp treo · Tiếp tục hành trình';
  if(p?.ride)return 'Rời trò chơi';
  const r=ticketStation(p);
  if(!r)return;
  const q=p.admission;
  const {reason}=parkHours(r.id,car);
  if(reason&&(!q||q.stage==='counter'))return r.name+' · '+reason;
  if(!q&&pass&&r===entrance)return 'Đã có vé trọn gói';
  if(!q&&pass&&covered(r))return 'Xếp hàng · Vé trọn gói';
  if(!q)return 'Xếp hàng · '+r.name+' · '+price(r);
  if(r.wildlife&&q.stage==='enter')return 'Vào tham quan';
  return {line:'Rời hàng',counter:'Mua vé · '+price(r),pending:'Đang thanh toán',exchange:'Nhận vé',gate:'Đến cửa soát vé',scan:'Đang soát vé',enter:'Lên trò chơi'}[q.stage];
}
export function validCounter(p,id){
  const r=ticketStation(p);
  return r&&!((r.harbor||r.id==='cable')&&p.admission?.bundle)&&!(r===entrance&&!p.admission?.bundle)&&id===(p.admission?.bundle?'pass-'+r.id:r.id)&&p.admission?.stage==='pending'&&distance(p,worldStation(r,-5,-6.45))<.25;
}
export function buyTicket(profile,id,p){
  const cost=p?.admission?.bundle?passFare:amount(ticketStation(p)??{});
  if(!validCounter(p,id)||profile.balance<cost)throw Error('Invalid winter ticket');
  return {...profile,balance:profile.balance-cost,revision:profile.revision+1};
}
export function ticketAction(car,phone,bundle=false){
  const p=car.onFoot;
  if(p?.slide){
    Object.assign(p,p.slide.origin);
    delete p.slide;p.moving=false;car.notice='';
    return true;
  }
  if(p?.ride?.id==='yacht')return true;
  if(p?.ride?.id==='cable'){
    const r=p.ride;
    if(!r.stop||car.datClock-r.start<r.stop.age-4.1)
      r.stop=r.stop?null:stops.find(s=>s.name&&s.age>(r.board??0)&&s.age>car.datClock-r.start+4.1);
    if(!r.stop)car.notice='Đi tiếp về Hồ Sen';
    return true;
  }
  const station=dock(p);
  if(station&&car.voyage){
    const start=Math.ceil((car.datClock-station.age)/dispatch)*dispatch;
    p.ride={id:'cable',origin:car.voyage,start,board:station.age};
    p.moving=false;
    return true;
  }
  if(p?.ride)return toggleRide(car);
  const r=ticketStation(p);
  if(!r)return false;
  const q=p.admission;
  const {reason}=parkHours(r.id,car);
  if(reason&&(!q||q.stage==='counter')){
    delete p.admission;
    car.notice=r.name+' · '+reason;
    return true;
  }
  if(!q){
    if(r===entrance&&car.parkPass){car.notice='Bạn đã có vé trọn gói · Cáp treo bán vé riêng';return true}
    if(!phone){car.notice='Mua vé trong Hành trình của tôi.';return true}
    // Reserve the next visitor slot after everyone already in the queue.
    const slot=r.period/r.seats;
    const service=5+(Math.floor((car.datClock-5)/slot)+1)*slot+r.period;
    p.admission={id:r.id,stage:'line',service,slot};
  }else if(q.stage==='line'){
    delete p.admission;
    p.moving=false;
    car.notice='Đã rời hàng · Chưa thanh toán';
  }else if(q.stage==='counter'){
    bundle=r===entrance||bundle&&covered(r);
    if(phone.profile.balance<(bundle?passFare:amount(r))){
      if(bundle&&r!==entrance){car.notice='Không đủ tiền mua vé trọn gói';return true}
      car.notice='Không đủ '+price(r)+' · Đã rời hàng';delete p.admission;return true
    }
    q.bundle=bundle;
    q.stage='pending';
    car.notice='Đang thanh toán…';
    Promise.resolve(phone.act('winter_ticket',bundle?'pass-'+r.id:r.id)).then(next=>{
      if(!next)throw Error();
      if(p.admission!==q)return;
      if(bundle)car.parkPass=true;
      q.stage='exchange';q.at=car.datClock;
    }).catch(()=>{
      if(p.admission===q){delete p.admission;car.notice='Chưa xác nhận được vé · Kiểm tra số dư và kết nối'}
    });
  }
  return true;
}
function approach(p,target,dt){
  const d=distance(p,target);
  p.moving=d>.04;
  p.running=false;
  if(!p.moving){p.yaw=p.facing=target.yaw;return true}
  const step=Math.min(2.35*dt,d);
  p.facing=p.yaw=Math.atan2(p.x-target.x,p.z-target.z);
  p.x+=(target.x-p.x)*step/d;p.z+=(target.z-p.z)*step/d;
  p.stride=(p.stride??0)+step*5.3;
  return false;
}
export function stepAdmission(car,dt){
  const p=car.onFoot,q=p.admission,r=ticketStation(p),t=car.datClock;
  if(!r){delete p.admission;return}
  if(q.stage==='line'||q.stage==='counter'){
    const {reason}=parkHours(r.id,car);
    if(reason){
      delete p.admission;
      p.moving=false;
      car.notice=r.name+' · '+reason+' · Chưa trừ tiền';
      return;
    }
  }
  const go=(x,z)=>approach(p,worldStation(r,x,z),dt);
  if(q.stage==='line'){
    const left=Math.max(0,q.service-t);
    const ahead=Math.ceil(left/q.slot);
    const z=-6.45-.99*Math.min(r.seats+1,ahead);
    if(!q.joined){
      if(!q.side)q.side=go(-2.8,-6.45-.99*(r.seats+1));
      else q.joined=go(-5,-6.45-.99*(r.seats+1));
    }else if(go(-5,z)&&!left)q.stage=car.parkPass&&covered(r)?'gate':'counter';
    car.notice='Xếp hàng · '+r.name+' · '+ahead+' người phía trước';
  }
  if(q.stage==='counter')car.notice='Đến lượt bạn · Enter mua vé '+price(r);
  if(q.stage==='exchange'){
    const age=t-q.at;
    q.motion=Math.min(1,age/2.8);
    car.notice=age<1.4?'Đưa tiền · −'+(q.bundle?'300.000 ₫':price(r)):'Nhận vé · '+r.name;
    if(age>=2.8&&r===entrance){
      delete p.admission;p.moving=false;
      car.notice='Vé trọn gói · 24 trò và vườn thú · Cáp treo bán riêng';
      return;
    }
    if(age>=2.8){q.stage='gate';q.motion=0}
  }
  if(q.stage==='gate'){
    if(!q.out)q.out=go(-3,-6.45);
    else if(go(-2,-3)){q.stage='scan';q.at=t}
    car.notice=car.parkPass&&covered(r)?'Vé trọn gói · Đến cửa soát vé':'Đã mua vé · Đến cửa soát vé';
  }
  if(q.stage==='scan'){
    q.motion=Math.min(1,(t-q.at)/1.7);
    car.notice='Nhân viên đang kiểm tra vé…';
    if(q.motion>=1){q.stage='enter';q.motion=0}
  }
  if(q.stage==='enter'){
    car.notice='Vé hợp lệ · Mời lên '+r.name;
    if(r.wildlife&&!q.aligned){q.aligned=go(0,-3);return}
    if(go(0,0)){
      if(r.wildlife){
        delete p.admission;
        car.notice='Theo lối giữa đến thủy cung và sân khấu cá heo';
      }
      else if(r.harbor)boardYacht(car,r.index);
      else if(!r.lane)toggleRide(car);
      else{
        delete p.admission;
        p.slide={lane:r.lane,start:t,origin:{x:p.x,z:p.z,yaw:p.yaw,facing:p.facing}};
      }
    }
  }
}
// Leave one queue position open for the player, including while the RPC is pending.
export function guestAtCounter(r,i,t,q){
  let pos;
  if(r===entrance||r.harbor||r.wildlife){
    // A customer steps away every six seconds. The returning path is outside the booth.
    const age=((t-5-i*6)%60+60)%60;
    if(r.wildlife&&age>=2&&age<42){
      if(age>=10)return null;
      const u=Math.min(1,(age-2)/2),v=Math.min(1,Math.max(0,(age-4)/2)),w=Math.min(1,Math.max(0,age-7));
      return {...stationPoint(r,-5+3*u+2*w,-6.45+3.45*v+1.5*Math.max(0,age-8)),yaw:age<4||age>=7&&age<8?-Math.PI/2:Math.PI,
        walking:age<6||age>7,phase:'enter',reach:age>=6&&age<7?.9:0};
    }
    // The 41s and 47s customers wait beside the gangway for the next minute.
    if(r.harbor&&age>=2&&age<42){
      const boarding=i===6||i===7;
      if(age>=(boarding?55-i*6:17))return null;
      const waypoints=[[2,-5,-6.45],[4,-2,-6.45],[6,-2,-3],[7,-2,-3],
        [10,boarding?i===6?-1:1:4,boarding?0:-3],[17,4,-13]];
      if(boarding&&age>=10)return {...stationPoint(r,i===6?-1:1,0),phase:'wait'};
      const n=waypoints.findIndex(([at])=>at>age);
      const [t0,x0,z0]=waypoints[n-1],[t1,x1,z1]=waypoints[n],u=(age-t0)/(t1-t0);
      return {...stationPoint(r,x0+(x1-x0)*u,z0+(z1-z0)*u),
        yaw:r.angle+Math.atan2(x0-x1,z0-z1),walking:n!==3,phase:'exit'};
    }
    if(age>4&&age<42)return null;
    if(age>=42)pos=stationPoint(r,-5,-6.45-(60-age)/6);
    else pos=stationPoint(r,-5+Math.max(0,age-2)*1.3,-6.45);
    pos.phase=age>=42?'queue':age<2?'ticket':'exit';
    pos.reach=age<2?Math.sin(age*Math.PI/2):0;
  }else pos=r.lane?slideGuest(r,i,t):guest(r,i,t);
  if(q?.id!==r.id||!['line','counter','pending','exchange','gate'].includes(q.stage)||q.out)return pos;
  if(pos.phase==='ticket'&&t>=q.service)return null;
  if(pos.phase==='queue'){
    const desk=stationPoint(r,-5,-6.45);
    const distanceToDesk=distance(pos,desk);
    if(distanceToDesk/.99+.001>=Math.ceil(Math.max(0,q.service-t)/q.slot)){
      pos.x-=Math.sin(r.angle)*.99;pos.z-=Math.cos(r.angle)*.99;
    }
  }
  return pos;
}
