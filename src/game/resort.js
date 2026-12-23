import {marketStalls,marketOpen,hasKeepsake} from './night-market.js';
import {datHour,setWorldHour} from '../dat-clock.js';

export const restaurants=[
  {x:-497,z:610,name:'Bếp Sen',color:'#b84430',items:[['rice','Cơm gà lá sen',45000],['pho','Phở bò',40000]]},
  {x:-481,z:610,name:'Bến Cá',color:'#166985',items:[['fish','Cá nướng',85000],['shrimp','Tôm hấp',95000]]},
  {x:-465,z:610,name:'Vườn Trà',color:'#347952',items:[['tea','Trà sen',18000],['juice','Nước ép dứa',25000]]}
];
export const rooms=[
  {id:'garden',name:'Phòng 101 · Vườn sen',x:-499,z:668,price:120000,color:'#237a6a'},
  {id:'suite',name:'Phòng 102 · Ánh trăng',x:-481,z:668,price:200000,color:'#344980'},
  {id:'villa',name:'Villa · Cọ vàng',x:-459,z:672,price:320000,color:'#aa5327'}
];
export const lobby={x:-481,z:646,name:'Lễ tân · Sen Retreat',items:rooms.map(r=>[r.id,r.name,r.price])};
export const inResort=(x,z,m=0)=>x>=-512-m&&x<=-443+m&&z>=595-m&&z<=686+m;
export const resortStop={id:'sen-resort',x:-518,z:628,stop:{x:-518,z:628},label:'Chợ đêm, ẩm thực & nghỉ dưỡng Hồ Sen',icon:'H',color:'#ad5c2f'};
export function resortBlocks(put){
  for(const s of marketStalls)put(s.name,s.x,s.z-2.25,6,2.55);
  for(const {x,z} of restaurants){
    put('Bàn ăn',x,z-1,1.6,1.25);
    put('Bếp',x,z-7,10,1.4);
    for(const s of [-1,1]){
      put('Bàn ăn',x+4*s,z-1,1.6,1.25);
      for(const d of [-6,3])put('Cột',x+6*s,z+d,.45,.45);
    }
  }
  put('Kệ chìa khóa',-481,649.6,8.2,.32);
  for(const x of [-499,-463])put('Đài phun nước',x,645,10,10);
  put('Lễ tân',lobby.x,647.4,8,1.3);
  for(const {x,z} of rooms){
    for(const s of [-1,1]){
      put('Tường phòng',x+s*6,z,.26,12);
      put('Mặt tiền',x+s*3.6,z-6,4.8,.26);
    }
    put('Tường phòng',x,z+6,12,.26);
    put('Giường',x+2,z+2.8,3.2,3.8);
    put('Tủ',x-5,z+2,1.3,4);
    put('Nội thất',x-3.8,z-3,3.5,1.4);
  }
}
export function blockedRoom(car,p){
  if(!inResort(p.x,p.z))return false;
  return rooms.some(r=>r.id!==car.roomKey&&Math.abs(p.x-r.x)<6&&Math.abs(p.z-r.z)<6.1);
}
const near=(p,q,d)=>Math.hypot(p.x-q.x,p.z-q.z)<=d;
export function resortTarget(car){
  const p=car.onFoot;
  if(!p||!inResort(p.x,p.z)||p.bike||p.carrying||p.activity)return;
  const stall=marketStalls.find(s=>near(p,s,2.3)&&p.z>s.z-.9);
  if(stall)return marketOpen(car)?{label:(stall.gift?'Mua quà':'Ăn đêm')+' · '+stall.name,site:stall}:
    {label:'Chợ đêm Hồ Sen · Mở 18h–5h'};
  const room=rooms.find(r=>near(p,{x:r.x,z:r.z-6},2.5));
  if(room)return {label:room.id===car.roomKey?'Đã mở cửa · '+room.name:'Nhận chìa khóa tại lễ tân'};
  const own=rooms.find(r=>r.id===car.roomKey);
  if(own&&near(p,{x:own.x+2,z:own.z+2.8},3.6))return {label:'Ngủ đến 6h và trả phòng',sleep:true};
  if(near(p,lobby,2.6))return own?{label:'Đã nhận chìa khóa · '+own.name}:{label:'Thuê phòng',site:lobby};
  const site=restaurants.find(r=>near(p,r,2.35));
  if(site)return {label:'Gọi món · '+site.name,site};
}
export function resortPrice(car,key){
  const order=car?.onFoot?.order;
  if(order?.phase!=='pending'||order.key!==key)return;
  const site=resortTarget(car)?.site;
  if(site&&site===order.site)return site.items.find(([id])=>id===key)?.[2];
}
export function payResort(profile,key,car){
  const cost=resortPrice(car,key);
  const gift=car?.onFoot?.order?.site?.gift;
  if(!cost||profile.balance<cost||gift&&hasKeepsake(profile,key))throw Error('Invalid resort order');
  const next={...profile,balance:profile.balance-cost,revision:profile.revision+1};
  if(gift)next.driver_life={...profile.driver_life,souvenirs:{...profile.driver_life?.souvenirs,[key]:true}};
  return next;
}
export async function orderAt(car,phone,key){
  const p=car.onFoot,order=p?.order;
  if(order?.phase!=='menu'||!order.site)return;
  if(order.site.market&&!marketOpen(car)){order.error='Chợ đã đóng · Hẹn bạn lúc 18h';return}
  if(resortTarget(car)?.site!==order.site)return;
  if(order.site.gift&&hasKeepsake(phone.profile,key)){order.error='Bạn đã có món quà này';return}
  const item=order.site.items.find(([id])=>id===key);
  if(!item)return;
  if(phone.profile.balance<item[2]){order.error='Không đủ tiền';return}
  Object.assign(order,{phase:'pending',key,error:null});
  try{
    const next=await phone.act('resort',key);
    if(!next)throw Error();
    const room=rooms.find(r=>r.id===key);
    if(room)car.roomKey=room.id;
    Object.assign(order,{phase:room?'key':order.site.gift?'souvenir':order.site.market?'snack':'serve',start:car.datClock});
  }catch{
    Object.assign(order,{phase:'menu',error:'Chưa xác nhận được giao dịch. Kiểm tra số dư và kết nối.'});
  }
}
export function visitResort(car){
  const p=car.onFoot;
  if(p?.order){
    if(p.order.phase==='menu')delete p.order;
    return true;
  }
  const target=resortTarget(car);
  if(!target)return false;
  if(target.site){
    p.order={site:target.site,phase:'menu'};
    if(target.site!==lobby){p.x=target.site.x;p.z=target.site.z}
    p.running=p.moving=false;
    p.facing=p.yaw=target.site===lobby?Math.PI:0;
    car.notice='';
  }else if(target.sleep){
    p.order={phase:'sleep',start:car.datClock};
    p.moving=p.running=false;
  }else car.notice=target.label;
  return true;
}
export function stepResort(car,input){
  const p=car.onFoot,o=p.order,age=car.datClock-o.start;
  if(o.phase==='menu'&&(input.left||input.right||input.throttle||input.brake))delete p.order;
  if(o.phase==='souvenir'&&age>=2){
    car.notice='Đã lưu quà · Điện thoại → Hồ sơ';
    delete p.order;
  }
  if(o.phase==='snack'&&age>=3.5){
    car.sprintReserve=100;
    car.boostUntil=Math.max(car.boostUntil??0,car.datClock+45);
    car.notice='Đã dùng món · Hồi thể lực';
    delete p.order;
  }
  if(o.phase==='serve'){
    if(age>=5)o.phase='eat';
    p.facing=p.yaw=0;
  }
  if(o.phase==='eat'&&age>=9){
    car.sprintReserve=100;
    car.boostUntil=Math.max(car.boostUntil??0,car.datClock+90);
    car.notice='Đã dùng xong · Hồi thể lực';
    delete p.order;
  }
  if(o.phase==='key'&&age>=2.2){
    car.notice='Đã nhận chìa khóa · '+rooms.find(r=>r.id===car.roomKey).name;
    delete p.order;
  }
  if(o.phase==='sleep'&&age>=2.8){
    const tomorrow=datHour(car)>=6;
    setWorldHour(car,6);
    if(tomorrow)car.datStartedAt+=86400000;
    car.sprintReserve=100;
    delete car.roomKey;
    delete p.order;
    Object.assign(p,{x:lobby.x,z:644,yaw:0,facing:0});
    car.notice='6h sáng · Đã trả phòng tại lễ tân';
  }
}
