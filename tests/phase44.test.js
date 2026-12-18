import test from 'node:test';
import assert from 'node:assert/strict';
import {specialistCatalog,payloadRatio} from '../src/game/special-career.js';
import {jobs,initialProfile,guestAction,market} from '../src/game/career.js';
import {brakeDemand} from '../src/game/drivetrain.js';
import {engineFrame} from '../src/game/engine-sound.js';
import {freightLoad} from '../src/game/traffic-records.js';
import {operatingMass} from '../src/game/ride.js';

test('24 specialist vehicles cover all contracts and enforce showroom terms',()=>{
  assert.equal(specialistCatalog.size,24);
  assert.deepEqual(new Set([...specialistCatalog.values()].flatMap(s=>s.jobs)),new Set(Object.keys(jobs)));
  for(const [id,s] of specialistCatalog){
    const p={...initialProfile(),xp:s.xp,balance:s.price};
    assert.throws(()=>guestAction({...p,xp:s.xp-1},'buy',id,'low'));
    assert.throws(()=>guestAction({...p,balance:s.price-1},'buy',id,'poor'));
    const q=guestAction(p,'buy',id,'buy');
    assert.equal(q.vehicle,id);
    assert.equal(q.balance,0);
    assert.equal(guestAction(q,'sell',id,'sell').vehicle,p.vehicle);
  }
});

test('loading a mixer changes engine sound and braking until unloading',()=>{
  const vehicle=market(initialProfile()).fleet.find(v=>v.id==='pro-mixer');
  const car={vehicle,engineOn:true,speed:8,gear:'D'};
  const sound=()=>engineFrame(car,{throttle:true}).level;
  const empty=sound(),brake=brakeDemand(car,1,true);
  car.freight=freightLoad({kind:'mixer',status:'picked_up',completed:1},vehicle);
  assert.equal(payloadRatio(car),3000/operatingMass(vehicle));
  assert.ok(sound()>empty);
  assert.ok(brakeDemand(car,1,true)<brake);
  car.freight=freightLoad(null,vehicle);
  assert.equal(sound(),empty);
  assert.equal(brakeDemand(car,1,true),brake);
});
