import {crossingTruck,runwayStrike} from './air-weather.js';
import {trainer,circuit,flyStep} from './flight-school.js';

export const pilotSteps=['power','instruments','cabin','taxi','takeoff','cruise','approach','park'];
export const pilotLabels=['Cấp điện và kiểm tra động cơ','Kiểm tra đồng hồ và cánh lái','Xác nhận 18 khách và khóa cửa','Lăn đến đầu đường băng','Cất cánh','Bay hành trình','Tiếp cận và hạ cánh','Lăn về sân đỗ'];
export const pilotPay=480000;
export const pilotMinimum=[0,0,0,15,8,22,27,5];
export function pilotAction(p,key,b,now=Date.now()){
  const life={...p.driver_life},t=life.pilot;
  const fail=()=>{throw Error('Invalid pilot duty')};
  if(p.active||life.arrival!==3||!life.visit||life.ticket||life.bayTrip||life.captain||life.seaFreight||life.work?.shift||life.mallOps?.shift)fail();
  let delta=0;
  if(!t){
    if(key!=='TX246')fail();
    life.pilot={step:0,started:now,diverted:false,retries:0};
  }else if(key==='rain'&&t.step===0&&!t.rain)life.pilot={...t,rain:true};
  else if(key==='abort'){
    if(t.cargo)life.airOps={...life.airOps,step:17};
    delete life.pilot;
  }
  else if(key==='divert'||key==='around'){
    if(t.step!==6||key==='divert'&&t.diverted)fail();
    life.pilot={...t,started:now,diverted:t.diverted||key==='divert',retries:t.retries+(key==='around'?1:0),maneuver:key};
  }else{
    const i=t.step;
    if(key!==pilotSteps[i]||now-t.started<minimumTime(t))fail();
    if(i>=3&&(!b||b.result!=='pass'||b.step!==i||!validPosition(t,b)))fail();
    if(i===7){
      delta=t.diverted?240000:pilotPay;
      if(t.cargo){
        if(t.cargo!==life.airOps?.id||life.airOps.step!==18)fail();
        life.airOpsReceipt={...life.airOps,step:19,diverted:t.diverted,paid:life.airOps.paid+delta,at:now};
        delete life.airOps;
      }else life.pilotReceipt={diverted:t.diverted,retries:t.retries,paid:delta,at:now};
      delete life.pilot;
    }else{
      life.pilot={...t,step:i+1,started:now};
      delete life.pilot.maneuver;
      if(i===6)life.pilot.stopX=b.x;
    }
  }
  return {...p,driver_life:life,balance:p.balance+delta,revision:p.revision+1};
}
export function minimumTime(t){
  return 1000*(t.maneuver==='around'?95:t.maneuver==='divert'?45:pilotMinimum[t.step]);
}
export function validPosition(t,b){
  const {x,z,speed}=b;
  if(![x,z,speed].every(Number.isFinite)||speed<0||speed>63)return false;
  switch(t.step){
    case 3:return Math.hypot(x+202,z)<2&&speed<1;
    case 4:return x>=-120&&x<=225&&Math.abs(z)<45&&speed>=18;
    case 5:return x>=1050&&x<=1060&&Math.abs(z)<55&&speed>=20;
    case 6:return Math.abs(x)<=230&&Math.abs(z)<13&&speed<1;
    case 7:return Math.hypot(x+(t.diverted?50:80),z-(t.diverted?83:46))<2&&speed<1;
    default:return false;
  }
}
const taxiOut=[[-50,83],[-50,42],[-202,42],[-202,0]];
const taxiHome=[[15,0],[-202,0],[-202,42],[-50,42],[-50,83]];
const taxiNorth=[[-15,0],[-40,0],[-40,46],[-80,46]];
export function pilotPlane(t){
  const i=t.step;
  const b={...trainer('pilot',t.diverted?-1:1,2),step:i,rain:!!t.rain,diverted:t.diverted};
  if(i<=3||i===7){
    b.route=i===7?t.diverted?taxiHome:taxiNorth:taxiOut;
    [b.x,b.z]=b.route[0];
    if(i===7){
      b.x=(t.stopX??-15)*b.dir;
      b.route=[[b.x,0],...b.route.slice(1)];
    }
    b.yaw=i===7?(t.diverted?Math.PI:0):Math.PI/2;
    b.segment=1;
  }else if(i===4)b.x=-202;
  else{
    Object.assign(b,{airborne:true,x:i===5?63:-950,y:i===5?30:74,speed:32,throttle:.42});
    if(t.maneuver==='around')Object.assign(b,{x:-420,y:26,speed:27,lesson:'circuit'});
    else if(t.maneuver==='divert'){
      b.x=-1050;b.yaw=Math.PI;
      b.turn=Array.from({length:10},(_,j)=>{
        const a=Math.PI*(j+1)/10;
        return [-1050-230*Math.sin(a),-230+230*Math.cos(a)];
      });
      b.turn.push([-800,-370],[-580,-130],[-430,0]);
    }else if(i===6)b.index=circuit.length;
  }
  return b;
}
function taxi(b,u,dt){
  if(b.segment===b.route.length){
    b.yaw=Math.max(0,b.yaw-dt*1.35);
    if(!b.yaw)b.result='pass';
    return;
  }
  const [x,z]=b.route[b.segment];
  const d=Math.hypot(x-b.x,z-b.z);
  const yaw=Math.atan2(b.z-z,x-b.x);
  const angle=Math.atan2(Math.sin(yaw-b.yaw),Math.cos(yaw-b.yaw));
  b.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*1.35);
  const target=u.brake||Math.abs(angle)>.22?0:Math.min(10,Math.sqrt(6*d));
  b.speed+=Math.sign(target-b.speed)*Math.min(Math.abs(target-b.speed),dt*4);
  const fraction=Math.min(1,b.speed*dt/Math.max(.001,d));
  b.x+=(x-b.x)*fraction;b.z+=(z-b.z)*fraction;
  if(d<.1){
    b.x=x;b.z=z;b.speed=0;
    if(++b.segment===b.route.length&&b.step===7)b.result='pass';
  }
}
export function advancePilot(b,u,dt){
  if(b.paused||b.result||b.step<3)return;
  if(b.route){taxi(b,u,dt);return}
  if(b.rain)b.wind=3.1+Math.sin(b.elapsed*.81)*.7;
  const hold=b.assist&&crossingTruck(b)&&!b.airborne&&b.speed<1;
  flyStep(b,hold?{brake:true}:u,dt);
  if(runwayStrike(b)){
    b.result='fail';b.reason='Va chạm xe phục vụ trên đường băng';return;
  }
  if(b.result==='fail')return;
  if(b.step===4&&(b.y>=30||b.x>225)||b.step===5&&b.x>=1050){
    b.result=validPosition(b,b)&&b.y>=(b.step===4?30:60)&&b.y<=110?'pass':'fail';
    if(b.result==='fail')b.reason='Lệch hành lang bay hoặc độ cao';
  }
}
