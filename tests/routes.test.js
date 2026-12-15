import test from 'node:test';
import assert from 'node:assert/strict';
import {guestAction,initialProfile,canDrive,careerRun,recipient,pairedOffers,handoffGuide,readyForJob} from '../src/game/career.js';
const stop={x:0,z:0,speed:0,angle:0,width:6,side:1};
test('pair persists and pays separately without replay',()=>{
  const p=initialProfile();
  const [a,b]=pairedOffers(p,'bread,paper');
  assert.deepEqual([a.start,a.end,b.start,b.end],[0,1,1,2]);
  let q=guestAction(p,'accept','bread,paper','id');
  q=guestAction(q,'pickup',null,'id',stop,stop);
  q=JSON.parse(JSON.stringify(guestAction(q,'deliver',null,'id',stop,stop)));
  assert.equal(q.balance,p.balance+a.reward);
  assert.throws(()=>guestAction(q,'deliver',null,'id',stop,stop));
  assert.equal(q.active.kind,'paper');
  q=guestAction(q,'deliver',null,q.active.id,stop,stop);
  assert.equal(q.active,null);
  assert.equal(q.balance,p.balance+a.reward+b.reward+50000);
  assert.equal(q.history.length,2);
});
test('fleet requirements, bus model and hand delivery',()=>{
  const p={...initialProfile(),vehicle:'truck-c1',xp:400};
  assert.equal(canDrive(p,'school'),false);
  assert.equal(canDrive(p,'bus'),true);
  assert.equal(canDrive({...p,vehicle:'xforce'},'material'),false);
  assert.ok(careerRun(guestAction(p,'accept','bus','id')).car.vehicle.serviceBus);
  for(const kind of ['material','waste','tea','farm']){
    let q=guestAction(p,'accept',kind,'id');
    q=guestAction(q,'pickup',null,'id',stop,stop);
    const deliver=car=>guestAction(q,'deliver',null,'id',car,stop);
    assert.throws(()=>deliver(stop));
    assert.throws(()=>deliver({...stop,onFoot:stop}));
    assert.throws(()=>deliver({...stop,x:11,onFoot:recipient(stop)}));
    assert.equal(deliver({...stop,onFoot:recipient(stop)}).active,null);
  }
});

test('tea handoff follows the customer relative to the camera, not the parked car',()=>{
  const target={...stop,width:8.6};
  const car={...target,onFoot:{x:0,z:-9,yaw:0}};
  const point=recipient(target);
  assert.equal(handoffGuide(car.onFoot,point).arrow,'↓');
  assert.equal(readyForJob(car,target,true),false);
  car.onFoot.yaw=Math.PI/2;
  assert.equal(handoffGuide(car.onFoot,point).arrow,'←');
  assert.equal(handoffGuide(car.onFoot,point).side,'bên trái xe');
  car.onFoot.z=point.z-3;
  assert.ok(readyForJob(car,target,true));
  car.x=10.1;
  assert.equal(readyForJob(car,target,true),false);
});
