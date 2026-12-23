import {datHour,datTimestamp,VIETNAM_OFFSET} from '../dat-clock.js';
import {weekend} from './neighborhood.js';

export const mallNames=['Bắc Thành Center','Vịnh Sao','Hồ Sen Plaza','Bến Ngọc Mall'];
export function mallIndex(p,point){
  if(!point||['aboard','resting'].includes(p.driver_life?.ticket?.status))return -1;
  if(p.driver_life?.arrival===3)return Math.hypot(point.x-16,point.z)<=3?3:-1;
  return [[420.214,-124.303,21],[333,-366,14],[-367,257,9]].findIndex(([x,z,r])=>Math.hypot(point.x-x,point.z-z)<=r);
}
export function mallTime(car){
  const h=datHour(car),open=h>=9&&h<22;
  const peak=open&&((h>=11&&h<14)||(h>=17&&h<21));
  return {open,peak,event:open&&weekend(car),day:Math.floor((datTimestamp(car)+VIETNAM_OFFSET)/86400000),
    hour:Math.floor(h),closing:h>=21&&open};
}
export const roles={
  guard:{name:'Bảo vệ',pay:15000,requests:['Khách cần tìm xe ở B1','Khách báo ví để quên tại sảnh','Kiện hàng chặn lối thoát hiểm'],
    options:['Dẫn tới hầm xe','Lập biên bản đồ thất lạc','Giải phóng lối thoát']},
  manager:{name:'Quản lý quầy',pay:20000,requests:['Khách cần đổi sách còn nguyên','Khách chờ tính tiền','Khách muốn gửi đèn về nhà'],
    options:['Quầy đổi trả','Quầy thu ngân','Quầy giao hàng']},
  kiosk:{name:'Thuê quầy L1',pay:12000,requests:['Một ly trà đào','Một hộp bánh dừa','Một ly cà phê'],
    options:['Trà đào','Bánh dừa','Cà phê']}
};
export const rent=6000;
export const answer=s=>(s.seed+s.step)%3;
export const guestName=n=>['An','Vy','Minh','Mai','Phong','Lan','Hòa','Yến'][n%8];
export function lineFor(clock,shift){
  const first=shift?.step??0;
  const total=clock.open?(clock.peak?48:clock.event?18:8)-first:0;
  // Keep only the visible end of the line in memory.
  return {total,visible:Array.from({length:Math.min(6,total)},(_,i)=>first+i)};
}
export function mallOperation(p,key,car,now=Date.now()){
  const life={...p.driver_life},ops={...life.mallOps},s=ops.shift;
  const site=mallIndex(p,car?.onFoot);
  const invalid=()=>{throw Error('Invalid mall operation')};
  if(p.active||site<0||life.work?.shift||life.ticket)invalid();
  const open=mallTime(car).open;
  let delta=0;
  if(!s&&open&&Object.hasOwn(roles,key)){
    if(key==='kiosk')delta=-rent;
    ops.shift={role:key,site,seed:(ops.count??0)%3,step:0,started:now};
  }else if(s&&key==='cancel'){
    delete ops.shift;
  }else if(s&&s.site===site&&s.step===3&&key==='finish'&&now>=s.started+3000){
    delta=roles[s.role].pay;
    ops.count=(ops.count??0)+1;
    ops[s.role]=(ops[s.role]??0)+1;
    delete ops.shift;
  }else if(s&&open&&s.site===site&&s.step<3&&key==='serve:'+s.step+':'+answer(s)){
    ops.shift={...s,step:s.step+1};
  }else invalid();
  if(p.balance+delta<0)invalid();
  return {...p,balance:p.balance+delta,revision:p.revision+1,driver_life:{...life,mallOps:ops}};
}
