// The ship follows a private simulation timetable, advanced at the HM01 desk.
export const periods=[
  {hours:'08:00–12:00',mode:'Tham quan',job:'Hướng dẫn viên',pay:85000,steps:['hangar','flightdeck','lookout','ashore'],seconds:[20,3,3,20]},
  {hours:'13:00–17:00',mode:'Hoạt động bay',job:'Nhân viên boong',pay:75000,steps:['lower','park','raise'],seconds:[6,6,6]},
  {hours:'17:00–20:00',mode:'Chạy tàu mô phỏng',job:'Điều khiển tàu sân bay',pay:145000,steps:['gate1','gate2','moor'],seconds:[10,10,10]}
];
export const course=[[0,0],[170,-40],[365,25],[555,0]];
export function carrierAction(profile,key,now=Date.now()){
  const life={...profile.driver_life},d=life.carrierDuty,slot=life.carrierSlot??0,p=periods[slot];
  const fail=()=>{throw Error('Invalid carrier duty')};
  let delta=0;
  if(d&&key==='abort')delete life.carrierDuty;
  else{
    if(profile.active||life.arrival!==3||!life.visit||life.ticket||life.pilot||life.airTrip||life.airOps||
      life.captain||life.bayTrip||life.seaFreight||life.work?.shift||life.mallOps?.shift)fail();
    if(!d&&key==='wait')life.carrierSlot=(slot+1)%3;
    else if(!d&&key==='start:'+slot)life.carrierDuty={slot,step:0,since:now};
    else{
      if(!d||d.slot!==slot||!p.steps[d.step]||p.steps[d.step]!==key||now-d.since<p.seconds[d.step]*1000)fail();
      if(d.step+1===p.steps.length){
        delete life.carrierDuty;
        delta=p.pay;
        life.carrierReceipt={slot,paid:delta,at:now};
        life.carrierSlot=(slot+1)%3;
      }else life.carrierDuty={slot,step:d.step+1,since:now};
    }
  }
  return {...profile,driver_life:life,balance:profile.balance+delta,revision:profile.revision+1};
}
export function helmTarget(s,step){
  const [x,z]=course[step+1],dx=x-s.x,dz=z-s.z;
  const a=Math.atan2(-dz,dx)-s.heading;
  const distance=Math.hypot(dx,dz),angle=Math.atan2(Math.sin(a),Math.cos(a))*180/Math.PI;
  return {distance,angle,ready:distance<=(step===2?24:32)&&(step!==2||s.speed<.5)};
}
