import test from 'node:test';
import assert from 'node:assert/strict';
import {guestAction,initialProfile,canDrive,careerRun,recipient,pairedOffers,handoffBay,parkingHint,handoffGuide,readyForJob} from '../src/game/career.js';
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
    const bay=handoffBay(stop),person=recipient(bay);
    const deliver=car=>guestAction(q,'deliver',null,'id',car,bay);
    assert.throws(()=>deliver(bay));
    assert.throws(()=>deliver({...bay,onFoot:stop}));
    assert.throws(()=>deliver({...bay,x:11,onFoot:person}));
    assert.throws(()=>deliver({...bay,yaw:bay.yaw+Math.PI,onFoot:person}));
    assert.throws(()=>deliver({...bay,z:-bay.z,onFoot:person}));
    assert.equal(deliver({...bay,onFoot:person}).active,null);
  }
});

test('tea handoff follows the customer relative to the camera, not the parked car',()=>{
  const target=handoffBay({...stop,width:8.6});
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

test('each delivery bay faces the customer on the right and permits unloading',async()=>{
  const {toggleOnFoot}=await import('../src/game/on-foot.js');
  const {stations}=await import('../src/game/career.js');
  for(const vehicle of ['vf3','truck-c1']){
    let run;
    for(const end of stations.keys()){
      const profile={...initialProfile(),vehicle,active:{kind:'tea',status:'picked_up',start:(end+1)%8,end}};
      run=careerRun(profile,run);
      const {car,drop}=run;
      const {x,z,yaw}=drop;
      Object.assign(car,{x,z,yaw,speed:0,onFoot:null});
      assert.equal(parkingHint(car,drop),'');
      assert.equal(handoffGuide(car,recipient(drop)).side,'bên phải xe');
      assert.ok(parkingHint({...car,yaw:yaw+Math.PI},drop));
      assert.ok(parkingHint({...car,x:x-1.5*Math.cos(yaw),z:z+1.5*Math.sin(yaw)},drop));
      assert.ok(toggleOnFoot(run,0,'tea'));
      assert.equal(car.onFoot.carrying,'tea');
      assert.ok(toggleOnFoot(run,0));
      assert.equal(car.onFoot,null);
    }
  }
});
test('delivery fees scale with economy and leave two-wheel and specialist fares alone',async()=>{
  const {offer}=await import('../src/game/career.js');
  const base={...initialProfile(),vehicle:'xforce',active:{start:0,end:2}};
  assert.equal(offer(base,'tea').reward,(125000+20000+279*20)*9);
  assert.equal(offer({...base,vehicle:'dat-ebike'},'tea').reward,320000+779*240);
  assert.equal(offer({...base,vehicle:'minibus'},'shuttle').reward,(245000+779*25)*9);
  assert.equal(offer({...base,owned:['xforce'],active:{start:1,end:0}},'tea').reward,145000);
});
