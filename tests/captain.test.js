import test from 'node:test';
import assert from 'node:assert/strict';
import {captainAction,captainBoat,captainGrade,reportKey,voyages} from '../src/game/captain.js';
import {stepHelm,helmCommand,blockedBoat,mooring} from '../src/game/harbor-helm.js';
import {initialProfile,guestAction} from '../src/game/career.js';

const visit=()=>({...initialProfile(),driver_life:{arrival:3,visit:{back:1}}});
function setup(kind){
  let p=visit();
  const car={};
  function act(key,now=0){p=captainAction(p,key,car,now);return p}
  act(kind);
  assert.throws(()=>act('cast'));
  assert.throws(()=>act('crew:001'));
  act('crew:210');
  act('board');
  assert.throws(()=>act('cast'));
  act('board');
  assert.throws(()=>act('board'));
  act('cast');
  car.captainBoat=captainBoat(p.driver_life.captain);
  return {act,car,get profile(){return p}};
}
for(const [kind,v] of Object.entries(voyages)){
  test(kind+' · đi qua từng điểm, phục hồi nhật ký, neo đúng bến, trả tiền một lần',()=>{
    const d=setup(kind);
    assert.equal(d.profile.driver_life.captain.aboard,v.guests);
    assert.throws(()=>guestAction(d.profile,'trip_book','3:1:1:0','test',d.car));
    let b=d.car.captainBoat;
    helmCommand(b,'moor');
    assert.ok(!b.docked);
    assert.throws(()=>d.act(reportKey(b),15000));
    for(let i=0;i<v.points.length;i++){
      assert.deepEqual(b.goal,v.points[i]);
      const [x,z]=b.goal;
      // Approach each test gate on its inbound course, using the real helm integrator.
      const yaw=Math.atan2(x-b.x,z-b.z);
      Object.assign(b,{x:x-12*Math.sin(yaw),z:z-12*Math.cos(yaw),yaw,speed:3});
      stepHelm(b,2);
      assert.ok(b.atMark);
      b.log.hits=1;b.log.rough=2;
      const p=d.act(reportKey(b),15000+i*5000);
      assert.equal(p.balance,20000);
      assert.throws(()=>d.act(reportKey(b),50000));
      b=d.car.captainBoat=captainBoat(JSON.parse(JSON.stringify(p.driver_life.captain)));
      assert.equal(b.log.hits,1);
      assert.ok(!blockedBoat(b,b.x,b.z,b.yaw));
    }
    assert.equal(b.goal,undefined);
    Object.assign(b,{x:mooring(b).x,z:28,yaw:Math.PI});
    helmCommand(b,'moor');
    assert.ok(b.docked);
    const key=reportKey(b);
    const paid=d.act(key,(v.seconds+10)*1000);
    const result=captainGrade({kind,hits:1,rough:2},v.seconds+10);
    assert.deepEqual(paid.driver_life.captainResult,result);
    assert.equal(result.safety,75);
    assert.equal(result.comfort,94);
    assert.equal(result.punctual,90);
    assert.equal(paid.balance,20000+result.pay);
    assert.throws(()=>d.act(key,999999));
  });
  test(kind+' · tuyến không cắt vật cản và việc bàn giao không sinh tiền',()=>{
    const d=setup(kind),b=d.car.captainBoat;
    const route=[[b.x,b.z],...v.points,[mooring(b).x,28]];
    for(let i=1;i<route.length;i++){
      const [x,z]=route[i-1],dx=route[i][0]-x,dz=route[i][1]-z;
      for(let j=0;j<=100;j++)assert.equal(blockedBoat(b,x+dx*j/100,z+dz*j/100,Math.atan2(dx,dz)),false,'leg '+i+' sample '+j);
    }
    assert.equal(d.act('abort').balance,20000);
    assert.equal(d.profile.driver_life.captain,undefined);
  });
}
test('Không nhận tuyến khi chưa đến Hải Minh hoặc giữ vé xe',()=>{
  assert.throws(()=>captainAction(initialProfile(),'passenger',{}));
  const p=visit();
  p.driver_life.ticket={status:'booked'};
  assert.throws(()=>captainAction(p,'express',{}));
});
for(const [kind,route] of Object.entries(voyages))test(kind+' · chạy liên tục từ HM01 qua toàn bộ điểm dẫn bằng ga và bánh lái',()=>{
  const d=setup(kind),b=d.car.captainBoat;
  // Proportional steering for the test driver. No pose changes between gates.
  for(let i=0;i<2400&&b.goal;i++){
    const dx=b.goal[0]-b.x,dz=b.goal[1]-b.z;
    const angle=Math.atan2(dx,dz)-b.yaw;
    const target=Math.min(3.2,Math.hypot(dx,dz)*.24);
    b.throttle=Math.max(-2,Math.min(3,Math.round((target-b.speed)*2+.5)));
    b.rudder=Math.max(-4,Math.min(4,Math.round((Math.atan2(Math.sin(angle),Math.cos(angle))-b.spin*2.2)*10)));
    stepHelm(b,.1);
    if(b.atMark){
      const p=d.act(reportKey(b),Math.floor(b.time*1000));
      b.goal=route.points[p.driver_life.captain.index];
      b.atMark=false;
    }
  }
  assert.equal(d.profile.driver_life.captain.index,route.points.length);
  assert.equal(b.goal,undefined);
  // Reload the last confirmed waypoint, then run the whole approach with crew trim.
  const final=d.car.captainBoat=captainBoat(d.profile.driver_life.captain);
  helmCommand(final,'trim');
  for(let i=0;i<600&&!mooring(final).ready;i++){
    const target=Math.min(1.6,-mooring(final).dz*.22);
    final.throttle=Math.max(-2,Math.min(2,Math.round(3*(target-final.speed)-final.engine*2)));
    stepHelm(final,.1);
  }
  assert.equal(final.log.hits,b.log.hits);
  helmCommand(final,'moor');
  assert.ok(final.docked);
  const paid=d.act(reportKey(final),Math.floor((b.time+final.time)*1000));
  assert.ok(paid.balance>20000);
  assert.equal(paid.driver_life.captainTrips,1);
});
