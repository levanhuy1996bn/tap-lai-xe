import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,market,guestAction,careerRun,canDrive,jobs,offer} from '../src/game/career.js';
import {WORK_VEHICLES} from '../src/vehicles.js';
import {legacyProfile} from './legacy-profile.js';
import {advance} from '../src/driving.js';

for(const model of WORK_VEHICLES) for(const create of [initialProfile,legacyProfile]){
  test(model.id+' purchase, driving, two jobs and resale in '+create.name,()=>{
    const start={...create(),balance:500000000,xp:4000};
    const {prices,unlockXP}=market(start);
    const id=model.id;
    assert.throws(()=>guestAction({...start,xp:unlockXP[id]-1},'buy',id));
    const owner=guestAction(start,'buy',id);
    assert.equal(owner.balance,start.balance-prices[id]);
    assert.equal(owner.vehicle,id);
    const kinds=Object.keys(jobs).filter(k=>canDrive(owner,k));
    assert.equal(kinds.length,2);
    for(const kind of kinds){
      assert(!canDrive({...owner,vehicle:'xforce'},kind));
      const order=guestAction(owner,'accept',kind,'job');
      const run=careerRun(order);
      assert.equal(run.car.vehicle.transitId,model.transitId);
      assert.equal(run.car.vehicle.tires.length,4);
      const car=run.car;
      Object.assign(car,{engineOn:true,handbrake:false,gear:'D'});
      for(let i=0;i<120;i++)advance(car,{throttle:true},1/120);
      assert(car.speed>0);
      Object.assign(car,{x:run.pickup.x,z:run.pickup.z,speed:0});
      const loaded=guestAction(order,'pickup',null,'job',car,run.pickup);
      if(id==='tipper')assert.equal(careerRun(loaded).car.vehicle.carrying,kind);
      Object.assign(car,{x:run.drop.x,z:run.drop.z});
      const paid=guestAction(loaded,'deliver',null,'job',car,run.drop);
      assert(paid.balance>=owner.balance+offer(owner,kind).reward);
      assert.equal(paid.history[0].stars,id==='tipper'?null:5);
      assert.equal(paid.active,null);
    }
    assert.equal(guestAction(owner,'sell',id).balance,start.balance-prices[id]*.4);
  });
}
