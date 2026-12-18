import {cycle} from '../src/game/bicycle.js';
import {datPoint} from '../src/dat-geometry.js';
import {locationOnPath} from '../src/exam-layout.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,careerRun,careerPosition,guestAction,readGuest,canStop,offer,market} from '../src/game/career.js';
import {badges,dayInVietnam} from '../src/game/lobby.js';
import {calendar,claimAttendance,welcome} from '../src/game/attendance.js';
import {legacyProfile} from './legacy-profile.js';

test('new bicycle starts at pickup and cannot deliver moving or claim twice',()=>{
  let p=readGuest({getItem:()=>null});
  assert.equal(p.balance,20000);
  assert.equal(p.home,'room');
  assert.equal(badges(p,{streak:0})[2][2],false);
  assert.throws(()=>guestAction(p,'accept','taxi','x'));
  assert.throws(()=>guestAction(p,'sell',p.vehicle));
  p=guestAction(p,'accept','paper','one');
  const {car,route,pickup,drop}=careerRun(p);
  assert.ok(canStop(car,pickup));
  assert.equal(car.onFoot.bike.vehicle.id,p.vehicle);
  p=guestAction(p,'pickup',null,'one',car,pickup);
  // Follow the centre of the lane in a deterministic scene with no moving traffic.
  car.datTraffic=[];
  car.blockCars=[];
  const rider=car.onFoot;
  for(let i=0;i<6000;i++){
    const target=datPoint(route.main,locationOnPath(route.main,rider).at+6,2);
    const diff=Math.atan2(rider.x-target.x,rider.z-target.z)-rider.yaw;
    const steering=Math.max(-1,Math.min(1,Math.sin(diff)*3));
    const braking=Math.hypot(rider.x-drop.x,rider.z-drop.z)<rider.bike.speed**2/11+2.7;
    cycle(route,car,{left:Math.max(0,steering),right:Math.max(0,-steering),throttle:!braking,bothBrakes:braking},1/60);
    if(braking && !rider.bike.speed)break;
  }
  assert.ok(canStop(car,drop));
  assert.ok(rider.bike.metres>230);
  rider.bike.speed=1;
  assert.equal(careerPosition(car).speed,1);
  assert.throws(()=>guestAction(p,'deliver',null,'one',car,drop));
  rider.bike.speed=0;
  p=guestAction(p,'deliver',null,'one',car,drop);
  assert.equal(p.balance,55000);
  assert.throws(()=>guestAction(p,'deliver',null,'one',car,drop));
});

test('new prices, XP gates, batch routes and resale only to owned starter',()=>{
  let p={...initialProfile(),balance:1500000000};
  for(const [id,xp] of Object.entries(market(p).unlockXP)){
    if(!xp)continue;
    assert.throws(()=>guestAction({...p,xp:xp-1},'buy',id));
    const bought=guestAction({...p,xp},'buy',id);
    assert.equal(bought.balance,p.balance-market(p).prices[id]);
    assert.equal(guestAction(bought,'sell',id).vehicle,p.vehicle);
  }
  p=guestAction({...p,xp:100},'buy','dat-road-bike');
  assert.equal(offer(p,'paper').metres,779);
  assert.equal(offer(p,'paper').reward,477600);
  for(let station=0;station<8;station++){
    for(const k of ['bread','paper'])assert.ok(offer({...p,station},k).metres>0);
  }
});

test('Vietnam month rollover, missed days and seven welcome grants only',()=>{
  const t=Date.parse('2028-02-29T16:59:59Z');
  let p=claimAttendance(initialProfile(),t);
  assert.equal(p.attendance.amount,30000);
  assert.equal(calendar(dayInVietnam(t)).days.length,29);
  assert.throws(()=>claimAttendance(p,t));
  p=claimAttendance(p,t+1000);
  assert.deepEqual(p.attendance.days,[1]);
  assert.equal(p.attendance.amount,12000);
  assert.equal(p.attendance.streak,2);
  for(let i=2;i<=7;i++){
    p=claimAttendance(p,t+1000+i*86400000);
    assert.equal(p.attendance.amount,(i===6?12000:4000)+(welcome[i]??0));
  }
  assert.equal(p.attendance.total,8);
  assert.equal(p.attendance.streak,6);
});

test('old guest assets and picked-up contract survive attendance',()=>{
  const old={...legacyProfile(),xp:425,homes:['garden'],home:'garden',owned:['vf3','xforce'],active:{id:'a',kind:'parcel',status:'picked_up'}};
  const p=readGuest({getItem:()=>JSON.stringify(old)});
  assert.deepEqual(p,old);
  const {balance,attendance,revision,transactions,...rest}=guestAction(p,'attendance');
  assert.equal(transactions[0].amount,attendance.amount);
  assert.deepEqual({...rest,balance:balance-attendance.amount,revision:revision-1},old);
  assert.equal(market(p).prices.vf3,35000000);
});

test('simulate progression on paper contracts including level and challenge bonuses',()=>{
  let p=initialProfile();
  const goal={x:0,z:0,speed:0,damage:0};
  for(let i=1;i<=60;i++){
    p=guestAction(p,'accept','paper',String(i));
    p=guestAction(p,'pickup',null,String(i),goal,goal);
    p=guestAction(p,'deliver',null,String(i),goal,goal);
    if(p.vehicle==='dat-city-bike' && p.balance>=300000){
      assert.equal(i,4);
      p=guestAction(p,'buy','dat-road-bike');
    }
    if(p.balance>=20000000){
      assert.equal(guestAction(p,'buy','manual').vehicle,'manual');
      console.log('Sedan after',i,'paper deliveries');
      assert.ok(i>=35 && i<=50);
      return;
    }
  }
  assert.fail('Sedan unreachable');
});

test('powered deliveries, passenger resume, energy and refill costs',()=>{
  const rich={...initialProfile(),balance:10000000,xp:700};
  for(const id of ['dat-ebike','dat-underbone','dat-scooter']){
    const driver=guestAction(rich,'buy',id);
    assert.throws(()=>guestAction(driver,'accept','vip','a'));
    if(id==='dat-ebike')assert.throws(()=>guestAction(driver,'accept','taxi','a'));
    const kind=id==='dat-ebike'?'parcel':'taxi';
    const task=guestAction(driver,'accept',kind,'a');
    const goal={x:0,z:0,speed:0,energy:90};
    const picked=guestAction(task,'pickup',null,'a',goal,goal);
    const {car,drop}=careerRun(picked);
    assert.equal(car.onFoot.bike.load,kind==='parcel'?18:65);
    assert.equal(car.onFoot.bike.energy,90);
    Object.assign(car.onFoot,{x:drop.x,z:drop.z});
    const paid=guestAction(picked,'deliver',null,'a',car,drop);
    assert.equal(paid.balance-driver.balance,kind==='parcel'?378320:661520+15000+task.active.rush+task.active.demand);
    const full=guestAction(paid,'service','energy');
    assert.equal(paid.balance-full.balance,kind==='parcel'?1200:id==='dat-underbone'?7200:9000);
    assert.equal(full.garage[id].energy,100);
  }
});

test('legacy garage adds powered vehicles with standard car prices and the original fallback',()=>{
  const old={...legacyProfile(),xp:700,balance:6500000};
  const upgraded=guestAction(old,'buy','dat-scooter');
  assert.equal(upgraded.balance,500000);
  assert.equal(market(upgraded).prices.vf3,35000000);
  assert.equal(guestAction(upgraded,'sell','dat-scooter').vehicle,'xforce');
});
