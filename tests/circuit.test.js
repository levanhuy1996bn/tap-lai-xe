import test from 'node:test';
import assert from 'node:assert/strict';
import {raceState,stepRace,lap,pose,gateLane} from '../src/game/circuit.js';
import {initialProfile,offer,guestAction,levelReward} from '../src/game/career.js';

test('ticket groups reconcile with both contract rates on all routes',()=>{
  for(const owned of [['coach'],[...initialProfile().owned,'coach']]){
    for(let start=0;start<8;start++)for(let end=0;end<8;end++){
      if(start===end)continue;
      const p={...initialProfile(),owned,vehicle:'coach',active:{start,end}};
      const {tickets,reward,distancePay}=offer(p,'intercity');
      assert.equal(tickets.groups.reduce((a,b)=>a+b),tickets.seats);
      assert.ok(Number.isInteger(tickets.fare));
      assert.equal(tickets.fare*tickets.seats+distancePay,reward);
      assert.equal(offer(p,'charter').tickets,undefined);
    }
  }
});
test('countdown, edge friction, penalties and finish lock',()=>{
  const r=raceState(1),keys=new Set(['w']);
  for(let i=0;i<250;i++)stepRace(r,keys,.01);
  assert.equal(r.d,0);
  for(let i=0;i<5000;i++)stepRace(r,keys,.01);
  assert.ok(r.done&&r.index===4&&r.penalty>0&&Math.abs(r.lane)<=6);
  const t=r.time;
  stepRace(r,keys,.1);
  assert.equal(r.time,t);
});
test('three clean laps and continuous track at finish',()=>{
  assert.deepEqual(pose(0),pose(lap));
  const r=raceState(3);
  for(let i=0;i<14000&&!r.done;i++){
    const keys=new Set(r.speed<22?['w']:[]);
    const diff=gateLane(r.index)-r.lane;
    if(Math.abs(diff)>.1)keys.add(diff>0?'d':'a');
    stepRace(r,keys,.01);
  }
  assert.ok(r.done&&r.index===12);
  assert.equal(r.penalty,0);
});
test('coach pays once at destination including tickets, mileage and one level bonus',()=>{
  const p={...initialProfile(),owned:['dat-city-bike','coach'],vehicle:'coach',xp:3200,station:0};
  const car={x:0,z:0,speed:0,damage:0};
  // Existing unversioned contracts retain the old pickup and delivery flow.
  const accepted={...p,active:{kind:'intercity',id:'c',start:0,end:6,status:'accepted'}};
  const {tickets,distancePay}=offer(accepted,'intercity');
  const loaded=guestAction(accepted,'pickup',null,'c',car,car);
  assert.equal(loaded.balance,p.balance);
  const done=guestAction(loaded,'deliver',null,'c',car,car);
  assert.equal(done.balance-p.balance,tickets.seats*tickets.fare+distancePay+levelReward);
  assert.throws(()=>guestAction(done,'deliver',null,'c',car,car));
});
