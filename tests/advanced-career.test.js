import {pickupAndStop} from './job-pickup.js';
import {legacyProfile} from './legacy-profile.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {jobs,guestAction,canDrive,offer,challenges} from '../src/game/career.js';

const goal={x:0,z:0,speed:0,damage:0};
function complete(profile,kind,late=false){
  const id=String(profile.revision);
  let p=guestAction(profile,'accept',kind,id);
  const trip=offer(p,kind);
  assert.notEqual(trip.start,trip.end);
  p=pickupAndStop(p,null,id,goal);
  if(late)p.active.since-=1e6;
  return guestAction(p,'deliver',null,id,late?{...goal,x:5,damage:10}:goal,goal);
}
test('job requirements, passenger ratings and express deadline',()=>{
  const p={...legacyProfile(),xp:400};
  for(const [kind,j] of Object.entries(jobs)){
    if(j.airport){
      for(const vehicle of ['xforce','truck-c1','coach',...j.vehicles]){
        assert.equal(canDrive({...p,vehicle},kind),j.vehicles.includes(vehicle));
        assert.equal(canDrive({...p,vehicle,xp:j.level-1},kind),false);
      }
      continue;
    }
    if(j.cycle)continue;
    if(j.vehicle){
      assert.equal(canDrive(p,kind),false);
      const driver={...p,vehicle:j.vehicle,owned:[...p.owned,j.vehicle]};
      assert.equal(complete(driver,kind).history[0].stars,j.passenger?5:null);
      assert.equal(complete(driver,kind,true).history[0].stars,j.passenger?1:null);
      continue;
    }
    if(j.truck||j.handoff){
      assert.equal(canDrive({...p,vehicle:'truck-c1'},kind),true);
      assert.equal(canDrive(p,kind),!j.truck);
      assert.equal(canDrive({...p,vehicle:'truck-c1',xp:j.level-1},kind),false);
      if(kind==='bus')assert.equal(complete({...p,vehicle:'truck-c1'},kind).history[0].stars,5);
      continue;
    }
    assert.equal(canDrive({...p,vehicle:'truck-c1'},kind),!j.passenger);
    if(j.level)assert.equal(canDrive({...p,xp:j.level-1},kind),false);
    const fast=complete(p,kind).history[0],slow=complete(p,kind,true).history[0];
    assert.equal(fast.stars,j.passenger?5:null);
    assert.equal(slow.stars,j.passenger?1:null);
    assert.equal(fast.bonuses.express,kind==='express'?30000:undefined);
    assert.deepEqual(slow.bonuses,{...(slow.rush?{rush:20000}:{}),...(slow.demand?{demand:slow.demand}:{})});
  }
});
test('daily and weekly rewards credited once, even after guest reload',()=>{
  let p=legacyProfile();
  let fares=0;
  for(let n=1;n<=41;n++){
    fares+=110000+Math.max(0,offer(p,"food").metres-500)*20;
    p=complete(JSON.parse(JSON.stringify(p)),'food');
    assert.deepEqual(p.history[0].bonuses,n===3?{daily:60000}:n===6?{daily6:120000}:n===12?{weekly:250000}:n===24?{weekly24:500000}:n===40?{season:1000000}:{});
    assert.equal(p.balance,100000+fares+Math.floor(p.xp/100)*50000+(n>=3?60000:0)+(n>=6?120000:0)+(n>=12?250000:0)+(n>=24?500000:0)+(n>=40?1000000:0));
  }
});
test('season changes at midnight in Vietnam independently of the week',()=>{
  const p={challenges:{month:'2026-12',season:39,week:'2026-12-28',weekly:5}};
  assert.equal(challenges(p,Date.parse('2026-12-31T16:59:59Z')).season,39);
  const jan=challenges(p,Date.parse('2026-12-31T17:00Z'));
  assert.equal(jan.season,0);
  assert.equal(jan.weekly,5);
});
test('Vietnam midnight and Monday reset independently',()=>{
  const p={challenges:{day:'2026-12-12',week:'2026-12-07',daily:2,weekly:8}};
  assert.equal(challenges(p,Date.parse('2026-12-12T16:59:59Z')).daily,2);
  const sun=challenges(p,Date.parse('2026-12-12T17:00Z'));
  assert.equal(sun.daily,0);
  assert.equal(sun.weekly,8);
  assert.equal(challenges(p,Date.parse('2026-12-13T17:00Z')).weekly,0);
});
